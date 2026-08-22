/**
 * NEXORA API Service Layer
 * Interacts with Node.js/Express backend API endpoint: POST /api/routes/generate
 * Automatically falls back to mock route engine if backend service is unreachable.
 */
import { generateMockRoutes } from "./mockData";

const API_BASE_URL = import.meta.env.VITE_API_URL || "http://localhost:5000";

// ─── Risk level label mapping ──────────────────────────────────────────────────
const RISK_LEVEL_LABELS = {
  LOW:       "SAFE",
  MODERATE:  "MODERATE RISK",
  HIGH:      "HIGH RISK",
  VERY_HIGH: "HIGH RISK",
};

// ─── Category titles ───────────────────────────────────────────────────────────
const CATEGORY_TITLES = {
  safest:   "Safest Route",
  balanced: "Balanced Route",
  fastest:  "Fastest Route",
};

const CATEGORY_BADGES = {
  safest:   "RECOMMENDED FOR SAFETY",
  balanced: "BALANCED TIME & SAFETY",
  fastest:  "SHORTEST / HIGHER RISK",
};

/**
 * Convert GeoJSON LineString [lng, lat] → Leaflet [[lat, lng]]
 */
function normaliseGeometry(geometry) {
  if (!geometry) return [];
  if (geometry.type === "LineString" && Array.isArray(geometry.coordinates)) {
    return geometry.coordinates.map(([lng, lat]) => [lat, lng]);
  }
  if (Array.isArray(geometry)) return geometry;
  return [];
}

/**
 * Normalise a backend route into the shape frontend components expect.
 */
function normaliseRoute(route, allRoutes) {
  let tradeoffText = "";
  if (route.tradeoff && typeof route.tradeoff === "object") {
    const mins = route.tradeoff.additionalMinutes;
    tradeoffText = mins === 0
      ? "This is the fastest available route."
      : `Adds ${mins} min compared to the fastest route.`;
  } else if (typeof route.tradeoff === "string") {
    tradeoffText = route.tradeoff;
  }

  return {
    ...route,
    title:     route.title     || CATEGORY_TITLES[route.category] || route.category,
    badgeText: route.badgeText || CATEGORY_BADGES[route.category] || "",
    riskLevel: RISK_LEVEL_LABELS[route.riskLevel] || route.riskLevel,
    geometry:  normaliseGeometry(route.geometry),
    tradeoff:  tradeoffText,
  };
}

// ─── Route Generation ─────────────────────────────────────────────────────────

export async function fetchGeneratedRoutes({ start, destination, preference = 0.5, nightMode = false }) {
  try {
    const controller = new AbortController();
    // Render free tier cold starts can take 30-50 seconds
    const timeoutId = setTimeout(() => controller.abort(), 55000);

    const preferenceInt = Math.round(preference * 100);

    const response = await fetch(`${API_BASE_URL}/api/routes/generate`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        start:       { lat: start?.lat,       lng: start?.lng },
        destination: { lat: destination?.lat, lng: destination?.lng },
        preference:  preferenceInt,
        nightMode:   Boolean(nightMode),
      }),
      signal: controller.signal,
    });

    clearTimeout(timeoutId);

    if (!response.ok) throw new Error(`Server returned status ${response.status}`);

    const data = await response.json();

    if (data && data.success && Array.isArray(data.routes) && data.routes.length > 0) {
      const normalisedRoutes = data.routes.map((r) => normaliseRoute(r, data.routes));

      const recommendedCategory =
        preference >= 0.6 ? "safest" : preference >= 0.35 ? "balanced" : "fastest";

      const routesWithRecommended = normalisedRoutes.map((r) => ({
        ...r,
        isRecommended: r.category === recommendedCategory,
      }));

      return {
        success: true,
        data: { start, destination, preference, nightMode, routes: routesWithRecommended, timestamp: new Date().toISOString() },
      };
    } else {
      throw new Error("Invalid API response format");
    }
  } catch (err) {
    console.warn("[NEXORA] Backend unavailable or timed out — falling back to OSRM mock data.", err.message);
    return await generateMockRoutes({ start, destination, preference, nightMode });
  }
}

// ─── Health Check ─────────────────────────────────────────────────────────────

export async function checkBackendHealth() {
  try {
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 55000);
    const res = await fetch(`${API_BASE_URL}/api/health`, { method: "GET", signal: controller.signal });
    clearTimeout(timeoutId);
    return res.ok;
  } catch {
    return false;
  }
}

// ─── Locations ────────────────────────────────────────────────────────────────

export async function fetchLocations(query = "") {
  try {
    const url = query
      ? `${API_BASE_URL}/api/locations?q=${encodeURIComponent(query)}`
      : `${API_BASE_URL}/api/locations`;
    const res = await fetch(url);
    if (!res.ok) return [];
    const data = await res.json();
    return data.locations || [];
  } catch {
    return [];
  }
}
