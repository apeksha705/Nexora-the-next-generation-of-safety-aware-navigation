'use strict';

const { createClient } = require('@supabase/supabase-js');

const SUPABASE_URL = process.env.SUPABASE_URL;
const SUPABASE_SERVICE_ROLE_KEY = process.env.SUPABASE_SERVICE_ROLE_KEY;

if (!SUPABASE_URL || !SUPABASE_SERVICE_ROLE_KEY) {
  console.warn(
    '[NEXORA][Supabase] WARNING: SUPABASE_URL or SUPABASE_SERVICE_ROLE_KEY is not set. ' +
    'Database persistence will be unavailable. Set these in your .env file.'
  );
}

/**
 * Centralised Supabase client — service-role key, backend only.
 * All other modules import this instance; never create a second client.
 *
 * Will be null when credentials are missing so that callers can
 * gracefully degrade instead of crashing.
 */
const supabase =
  SUPABASE_URL && SUPABASE_SERVICE_ROLE_KEY
    ? createClient(SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY, {
        auth: {
          // Service-role client — skip user session management
          persistSession: false,
          autoRefreshToken: false,
        },
      })
    : null;

module.exports = supabase;
