'use strict';

const { Router } = require('express');
const routeController = require('../controllers/route.controller');

const router = Router();

// ─── Health ───────────────────────────────────────────────────────────────────
/**
 * GET /api/health
 * Lightweight liveness check — confirms the API is reachable.
 */
router.get('/health', routeController.health);

// ─── Routes ───────────────────────────────────────────────────────────────────
/**
 * POST /api/routes/generate
 * Core endpoint — generates safety-ranked route alternatives.
 *
 * Body: { start: { lat, lng }, destination: { lat, lng }, preference: 0–100, nightMode: bool }
 */
router.post('/routes/generate', routeController.generateRoutes);

module.exports = router;
