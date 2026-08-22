'use strict';

/**
 * NEXORA — Database Setup Script
 * Runs the schema SQL against Supabase using the service-role key.
 * Execute once: node database/setup.js
 */

require('dotenv').config();
const { createClient } = require('@supabase/supabase-js');

const SUPABASE_URL = process.env.SUPABASE_URL;
const SUPABASE_SERVICE_ROLE_KEY = process.env.SUPABASE_SERVICE_ROLE_KEY;

if (!SUPABASE_URL || !SUPABASE_SERVICE_ROLE_KEY) {
  console.error('[Setup] Missing SUPABASE_URL or SUPABASE_SERVICE_ROLE_KEY in .env');
  process.exit(1);
}

const supabase = createClient(SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY, {
  auth: { persistSession: false, autoRefreshToken: false },
});

async function setup() {
  console.log('[Setup] Connecting to Supabase:', SUPABASE_URL);

  // Run each CREATE TABLE statement individually via rpc exec
  // Uses Supabase's built-in pg_query approach through the JS client
  const statements = [
    // pgcrypto for gen_random_uuid()
    `CREATE EXTENSION IF NOT EXISTS "pgcrypto"`,

    // routes table
    `CREATE TABLE IF NOT EXISTS routes (
      id               UUID             PRIMARY KEY DEFAULT gen_random_uuid(),
      start_lat        DOUBLE PRECISION NOT NULL,
      start_lng        DOUBLE PRECISION NOT NULL,
      destination_lat  DOUBLE PRECISION NOT NULL,
      destination_lng  DOUBLE PRECISION NOT NULL,
      distance         DOUBLE PRECISION NOT NULL,
      duration         INTEGER          NOT NULL,
      safety_score     INTEGER          NOT NULL CHECK (safety_score BETWEEN 0 AND 100),
      risk_level       TEXT             NOT NULL CHECK (risk_level IN ('LOW','MODERATE','HIGH','VERY_HIGH')),
      category         TEXT             NOT NULL CHECK (category IN ('safest','balanced','fastest')),
      preference       INTEGER          NOT NULL CHECK (preference BETWEEN 0 AND 100),
      night_mode       BOOLEAN          NOT NULL DEFAULT FALSE,
      geometry         JSONB            NOT NULL DEFAULT '{}',
      explanation      JSONB            NOT NULL DEFAULT '[]',
      created_at       TIMESTAMPTZ      NOT NULL DEFAULT NOW()
    )`,

    // indexes on routes
    `CREATE INDEX IF NOT EXISTS idx_routes_created_at ON routes (created_at DESC)`,
    `CREATE INDEX IF NOT EXISTS idx_routes_category   ON routes (category)`,
    `CREATE INDEX IF NOT EXISTS idx_routes_risk_level ON routes (risk_level)`,

    // route_factors table
    `CREATE TABLE IF NOT EXISTS route_factors (
      id            UUID        PRIMARY KEY DEFAULT gen_random_uuid(),
      route_id      UUID        NOT NULL REFERENCES routes (id) ON DELETE CASCADE,
      lighting      INTEGER     NOT NULL CHECK (lighting      BETWEEN 0 AND 100),
      crowd_density INTEGER     NOT NULL CHECK (crowd_density BETWEEN 0 AND 100),
      cctv_coverage INTEGER     NOT NULL CHECK (cctv_coverage BETWEEN 0 AND 100),
      crime_risk    INTEGER     NOT NULL CHECK (crime_risk    BETWEEN 0 AND 100),
      isolation     INTEGER     NOT NULL CHECK (isolation     BETWEEN 0 AND 100),
      created_at    TIMESTAMPTZ NOT NULL DEFAULT NOW()
    )`,

    `CREATE INDEX IF NOT EXISTS idx_route_factors_route_id ON route_factors (route_id)`,

    // route_requests table
    `CREATE TABLE IF NOT EXISTS route_requests (
      id               UUID             PRIMARY KEY DEFAULT gen_random_uuid(),
      start_lat        DOUBLE PRECISION NOT NULL,
      start_lng        DOUBLE PRECISION NOT NULL,
      destination_lat  DOUBLE PRECISION NOT NULL,
      destination_lng  DOUBLE PRECISION NOT NULL,
      preference       INTEGER          NOT NULL CHECK (preference BETWEEN 0 AND 100),
      night_mode       BOOLEAN          NOT NULL DEFAULT FALSE,
      created_at       TIMESTAMPTZ      NOT NULL DEFAULT NOW()
    )`,

    `CREATE INDEX IF NOT EXISTS idx_route_requests_created_at ON route_requests (created_at DESC)`,
  ];

  let allOk = true;

  for (const sql of statements) {
    const preview = sql.trim().split('\n')[0].substring(0, 60);
    try {
      const { error } = await supabase.rpc('exec_ddl', { sql_text: sql });
      if (error) {
        // exec_ddl RPC may not exist — fall through to direct approach
        throw error;
      }
      console.log(`[Setup] ✓ ${preview}`);
    } catch {
      // exec_ddl not available — this is expected on most Supabase projects
      // Mark as needing manual run
      console.log(`[Setup] ⚠ Cannot auto-run DDL via RPC: ${preview}`);
      allOk = false;
    }
  }

  if (!allOk) {
    console.log('\n[Setup] Supabase does not expose a DDL RPC by default.');
    console.log('[Setup] Please run the schema manually:\n');
    console.log('  1. Open: https://supabase.com/dashboard/project/qflevkcdatcvxsrzuwzl/sql/new');
    console.log('  2. Paste the contents of: database/schema.sql');
    console.log('  3. Click Run\n');
    console.log('[Setup] Verifying existing tables...\n');
    await verifyTables();
    return;
  }

  console.log('\n[Setup] All tables created successfully.');
  await verifyTables();
}

async function verifyTables() {
  const tables = ['routes', 'route_factors', 'route_requests'];

  for (const table of tables) {
    const { data, error } = await supabase.from(table).select('id').limit(1);
    if (error) {
      console.log(`[Setup] ✗ Table "${table}" — NOT FOUND (${error.message})`);
    } else {
      console.log(`[Setup] ✓ Table "${table}" — EXISTS`);
    }
  }
}

setup().catch((err) => {
  console.error('[Setup] Fatal error:', err.message);
  process.exit(1);
});
