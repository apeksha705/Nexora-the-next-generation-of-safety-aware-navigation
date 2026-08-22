'use strict';

/**
 * NEXORA — Routing Service
 *
 * Responsibilities:
 *  1. Accept start + destination coordinates.
 *  2. Fetch real street/highway foot routing from OSRM (Open Source Routing Machine) or ORS.
 *  3. Normalise response into a common internal shape with exact road GeoJSON polylines.
 *  4. Fall back to mock routing when USE_MOCK_ROUTING=true or routing APIs are unreachable.
 *
 * Internal route shape (used only inside the backend):
 * {
 *   rawIndex  : number          -- 0, 1, 2 (original ordering from provider)
 *   geometry  : GeoJSON LineString
 *   distance  : number          -- kilometres
 *   duration  : number          -- minutes
 * }
 */

const axios = require('axios');
const { getMockRoutes } = require('./mock/mockRouting');

const USE_MOCK = process.env.USE_MOCK_ROUTING === 'true';
const ORS_BASE_URL = process.env.ROUTING_API_URL || 'https://api.openrouteservice.org';
const ORS_API_KEY = process.env.ROUTING_API_KEY || '';
const OSRM_BASE_URL = process.env.OSRM_BASE_URL || 'https://router.project-osrm.org';

<<<<<<< HEAD
// Distance and duration conversion constants
=======
>>>>>>> f8afbbd707b0cbd9d5218dcfda32fea037a32892
const METRES_TO_KM = 0.001;
const SECONDS_TO_MINUTES = 1 / 60;

/**
<<<<<<< HEAD
 * Fetch real foot/pedestrian route alternatives from OSRM (Open Source Routing Machine).
 * OSRM returns GeoJSON coordinates snapped strictly to OpenStreetMap roads, highways, and footpaths.
 *
 * @param {{ lat: number, lng: number }} start
 * @param {{ lat: number, lng: number }} destination
 * @returns {Promise<Array>}  Normalised internal route objects
 */
async function fetchFromOSRM(start, destination) {
  const headers = { 'User-Agent': 'Nexora-Safety-Navigation/1.0 (OpenSource Safety Router)' };
  const directUrl = `${OSRM_BASE_URL}/route/v1/foot/${start.lng},${start.lat};${destination.lng},${destination.lat}?overview=full&geometries=geojson&alternatives=true`;
  const response = await axios.get(directUrl, { headers, timeout: 8000 });

  let rawRoutes = response.data && response.data.routes ? response.data.routes : [];
  const results = [];

  for (let i = 0; i < rawRoutes.length; i++) {
    const route = rawRoutes[i];
    results.push({
      rawIndex: i,
      geometry: route.geometry || { type: 'LineString', coordinates: [] },
      distance: parseFloat((route.distance * METRES_TO_KM).toFixed(2)),
      duration: Math.max(1, Math.round(route.duration * SECONDS_TO_MINUTES)),
    });
  }

  // If OSRM returned fewer than 3 alternative routes, fetch additional road routes via intermediate waypoints
  if (results.length < 3) {
    const midLat = (start.lat + destination.lat) / 2;
    const midLng = (start.lng + destination.lng) / 2;
    const dLat = destination.lat - start.lat;
    const dLng = destination.lng - start.lng;
    const len = Math.sqrt(dLat * dLat + dLng * dLng) || 1;

    // Perpendicular offsets (~400m and ~700m) to force routing via adjacent streets/highways
    const offsets = [0.004, -0.005, 0.008, -0.008];

    for (const offset of offsets) {
      if (results.length >= 3) break;

      const wpLat = midLat + (-dLng / len) * offset;
      const wpLng = midLng + (dLat / len) * offset;

      try {
        const wpUrl = `${OSRM_BASE_URL}/route/v1/foot/${start.lng},${start.lat};${wpLng.toFixed(6)},${wpLat.toFixed(6)};${destination.lng},${destination.lat}?overview=full&geometries=geojson`;
        const wpRes = await axios.get(wpUrl, { headers, timeout: 5000 });

        if (wpRes.data && wpRes.data.routes && wpRes.data.routes[0]) {
          const route = wpRes.data.routes[0];
          results.push({
            rawIndex: results.length,
            geometry: route.geometry || { type: 'LineString', coordinates: [] },
            distance: parseFloat((route.distance * METRES_TO_KM).toFixed(2)),
            duration: Math.max(1, Math.round(route.duration * SECONDS_TO_MINUTES)),
          });
        }
      } catch (e) {
        // Ignore single waypoint failure
      }
    }
  }

  return results.slice(0, 3);
=======
 * Decode ORS encoded polyline to [[lng, lat], ...] array.
 * ORS uses precision 5 encoding.
 */
function decodePolyline(encoded) {
  const coords = [];
  let index = 0, lat = 0, lng = 0;
  while (index < encoded.length) {
    let b, shift = 0, result = 0;
    do { b = encoded.charCodeAt(index++) - 63; result |= (b & 0x1f) << shift; shift += 5; } while (b >= 0x20);
    lat += (result & 1) ? ~(result >> 1) : result >> 1;
    shift = 0; result = 0;
    do { b = encoded.charCodeAt(index++) - 63; result |= (b & 0x1f) << shift; shift += 5; } while (b >= 0x20);
    lng += (result & 1) ? ~(result >> 1) : result >> 1;
    coords.push([lng / 1e5, lat / 1e5]); // [lng, lat] for GeoJSON
  }
  return coords;
>>>>>>> f8afbbd707b0cbd9d5218dcfda32fea037a32892
}

/**
 * Fetch up to three route alternatives from OpenRouteService.
 *
 * ORS endpoint: POST /v2/directions/foot-walking
 *
 * @param {{ lat: number, lng: number }} start
 * @param {{ lat: number, lng: number }} destination
 * @returns {Promise<Array>}  Normalised internal route objects
 */
async function fetchFromORS(start, destination) {
  const url = `${ORS_BASE_URL}/v2/directions/foot-walking`;

  const body = {
    coordinates: [
      [start.lng, start.lat],
      [destination.lng, destination.lat],
    ],
    alternative_routes: {
      target_count: 3,
      weight_factor: 1.6,
      share_factor: 0.6,
    },
    geometry: true,
    geometry_simplify: false,
    instructions: false,
  };

  const response = await axios.post(url, body, {
    headers: {
      Authorization: ORS_API_KEY,
      'Content-Type': 'application/json',
    },
    timeout: 15000,
  });

  const routes = response.data.routes || [];

  return routes.map((route, i) => {
    const summary = route.summary || {};
    const distance = parseFloat((summary.distance * METRES_TO_KM).toFixed(2));
    const duration = Math.round(summary.duration * SECONDS_TO_MINUTES);
<<<<<<< HEAD
    const geometry = route.geometry || { type: 'LineString', coordinates: [] };
=======

    // ORS returns geometry as encoded polyline string by default.
    // Decode it into GeoJSON LineString coordinates [[lng,lat],...]
    let geometry = { type: 'LineString', coordinates: [] };
    if (route.geometry && typeof route.geometry === 'string') {
      geometry = { type: 'LineString', coordinates: decodePolyline(route.geometry) };
    } else if (route.geometry && route.geometry.coordinates) {
      geometry = route.geometry;
    }
>>>>>>> f8afbbd707b0cbd9d5218dcfda32fea037a32892

    return { rawIndex: i, geometry, distance, duration };
  });
}

/**
 * Ensure a geometry value is a valid GeoJSON LineString object.
 * Accepts either an existing GeoJSON object or a raw coordinates array.
 *
 * @param {object|Array} geometry
 * @returns {{ type: string, coordinates: number[][] }}
 */
function normaliseGeometry(geometry) {
  if (!geometry) return { type: 'LineString', coordinates: [] };
  // Already a GeoJSON object
  if (geometry.type === 'LineString' && Array.isArray(geometry.coordinates)) {
    return geometry;
  }
  // Raw array of [lng, lat] pairs
  if (Array.isArray(geometry)) {
    return { type: 'LineString', coordinates: geometry };
  }
  return { type: 'LineString', coordinates: [] };
}

/**
 * Get route alternatives between two points.
<<<<<<< HEAD
 * Priority order:
 *  1. OpenRouteService (if ROUTING_API_KEY is configured and not forced mock)
 *  2. OSRM Foot API (free, open source real road/street router, no key required)
 *  3. Mock routing (synthetic fallback if all network APIs fail)
=======
 * Automatically uses OSRM-backed mock data when:
 *  - USE_MOCK_ROUTING=true, OR
 *  - ROUTING_API_KEY is not set, OR
 *  - ORS request fails (graceful fallback)
 *
 * All returned routes are guaranteed to have a valid GeoJSON LineString geometry.
>>>>>>> f8afbbd707b0cbd9d5218dcfda32fea037a32892
 *
 * @param {{ lat: number, lng: number }} start
 * @param {{ lat: number, lng: number }} destination
 * @returns {Promise<Array>}  Array of normalised internal route objects
 */
async function getRouteAlternatives(start, destination) {
<<<<<<< HEAD
  if (USE_MOCK) {
    return getMockRoutes(start, destination);
  }

  // 1. Try ORS if API key is provided
  if (ORS_API_KEY) {
    try {
      const routes = await fetchFromORS(start, destination);
      if (routes && routes.length > 0) {
        return routes;
      }
    } catch (err) {
      console.warn('[NEXORA][Routing] ORS failed, falling back to OSRM:', err.message);
    }
=======
  if (USE_MOCK || !ORS_API_KEY) {
    if (!ORS_API_KEY && !USE_MOCK) {
      console.warn(
        '[NEXORA][Routing] ROUTING_API_KEY not set — falling back to OSRM-based routing. ' +
        'Set USE_MOCK_ROUTING=true to suppress this warning.'
      );
    }
    const routes = await getMockRoutes(start, destination);
    return routes.map((r) => ({ ...r, geometry: normaliseGeometry(r.geometry) }));
  }

  try {
    const routes = await fetchFromORS(start, destination);
    if (routes.length === 0) {
      console.warn('[NEXORA][Routing] ORS returned no routes — falling back to OSRM.');
      const fallback = await getMockRoutes(start, destination);
      return fallback.map((r) => ({ ...r, geometry: normaliseGeometry(r.geometry) }));
    }
    return routes.map((r) => ({ ...r, geometry: normaliseGeometry(r.geometry) }));
  } catch (err) {
    console.error('[NEXORA][Routing] ORS request failed:', err.message);
    console.warn('[NEXORA][Routing] Falling back to OSRM road routing.');
    const fallback = await getMockRoutes(start, destination);
    return fallback.map((r) => ({ ...r, geometry: normaliseGeometry(r.geometry) }));
>>>>>>> f8afbbd707b0cbd9d5218dcfda32fea037a32892
  }

  // 2. Try OSRM (free, exact street & highway routes, zero API key needed)
  try {
    const osrmRoutes = await fetchFromOSRM(start, destination);
    if (osrmRoutes && osrmRoutes.length > 0) {
      return osrmRoutes;
    }
  } catch (err) {
    console.warn('[NEXORA][Routing] OSRM request failed:', err.message);
  }

  // 3. Fallback to mock routing data if network is completely unreachable
  console.warn('[NEXORA][Routing] Falling back to mock routing data.');
  return getMockRoutes(start, destination);
}

module.exports = { getRouteAlternatives };

