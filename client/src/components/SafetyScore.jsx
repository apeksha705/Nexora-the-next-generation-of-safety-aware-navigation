import React from "react";
import { ShieldCheck, AlertTriangle, ShieldAlert } from "lucide-react";

export default function SafetyScore({ score, riskLevel }) {
  // SVG Ring values
  const radius = 36;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset = circumference - (score / 100) * circumference;

  let strokeColor = "#10b981"; // emerald
  let textColor = "text-emerald-600 dark:text-emerald-400";
  let bgBadge = "bg-emerald-50 text-emerald-700 dark:bg-emerald-950/80 dark:text-emerald-300 border-emerald-200 dark:border-emerald-800";
  let RiskIcon = ShieldCheck;

  if (score < 70) {
    strokeColor = "#f43f5e"; // rose/red
    textColor = "text-rose-600 dark:text-rose-400";
    bgBadge = "bg-rose-50 text-rose-700 dark:bg-rose-950/80 dark:text-rose-300 border-rose-200 dark:border-rose-800";
    RiskIcon = ShieldAlert;
  } else if (score < 82) {
    strokeColor = "#f59e0b"; // amber
    textColor = "text-amber-600 dark:text-amber-400";
    bgBadge = "bg-amber-50 text-amber-700 dark:bg-amber-950/80 dark:text-amber-300 border-amber-200 dark:border-amber-800";
    RiskIcon = AlertTriangle;
  }

  return (
    <div className="p-4 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl flex items-center justify-between shadow-sm">
      <div className="space-y-1">
        <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-400 dark:text-slate-500">
          Safety Index Score
        </span>
        <div className="flex items-center gap-2">
          <RiskIcon className={`w-5 h-5 ${textColor}`} />
          <h4 className="font-bold text-lg text-slate-900 dark:text-white">
            {score >= 82 ? "Optimal Safety Route" : score >= 70 ? "Moderate Caution Route" : "Higher Environmental Risk"}
          </h4>
        </div>
        <div className="pt-1">
          <span className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-bold border ${bgBadge}`}>
            {riskLevel} CLASSIFICATION
          </span>
        </div>
      </div>

      {/* SVG Ring Meter */}
      <div className="relative w-20 h-20 flex items-center justify-center">
        <svg className="w-20 h-20 transform -rotate-90">
          <circle
            cx="40"
            cy="40"
            r={radius}
            stroke="currentColor"
            strokeWidth="6"
            className="text-slate-100 dark:text-slate-800"
            fill="transparent"
          />
          <circle
            cx="40"
            cy="40"
            r={radius}
            stroke={strokeColor}
            strokeWidth="6"
            strokeDasharray={circumference}
            strokeDashoffset={strokeDashoffset}
            strokeLinecap="round"
            fill="transparent"
            className="transition-all duration-700 ease-out"
          />
        </svg>
        <div className="absolute inset-0 flex flex-col items-center justify-center">
          <span className="text-xl font-black tracking-tight text-slate-900 dark:text-white">
            {score}
          </span>
          <span className="text-[9px] font-semibold text-slate-400 uppercase -mt-1">
            /100
          </span>
        </div>
      </div>
    </div>
  );
}
