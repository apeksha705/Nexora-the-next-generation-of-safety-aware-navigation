/**
 * NEXORA Mock Data & Dynamic Route Generator Service
 * Provides realistic safety-aware routing simulation with dynamic factor weighting,
 * Night Journey adjustments, and real street/highway polyline geometries via OSRM Foot API.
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

/**
 * Fetch exact street and highway foot polylines from OSRM (Open Source Routing Machine)
 * Converts GeoJSON [lng, lat] coordinates to Leaflet [lat, lng] format.
 */
async function fetchOSRMGeometries(start, dest) {
  try {
    const directUrl = `https://router.project-osrm.org/route/v1/foot/${start.lng},${start.lat};${dest.lng},${dest.lat}?overview=full&geometries=geojson&alternatives=true`;
    const res = await fetch(directUrl);
    const data = await res.json();

    const geometries = [];

    if (data && Array.isArray(data.routes) && data.routes.length > 0) {
      data.routes.forEach((r) => {
        if (r.geometry && Array.isArray(r.geometry.coordinates)) {
          // Convert GeoJSON [lng, lat] to Leaflet [lat, lng]
          const leafletCoords = r.geometry.coordinates.map(([lng, lat]) => [lat, lng]);
          geometries.push({
            coords: leafletCoords,
            distance: parseFloat((r.distance / 1000).toFixed(1)),
            duration: Math.max(1, Math.round(r.duration / 60)),
          });
        }
      });
    }

    // If OSRM returned fewer than 3 alternative routes, query via lateral waypoints
    if (geometries.length < 3) {
      const midLat = (start.lat + dest.lat) / 2;
      const midLng = (start.lng + dest.lng) / 2;
      const dLat = dest.lat - start.lat;
      const dLng = dest.lng - start.lng;
      const len = Math.sqrt(dLat * dLat + dLng * dLng) || 1;

      const offsets = [0.004, -0.005, 0.008, -0.008];

      for (const offset of offsets) {
        if (geometries.length >= 3) break;

        const wpLat = midLat + (-dLng / len) * offset;
        const wpLng = midLng + (dLat / len) * offset;

        try {
          const wpUrl = `https://router.project-osrm.org/route/v1/foot/${start.lng},${start.lat};${wpLng.toFixed(6)},${wpLat.toFixed(6)};${dest.lng},${dest.lat}?overview=full&geometries=geojson`;
          const wpRes = await fetch(wpUrl);
          const wpData = await wpRes.json();

          if (wpData && wpData.routes && wpData.routes[0] && wpData.routes[0].geometry) {
            const leafletCoords = wpData.routes[0].geometry.coordinates.map(([lng, lat]) => [lat, lng]);
            geometries.push({
              coords: leafletCoords,
              distance: parseFloat((wpData.routes[0].distance / 1000).toFixed(1)),
              duration: Math.max(1, Math.round(wpData.routes[0].duration / 60)),
            });
          }
        } catch (e) {
          // ignore single waypoint failure
        }
      }
    }

    return geometries;
  } catch (err) {
    console.warn("[NEXORA] Could not fetch OSRM geometries in fallback:", err);
    return [];
  }
}

/**
 * Fallback polyline generator if OSRM is offline
 */
function generatePolyline(start, dest, deviationOffset, numPoints = 20) {
  const points = [];
  const dLat = dest.lat - start.lat;
  const dLng = dest.lng - start.lng;

  for (let i = 0; i <= numPoints; i++) {
    const t = i / numPoints;
    const arc = Math.sin(t * Math.PI) * deviationOffset;
    const lat = start.lat + dLat * t + arc * 0.4;
    const lng = start.lng + dLng * t - arc * 0.3;
    points.push([parseFloat(lat.toFixed(5)), parseFloat(lng.toFixed(5))]);
  }
  return points;
}

/**
 * Generates dynamic route options based on user parameters
 */
export async function generateMockRoutes({ start, destination, preference = 0.5, nightMode = false }) {
  const startCoords = start || PRESET_LOCATIONS[0].start;
  const destCoords = destination || PRESET_LOCATIONS[0].destination;

  // Attempt real street & highway foot routing via OSRM
  const realGeometries = await fetchOSRMGeometries(startCoords, destCoords);

  // Base distances in km & speed calculations
  const directDist = Math.sqrt(
    Math.pow(destCoords.lat - startCoords.lat, 2) + Math.pow(destCoords.lng - startCoords.lng, 2)
  ) * 111;

  const baseKm = Math.max(2.4, parseFloat(directDist.toFixed(1)));

  // Safest route: longer, highly lit, well populated, low crime
  const safestDist = realGeometries[1]?.distance || parseFloat((baseKm * 1.25).toFixed(1));
  const safestDuration = realGeometries[1]?.duration || Math.round(safestDist * 3.2);

  // Balanced route: medium distance & safety
  const balancedDist = realGeometries[2]?.distance || parseFloat((baseKm * 1.1).toFixed(1));
  const balancedDuration = realGeometries[2]?.duration || Math.round(balancedDist * 3.0);

  // Fastest route: shortest distance, higher risk, isolated shortcuts
  const fastestDist = realGeometries[0]?.distance || baseKm;
  const fastestDuration = realGeometries[0]?.duration || Math.round(fastestDist * 2.8);

  // Night Mode impact on safety scores
  const nightFactorPenalty = nightMode ? 6 : 0;

  // Calculate scores (0-100)
  const safestScore = Math.min(98, Math.max(82, Math.round(93 - nightFactorPenalty + (preference * 5))));
  const balancedScore = Math.min(85, Math.max(68, Math.round(77 - (nightFactorPenalty * 1.2))));
  const fastestScore = Math.min(68, Math.max(42, Math.round(58 - (nightFactorPenalty * 1.8) - ((1 - preference) * 4))));

  const safestFactors = {
    lighting: nightMode ? 94 : 90,
    crowdDensity: nightMode ? 78 : 86,
    cctvCoverage: 84,
    crimeRisk: 12,
    isolation: nightMode ? 10 : 14,
  };

  const balancedFactors = {
    lighting: nightMode ? 72 : 78,
    crowdDensity: nightMode ? 64 : 72,
    cctvCoverage: 62,
    crimeRisk: 26,
    isolation: nightMode ? 28 : 22,
  };

  const fastestFactors = {
    lighting: nightMode ? 42 : 55,
    crowdDensity: nightMode ? 35 : 48,
    cctvCoverage: 38,
    crimeRisk: 44,
    isolation: nightMode ? 58 : 46,
  };

  // Assign Geometries (real street polylines or fallback)
  const safestGeometry = realGeometries[1]?.coords || generatePolyline(startCoords, destCoords, 0.015);
  const balancedGeometry = realGeometries[2]?.coords || generatePolyline(startCoords, destCoords, -0.008);
  const fastestGeometry = realGeometries[0]?.coords || generatePolyline(startCoords, destCoords, 0.002);

  const routes = [
    {
      id: "route-safest",
      category: "safest",
      title: "Safest Route",
      badgeText: "RECOMMENDED FOR SAFETY",
      safetyScore: safestScore,
      riskLevel: safestScore >= 80 ? "SAFE" : "MODERATE RISK",
      riskColor: "emerald",
      distance: safestDist,
      duration: safestDuration,
      geometry: safestGeometry,
      factors: safestFactors,
      explanation: nightMode ? [
        "Continuous LED street lighting along 96% of the boulevard",
        "Active storefronts & emergency SOS call box availability",
        "High pedestrian movement even during late hours",
        "Strictly avoids unlit alleyways and underpasses"
      ] : [
        "Main commercial avenue with high footfall",
        "Monitored surveillance corridor (84% CCTV coverage)",
        "Low isolation rating with open public visibility",
        "Avoids documented high-crime intersections"
      ],
      tradeoff: `Adds ${Math.max(1, safestDuration - fastestDuration)} min compared to fastest route for peak peace of mind.`
    },
    {
      id: "route-balanced",
      category: "balanced",
      title: "Balanced Route",
      badgeText: "BALANCED TIME & SAFETY",
      safetyScore: balancedScore,
      riskLevel: balancedScore >= 75 ? "SAFE" : "MODERATE RISK",
      riskColor: "amber",
      distance: balancedDist,
      duration: balancedDuration,
      geometry: balancedGeometry,
      factors: balancedFactors,
      explanation: [
        "Moderate street lighting along primary transit lanes",
        "Mix of main roads and quiet residential streets",
        "Moderate CCTV coverage near transit stations",
        "Saves travel time while maintaining reasonable safety threshold"
      ],
      tradeoff: `Saves ${Math.max(1, safestDuration - balancedDuration)} min over Safest route with moderate risk exposure.`
    },
    {
      id: "route-fastest",
      category: "fastest",
      title: "Fastest Route",
      badgeText: "SHORTEST / HIGHER RISK",
      safetyScore: fastestScore,
      riskLevel: fastestScore >= 60 ? "MODERATE RISK" : "HIGH RISK",
      riskColor: "rose",
      distance: fastestDist,
      duration: fastestDuration,
      geometry: fastestGeometry,
      factors: fastestFactors,
      explanation: [
        "Direct shortcut passing through primary road network",
        "Low footfall and reduced ambient lighting in sections",
        "Limited CCTV monitoring coverage",
        "Higher isolation index — exercise caution"
      ],
      tradeoff: `Fastest by ${Math.max(1, safestDuration - fastestDuration)} min, but passes through isolated areas.`
    }
  ];

  let recommendedId = "route-safest";
  if (preference < 0.35) {
    recommendedId = "route-fastest";
  } else if (preference <= 0.6) {
    recommendedId = "route-balanced";
  }

  const formattedRoutes = routes.map(r => ({
    ...r,
    isRecommended: r.id === recommendedId
  }));

  return {
    success: true,
    data: {
      start: startCoords,
      destination: destCoords,
      preference,
      nightMode,
      routes: formattedRoutes,
      timestamp: new Date().toISOString()
    }
  };
}

