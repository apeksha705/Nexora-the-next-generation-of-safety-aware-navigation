'use strict';

const routeService = require('../services/route.service');
const { validateRouteRequest } = require('../utils/validation');
const { createError } = require('../middleware/errorHandler');

// ─── Health ───────────────────────────────────────────────────────────────────

/**
 * GET /api/health
 */
async function health(req, res) {
  res.status(200).json({
    success: true,
    status: 'healthy',
    timestamp: new Date().toISOString(),
  });
}

// ─── Generate Routes ─────────────────────────────────────────────────────────

/**
 * POST /api/routes/generate
 *
 * Validates the request, delegates to routeService, and returns
 * safety-ranked route alternatives in the agreed API contract format.
 */
async function generateRoutes(req, res, next) {
  try {
    // 1. Validate
    const validationError = validateRouteRequest(req.body);
    if (validationError) {
      return next(createError('INVALID_REQUEST', validationError, 422));
    }

    const { start, destination, preference, nightMode } = req.body;

    // 2. Generate + rank routes via service layer
    const routes = await routeService.generateRoutes({
      start,
      destination,
      preference,
      nightMode: Boolean(nightMode),
    });

    if (!routes || routes.length === 0) {
      return next(
        createError(
          'ROUTE_NOT_FOUND',
          "We couldn't find a route between these locations.",
          404
        )
      );
    }

    // 3. Respond
    res.status(200).json({ success: true, routes });
  } catch (err) {
    // Pass structured errors through; wrap unexpected ones
    if (err.code && err.status) return next(err);
    next(createError('INTERNAL_ERROR', 'An unexpected error occurred.', 500));
  }
}

module.exports = { health, generateRoutes };
