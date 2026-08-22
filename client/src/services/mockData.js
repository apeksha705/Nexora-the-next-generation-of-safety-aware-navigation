/**
 * NEXORA Mock Data & Dynamic Route Generator Service
 * Provides realistic safety-aware routing simulation with dynamic factor weighting,
 * Night Journey adjustments, and coordinate polyline generation.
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

// Utility: interpolate polyline points with slight curved offset to simulate realistic routes
function generatePolyline(start, dest, deviationOffset, numPoints = 14) {
  const points = [];
  const dLat = dest.lat - start.lat;
  const dLng = dest.lng - start.lng;

  for (let i = 0; i <= numPoints; i++) {
    const t = i / numPoints;
    // Perpendicular offset for route alternative curve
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
export function generateMockRoutes({ start, destination, preference = 0.5, nightMode = false }) {
  const startCoords = start || PRESET_LOCATIONS[0].start;
  const destCoords = destination || PRESET_LOCATIONS[0].destination;

  // Base distances in km & speed calculations
  const directDist = Math.sqrt(
    Math.pow(destCoords.lat - startCoords.lat, 2) + Math.pow(destCoords.lng - startCoords.lng, 2)
  ) * 111; // approx km per degree

  const baseKm = Math.max(2.4, parseFloat(directDist.toFixed(1)));

  // Safest route: longer, highly lit, well populated, low crime
  const safestDist = parseFloat((baseKm * 1.25).toFixed(1));
  const safestDuration = Math.round(safestDist * 3.2); // min

  // Balanced route: medium distance & safety
  const balancedDist = parseFloat((baseKm * 1.1).toFixed(1));
  const balancedDuration = Math.round(balancedDist * 3.0);

  // Fastest route: shortest distance, higher risk, isolated shortcuts
  const fastestDist = baseKm;
  const fastestDuration = Math.round(fastestDist * 2.8);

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

  // Generate 3 Distinct Geometry Polylines
  const safestGeometry = generatePolyline(startCoords, destCoords, 0.015);
  const balancedGeometry = generatePolyline(startCoords, destCoords, -0.008);
  const fastestGeometry = generatePolyline(startCoords, destCoords, 0.002);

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
      tradeoff: `Adds ${safestDuration - fastestDuration} min compared to fastest route for peak peace of mind.`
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
      tradeoff: `Saves ${safestDuration - balancedDuration} min over Safest route with moderate risk exposure.`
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
        "Direct shortcut passing through industrial backstreets",
        "Low footfall and reduced ambient lighting",
        "Limited CCTV monitoring coverage",
        "Higher isolation index — exercise caution"
      ],
      tradeoff: `Fastest by ${safestDuration - fastestDuration} min, but passes through isolated areas.`
    }
  ];

  // Determine recommended route based on preference
  // If preference > 0.6 => safest recommended
  // If preference between 0.35 and 0.6 => balanced recommended
  // If preference < 0.35 => fastest recommended
  let recommendedId = "route-safest";
  if (preference < 0.35) {
    recommendedId = "route-fastest";
  } else if (preference <= 0.6) {
    recommendedId = "route-balanced";
  }

  // Sort/mark recommended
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
