'use strict';

/**
 * NEXORA — Gujarat Seed Data Script
 *
 * Sends real route-generation requests to the live backend API
 * for well-known Gujarat location pairs.
 *
 * Each request goes through the full pipeline:
 *   validate → routing → safety scoring → ranking → Supabase persistence
 *
 * Run: node database/seed.js
 * (Backend must be running on PORT 5000)
 *
 * NOTE: Safety factor values are SYNTHETIC/SIMULATED for the MVP.
 * Locations and coordinates are real Gujarat landmarks.
 */

const http = require('http');

const API_URL = 'http://localhost:5000/api/routes/generate';

// ─── Real Gujarat location pairs ─────────────────────────────────────────────
const GUJARAT_ROUTES = [
  // ── Ahmedabad ──────────────────────────────────────────────────────────────
  {
    label: 'Ahmedabad: ISRO → Sardar Patel Stadium',
    start:       { lat: 23.0330, lng: 72.5680, name: 'ISRO, Jodhpur Tekra' },
    destination: { lat: 23.0465, lng: 72.5568, name: 'Sardar Patel Stadium' },
    preference: 80, nightMode: false,
  },
  {
    label: 'Ahmedabad: Manek Chowk → Law Garden',
    start:       { lat: 23.0258, lng: 72.5873, name: 'Manek Chowk' },
    destination: { lat: 23.0340, lng: 72.5560, name: 'Law Garden' },
    preference: 60, nightMode: false,
  },
  {
    label: 'Ahmedabad: Kalupur Railway Station → Bhadra Fort',
    start:       { lat: 23.0280, lng: 72.5996, name: 'Kalupur Railway Station' },
    destination: { lat: 23.0232, lng: 72.5833, name: 'Bhadra Fort' },
    preference: 50, nightMode: false,
  },
  {
    label: 'Ahmedabad: SG Highway → Bodakdev',
    start:       { lat: 23.0423, lng: 72.5069, name: 'SG Highway Junction' },
    destination: { lat: 23.0530, lng: 72.5199, name: 'Bodakdev' },
    preference: 70, nightMode: false,
  },
  {
    label: 'Ahmedabad (Night): Ellis Bridge → Navrangpura',
    start:       { lat: 23.0225, lng: 72.5714, name: 'Ellis Bridge' },
    destination: { lat: 23.0395, lng: 72.5660, name: 'Navrangpura' },
    preference: 90, nightMode: true,
  },
  {
    label: 'Ahmedabad (Night): Satellite → Vastrapur Lake',
    start:       { lat: 23.0290, lng: 72.5150, name: 'Satellite Road' },
    destination: { lat: 23.0435, lng: 72.5270, name: 'Vastrapur Lake' },
    preference: 85, nightMode: true,
  },
  {
    label: 'Ahmedabad: Gujarat University → Paldi',
    start:       { lat: 23.0354, lng: 72.5453, name: 'Gujarat University' },
    destination: { lat: 23.0118, lng: 72.5600, name: 'Paldi' },
    preference: 40, nightMode: false,
  },
  {
    label: 'Ahmedabad: GIFT City → Gandhinagar Sector 11',
    start:       { lat: 23.1627, lng: 72.6801, name: 'GIFT City' },
    destination: { lat: 23.2156, lng: 72.6369, name: 'Gandhinagar Sector 11' },
    preference: 65, nightMode: false,
  },

  // ── Surat ──────────────────────────────────────────────────────────────────
  {
    label: 'Surat: Surat Railway Station → Textile Market',
    start:       { lat: 21.2062, lng: 72.8358, name: 'Surat Railway Station' },
    destination: { lat: 21.1980, lng: 72.8130, name: 'Ring Road Textile Market' },
    preference: 55, nightMode: false,
  },
  {
    label: 'Surat: Dumas Beach → Adajan',
    start:       { lat: 21.0947, lng: 72.7862, name: 'Dumas Beach' },
    destination: { lat: 21.1789, lng: 72.7927, name: 'Adajan' },
    preference: 75, nightMode: false,
  },
  {
    label: 'Surat (Night): Vesu → Pal Road',
    start:       { lat: 21.1540, lng: 72.7693, name: 'Vesu' },
    destination: { lat: 21.1710, lng: 72.7820, name: 'Pal Road' },
    preference: 90, nightMode: true,
  },

  // ── Vadodara ───────────────────────────────────────────────────────────────
  {
    label: 'Vadodara: Vadodara Railway Station → Laxmi Vilas Palace',
    start:       { lat: 22.3119, lng: 73.1866, name: 'Vadodara Railway Station' },
    destination: { lat: 22.2965, lng: 73.1967, name: 'Laxmi Vilas Palace' },
    preference: 70, nightMode: false,
  },
  {
    label: 'Vadodara: Alkapuri → Fatehgunj',
    start:       { lat: 22.3144, lng: 73.1816, name: 'Alkapuri' },
    destination: { lat: 22.3285, lng: 73.1780, name: 'Fatehgunj' },
    preference: 50, nightMode: false,
  },
  {
    label: 'Vadodara (Night): Manjalpur → Old Padra Road',
    start:       { lat: 22.2675, lng: 73.1943, name: 'Manjalpur' },
    destination: { lat: 22.2990, lng: 73.1750, name: 'Old Padra Road' },
    preference: 88, nightMode: true,
  },

  // ── Rajkot ─────────────────────────────────────────────────────────────────
  {
    label: 'Rajkot: Rajkot Railway Station → Race Course',
    start:       { lat: 22.3072, lng: 70.7990, name: 'Rajkot Railway Station' },
    destination: { lat: 22.2952, lng: 70.7829, name: 'Race Course Road' },
    preference: 60, nightMode: false,
  },
  {
    label: 'Rajkot: Aji Dam → Mavdi',
    start:       { lat: 22.3191, lng: 70.7694, name: 'Aji Dam' },
    destination: { lat: 22.2870, lng: 70.7560, name: 'Mavdi' },
    preference: 45, nightMode: false,
  },

  // ── Gandhinagar ────────────────────────────────────────────────────────────
  {
    label: 'Gandhinagar: Secretariat → Indroda Nature Park',
    start:       { lat: 23.2156, lng: 72.6369, name: 'Gandhinagar Secretariat' },
    destination: { lat: 23.1852, lng: 72.6523, name: 'Indroda Nature Park' },
    preference: 70, nightMode: false,
  },
  {
    label: 'Gandhinagar (Night): Sector 21 → Adalaj Stepwell',
    start:       { lat: 23.2197, lng: 72.6504, name: 'Gandhinagar Sector 21' },
    destination: { lat: 23.1678, lng: 72.5815, name: 'Adalaj Stepwell' },
    preference: 95, nightMode: true,
  },

  // ── Anand / Nadiad ─────────────────────────────────────────────────────────
  {
    label: 'Anand: Anand Railway Station → NDDB',
    start:       { lat: 22.5645, lng: 72.9289, name: 'Anand Railway Station' },
    destination: { lat: 22.5489, lng: 72.9452, name: 'NDDB Headquarters' },
    preference: 55, nightMode: false,
  },

  // ── Bhavnagar ──────────────────────────────────────────────────────────────
  {
    label: 'Bhavnagar: Bhavnagar Airport → Takhteshwar Temple',
    start:       { lat: 21.7522, lng: 72.1852, name: 'Bhavnagar Airport' },
    destination: { lat: 21.7644, lng: 72.1519, name: 'Takhteshwar Temple' },
    preference: 65, nightMode: false,
  },
];

// ─── HTTP helper ──────────────────────────────────────────────────────────────

function postRoute(payload) {
  return new Promise((resolve, reject) => {
    const body = JSON.stringify({
      start:       { lat: payload.start.lat,       lng: payload.start.lng },
      destination: { lat: payload.destination.lat, lng: payload.destination.lng },
      preference:  payload.preference,
      nightMode:   payload.nightMode,
    });

    const options = {
      hostname: 'localhost',
      port: 5000,
      path: '/api/routes/generate',
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Content-Length': Buffer.byteLength(body),
      },
    };

    const req = http.request(options, (res) => {
      let data = '';
      res.on('data', (chunk) => { data += chunk; });
      res.on('end', () => {
        try {
          const parsed = JSON.parse(data);
          resolve({ status: res.statusCode, data: parsed });
        } catch {
          reject(new Error('Invalid JSON response'));
        }
      });
    });

    req.on('error', reject);
    req.setTimeout(8000, () => { req.destroy(); reject(new Error('Request timeout')); });
    req.write(body);
    req.end();
  });
}

// ─── Seed runner ──────────────────────────────────────────────────────────────

async function seed() {
  console.log(`\n[NEXORA Seed] Seeding ${GUJARAT_ROUTES.length} Gujarat route pairs...\n`);
  console.log('[NEXORA Seed] NOTE: Safety data is SYNTHETIC — locations are real Gujarat landmarks.\n');

  let success = 0;
  let failed  = 0;

  for (let i = 0; i < GUJARAT_ROUTES.length; i++) {
    const route = GUJARAT_ROUTES[i];
    try {
      const result = await postRoute(route);

      if (result.status === 200 && result.data.success) {
        const routes = result.data.routes || [];
        const safest = routes.find((r) => r.category === 'safest');
        console.log(
          `[${i + 1}/${GUJARAT_ROUTES.length}] ✓  ${route.label}\n` +
          `           safest: ${safest?.safetyScore}/100 (${safest?.riskLevel}) | ` +
          `${safest?.duration}min | nightMode=${route.nightMode}\n`
        );
        success++;
      } else {
        console.error(`[${i + 1}/${GUJARAT_ROUTES.length}] ✗  ${route.label} — API error:`, result.data?.error?.message);
        failed++;
      }
    } catch (err) {
      console.error(`[${i + 1}/${GUJARAT_ROUTES.length}] ✗  ${route.label} — ${err.message}`);
      failed++;
    }

    // Small delay between requests to avoid overwhelming the API
    await new Promise((r) => setTimeout(r, 300));
  }

  console.log(`\n[NEXORA Seed] Done — ${success} succeeded, ${failed} failed.`);
  console.log(`[NEXORA Seed] Check Supabase: https://supabase.com/dashboard/project/qflevkcdatcvxsrzuwzl/editor\n`);
}

seed().catch((err) => {
  console.error('[NEXORA Seed] Fatal:', err.message);
  process.exit(1);
});
