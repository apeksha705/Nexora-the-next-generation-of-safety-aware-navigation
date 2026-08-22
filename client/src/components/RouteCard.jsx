import React from "react";
import { Shield, Scale, Zap, CheckCircle2, Clock, Navigation, AlertTriangle } from "lucide-react";

export default function RouteCard({ route, isSelected, onSelect }) {
  const getCategoryConfig = (category) => {
    switch (category) {
      case "safest":
        return {
          icon: Shield,
          iconBg: "bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border-emerald-500/20",
          borderSelected: "border-emerald-500 ring-2 ring-emerald-500/20 bg-emerald-50/40 dark:bg-emerald-950/20",
          scoreBadge: "bg-emerald-500 text-white"
        };
      case "balanced":
        return {
          icon: Scale,
          iconBg: "bg-amber-500/10 text-amber-600 dark:text-amber-400 border-amber-500/20",
          borderSelected: "border-amber-500 ring-2 ring-amber-500/20 bg-amber-50/40 dark:bg-amber-950/20",
          scoreBadge: "bg-amber-500 text-white"
        };
      case "fastest":
      default:
        return {
          icon: Zap,
          iconBg: "bg-indigo-500/10 text-indigo-600 dark:text-indigo-400 border-indigo-500/20",
          borderSelected: "border-indigo-500 ring-2 ring-indigo-500/20 bg-indigo-50/40 dark:bg-indigo-950/20",
          scoreBadge: "bg-indigo-500 text-white"
        };
    }
  };

  const getRiskBadge = (riskLevel) => {
    switch (riskLevel) {
      // Normalised labels (from api.js)
      case "SAFE":
      case "LOW":
        return "bg-emerald-100 text-emerald-800 dark:bg-emerald-950/80 dark:text-emerald-300 border-emerald-200 dark:border-emerald-800";
      case "MODERATE RISK":
      case "MODERATE":
        return "bg-amber-100 text-amber-800 dark:bg-amber-950/80 dark:text-amber-300 border-amber-200 dark:border-amber-800";
      case "HIGH RISK":
      case "HIGH":
      case "VERY_HIGH":
      default:
        return "bg-rose-100 text-rose-800 dark:bg-rose-950/80 dark:text-rose-300 border-rose-200 dark:border-rose-800";
    }
  };

  const config = getCategoryConfig(route.category);
  const IconComponent = config.icon;

  return (
    <div
      onClick={() => onSelect(route.id)}
      className={`p-4 rounded-2xl border transition-all duration-200 cursor-pointer relative ${
        isSelected
          ? config.borderSelected
          : "bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800 hover:border-slate-300 dark:hover:border-slate-700 hover:shadow-md"
      }`}
    >
      {/* Recommended Ribbon Header if applies */}
      {route.isRecommended && (
        <div className="absolute -top-2.5 right-4 px-2.5 py-0.5 rounded-full text-[10px] font-bold tracking-wider uppercase bg-emerald-600 text-white shadow-sm flex items-center gap-1">
          <CheckCircle2 className="w-3 h-3" /> Recommended Choice
        </div>
      )}

      <div className="flex items-start justify-between gap-3">
        {/* Left Category Info */}
        <div className="flex items-center gap-3">
          <div className={`p-2.5 rounded-xl border ${config.iconBg}`}>
            <IconComponent className="w-5 h-5" />
          </div>
          <div>
            <h3 className="font-bold text-sm text-slate-900 dark:text-slate-100 flex items-center gap-2">
              {route.title}
            </h3>
            <div className="flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              <span className="flex items-center gap-1 font-medium">
                <Navigation className="w-3 h-3" /> {route.distance} km
              </span>
              <span>•</span>
              <span className="flex items-center gap-1 font-medium">
                <Clock className="w-3 h-3" /> {route.duration} min
              </span>
            </div>
          </div>
        </div>

        {/* Right Safety Score */}
        <div className="text-right">
          <div className="inline-flex items-baseline gap-0.5">
            <span className="text-2xl font-black tracking-tight text-slate-900 dark:text-white">
              {route.safetyScore}
            </span>
            <span className="text-xs font-semibold text-slate-400">/100</span>
          </div>
          <div className="mt-0.5">
            <span className={`px-2 py-0.5 rounded-md text-[10px] font-bold tracking-wider border uppercase ${getRiskBadge(route.riskLevel)}`}>
              {route.riskLevel}
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
