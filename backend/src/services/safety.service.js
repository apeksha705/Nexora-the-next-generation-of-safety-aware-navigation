'use strict';

/**
 * NEXORA — Safety Scoring Service
 *
 * NOTE: Safety factor values used in the MVP are SYNTHETIC / SIMULATED.
 * They are derived from route geometry characteristics and seeded variation,
 * NOT from real-world crime databases or live sensor feeds.
 * This is clearly documented for the hackathon demo.
 *
 * The abstraction is designed so that real data sources (crime APIs,
 * lighting datasets, CCTV registries) can replace the synthetic
 * generator without changing the rest of the codebase.
 *
 * Responsibilities:
 *  1. Generate safety factors for a raw route.
 *  2. Apply weighted safety scoring (day or night mode).
 *  3. Classify risk level.
 *  4. Build human-readable explanations from actual factor values.
 *  5. Calculate trade-off against the fastest route.
 */

const { classifyRisk, getWeights } = require('../utils/risk');

// ─── Factor generation seed offsets ──────────────────────────────────────────
// Each route alternative gets a different base profile so that routes
// genuinely differ in their safety characteristics.
// Index 0 → longer/safer path; Index 1 → balanced; Index 2 → fastest/riskier
const ROUTE_FACTOR_PROFILES = [
  // Longer path — better lighting, more people, good CCTV, low crime, not isolated
  { lighting: 88, crowdDensity: 80, cctvCoverage: 72, crimeRisk: 82, isolation: 84 },
  // Middle path — moderate on all dimensions
  { lighting: 70, crowdDensity: 68, cctvCoverage: 58, crimeRisk: 68, isolation: 70 },
  // Fastest path — more direct but passes through less monitored areas
  { lighting: 52, crowdDensity: 55, cctvCoverage: 44, crimeRisk: 50, isolation: 52 },
];

// Mild random jitter range (±) applied per request so scores feel dynamic
const JITTER = 5;

/**
 * Apply deterministic jitter based on coordinate fingerprint.
 * Keeps results consistent for the same start/destination pair
 * while varying slightly across different pairs.
 *
 * @param {number} value        Base factor value
 * @param {number} seed         Coordinate-derived seed integer
 * @param {number} factorIndex  0–4 for each factor
 * @returns {number}            Jittered value clamped to 0–100
 */
function jitter(value, seed, factorIndex) {
  // Simple deterministic pseudo-random from seed
  const pseudoRandom = Math.abs(Math.sin(seed * (factorIndex + 1) * 9301 + 49297)) % 1;
  const offset = (pseudoRandom - 0.5) * 2 * JITTER; // range: -JITTER to +JITTER
  return Math.round(Math.max(0, Math.min(100, value + offset)));
}

/**
 * Create a coordinate-based integer seed for jitter consistency.
 * @param {{ lat: number, lng: number }} start
 * @param {{ lat: number, lng: number }} destination
 * @returns {number}
 */
function coordinateSeed(start, destination) {
  return Math.round(
    Math.abs(start.lat * 1000 + start.lng * 100 + destination.lat * 10 + destination.lng)
  );
}

/**
 * Generate synthetic safety factors for a route.
 * Production replacement: call a real safety data API here
 * and return the same shape.
 *
 * @param {number} routeIndex  0 | 1 | 2
 * @param {number} seed        Coordinate seed for jitter
 * @returns {{ lighting, crowdDensity, cctvCoverage, crimeRisk, isolation }}
 */
function generateFactors(routeIndex, seed) {
  const profile = ROUTE_FACTOR_PROFILES[routeIndex] || ROUTE_FACTOR_PROFILES[2];
  return {
    lighting:     jitter(profile.lighting,     seed, 0),
    crowdDensity: jitter(profile.crowdDensity, seed, 1),
    cctvCoverage: jitter(profile.cctvCoverage, seed, 2),
    crimeRisk:    jitter(profile.crimeRisk,    seed, 3),
    isolation:    jitter(profile.isolation,    seed, 4),
  };
}

/**
 * Calculate the weighted safety score (0–100) from factors.
 *
 * All factor values are "positive" — higher always means safer:
 *   lighting     : 100 = fully lit
 *   crowdDensity : 100 = busy / well-populated
 *   cctvCoverage : 100 = full coverage
 *   crimeRisk    : 100 = very low crime risk  ← inverted from raw crime count
 *   isolation    : 100 = not isolated at all
 *
 * @param {{ lighting, crowdDensity, cctvCoverage, crimeRisk, isolation }} factors
 * @param {boolean} nightMode
 * @returns {number}  Integer 0–100
 */
function calculateSafetyScore(factors, nightMode) {
  const w = getWeights(nightMode);
  const raw =
    factors.lighting     * w.lighting     +
    factors.crowdDensity * w.crowdDensity +
    factors.cctvCoverage * w.cctvCoverage +
    factors.crimeRisk    * w.crimeRisk    +
    factors.isolation    * w.isolation;

  return Math.round(Math.max(0, Math.min(100, raw)));
}

/**
 * Build a human-readable explanation array from actual factor values.
 * Only includes statements that are TRUE for this route.
 * Never claims a positive attribute when the factor score does not support it.
 *
 * @param {{ lighting, crowdDensity, cctvCoverage, crimeRisk, isolation }} factors
 * @param {boolean} nightMode
 * @returns {string[]}
 */
function buildExplanation(factors, nightMode) {
  const lines = [];

  if (factors.lighting >= 75)
    lines.push('Good street lighting along this route');
  else if (factors.lighting < 50)
    lines.push('Limited street lighting — extra caution advised');

  if (factors.crowdDensity >= 70)
    lines.push('Higher pedestrian activity on this path');
  else if (factors.crowdDensity < 45)
    lines.push('Lower foot traffic — route passes quieter areas');

  if (factors.cctvCoverage >= 65)
    lines.push('Good CCTV coverage along this route');
  else if (factors.cctvCoverage < 40)
    lines.push('Reduced CCTV coverage on this path');

  if (factors.crimeRisk >= 75)
    lines.push('Lower reported risk in this area');
  else if (factors.crimeRisk < 50)
    lines.push('Higher reported risk area — consider alternatives');

  if (factors.isolation >= 70)
    lines.push('Route stays in well-connected, populated areas');
  else if (factors.isolation < 45)
    lines.push('Some isolated sections along this path');

  if (nightMode && factors.lighting >= 75 && factors.isolation >= 70)
    lines.push('Well-suited for night travel');

  // Always include at least one line
  if (lines.length === 0) lines.push('Route assessed based on available safety factors');

  return lines;
}

/**
 * Calculate the trade-off of a route relative to the fastest route in the set.
 *
 * @param {number} routeDuration     Duration of this route (minutes)
 * @param {number} fastestDuration   Duration of the fastest route (minutes)
 * @returns {{ additionalMinutes: number, comparedTo: string }}
 */
function calculateTradeoff(routeDuration, fastestDuration) {
  const additionalMinutes = Math.max(0, routeDuration - fastestDuration);
  return { additionalMinutes, comparedTo: 'fastest' };
}

/**
 * Score a single raw route.
 *
 * @param {{ rawIndex, geometry, distance, duration }} rawRoute
 * @param {boolean} nightMode
 * @param {number} seed  Coordinate seed
 * @returns {{ factors, safetyScore, riskLevel }}
 */
function scoreRoute(rawRoute, nightMode, seed) {
  const factors = generateFactors(rawRoute.rawIndex, seed);
  const safetyScore = calculateSafetyScore(factors, nightMode);
  const riskLevel = classifyRisk(safetyScore);
  return { factors, safetyScore, riskLevel };
}

module.exports = {
  scoreRoute,
  buildExplanation,
  calculateTradeoff,
  calculateSafetyScore,
  generateFactors,
  coordinateSeed,
};
