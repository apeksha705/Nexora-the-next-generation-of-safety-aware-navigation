'use strict';

/**
 * NEXORA — Mock Routing Service
 *
 * NOTE: This module returns SYNTHETIC routing data.
 * It is NOT real-world route data.
 * Use only when USE_MOCK_ROUTING=true or when the real routing provider
 * is unavailable during development / hackathon demo.
 *
 * Generates three geometrically distinct route alternatives between
 * any two coordinate pairs by interpolating slight path variations.
 */

/**
 * Linearly interpolate between two values.
 * @param {number} a
 * @param {number} b
 * @param {number} t  0–1
 */
function lerp(a, b, t) {
  return a + (b - a) * t;
}

/**
 * Build a GeoJSON LineString with `steps` points between start and end,
 * offset laterally by `perpOffset` degrees to simulate a different street path.
 *
 * @param {{ lat: number, lng: number }} start
 * @param {{ lat: number, lng: number }} end
 * @param {number} perpOffset  Lateral offset in degrees (tiny values ~0.002)
 * @param {number} steps       Number of interpolated points
 * @returns {{ type: string, coordinates: number[][] }}
 */
function buildGeometry(start, end, perpOffset, steps = 8) {
  const coords = [];

  // Direction vector
  const dLat = end.lat - start.lat;
  const dLng = end.lng - start.lng;

  // Perpendicular unit vector (rotate 90°)
  const len = Math.sqrt(dLat * dLat + dLng * dLng) || 1;
  const perpLat = (-dLng / len) * perpOffset;
  const perpLng = (dLat / len) * perpOffset;

  for (let i = 0; i <= steps; i++) {
    const t = i / steps;
    // Mid-point bulge using a sine curve for realism
    const bulge = Math.sin(Math.PI * t);
    const lat = lerp(start.lat, end.lat, t) + perpLat * bulge;
    const lng = lerp(start.lng, end.lng, t) + perpLng * bulge;
    // GeoJSON order: [longitude, latitude]
    coords.push([parseFloat(lng.toFixed(6)), parseFloat(lat.toFixed(6))]);
  }

  return { type: 'LineString', coordinates: coords };
}

/**
 * Haversine distance between two coordinate pairs (kilometres).
 */
function haversineKm(start, end) {
  const R = 6371;
  const dLat = ((end.lat - start.lat) * Math.PI) / 180;
  const dLng = ((end.lng - start.lng) * Math.PI) / 180;
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos((start.lat * Math.PI) / 180) *
      Math.cos((end.lat * Math.PI) / 180) *
      Math.sin(dLng / 2) ** 2;
  return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}

/**
 * Returns three synthetic route alternatives.
 * Each has slightly different distance, duration, and geometry.
 *
 * @param {{ lat: number, lng: number }} start
 * @param {{ lat: number, lng: number }} destination
 * @returns {Array<{ rawIndex: number, geometry: object, distance: number, duration: number }>}
 */
function getMockRoutes(start, destination) {
  const baseDist = haversineKm(start, destination);

  // Three alternatives: slight detour variations
  const variants = [
    { offsets: [0.002, 0.001], distMult: 1.22, durationMult: 1.28 }, // longer / safer path
    { offsets: [0.001, 0.0005], distMult: 1.10, durationMult: 1.12 }, // balanced middle path
    { offsets: [0.000, 0.000], distMult: 1.00, durationMult: 1.00 }, // straight / fastest path
  ];

  return variants.map((v, i) => {
    const distance = parseFloat((baseDist * v.distMult).toFixed(2));
    // Assume average urban speed ~20 km/h for walking+transit estimate
    const duration = Math.round((distance / 20) * 60 * v.durationMult);
    const geometry = buildGeometry(start, destination, v.offsets[0]);

    return {
      rawIndex: i,
      geometry,
      distance,     // km
      duration,     // minutes
    };
  });
}

module.exports = { getMockRoutes };
