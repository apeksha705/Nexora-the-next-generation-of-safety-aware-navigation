import React from "react";
import RouteCard from "./RouteCard";
import { Layers } from "lucide-react";

export default function RouteList({ routes, selectedRouteId, onSelectRoute }) {
  if (!routes || routes.length === 0) return null;

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between">
        <h2 className="text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider flex items-center gap-1.5">
          <Layers className="w-3.5 h-3.5" /> Route Alternatives ({routes.length})
        </h2>
        <span className="text-[11px] text-slate-400">Click to compare details</span>
      </div>

      <div className="space-y-2.5">
        {routes.map((route) => (
          <RouteCard
            key={route.id}
            route={route}
            isSelected={route.id === selectedRouteId}
            onSelect={onSelectRoute}
          />
        ))}
      </div>
    </div>
  );
}
