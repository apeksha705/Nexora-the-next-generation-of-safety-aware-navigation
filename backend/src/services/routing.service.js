'use strict';

/**
 * NEXORA — Routing Service
 *
 * Responsibilities:
 *  1. Accept start + destination coordinates.
 *  2. Fetch route alternatives from OpenRouteService (ORS) when available.
 *  3. Normalise the ORS response into a common internal shape.
 *  4. Fall back to mock routing when USE_MOCK_ROUTING=true or ORS is unreachable.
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

const METRES_TO_KM = 0.001;
const SECONDS_TO_MINUTES = 1 / 60;

/**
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
}

/**
 * Fetch up to three route alternatives from OpenRouteService.
 *
 * ORS endpoint: POST /v2/directions/driving-car
 * Docs: https://openrouteservice.org/dev/#/api-docs/v2/directions/{profile}/post
 *
 * @param {{ lat: number, lng: number }} start
 * @param {{ lat: number, lng: number }} destination
 * @returns {Promise<Array>}  Normalised internal route objects
 */
async function fetchFromORS(start, destination) {
  const url = `${ORS_BASE_URL}/v2/directions/foot-walking`;

  // ORS expects coordinates as [longitude, latitude]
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

    // ORS returns geometry as encoded polyline string by default.
    // Decode it into GeoJSON LineString coordinates [[lng,lat],...]
    let geometry = { type: 'LineString', coordinates: [] };
    if (route.geometry && typeof route.geometry === 'string') {
      geometry = { type: 'LineString', coordinates: decodePolyline(route.geometry) };
    } else if (route.geometry && route.geometry.coordinates) {
      geometry = route.geometry;
    }

    return { rawIndex: i, geometry, distance, duration };
  });
}

/**
 * Get route alternatives between two points.
 * Automatically uses mock data when:
 *  - USE_MOCK_ROUTING=true, OR
 *  - ROUTING_API_KEY is not set, OR
 *  - ORS request fails (graceful fallback with a warning log)
 *
 * @param {{ lat: number, lng: number }} start
 * @param {{ lat: number, lng: number }} destination
 * @returns {Promise<Array>}  Array of normalised internal route objects
 */
async function getRouteAlternatives(start, destination) {
  if (USE_MOCK || !ORS_API_KEY) {
    if (!ORS_API_KEY && !USE_MOCK) {
      console.warn(
        '[NEXORA][Routing] ROUTING_API_KEY not set — falling back to mock routing. ' +
        'Set USE_MOCK_ROUTING=true to suppress this warning.'
      );
    }
    return getMockRoutes(start, destination);
  }

  try {
    const routes = await fetchFromORS(start, destination);
    if (routes.length === 0) {
      console.warn('[NEXORA][Routing] ORS returned no routes — falling back to mock.');
      return getMockRoutes(start, destination);
    }
    return routes;
  } catch (err) {
    console.error('[NEXORA][Routing] ORS request failed:', err.message);
    console.warn('[NEXORA][Routing] Falling back to mock routing data (synthetic — not real).');
    return getMockRoutes(start, destination);
  }
}

module.exports = { getRouteAlternatives };
