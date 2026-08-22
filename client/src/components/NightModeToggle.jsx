import React from "react";
import { Moon, Eye, AlertCircle } from "lucide-react";

export default function NightModeToggle({ nightMode, onToggle }) {
  if (!nightMode) return null;

  return (
    <div className="p-3 rounded-xl bg-indigo-950/80 border border-indigo-800 text-indigo-100 space-y-1.5 shadow-md shadow-indigo-950/40">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Moon className="w-4 h-4 text-indigo-400 fill-indigo-400" />
          <span className="text-xs font-bold tracking-wide uppercase text-indigo-200">
            NIGHT JOURNEY MODE ACTIVE
          </span>
        </div>
        <span className="px-2 py-0.5 rounded text-[10px] font-mono font-semibold bg-indigo-900 text-indigo-300 border border-indigo-700">
          AFTER-DARK RISK WEIGHTING
        </span>
      </div>
      <p className="text-xs text-indigo-300/90 leading-relaxed">
        Street lighting quality, CCTV surveillance, and isolation levels carry 2.5× higher weighting in route safety evaluations after dark.
      </p>
    </div>
  );
}
