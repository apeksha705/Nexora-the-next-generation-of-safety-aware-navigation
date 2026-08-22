-- ============================================================
-- NEXORA — Supabase / PostgreSQL Schema
-- Run this in the Supabase SQL Editor to initialise the database.
-- ============================================================

-- ── Enable UUID generation ───────────────────────────────────
CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- ============================================================
-- TABLE: routes
-- Stores every generated route alternative.
-- geometry is stored as JSONB (GeoJSON LineString) — no PostGIS required.
-- explanation is stored as JSONB array of strings.
-- ============================================================
CREATE TABLE IF NOT EXISTS routes (
  id               UUID          PRIMARY KEY DEFAULT gen_random_uuid(),

  -- Origin
  start_lat        DOUBLE PRECISION NOT NULL,
  start_lng        DOUBLE PRECISION NOT NULL,

  -- Destination
  destination_lat  DOUBLE PRECISION NOT NULL,
  destination_lng  DOUBLE PRECISION NOT NULL,

  -- Route metrics
  distance         DOUBLE PRECISION NOT NULL,  -- kilometres
  duration         INTEGER          NOT NULL,  -- minutes

  -- Safety
  safety_score     INTEGER          NOT NULL CHECK (safety_score BETWEEN 0 AND 100),
  risk_level       TEXT             NOT NULL CHECK (risk_level IN ('LOW', 'MODERATE', 'HIGH', 'VERY_HIGH')),

  -- Classification
  category         TEXT             NOT NULL CHECK (category IN ('safest', 'balanced', 'fastest')),

  -- Request context
  preference       INTEGER          NOT NULL CHECK (preference BETWEEN 0 AND 100),
  night_mode       BOOLEAN          NOT NULL DEFAULT FALSE,

  -- Route path — GeoJSON LineString: { "type": "LineString", "coordinates": [[lng, lat], ...] }
  geometry         JSONB            NOT NULL DEFAULT '{}',

  -- Human-readable explanation array: ["Better street lighting", ...]
  explanation      JSONB            NOT NULL DEFAULT '[]',

  created_at       TIMESTAMPTZ      NOT NULL DEFAULT NOW()
);

-- ── Indexes on routes ────────────────────────────────────────
CREATE INDEX IF NOT EXISTS idx_routes_created_at  ON routes (created_at DESC);
CREATE INDEX IF NOT EXISTS idx_routes_category    ON routes (category);
CREATE INDEX IF NOT EXISTS idx_routes_risk_level  ON routes (risk_level);

-- ============================================================
-- TABLE: route_factors
-- Stores the individual safety-factor scores for each route.
-- All factor scores are normalised 0–100.
--
-- IMPORTANT — factor semantics:
--   lighting       : 0 = no lighting,        100 = excellent lighting
--   crowd_density  : 0 = deserted,            100 = busy / well-populated
--   cctv_coverage  : 0 = no coverage,         100 = full coverage
--   crime_risk     : 0 = very high crime risk, 100 = very low crime risk
--                    (higher = safer — this is "crime safety", not raw crime count)
--   isolation      : 0 = highly isolated,      100 = not isolated at all
-- ============================================================
CREATE TABLE IF NOT EXISTS route_factors (
  id             UUID          PRIMARY KEY DEFAULT gen_random_uuid(),
  route_id       UUID          NOT NULL REFERENCES routes (id) ON DELETE CASCADE,

  lighting       INTEGER       NOT NULL CHECK (lighting       BETWEEN 0 AND 100),
  crowd_density  INTEGER       NOT NULL CHECK (crowd_density  BETWEEN 0 AND 100),
  cctv_coverage  INTEGER       NOT NULL CHECK (cctv_coverage  BETWEEN 0 AND 100),
  crime_risk     INTEGER       NOT NULL CHECK (crime_risk     BETWEEN 0 AND 100),
  isolation      INTEGER       NOT NULL CHECK (isolation      BETWEEN 0 AND 100),

  created_at     TIMESTAMPTZ   NOT NULL DEFAULT NOW()
);

-- ── Index on route_factors ───────────────────────────────────
CREATE INDEX IF NOT EXISTS idx_route_factors_route_id ON route_factors (route_id);

-- ============================================================
-- TABLE: route_requests  (optional — request history / analytics)
-- Stores the raw incoming request for audit / future ML use.
-- ============================================================
CREATE TABLE IF NOT EXISTS route_requests (
  id               UUID          PRIMARY KEY DEFAULT gen_random_uuid(),

  start_lat        DOUBLE PRECISION NOT NULL,
  start_lng        DOUBLE PRECISION NOT NULL,
  destination_lat  DOUBLE PRECISION NOT NULL,
  destination_lng  DOUBLE PRECISION NOT NULL,

  preference       INTEGER          NOT NULL CHECK (preference BETWEEN 0 AND 100),
  night_mode       BOOLEAN          NOT NULL DEFAULT FALSE,

  created_at       TIMESTAMPTZ      NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_route_requests_created_at ON route_requests (created_at DESC);

-- ============================================================
-- END OF SCHEMA
-- ============================================================
