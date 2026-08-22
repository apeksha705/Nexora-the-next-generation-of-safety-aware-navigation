import React, { useEffect } from "react";
import { MapContainer, TileLayer, Polyline, Marker, Popup, useMap } from "react-leaflet";
import L from "leaflet";
import RiskLegend from "./RiskLegend";

// Component to handle auto-adjusting map bounds when routes change
function MapBoundsUpdater({ start, destination, routes }) {
  const map = useMap();

  useEffect(() => {
    if (!routes || routes.length === 0) {
      if (start && destination) {
        const bounds = L.latLngBounds([
          [start.lat, start.lng],
          [destination.lat, destination.lng],
        ]);
        map.fitBounds(bounds, { padding: [50, 50], maxZoom: 15 });
      }
      return;
    }

    // Collect all geometry points from all routes
    const allCoords = [];
    routes.forEach((route) => {
      if (Array.isArray(route.geometry)) {
        route.geometry.forEach((coord) => allCoords.push(coord));
      }
    });

    if (allCoords.length > 0) {
      const bounds = L.latLngBounds(allCoords);
      map.fitBounds(bounds, { padding: [60, 60], maxZoom: 16 });
    }
  }, [map, start, destination, routes]);

  return null;
}

export default function MapView({ start, destination, routes, selectedRouteId, onSelectRoute, nightMode }) {
  const defaultCenter = [28.625, 77.215]; // Default center

  // Custom DivIcons for crisp styling
  const createStartIcon = () =>
    L.divIcon({
      className: "custom-start-marker",
      html: `<span>S</span>`,
      iconSize: [32, 32],
      iconAnchor: [16, 16],
    });

  const createDestIcon = () =>
    L.divIcon({
      className: "custom-dest-marker",
      html: `<span>D</span>`,
      iconSize: [32, 32],
      iconAnchor: [16, 16],
    });

  const getPolylineStyle = (route, isSelected) => {
    let color = "#3b82f6"; // default blue
    if (route.category === "safest") color = "#10b981"; // emerald
    else if (route.category === "balanced") color = "#f59e0b"; // amber
    else if (route.category === "fastest") color = "#6366f1"; // indigo

    if (isSelected) {
      return {
        color: color,
        weight: 6,
        opacity: 0.95,
        lineCap: "round",
        lineJoin: "round",
      };
    }
    return {
      color: color,
      weight: 4,
      opacity: 0.45,
      lineCap: "round",
      lineJoin: "round",
    };
  };

  // Sort routes so selected route renders LAST (on top of unselected routes)
  const sortedRoutes = routes
    ? [...routes].sort((a, b) => {
        if (a.id === selectedRouteId) return 1;
        if (b.id === selectedRouteId) return -1;
        return 0;
      })
    : [];

  return (
    <div className="relative w-full h-full min-h-[400px] lg:min-h-full rounded-2xl overflow-hidden shadow-inner border border-slate-200 dark:border-slate-800">
      <MapContainer
        center={start ? [start.lat, start.lng] : defaultCenter}
        zoom={13}
        scrollWheelZoom={true}
        className="w-full h-full"
      >
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
          url={
            nightMode
              ? "https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png"
              : "https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
          }
        />

        <MapBoundsUpdater start={start} destination={destination} routes={routes} />

        {/* Start Marker */}
        {start && (
          <Marker position={[start.lat, start.lng]} icon={createStartIcon()}>
            <Popup>
              <div className="text-xs font-semibold">
                🟢 Start: {start.name || "Starting Point"}
              </div>
            </Popup>
          </Marker>
        )}

        {/* Destination Marker */}
        {destination && (
          <Marker position={[destination.lat, destination.lng]} icon={createDestIcon()}>
            <Popup>
              <div className="text-xs font-semibold">
                📍 Destination: {destination.name || "Destination"}
              </div>
            </Popup>
          </Marker>
        )}

        {/* Route Polylines (Unselected rendered first, Selected rendered on top) */}
        {sortedRoutes.map((route) => {
          const isSelected = route.id === selectedRouteId;
          const style = getPolylineStyle(route, isSelected);

          return (
            <Polyline
              key={route.id}
              positions={route.geometry}
              pathOptions={style}
              eventHandlers={{
                click: () => onSelectRoute(route.id),
              }}
            >
              <Popup>
                <div className="space-y-1 text-xs">
                  <div className="font-bold text-slate-900">{route.title}</div>
                  <div className="text-slate-600">
                    Safety Score: <b>{route.safetyScore}/100</b> ({route.riskLevel})
                  </div>
                  <div className="text-slate-600">
                    {route.distance} km • {route.duration} min
                  </div>
                </div>
              </Popup>
            </Polyline>
          );
        })}
      </MapContainer>

      {/* Floating Legend */}
      <div className="absolute top-4 right-4 z-[400]">
        <RiskLegend />
      </div>
    </div>
  );
}
