import React from "react";
import { CheckCircle2, Clock, Info, ShieldCheck, Zap } from "lucide-react";

export default function RouteExplanation({ explanation, tradeoff, category }) {
  if (!explanation || explanation.length === 0) return null;

  return (
    <div className="p-4 bg-slate-50 dark:bg-slate-900/80 border border-slate-200 dark:border-slate-800 rounded-2xl space-y-3 shadow-sm">
      <div className="flex items-center gap-2">
        <ShieldCheck className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
        <h3 className="text-xs font-bold uppercase tracking-wider text-slate-800 dark:text-slate-100">
          Why Is This Route Recommended?
        </h3>
      </div>

      {/* Bullet Explanations */}
      <ul className="space-y-2">
        {explanation.map((item, idx) => (
          <li key={idx} className="flex items-start gap-2.5 text-xs text-slate-700 dark:text-slate-300">
            <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0 mt-0.5" />
            <span className="leading-snug">{item}</span>
          </li>
        ))}
      </ul>

      {/* Trade-off Callout */}
      {tradeoff && (
        <div className="pt-2 border-t border-slate-200/80 dark:border-slate-800 flex items-start gap-2 text-xs font-medium text-slate-600 dark:text-slate-300 bg-white/60 dark:bg-slate-950/40 p-2.5 rounded-xl border">
          <Clock className="w-4 h-4 text-indigo-500 shrink-0 mt-0.5" />
          <div>
            <span className="font-semibold text-indigo-900 dark:text-indigo-300 uppercase text-[10px] tracking-wider block">
              Route Trade-off Assessment
            </span>
            <span>
              {typeof tradeoff === "object"
                ? tradeoff.additionalMinutes === 0
                  ? "This is the fastest available route."
                  : `Adds ${tradeoff.additionalMinutes} min compared to the fastest route.`
                : tradeoff}
            </span>
          </div>
        </div>
      )}
    </div>
  );
}
