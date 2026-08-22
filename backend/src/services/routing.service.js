'use strict';

/**
 * NEXORA — Routing Service
 */

const axios = require('axios');
const { getMockRoutes } = require('./mock/mockRouting');

const USE_MOCK = process.env.USE_MOCK_ROUTING === 'true';
const ORS_BASE_URL = process.env.ROUTING_API_URL || 'https://api.openrouteservice.org';
const ORS_API_KEY = process.env.ROUTING_API_KEY || '';

const METRES_TO_KM = 0.001;
const SECONDS_TO_MINUTES = 1 / 60;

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
    coords.push([lng / 1e5, lat / 1e5]);
  }
  return coords;
}

function normaliseGeometry(geometry) {
  if (!geometry) return { type: 'LineString', coordinates: [] };
  if (geometry.type === 'LineString' && Array.isArray(geometry.coordinates)) return geometry;
  if (Array.isArray(geometry)) return { type: 'LineString', coordinates: geometry };
  return { type: 'LineString', coordinates: [] };
}

async function fetchFromORS(start, destination) {
  const url = `${ORS_BASE_URL}/v2/directions/foot-walking`;
  const body = {
    coordinates: [[start.lng, start.lat], [destination.lng, destination.lat]],
    alternative_routes: { target_count: 3, weight_factor: 1.6, share_factor: 0.6 },
    geometry: true,
    geometry_simplify: false,
    instructions: false,
  };
  const response = await axios.post(url, body, {
    headers: { Authorization: ORS_API_KEY, 'Content-Type': 'application/json' },
    timeout: 15000,
  });
  const routes = response.data.routes || [];
  return routes.map((route, i) => {
    const summary = route.summary || {};
    const distance = parseFloat((summary.distance * METRES_TO_KM).toFixed(2));
    const duration = Math.round(summary.duration * SECONDS_TO_MINUTES);
    let geometry = { type: 'LineString', coordinates: [] };
    if (route.geometry && typeof route.geometry === 'string') {
      geometry = { type: 'LineString', coordinates: decodePolyline(route.geometry) };
    } else if (route.geometry && route.geometry.coordinates) {
      geometry = route.geometry;
    }
    return { rawIndex: i, geometry, distance, duration };
  });
}

async function getRouteAlternatives(start, destination) {
  if (USE_MOCK || !ORS_API_KEY) {
    if (!ORS_API_KEY && !USE_MOCK) {
      console.warn('[NEXORA][Routing] ROUTING_API_KEY not set — falling back to OSRM-based routing.');
    }
    const routes = await getMockRoutes(start, destination);
    return routes.map((r) => ({ ...r, geometry: normaliseGeometry(r.geometry) }));
  }
  try {
    const routes = await fetchFromORS(start, destination);
    if (routes.length === 0) {
      const fallback = await getMockRoutes(start, destination);
      return fallback.map((r) => ({ ...r, geometry: normaliseGeometry(r.geometry) }));
    }
    return routes.map((r) => ({ ...r, geometry: normaliseGeometry(r.geometry) }));
  } catch (err) {
    console.error('[NEXORA][Routing] ORS request failed:', err.message);
    const fallback = await getMockRoutes(start, destination);
    return fallback.map((r) => ({ ...r, geometry: normaliseGeometry(r.geometry) }));
  }
}

module.exports = { getRouteAlternatives };
