'use strict';

/**
 * NEXORA — Persistence Service
 *
 * Handles all Supabase writes.
 * Called asynchronously AFTER the route response is returned to the client.
 * A failure here must NEVER break a successfully generated route response.
 */

const supabase = require('../config/supabase');

/**
 * Persist generated routes and their safety factors to Supabase.
 *
 * Writes to:
 *   - routes         (one row per route alternative)
 *   - route_factors  (one row per route, linked by route_id)
 *   - route_requests (one row for the originating request)
 *
 * @param {Array}  apiRoutes  The final route objects from route.service
 * @param {{
 *   start:       { lat: number, lng: number },
 *   destination: { lat: number, lng: number },
 *   preference:  number,
 *   nightMode:   boolean
 * }} requestParams
 */
async function persistRoutes(apiRoutes, requestParams) {
  if (!supabase) {
    // Supabase credentials not configured — skip silently
    return;
  }

  const { start, destination, preference, nightMode } = requestParams;

  try {
    // ── 1. Persist the originating request ───────────────────────────────────
    const { error: reqError } = await supabase.from('route_requests').insert({
      start_lat:       start.lat,
      start_lng:       start.lng,
      destination_lat: destination.lat,
      destination_lng: destination.lng,
      preference,
      night_mode: nightMode,
    });

    if (reqError) {
      console.error('[NEXORA][Persistence] Failed to save route_request:', reqError.message);
    }

    // ── 2. Persist each route + its factors ──────────────────────────────────
    for (const route of apiRoutes) {
      // Insert route row
      const { error: routeError } = await supabase.from('routes').insert({
        id:              route.id,
        start_lat:       start.lat,
        start_lng:       start.lng,
        destination_lat: destination.lat,
        destination_lng: destination.lng,
        distance:        route.distance,
        duration:        route.duration,
        safety_score:    route.safetyScore,
        risk_level:      route.riskLevel,
        category:        route.category,
        preference,
        night_mode:      nightMode,
        geometry:        route.geometry,
        explanation:     route.explanation,
      });

      if (routeError) {
        console.error(
          `[NEXORA][Persistence] Failed to save route ${route.id}:`,
          routeError.message
        );
        continue; // skip factors if route insert failed
      }

      // Insert route_factors row
      const { error: factorsError } = await supabase.from('route_factors').insert({
        route_id:      route.id,
        lighting:      route.factors.lighting,
        crowd_density: route.factors.crowdDensity,
        cctv_coverage: route.factors.cctvCoverage,
        crime_risk:    route.factors.crimeRisk,
        isolation:     route.factors.isolation,
      });

      if (factorsError) {
        console.error(
          `[NEXORA][Persistence] Failed to save route_factors for ${route.id}:`,
          factorsError.message
        );
      }
    }
  } catch (err) {
    // Catch-all — never allow persistence errors to surface to the client
    console.error('[NEXORA][Persistence] Unexpected error:', err.message);
  }
}

module.exports = { persistRoutes };
