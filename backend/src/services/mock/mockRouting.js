'use strict';

/**
 * NEXORA — Mock Routing Service
 *
 * Uses the public OSRM demo server to fetch REAL road-following geometry.
 * Falls back to straight-line interpolation only when OSRM is unreachable.
 *
 * OSRM route endpoint (no API key required):
 *   GET https://router.project-osrm.org/route/v1/foot/{lng,lat};{lng,lat}
 *       ?alternatives=3&geometries=geojson&overview=full&steps=false
 */

const axios = require('axios');

const OSRM_BASE = 'https://router.project-osrm.org/route/v1/foot';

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
 * Fetch up to 3 real road-following routes from the OSRM public demo server.
 * Returns internal route objects with GeoJSON LineString geometry.
 *
 * @param {{ lat: number, lng: number }} start
 * @param {{ lat: number, lng: number }} destination
 * @returns {Promise<Array>}
 */
async function fetchOSRMRoutes(start, destination) {
  const coords = `${start.lng},${start.lat};${destination.lng},${destination.lat}`;
  const url = `${OSRM_BASE}/${coords}`;

  const response = await axios.get(url, {
    params: {
      alternatives: 3,
      geometries: 'geojson',
      overview: 'full',
      steps: false,
    },
    timeout: 10000,
  });

  const routes = response.data.routes || [];
  if (routes.length === 0) throw new Error('OSRM returned no routes');

  return routes.map((route, i) => ({
    rawIndex: i,
    geometry: route.geometry, // already a GeoJSON LineString { type, coordinates: [[lng,lat],...] }
    distance: parseFloat((route.distance / 1000).toFixed(2)), // metres → km
    duration: Math.round(route.duration / 60),               // seconds → minutes
  }));
}

/**
 * Emergency straight-line fallback — used only when OSRM is completely unreachable.
 * Produces a single route directly between the two points.
 *
 * @param {{ lat: number, lng: number }} start
 * @param {{ lat: number, lng: number }} destination
 * @returns {Array}
 */
function straightLineFallback(start, destination) {
  console.warn('[NEXORA][MockRouting] OSRM unreachable — using straight-line fallback (not real roads).');
  const baseDist = haversineKm(start, destination);

  // Three parallel variants offset slightly so all three aren't identical
  const offsets = [0.0015, 0.0, -0.0015];
  return offsets.map((offset, i) => {
    // Build a simple 10-point line with a tiny perpendicular nudge at the midpoint
    const coords = [];
    for (let step = 0; step <= 10; step++) {
      const t = step / 10;
      const bulge = Math.sin(Math.PI * t) * offset;
      const dLat = destination.lat - start.lat;
      const dLng = destination.lng - start.lng;
      const len = Math.sqrt(dLat * dLat + dLng * dLng) || 1;
      const lat = start.lat + dLat * t + (-dLng / len) * bulge;
      const lng = start.lng + dLng * t + (dLat / len) * bulge;
      coords.push([parseFloat(lng.toFixed(6)), parseFloat(lat.toFixed(6))]);
    }
    const distMult = [1.2, 1.1, 1.0][i];
    return {
      rawIndex: i,
      geometry: { type: 'LineString', coordinates: coords },
      distance: parseFloat((baseDist * distMult).toFixed(2)),
      duration: Math.round((baseDist * distMult) / 5 * 60), // ~5 km/h walk
    };
  });
}

/**
 * Returns three road-following route alternatives via OSRM.
 * Gracefully degrades to a straight-line fallback if OSRM is unavailable.
 *
 * @param {{ lat: number, lng: number }} start
 * @param {{ lat: number, lng: number }} destination
 * @returns {Promise<Array<{ rawIndex: number, geometry: object, distance: number, duration: number }>>}
 */
async function getMockRoutes(start, destination) {
  try {
    const routes = await fetchOSRMRoutes(start, destination);
    console.log(`[NEXORA][MockRouting] OSRM returned ${routes.length} real road route(s).`);
    return routes;
  } catch (err) {
    console.error('[NEXORA][MockRouting] OSRM request failed:', err.message);
    return straightLineFallback(start, destination);
  }
}

module.exports = { getMockRoutes };
