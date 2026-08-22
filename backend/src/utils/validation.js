'use strict';

/**
 * NEXORA — Request Validation Utility
 *
 * Validates the POST /api/routes/generate request body.
 * Returns a human-readable error string on failure, null on success.
 */

/**
 * @param {any} value
 * @param {number} min
 * @param {number} max
 * @returns {boolean}
 */
function isNumberInRange(value, min, max) {
  return typeof value === 'number' && isFinite(value) && value >= min && value <= max;
}

/**
 * Validate an incoming route generation request.
 *
 * @param {object} body  - Raw request body
 * @returns {string|null} - Error message string, or null if valid
 */
function validateRouteRequest(body) {
  if (!body || typeof body !== 'object') {
    return 'Request body is required.';
  }

  const { start, destination, preference, nightMode } = body;

  // ── start ──────────────────────────────────────────────────────────────────
  if (!start || typeof start !== 'object') {
    return 'Field "start" is required and must be an object with lat and lng.';
  }
  if (!isNumberInRange(start.lat, -90, 90)) {
    return 'Field "start.lat" must be a number between -90 and 90.';
  }
  if (!isNumberInRange(start.lng, -180, 180)) {
    return 'Field "start.lng" must be a number between -180 and 180.';
  }

  // ── destination ────────────────────────────────────────────────────────────
  if (!destination || typeof destination !== 'object') {
    return 'Field "destination" is required and must be an object with lat and lng.';
  }
  if (!isNumberInRange(destination.lat, -90, 90)) {
    return 'Field "destination.lat" must be a number between -90 and 90.';
  }
  if (!isNumberInRange(destination.lng, -180, 180)) {
    return 'Field "destination.lng" must be a number between -180 and 180.';
  }

  // ── same point check ───────────────────────────────────────────────────────
  if (start.lat === destination.lat && start.lng === destination.lng) {
    return 'Start and destination cannot be the same location.';
  }

  // ── preference ─────────────────────────────────────────────────────────────
  if (preference === undefined || preference === null) {
    return 'Field "preference" is required (number 0–100).';
  }
  if (!isNumberInRange(preference, 0, 100)) {
    return 'Field "preference" must be a number between 0 (speed) and 100 (safety).';
  }

  // ── nightMode ──────────────────────────────────────────────────────────────
  if (nightMode !== undefined && typeof nightMode !== 'boolean') {
    return 'Field "nightMode" must be a boolean (true or false).';
  }

  return null; // valid
}

module.exports = { validateRouteRequest };
