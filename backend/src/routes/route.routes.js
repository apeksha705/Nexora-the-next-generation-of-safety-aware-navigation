'use strict';

const { Router } = require('express');
const routeController = require('../controllers/route.controller');

const router = Router();

// ─── Health ───────────────────────────────────────────────────────────────────
router.get('/health', routeController.health);

// ─── Locations ────────────────────────────────────────────────────────────────
/**
 * GET /api/locations?q=search_term
 * Returns location suggestions from the curated directory.
 * Optional ?q= parameter filters by name/city.
 */
router.get('/locations', routeController.getLocations);

// ─── Routes ───────────────────────────────────────────────────────────────────
router.post('/routes/generate', routeController.generateRoutes);

module.exports = router;
