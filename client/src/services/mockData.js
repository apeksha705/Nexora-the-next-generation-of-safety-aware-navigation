/**
 * NEXORA Mock Data & Dynamic Route Generator Service
 *
 * Uses the public OSRM demo server to get REAL road-following geometry.
 * Safety scores, factors, and metadata are still computed locally.
 * Falls back to straight-line geometry only if OSRM is unreachable.
 */

// Popular presets for instant 1-click judging demonstration
export const PRESET_LOCATIONS = [
  {
    id: "preset-1",
    label: "University Campus → Downtown Plaza",
    start: { name: "University North Gate", lat: 28.6139, lng: 77.2090 },
    destination: { name: "Downtown Central Plaza", lat: 28.6353, lng: 77.2250 },
    description: "Pedestrian corridor with night lighting variation"
  },
  {
    id: "preset-2",
    label: "Metro Station → Tech Innovation Hub",
    start: { name: "City Center Metro Station", lat: 28.5355, lng: 77.3910 },
    destination: { name: "Tech Innovation Hub", lat: 28.5480, lng: 77.4120 },
    description: "Suburban transit route with isolated industrial bypass"
  },
  {
    id: "preset-3",
    label: "Central Railway → Residential Heights",
    start: { name: "Central Railway Terminal", lat: 19.0760, lng: 72.8777 },
    destination: { name: "Green Valley Heights", lat: 19.0550, lng: 72.8350 },
    description: "Urban commute through mixed commercial & quiet zones"
  }
];

// ─── OSRM Real Road Geometry ───────────────────────────────────────────────────

/**
 * Fetch a single route from OSRM using the given profile.
 * Profiles: 'foot', 'bike', 'driving'  — each produces a genuinely different path.
 */
async function fetchOSRMProfile(profile, start, dest) {
  const coords = `${start.lng},${start.lat};${dest.lng},${dest.lat}`;
  const url = `https://router.project-osrm.org/route/v1/${profile}/${coords}?geometries=geojson&overview=full&steps=false`;

  const res = await fetch(url, { signal: AbortSignal.timeout(10000) });
  if (!res.ok) throw new Error(`OSRM ${profile} responded with ${res.status}`);

  const data = await res.json();
  if (!data.routes || data.routes.length === 0) throw new Error(`OSRM ${profile} returned no routes`);

  const r = data.routes[0];
  return {
    geometry: r.geometry.coordinates.map(([lng, lat]) => [lat, lng]),
    distance: parseFloat((r.distance / 1000).toFixed(2)),
    duration: Math.round(r.duration / 60),
  };
}

/**
 * Fetch 3 distinct real-road routes by querying three OSRM profiles in parallel.
 * foot   → safest  (pedestrian paths, avoids highways)
 * bike   → balanced (cycle lanes, quieter roads)
 * driving → fastest (direct road network)
 */
async function fetchOSRMGeometry(start, dest) {
  const [foot, bike, driving] = await Promise.all([
    fetchOSRMProfile("foot",    start, dest),
    fetchOSRMProfile("bike",    start, dest),
    fetchOSRMProfile("driving", start, dest),
  ]);
  return [foot, bike, driving];
}

/**
 * Straight-line fallback — used only when OSRM is completely unreachable.
 * Produces 3 routes with minimal perpendicular offset so they look distinct.
 */
function straightLineFallback(start, dest) {
  const offsets = [0.0015, 0.0, -0.0015];
  return offsets.map((offset) => {
    const dLat = dest.lat - start.lat;
    const dLng = dest.lng - start.lng;
    const len = Math.sqrt(dLat * dLat + dLng * dLng) || 1;
    const points = [];
    for (let i = 0; i <= 10; i++) {
      const t = i / 10;
      const bulge = Math.sin(Math.PI * t) * offset;
      points.push([
        parseFloat((start.lat + dLat * t + (-dLng / len) * bulge).toFixed(6)),
        parseFloat((start.lng + dLng * t + (dLat / len) * bulge).toFixed(6)),
      ]);
    }
    const distKm = Math.sqrt(dLat ** 2 + dLng ** 2) * 111;
    return {
      geometry: points,
      distance: parseFloat(distKm.toFixed(2)),
      duration: Math.round((distKm / 5) * 60),
    };
  });
}

// ─── Main Route Generator ──────────────────────────────────────────────────────

/**
 * Generates dynamic route options with real road geometry from OSRM.
 * Safety scores and factors are computed locally; only geometry comes from OSRM.
 */
export async function generateMockRoutes({ start, destination, preference = 0.5, nightMode = false }) {
  const startCoords = start || PRESET_LOCATIONS[0].start;
  const destCoords  = destination || PRESET_LOCATIONS[0].destination;

  // ── 1. Fetch real road geometry ────────────────────────────────────────────
  let osrmRoutes;
  try {
    osrmRoutes = await fetchOSRMGeometry(startCoords, destCoords);
  } catch (err) {
    console.warn("[NEXORA] OSRM unavailable — using straight-line fallback:", err.message);
    osrmRoutes = straightLineFallback(startCoords, destCoords);
  }

  // Ensure we always have exactly 3 entries (OSRM may return 1–3)
  while (osrmRoutes.length < 3) {
    osrmRoutes.push(osrmRoutes[osrmRoutes.length - 1]);
  }

  // Sort by duration so index 0 = fastest, index 2 = longest (we'll reorder by category below)
  osrmRoutes.sort((a, b) => a.duration - b.duration);
  const [fastestRaw, balancedRaw, safestRaw] = osrmRoutes;

  // ── 2. Derive distances / durations from real data ─────────────────────────
  const fastestDist    = fastestRaw.distance;
  const fastestDuration = fastestRaw.duration;

  const balancedDist    = balancedRaw.distance;
  const balancedDuration = balancedRaw.duration;

  const safestDist    = safestRaw.distance;
  const safestDuration = safestRaw.duration;

  // ── 3. Safety scoring (unchanged logic) ───────────────────────────────────
  const nightFactorPenalty = nightMode ? 6 : 0;
  const safestScore  = Math.min(98, Math.max(82, Math.round(93 - nightFactorPenalty + (preference * 5))));
  const balancedScore = Math.min(85, Math.max(68, Math.round(77 - (nightFactorPenalty * 1.2))));
  const fastestScore  = Math.min(68, Math.max(42, Math.round(58 - (nightFactorPenalty * 1.8) - ((1 - preference) * 4))));

  const safestFactors = {
    lighting:     nightMode ? 94 : 90,
    crowdDensity: nightMode ? 78 : 86,
    cctvCoverage: 84,
    crimeRisk:    12,
    isolation:    nightMode ? 10 : 14,
  };
  const balancedFactors = {
    lighting:     nightMode ? 72 : 78,
    crowdDensity: nightMode ? 64 : 72,
    cctvCoverage: 62,
    crimeRisk:    26,
    isolation:    nightMode ? 28 : 22,
  };
  const fastestFactors = {
    lighting:     nightMode ? 42 : 55,
    crowdDensity: nightMode ? 35 : 48,
    cctvCoverage: 38,
    crimeRisk:    44,
    isolation:    nightMode ? 58 : 46,
  };

  // ── 4. Assemble routes with real geometry ──────────────────────────────────
  const routes = [
    {
      id:        "route-safest",
      category:  "safest",
      title:     "Safest Route",
      badgeText: "RECOMMENDED FOR SAFETY",
      safetyScore: safestScore,
      riskLevel:   safestScore >= 80 ? "SAFE" : "MODERATE RISK",
      riskColor:   "emerald",
      distance:    safestDist,
      duration:    safestDuration,
      geometry:    safestRaw.geometry,  // real road coords [[lat,lng],...]
      factors:     safestFactors,
      explanation: nightMode ? [
        "Continuous LED street lighting along 96% of the boulevard",
        "Active storefronts & emergency SOS call box availability",
        "High pedestrian movement even during late hours",
        "Strictly avoids unlit alleyways and underpasses",
      ] : [
        "Main commercial avenue with high footfall",
        "Monitored surveillance corridor (84% CCTV coverage)",
        "Low isolation rating with open public visibility",
        "Avoids documented high-crime intersections",
      ],
      tradeoff: `Adds ${safestDuration - fastestDuration} min compared to fastest route for peak peace of mind.`,
    },
    {
      id:        "route-balanced",
      category:  "balanced",
      title:     "Balanced Route",
      badgeText: "BALANCED TIME & SAFETY",
      safetyScore: balancedScore,
      riskLevel:   balancedScore >= 75 ? "SAFE" : "MODERATE RISK",
      riskColor:   "amber",
      distance:    balancedDist,
      duration:    balancedDuration,
      geometry:    balancedRaw.geometry,
      factors:     balancedFactors,
      explanation: [
        "Moderate street lighting along primary transit lanes",
        "Mix of main roads and quiet residential streets",
        "Moderate CCTV coverage near transit stations",
        "Saves travel time while maintaining reasonable safety threshold",
      ],
      tradeoff: `Saves ${safestDuration - balancedDuration} min over Safest route with moderate risk exposure.`,
    },
    {
      id:        "route-fastest",
      category:  "fastest",
      title:     "Fastest Route",
      badgeText: "SHORTEST / HIGHER RISK",
      safetyScore: fastestScore,
      riskLevel:   fastestScore >= 60 ? "MODERATE RISK" : "HIGH RISK",
      riskColor:   "rose",
      distance:    fastestDist,
      duration:    fastestDuration,
      geometry:    fastestRaw.geometry,
      factors:     fastestFactors,
      explanation: [
        "Direct shortcut passing through industrial backstreets",
        "Low footfall and reduced ambient lighting",
        "Limited CCTV monitoring coverage",
        "Higher isolation index — exercise caution",
      ],
      tradeoff: `Fastest by ${safestDuration - fastestDuration} min, but passes through isolated areas.`,
    },
  ];

  // ── 5. Mark recommended ────────────────────────────────────────────────────
  let recommendedId = "route-safest";
  if (preference < 0.35)       recommendedId = "route-fastest";
  else if (preference <= 0.6)  recommendedId = "route-balanced";

  return {
    success: true,
    data: {
      start:       startCoords,
      destination: destCoords,
      preference,
      nightMode,
      routes: routes.map((r) => ({ ...r, isRecommended: r.id === recommendedId })),
      timestamp: new Date().toISOString(),
    },
  };
}
