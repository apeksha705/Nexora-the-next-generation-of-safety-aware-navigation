import React from "react";
import { ShieldCheck, Zap, Scale } from "lucide-react";

export default function PreferenceSlider({ preference, onChange }) {
  // Value ranges: 0.0 (Fastest) to 1.0 (Safest)
  const getPreferenceLabel = (val) => {
    if (val >= 0.7) {
      return {
        title: "Safety Priority",
        subtitle: "Prioritizing illuminated, high-footfall & monitored paths",
        icon: ShieldCheck,
        color: "text-emerald-600 dark:text-emerald-400",
        bgColor: "bg-emerald-500/10 border-emerald-500/30"
      };
    } else if (val <= 0.35) {
      return {
        title: "Speed Priority",
        subtitle: "Prioritizing shortest distance & fastest arrival time",
        icon: Zap,
        color: "text-indigo-600 dark:text-indigo-400",
        bgColor: "bg-indigo-500/10 border-indigo-500/30"
      };
    } else {
      return {
        title: "Balanced Priority",
        subtitle: "Optimal equilibrium between travel duration and safety factors",
        icon: Scale,
        color: "text-amber-600 dark:text-amber-400",
        bgColor: "bg-amber-500/10 border-amber-500/30"
      };
    }
  };

  const status = getPreferenceLabel(preference);
  const IconComponent = status.icon;

  return (
    <div className="space-y-2.5 p-3.5 bg-slate-50 dark:bg-slate-900/60 border border-slate-200 dark:border-slate-800 rounded-xl">
      <div className="flex items-center justify-between">
        <span className="text-xs font-semibold text-slate-700 dark:text-slate-200 uppercase tracking-wider flex items-center gap-1.5">
          Optimization Preference
        </span>
        <div className={`px-2 py-0.5 rounded-full border text-[11px] font-semibold flex items-center gap-1.5 ${status.bgColor} ${status.color}`}>
          <IconComponent className="w-3.5 h-3.5" />
          <span>{status.title}</span>
        </div>
      </div>

      {/* Track & Range Input */}
      <div className="space-y-1">
        <div className="relative flex items-center">
          <input
            type="range"
            min="0"
            max="1"
            step="0.05"
            value={preference}
            onChange={(e) => onChange(parseFloat(e.target.value))}
            className="w-full h-2 bg-slate-200 dark:bg-slate-800 rounded-lg appearance-none cursor-pointer accent-indigo-600 focus:outline-none"
          />
        </div>

        {/* Labels below slider */}
        <div className="flex justify-between text-[11px] font-medium text-slate-500 dark:text-slate-400 pt-0.5">
          <span className="flex items-center gap-1">
            <Zap className="w-3 h-3 text-indigo-500" /> Speed
          </span>
          <span className="text-slate-400">Balanced</span>
          <span className="flex items-center gap-1">
            <ShieldCheck className="w-3 h-3 text-emerald-500" /> Safety
          </span>
        </div>
      </div>

      <p className="text-[11px] text-slate-500 dark:text-slate-400 italic">
        {status.subtitle}
      </p>
    </div>
  );
}
