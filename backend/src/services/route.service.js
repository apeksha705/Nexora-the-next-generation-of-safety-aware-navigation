'use strict';

/**
 * NEXORA — Route Service
 *
 * Orchestrates the full route-generation pipeline:
 *
 *   1. Fetch raw route alternatives from routing.service
 *   2. Score each route via safety.service
 *   3. Rank routes using the preference + night-mode weighting formula
 *   4. Assign categories (safest / balanced / fastest)
 *   5. Build explanations and trade-offs
 *   6. Return the final API-contract-shaped array to the controller
 *   7. Persist results to Supabase asynchronously (non-blocking)
 */

const { v4: uuidv4 } = require('uuid');
const { getRouteAlternatives } = require('./routing.service');
const {
  scoreRoute,
  buildExplanation,
  calculateTradeoff,
  coordinateSeed,
} = require('./safety.service');
const { persistRoutes } = require('./persistence.service');

// ─── Ranking ──────────────────────────────────────────────────────────────────

/**
 * Normalise a duration to a 0–100 speed score.
 * Shorter duration → higher speed score.
 *
 * @param {number} duration     Minutes for this route
 * @param {number} minDuration  Shortest duration in the set
 * @param {number} maxDuration  Longest duration in the set
 * @returns {number}  0–100
 */
function normaliseSpeedScore(duration, minDuration, maxDuration) {
  if (maxDuration === minDuration) return 100;
  return Math.round(
    ((maxDuration - duration) / (maxDuration - minDuration)) * 100
  );
}

/**
 * Calculate a composite ranking score that blends safety and speed
 * according to the user's preference slider.
 *
 *   preference = 0   → pure speed priority
 *   preference = 50  → balanced
 *   preference = 100 → pure safety priority
 *
 * @param {number} safetyScore  0–100
 * @param {number} speedScore   0–100
 * @param {number} preference   0–100
 * @returns {number}  0–100
 */
function compositeScore(safetyScore, speedScore, preference) {
  const safetyWeight = preference / 100;
  const speedWeight = 1 - safetyWeight;
  return Math.round(safetyScore * safetyWeight + speedScore * speedWeight);
}

// ─── Category assignment ──────────────────────────────────────────────────────

/**
 * Assign 'safest' | 'balanced' | 'fastest' categories to the ranked routes.
 * - Rank 0 (highest composite score) → 'safest' or 'balanced' depending on preference
 * - The route with the lowest duration → 'fastest'
 * - Middle route → 'balanced'
 *
 * @param {Array} rankedRoutes  Routes sorted by compositeScore descending
 * @returns {Array}  Same array with .category assigned
 */
function assignCategories(rankedRoutes) {
  if (rankedRoutes.length === 0) return rankedRoutes;

  // Find the route with the lowest duration
  const fastestDuration = Math.min(...rankedRoutes.map((r) => r.duration));
  const fastestRoute = rankedRoutes.find((r) => r.duration === fastestDuration);

  // Find the route with the highest safety score
  const highestSafety = Math.max(...rankedRoutes.map((r) => r.safetyScore));
  const safestRoute = rankedRoutes.find((r) => r.safetyScore === highestSafety);

  const assigned = new Set();

  // Mark safest
  if (safestRoute) {
    safestRoute.category = 'safest';
    assigned.add(safestRoute.id);
  }

  // Mark fastest (may be same route as safest — that's fine for edge cases)
  if (fastestRoute && !assigned.has(fastestRoute.id)) {
    fastestRoute.category = 'fastest';
    assigned.add(fastestRoute.id);
  } else if (fastestRoute && assigned.has(fastestRoute.id)) {
    // safest and fastest are the same route — find next fastest for 'fastest'
    const others = rankedRoutes.filter((r) => r.id !== fastestRoute.id);
    if (others.length > 0) {
      const nextFastest = others.reduce((a, b) =>
        a.duration < b.duration ? a : b
      );
      nextFastest.category = 'fastest';
      assigned.add(nextFastest.id);
    }
  }

  // Everything else is balanced
  rankedRoutes.forEach((r) => {
    if (!assigned.has(r.id)) r.category = 'balanced';
  });

  return rankedRoutes;
}

// ─── Main pipeline ────────────────────────────────────────────────────────────

/**
 * Generate, score, rank, and return route alternatives.
 *
 * @param {{
 *   start:       { lat: number, lng: number },
 *   destination: { lat: number, lng: number },
 *   preference:  number,
 *   nightMode:   boolean
 * }} params
 *
 * @returns {Promise<Array>}  Array of route objects matching the API contract
 */
async function generateRoutes({ start, destination, preference, nightMode }) {
  // 1. Fetch raw alternatives from routing provider (or mock)
  const rawRoutes = await getRouteAlternatives(start, destination);

  if (!rawRoutes || rawRoutes.length === 0) {
    return [];
  }

  // 2. Coordinate seed for consistent jitter per origin/destination pair
  const seed = coordinateSeed(start, destination);

  // 3. Score every route
  const scoredRoutes = rawRoutes.map((raw) => {
    const { factors, safetyScore, riskLevel } = scoreRoute(raw, nightMode, seed);
    return { ...raw, factors, safetyScore, riskLevel, id: uuidv4() };
  });

  // 4. Normalise speed scores across the set
  const durations = scoredRoutes.map((r) => r.duration);
  const minDuration = Math.min(...durations);
  const maxDuration = Math.max(...durations);
  const fastestDuration = minDuration;

  scoredRoutes.forEach((r) => {
    r.speedScore = normaliseSpeedScore(r.duration, minDuration, maxDuration);
    r.rankingScore = compositeScore(r.safetyScore, r.speedScore, preference);
  });

  // 5. Sort by composite ranking score (descending)
  scoredRoutes.sort((a, b) => b.rankingScore - a.rankingScore);

  // 6. Assign categories
  assignCategories(scoredRoutes);

  // 7. Build final API response shape
  const apiRoutes = scoredRoutes.map((r) => ({
    id: r.id,
    category: r.category,
    geometry: r.geometry,
    distance: r.distance,
    duration: r.duration,
    safetyScore: r.safetyScore,
    riskLevel: r.riskLevel,
    factors: {
      lighting:     r.factors.lighting,
      crowdDensity: r.factors.crowdDensity,
      cctvCoverage: r.factors.cctvCoverage,
      crimeRisk:    r.factors.crimeRisk,
      isolation:    r.factors.isolation,
    },
    explanation: buildExplanation(r.factors, nightMode),
    tradeoff: calculateTradeoff(r.duration, fastestDuration),
  }));

  // 8. Persist to Supabase asynchronously — does NOT block the response
  persistRoutes(apiRoutes, { start, destination, preference, nightMode }).catch(
    (err) => console.error('[NEXORA][Persistence] Non-blocking save failed:', err.message)
  );

  return apiRoutes;
}

module.exports = { generateRoutes };
