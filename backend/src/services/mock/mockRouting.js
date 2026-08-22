'use strict';

/**
 * NEXORA — Mock Routing Service
 *
 * Fetches 3 genuinely DIFFERENT road-following routes by querying three
 * OSRM profiles in parallel (no API key required):
 *   foot    → safest   (pedestrian paths, avoids fast roads)
 *   bike    → balanced (cycle lanes, quieter streets)
 *   driving → fastest  (direct road network)
 *
 * Falls back to straight-line geometry only when OSRM is unreachable.
 */

const axios = require('axios');

const OSRM_BASE = 'https://router.project-osrm.org/route/v1';

// ─── Haversine ────────────────────────────────────────────────────────────────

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

// ─── OSRM fetch (single profile) ─────────────────────────────────────────────

/**
 * Fetch one route from OSRM for the given profile.
 * @param {'foot'|'bike'|'driving'} profile
 */
async function fetchOSRMProfile(profile, start, destination) {
  const coords = `${start.lng},${start.lat};${destination.lng},${destination.lat}`;
  const url = `${OSRM_BASE}/${profile}/${coords}`;

  const response = await axios.get(url, {
    params: { geometries: 'geojson', overview: 'full', steps: false },
    timeout: 10000,
  });

  const routes = response.data.routes || [];
  if (routes.length === 0) throw new Error(`OSRM ${profile} returned no routes`);

  const r = routes[0];
  return {
    geometry: { type: 'LineString', coordinates: r.geometry.coordinates }, // [[lng,lat],...]
    distance: parseFloat((r.distance / 1000).toFixed(2)), // metres → km
    duration: Math.round(r.duration / 60),                // seconds → min
  };
}

/**
 * Fetch 3 distinct routes by querying foot, bike, and driving profiles in parallel.
 */
async function fetchOSRMRoutes(start, destination) {
  const [foot, bike, driving] = await Promise.all([
    fetchOSRMProfile('foot',    start, destination),
    fetchOSRMProfile('bike',    start, destination),
    fetchOSRMProfile('driving', start, destination),
  ]);
  return [
    { rawIndex: 0, ...foot    },
    { rawIndex: 1, ...bike    },
    { rawIndex: 2, ...driving },
  ];
}

// ─── Straight-line fallback ───────────────────────────────────────────────────

/**
 * Used only when OSRM is completely unreachable.
 * Produces 3 routes with a perpendicular offset so they look distinct.
 */
function straightLineFallback(start, destination) {
  console.warn('[NEXORA][MockRouting] OSRM unreachable — using straight-line fallback (not real roads).');
  const baseDist = haversineKm(start, destination);
  const offsets = [0.0015, 0.0, -0.0015];

  return offsets.map((offset, i) => {
    const dLat = destination.lat - start.lat;
    const dLng = destination.lng - start.lng;
    const len = Math.sqrt(dLat * dLat + dLng * dLng) || 1;
    const coords = [];
    for (let step = 0; step <= 10; step++) {
      const t = step / 10;
      const bulge = Math.sin(Math.PI * t) * offset;
      const lat = start.lat + dLat * t + (-dLng / len) * bulge;
      const lng = start.lng + dLng * t + (dLat / len) * bulge;
      coords.push([parseFloat(lng.toFixed(6)), parseFloat(lat.toFixed(6))]);
    }
    const distMult = [1.2, 1.1, 1.0][i];
    return {
      rawIndex: i,
      geometry: { type: 'LineString', coordinates: coords },
      distance: parseFloat((baseDist * distMult).toFixed(2)),
      duration: Math.round((baseDist * distMult) / 5 * 60),
    };
  });
}

// ─── Public API ───────────────────────────────────────────────────────────────

/**
 * Returns 3 road-following route alternatives via OSRM (foot / bike / driving).
 * Gracefully degrades to straight-line fallback if OSRM is unavailable.
 */
async function getMockRoutes(start, destination) {
  try {
    const routes = await fetchOSRMRoutes(start, destination);
    console.log(`[NEXORA][MockRouting] OSRM returned ${routes.length} distinct road route(s).`);
    return routes;
  } catch (err) {
    console.error('[NEXORA][MockRouting] OSRM request failed:', err.message);
    return straightLineFallback(start, destination);
  }
}

module.exports = { getMockRoutes };
