import React from "react";
import { Lightbulb, Users, Video, ShieldAlert, Compass } from "lucide-react";

export default function SafetyFactors({ factors }) {
  if (!factors) return null;

  const factorItems = [
    {
      key: "lighting",
      label: "Street Lighting Quality",
      val: factors.lighting,
      icon: Lightbulb,
      higherIsBetter: true,
    },
    {
      key: "crowdDensity",
      label: "Pedestrian / Footfall Density",
      val: factors.crowdDensity,
      icon: Users,
      higherIsBetter: true,
    },
    {
      key: "cctvCoverage",
      label: "CCTV Camera Coverage",
      val: factors.cctvCoverage,
      icon: Video,
      higherIsBetter: true,
    },
    {
      key: "crimeRisk",
      label: "Crime Incident Index",
      val: factors.crimeRisk,
      icon: ShieldAlert,
      higherIsBetter: true, // Backend: higher = lower crime risk = safer
    },
    {
      key: "isolation",
      label: "Route Isolation Index",
      val: factors.isolation,
      icon: Compass,
      higherIsBetter: true, // Backend: higher = less isolated = safer
    },
  ];

  const getBarColor = (val, higherIsBetter) => {
    let effective = higherIsBetter ? val : 100 - val;
    if (effective >= 75) return "bg-emerald-500";
    if (effective >= 50) return "bg-amber-500";
    return "bg-rose-500";
  };

  return (
    <div className="p-4 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl space-y-3.5 shadow-sm">
      <div className="flex items-center justify-between">
        <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
          Environmental Safety Factor Analysis
        </h3>
        <span className="text-[11px] font-mono text-slate-400">0–100 Scale</span>
      </div>

      <div className="space-y-3">
        {factorItems.map((item) => {
          const IconComponent = item.icon;
          const barColor = getBarColor(item.val, item.higherIsBetter);

          return (
            <div key={item.key} className="space-y-1">
              <div className="flex items-center justify-between text-xs">
                <span className="font-medium text-slate-700 dark:text-slate-200 flex items-center gap-1.5">
                  <IconComponent className="w-3.5 h-3.5 text-slate-400" />
                  {item.label}
                </span>
                <span className="font-semibold text-slate-900 dark:text-slate-100 font-mono">
                  {item.val}%
                </span>
              </div>
              <div className="h-2 w-full bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden">
                <div
                  className={`h-full ${barColor} transition-all duration-500 ease-out`}
                  style={{ width: `${Math.min(100, Math.max(0, item.val))}%` }}
                ></div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
