'use strict';

const routeService = require('../services/route.service');
const { validateRouteRequest } = require('../utils/validation');
const { createError } = require('../middleware/errorHandler');
const LOCATIONS = require('../data/locations');

// ─── Health ───────────────────────────────────────────────────────────────────
async function health(req, res) {
  res.status(200).json({
    success: true,
    status: 'healthy',
    timestamp: new Date().toISOString(),
  });
}

// ─── Locations ────────────────────────────────────────────────────────────────
async function getLocations(req, res) {
  const q = (req.query.q || '').toLowerCase().trim();

  const results = q
    ? LOCATIONS.filter(
        (loc) =>
          loc.name.toLowerCase().includes(q) ||
          loc.city.toLowerCase().includes(q) ||
          loc.state.toLowerCase().includes(q)
      )
    : LOCATIONS;

  res.status(200).json({ success: true, locations: results.slice(0, 20) });
}

// ─── Generate Routes ─────────────────────────────────────────────────────────
async function generateRoutes(req, res, next) {
  try {
    const validationError = validateRouteRequest(req.body);
    if (validationError) {
      return next(createError('INVALID_REQUEST', validationError, 422));
    }

    const { start, destination, preference, nightMode } = req.body;

    const routes = await routeService.generateRoutes({
      start,
      destination,
      preference,
      nightMode: Boolean(nightMode),
    });

    if (!routes || routes.length === 0) {
      return next(
        createError('ROUTE_NOT_FOUND', "We couldn't find a route between these locations.", 404)
      );
    }

    res.status(200).json({ success: true, routes });
  } catch (err) {
    if (err.code && err.status) return next(err);
    next(createError('INTERNAL_ERROR', 'An unexpected error occurred.', 500));
  }
}

module.exports = { health, getLocations, generateRoutes };
