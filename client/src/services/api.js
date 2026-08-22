/**
 * NEXORA API Service Layer
 * Interacts with Node.js/Express backend API endpoint: POST /api/routes/generate
 * Automatically falls back to mock route engine if backend service is unreachable.
 */
import { generateMockRoutes } from "./mockData";

const API_BASE_URL = import.meta.env.VITE_API_URL || "http://localhost:5000";

export async function fetchGeneratedRoutes({ start, destination, preference = 0.5, nightMode = false }) {
  try {
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 3500); // 3.5s timeout for fast response fallback

    const response = await fetch(`${API_BASE_URL}/api/routes/generate`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        start: {
          name: start?.name || "Starting Point",
          lat: start?.lat,
          lng: start?.lng,
        },
        destination: {
          name: destination?.name || "Destination",
          lat: destination?.lat,
          lng: destination?.lng,
        },
        preference,
        nightMode,
      }),
      signal: controller.signal,
    });

    clearTimeout(timeoutId);

    if (!response.ok) {
      throw new Error(`Server returned status ${response.status}`);
    }

    const data = await response.json();
    if (data && data.success && data.data && data.data.routes) {
      return data;
    } else {
      throw new Error("Invalid API response format");
    }
  } catch (err) {
    console.warn("NEXORA API backend unavailable or timed out. Falling back to Safety Engine Mock data.", err.message);
    // Return realistic generated mock data
    return generateMockRoutes({ start, destination, preference, nightMode });
  }
}

export async function checkBackendHealth() {
  try {
    const res = await fetch(`${API_BASE_URL}/api/health`, { method: "GET" });
    return res.ok;
  } catch {
    return false;
  }
}
