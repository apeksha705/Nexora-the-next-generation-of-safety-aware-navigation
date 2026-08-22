/**
 * NEXORA API Service Layer
 * Interacts with Node.js/Express backend API endpoint: POST /api/routes/generate
 * Automatically falls back to mock route engine if backend service is unreachable.
 */
import { generateMockRoutes } from "./mockData";

const API_BASE_URL = import.meta.env.VITE_API_URL || "http://localhost:5000";

// ─── Risk level label mapping ──────────────────────────────────────────────────
// Backend returns: "LOW" | "MODERATE" | "HIGH" | "VERY_HIGH"
// Frontend displays: "SAFE" | "MODERATE RISK" | "HIGH RISK"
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
 * Convert a GeoJSON LineString geometry from the backend into the
 * flat [[lat, lng], ...] array that Leaflet's <Polyline> expects.
 *
 * Backend: { type: "LineString", coordinates: [[lng, lat], ...] }  (GeoJSON = [lng, lat])
 * Leaflet: [[lat, lng], ...]
 *
 * If the geometry is already a flat array (mock fallback), return it unchanged.
 */
function normaliseGeometry(geometry) {
  if (!geometry) return [];

  // GeoJSON LineString from backend
  if (geometry.type === "LineString" && Array.isArray(geometry.coordinates)) {
    return geometry.coordinates.map(([lng, lat]) => [lat, lng]);
  }

  // Already a flat [[lat, lng]] array (mock data)
  if (Array.isArray(geometry)) return geometry;

  return [];
}

/**
 * Normalise a backend route object into the shape the frontend components expect.
 * Keeps all mock-data fields that exist; adds/converts backend-specific fields.
 */
function normaliseRoute(route, allRoutes) {
  const fastestDuration = Math.min(...allRoutes.map((r) => r.duration));

  // Tradeoff: backend returns { additionalMinutes, comparedTo } OR string (mock)
  let tradeoffText = "";
  if (route.tradeoff && typeof route.tradeoff === "object") {
    const mins = route.tradeoff.additionalMinutes;
    if (mins === 0) {
      tradeoffText = "This is the fastest available route.";
    } else {
      tradeoffText = `Adds ${mins} min compared to the fastest route.`;
    }
  } else if (typeof route.tradeoff === "string") {
    tradeoffText = route.tradeoff;
  }

  return {
    ...route,
    // Human-readable title and badge (backend only sends category)
    title: route.title || CATEGORY_TITLES[route.category] || route.category,
    badgeText: route.badgeText || CATEGORY_BADGES[route.category] || "",
    // Translate backend risk levels to frontend display labels
    riskLevel: RISK_LEVEL_LABELS[route.riskLevel] || route.riskLevel,
    // Convert GeoJSON → Leaflet [[lat, lng]]
    geometry: normaliseGeometry(route.geometry),
    // Normalised tradeoff string
    tradeoff: tradeoffText,
  };
}

export async function fetchGeneratedRoutes({ start, destination, preference = 0.5, nightMode = false }) {
  try {
    const controller = new AbortController();
    // Render free tier cold starts can take 30-50 seconds
    const timeoutId = setTimeout(() => controller.abort(), 55000);

    // Backend expects preference as integer 0–100; frontend uses 0.0–1.0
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

    if (!response.ok) {
      throw new Error(`Server returned status ${response.status}`);
    }

    const data = await response.json();

    // Backend returns: { success: true, routes: [...] }
    if (data && data.success && Array.isArray(data.routes) && data.routes.length > 0) {
      const normalisedRoutes = data.routes.map((r) => normaliseRoute(r, data.routes));

      // Mark recommended route based on preference
      const recommendedCategory =
        preference >= 0.6 ? "safest" : preference >= 0.35 ? "balanced" : "fastest";

      const routesWithRecommended = normalisedRoutes.map((r) => ({
        ...r,
        isRecommended: r.category === recommendedCategory,
      }));

      // Wrap in the shape App.jsx expects: response.data.routes
      return {
        success: true,
        data: {
          start,
          destination,
          preference,
          nightMode,
          routes: routesWithRecommended,
          timestamp: new Date().toISOString(),
        },
      };
    } else {
      throw new Error("Invalid API response format");
    }
  } catch (err) {
    console.warn(
      "[NEXORA] Backend unavailable or timed out — falling back to mock data.",
      err.message
    );
    return generateMockRoutes({ start, destination, preference, nightMode });
  }
}

export async function checkBackendHealth() {
  try {
    // Render free tier may take up to 50s to wake from sleep
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 55000);
    const res = await fetch(`${API_BASE_URL}/api/health`, {
      method: "GET",
      signal: controller.signal,
    });
    clearTimeout(timeoutId);
    return res.ok;
  } catch {
    return false;
  }
}

export async function fetchLocations(query = "") {
  try {
    const url = query
      ? `${API_BASE_URL}/api/locations?q=${encodeURIComponent(query)}`
      : `${API_BASE_URL}/api/locations`;
    const res = await fetch(url);
    if (!res.ok) throw new Error("Failed to fetch locations");
    const data = await res.json();
    return data.locations || [];
  } catch {
    return [];
  }
}

/**
 * Fetch all available locations from the backend directory.
 * Used by LocationSearch for autocomplete.
 * Falls back to empty array if backend is unreachable.
 */
export async function fetchLocations() {
  try {
    const res = await fetch(`${API_BASE_URL}/api/locations`, { method: "GET" });
    if (!res.ok) return [];
    const data = await res.json();
    return data.success ? data.locations : [];
  } catch {
    return [];
  }
}
