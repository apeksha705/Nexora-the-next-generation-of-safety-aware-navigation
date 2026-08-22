'use strict';

/**
 * NEXORA — Risk & Safety Constants
 *
 * Single source of truth for all safety weights, risk thresholds,
 * and night-mode adjustments.
 *
 * Change values here; they propagate automatically throughout the app.
 * Do NOT duplicate these constants elsewhere in the codebase.
 */

// ─── Safety Factor Weights — Day Mode ────────────────────────────────────────
// All weights must sum to 1.0
const DAY_WEIGHTS = {
  lighting:     0.20,
  crowdDensity: 0.20,
  cctvCoverage: 0.15,
  crimeRisk:    0.30, // crimeRisk here means "crime safety" — higher = safer
  isolation:    0.15,
};

// ─── Safety Factor Weights — Night Mode ──────────────────────────────────────
// Night mode increases the importance of lighting, CCTV, and isolation.
const NIGHT_WEIGHTS = {
  lighting:     0.30,
  crowdDensity: 0.20,
  cctvCoverage: 0.20,
  crimeRisk:    0.20,
  isolation:    0.10,
};

// ─── Risk Level Thresholds ────────────────────────────────────────────────────
// safetyScore 0–100; higher = lower estimated risk
const RISK_THRESHOLDS = [
  { min: 80, max: 100, level: 'LOW' },
  { min: 60, max: 79,  level: 'MODERATE' },
  { min: 40, max: 59,  level: 'HIGH' },
  { min: 0,  max: 39,  level: 'VERY_HIGH' },
];

/**
 * Convert a numeric safety score (0–100) to a risk level string.
 * @param {number} score
 * @returns {'LOW' | 'MODERATE' | 'HIGH' | 'VERY_HIGH'}
 */
function classifyRisk(score) {
  const clamped = Math.max(0, Math.min(100, Math.round(score)));
  const threshold = RISK_THRESHOLDS.find(
    (t) => clamped >= t.min && clamped <= t.max
  );
  return threshold ? threshold.level : 'VERY_HIGH';
}

/**
 * Return the correct weight set based on night mode flag.
 * @param {boolean} nightMode
 * @returns {typeof DAY_WEIGHTS}
 */
function getWeights(nightMode) {
  return nightMode ? NIGHT_WEIGHTS : DAY_WEIGHTS;
}

module.exports = { DAY_WEIGHTS, NIGHT_WEIGHTS, RISK_THRESHOLDS, classifyRisk, getWeights };
