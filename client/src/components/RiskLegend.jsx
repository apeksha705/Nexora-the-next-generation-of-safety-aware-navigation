import React from "react";

export default function RiskLegend() {
  return (
    <div className="bg-white/90 dark:bg-slate-950/90 backdrop-blur-md border border-slate-200 dark:border-slate-800 p-2.5 rounded-xl shadow-lg text-xs space-y-1.5 z-[400] pointer-events-auto">
      <div className="text-[10px] font-bold uppercase tracking-wider text-slate-400 dark:text-slate-500">
        Route Safety Legend
      </div>
      <div className="flex items-center gap-3">
        <div className="flex items-center gap-1.5">
          <span className="w-3 h-1 rounded-full bg-emerald-500"></span>
          <span className="font-semibold text-slate-700 dark:text-slate-200">Safest</span>
        </div>
        <div className="flex items-center gap-1.5">
          <span className="w-3 h-1 rounded-full bg-amber-500"></span>
          <span className="font-semibold text-slate-700 dark:text-slate-200">Balanced</span>
        </div>
        <div className="flex items-center gap-1.5">
          <span className="w-3 h-1 rounded-full bg-indigo-500"></span>
          <span className="font-semibold text-slate-700 dark:text-slate-200">Fastest</span>
        </div>
      </div>
    </div>
  );
}
