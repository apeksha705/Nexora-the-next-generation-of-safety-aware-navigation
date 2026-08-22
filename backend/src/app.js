'use strict';

const express = require('express');
const cors = require('cors');

const routeRoutes = require('./routes/route.routes');
const { notFound, errorHandler } = require('./middleware/errorHandler');

const app = express();

// ─── CORS ────────────────────────────────────────────────────────────────────
// FRONTEND_URL can be a comma-separated list for multiple allowed origins
// e.g. FRONTEND_URL=http://localhost:5173,https://nexora.vercel.app
const allowedOrigins = (process.env.FRONTEND_URL || 'http://localhost:5173')
  .split(',')
  .map((o) => o.trim())
  .filter(Boolean);

app.use(
  cors({
    origin: (origin, callback) => {
      // Allow requests with no origin (e.g. curl, Postman, server-to-server)
      if (!origin) return callback(null, true);
      if (allowedOrigins.includes(origin)) return callback(null, true);
      callback(new Error(`CORS: origin ${origin} is not allowed`));
    },
    methods: ['GET', 'POST', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization'],
  })
);

// ─── BODY PARSING ────────────────────────────────────────────────────────────
app.use(express.json({ limit: '1mb' }));
app.use(express.urlencoded({ extended: false }));

// ─── ROUTES ──────────────────────────────────────────────────────────────────
app.use('/api', routeRoutes);

// ─── 404 + GLOBAL ERROR HANDLER ──────────────────────────────────────────────
app.use(notFound);
app.use(errorHandler);

module.exports = app;
