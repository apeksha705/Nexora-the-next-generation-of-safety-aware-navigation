'use strict';

/**
 * NEXORA — Madhya Pradesh Seed Data Script
 *
 * Sends real route-generation requests to the live backend API
 * for well-known Madhya Pradesh location pairs.
 *
 * Run: node database/seed-mp.js
 * (Backend must be running on PORT 5000)
 *
 * NOTE: Safety factor values are SYNTHETIC/SIMULATED for the MVP.
 * Locations and coordinates are real Madhya Pradesh landmarks.
 */

const http = require('http');

// ─── Real Madhya Pradesh location pairs ──────────────────────────────────────
const MP_ROUTES = [
  // ── Bhopal ─────────────────────────────────────────────────────────────────
  {
    label: 'Bhopal: Habibganj Railway Station → New Market',
    start:       { lat: 23.2320, lng: 77.4380, name: 'Habibganj Railway Station' },
    destination: { lat: 23.2340, lng: 77.4200, name: 'New Market' },
    preference: 70, nightMode: false,
  },
  {
    label: 'Bhopal: Upper Lake → Van Vihar National Park',
    start:       { lat: 23.2499, lng: 77.3975, name: 'Upper Lake (Bada Talab)' },
    destination: { lat: 23.2390, lng: 77.3760, name: 'Van Vihar National Park' },
    preference: 80, nightMode: false,
  },
  {
    label: 'Bhopal: Bhopal Junction → DB Mall',
    start:       { lat: 23.2689, lng: 77.4012, name: 'Bhopal Junction Railway Station' },
    destination: { lat: 23.2380, lng: 77.4340, name: 'DB Mall' },
    preference: 55, nightMode: false,
  },
  {
    label: 'Bhopal (Night): MP Nagar → Arera Colony',
    start:       { lat: 23.2295, lng: 77.4390, name: 'MP Nagar Zone II' },
    destination: { lat: 23.2156, lng: 77.4510, name: 'Arera Colony' },
    preference: 90, nightMode: true,
  },
  {
    label: 'Bhopal (Night): TT Nagar → Shyamla Hills',
    start:       { lat: 23.2440, lng: 77.4129, name: 'TT Nagar' },
    destination: { lat: 23.2560, lng: 77.4040, name: 'Shyamla Hills' },
    preference: 88, nightMode: true,
  },
  {
    label: 'Bhopal: Karond → Bairagarh',
    start:       { lat: 23.2780, lng: 77.3850, name: 'Karond Square' },
    destination: { lat: 23.2892, lng: 77.3512, name: 'Bairagarh' },
    preference: 50, nightMode: false,
  },

  // ── Indore ─────────────────────────────────────────────────────────────────
  {
    label: 'Indore: Indore Railway Station → Sarafa Bazaar',
    start:       { lat: 22.7196, lng: 75.8577, name: 'Indore Railway Station' },
    destination: { lat: 22.7178, lng: 75.8673, name: 'Sarafa Bazaar' },
    preference: 65, nightMode: false,
  },
  {
    label: 'Indore: Rajwada Palace → Treasure Island Mall',
    start:       { lat: 22.7186, lng: 75.8654, name: 'Rajwada Palace' },
    destination: { lat: 22.7276, lng: 75.8802, name: 'Treasure Island Mall' },
    preference: 60, nightMode: false,
  },
  {
    label: 'Indore: IIM Indore → Vijay Nagar',
    start:       { lat: 22.6782, lng: 75.9259, name: 'IIM Indore' },
    destination: { lat: 22.7425, lng: 75.8884, name: 'Vijay Nagar' },
    preference: 75, nightMode: false,
  },
  {
    label: 'Indore (Night): Palasia → Scheme 78',
    start:       { lat: 22.7268, lng: 75.8802, name: 'Palasia Square' },
    destination: { lat: 22.7102, lng: 75.9125, name: 'Scheme 78' },
    preference: 92, nightMode: true,
  },
  {
    label: 'Indore (Night): Nipania → Super Corridor',
    start:       { lat: 22.7560, lng: 75.9350, name: 'Nipania' },
    destination: { lat: 22.8015, lng: 75.9632, name: 'Super Corridor' },
    preference: 85, nightMode: true,
  },
  {
    label: 'Indore: Bhanwarkuan → Bhawarkuan Square',
    start:       { lat: 22.6990, lng: 75.8620, name: 'Bhanwarkuan' },
    destination: { lat: 22.7070, lng: 75.8710, name: 'Bhawarkuan Square' },
    preference: 45, nightMode: false,
  },

  // ── Jabalpur ────────────────────────────────────────────────────────────────
  {
    label: 'Jabalpur: Jabalpur Junction → Marble Rocks (Bhedaghat)',
    start:       { lat: 23.1667, lng: 79.9347, name: 'Jabalpur Junction' },
    destination: { lat: 23.1500, lng: 79.8167, name: 'Bhedaghat Marble Rocks' },
    preference: 70, nightMode: false,
  },
  {
    label: 'Jabalpur: Madan Mahal Fort → Duma Bazaar',
    start:       { lat: 23.1760, lng: 79.9250, name: 'Madan Mahal Fort' },
    destination: { lat: 23.1620, lng: 79.9410, name: 'Duma Bazaar' },
    preference: 55, nightMode: false,
  },
  {
    label: 'Jabalpur (Night): Napier Town → Wright Town',
    start:       { lat: 23.1640, lng: 79.9510, name: 'Napier Town' },
    destination: { lat: 23.1750, lng: 79.9640, name: 'Wright Town' },
    preference: 88, nightMode: true,
  },

  // ── Gwalior ─────────────────────────────────────────────────────────────────
  {
    label: 'Gwalior: Gwalior Fort → Jai Vilas Palace',
    start:       { lat: 26.2345, lng: 78.1731, name: 'Gwalior Fort' },
    destination: { lat: 26.2124, lng: 78.1879, name: 'Jai Vilas Palace' },
    preference: 75, nightMode: false,
  },
  {
    label: 'Gwalior: Gwalior Railway Station → Morar',
    start:       { lat: 26.2197, lng: 78.1830, name: 'Gwalior Railway Station' },
    destination: { lat: 26.2048, lng: 78.2253, name: 'Morar' },
    preference: 50, nightMode: false,
  },
  {
    label: 'Gwalior (Night): Lashkar → Thatipur',
    start:       { lat: 26.2124, lng: 78.1782, name: 'Lashkar' },
    destination: { lat: 26.2450, lng: 78.2010, name: 'Thatipur' },
    preference: 90, nightMode: true,
  },

  // ── Ujjain ──────────────────────────────────────────────────────────────────
  {
    label: 'Ujjain: Mahakaleshwar Temple → Ujjain Junction',
    start:       { lat: 23.1828, lng: 75.7682, name: 'Mahakaleshwar Temple' },
    destination: { lat: 23.1844, lng: 75.7850, name: 'Ujjain Junction' },
    preference: 80, nightMode: false,
  },
  {
    label: 'Ujjain (Night): Ram Ghat → Freeganj',
    start:       { lat: 23.1790, lng: 75.7649, name: 'Ram Ghat' },
    destination: { lat: 23.1893, lng: 75.7760, name: 'Freeganj' },
    preference: 95, nightMode: true,
  },

  // ── Rewa ────────────────────────────────────────────────────────────────────
  {
    label: 'Rewa: Rewa Fort → Rewa Railway Station',
    start:       { lat: 24.5370, lng: 81.2970, name: 'Rewa Fort' },
    destination: { lat: 24.5252, lng: 81.3020, name: 'Rewa Railway Station' },
    preference: 60, nightMode: false,
  },

  // ── Sagar ────────────────────────────────────────────────────────────────────
  {
    label: 'Sagar: Sagar University → Makronia',
    start:       { lat: 23.8388, lng: 78.7378, name: 'Dr Hari Singh Gour University' },
    destination: { lat: 23.8121, lng: 78.7512, name: 'Makronia' },
    preference: 65, nightMode: false,
  },

  // ── Satna ────────────────────────────────────────────────────────────────────
  {
    label: 'Satna: Satna Railway Station → Chitrakoot (outskirts)',
    start:       { lat: 24.5880, lng: 80.8319, name: 'Satna Railway Station' },
    destination: { lat: 24.8720, lng: 80.8990, name: 'Chitrakoot Dham' },
    preference: 70, nightMode: false,
  },

  // ── Dewas ────────────────────────────────────────────────────────────────────
  {
    label: 'Dewas: Industrial Area → Dewas Tekri',
    start:       { lat: 22.9623, lng: 76.0508, name: 'Dewas Industrial Area' },
    destination: { lat: 22.9690, lng: 76.0562, name: 'Mata Tekri Temple' },
    preference: 55, nightMode: false,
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
        try { resolve({ status: res.statusCode, data: JSON.parse(data) }); }
        catch { reject(new Error('Invalid JSON response')); }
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
  console.log(`\n[NEXORA Seed] Seeding ${MP_ROUTES.length} Madhya Pradesh route pairs...\n`);
  console.log('[NEXORA Seed] NOTE: Safety data is SYNTHETIC — locations are real MP landmarks.\n');

  let success = 0;
  let failed  = 0;

  for (let i = 0; i < MP_ROUTES.length; i++) {
    const route = MP_ROUTES[i];
    try {
      const result = await postRoute(route);

      if (result.status === 200 && result.data.success) {
        const routes  = result.data.routes || [];
        const safest  = routes.find((r) => r.category === 'safest');
        const fastest = routes.find((r) => r.category === 'fastest');
        console.log(
          `[${String(i + 1).padStart(2)}/${MP_ROUTES.length}] ✓  ${route.label}\n` +
          `              safest:  ${safest?.safetyScore}/100 (${safest?.riskLevel}) | ${safest?.duration}min\n` +
          `              fastest: ${fastest?.safetyScore}/100 (${fastest?.riskLevel}) | ${fastest?.duration}min | night=${route.nightMode}\n`
        );
        success++;
      } else {
        console.error(`[${i + 1}/${MP_ROUTES.length}] ✗  ${route.label} — ${result.data?.error?.message}`);
        failed++;
      }
    } catch (err) {
      console.error(`[${i + 1}/${MP_ROUTES.length}] ✗  ${route.label} — ${err.message}`);
      failed++;
    }

    await new Promise((r) => setTimeout(r, 300));
  }

  console.log(`\n[NEXORA Seed] Done — ${success} succeeded, ${failed} failed.`);
  console.log(`[NEXORA Seed] View data: https://supabase.com/dashboard/project/qflevkcdatcvxsrzuwzl/editor\n`);
}

seed().catch((err) => {
  console.error('[NEXORA Seed] Fatal:', err.message);
  process.exit(1);
});
