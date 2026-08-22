import React, { useEffect, useState } from "react";
import { Shield, Sparkles, CheckCircle2, Loader2 } from "lucide-react";

export default function LoadingState() {
  const [currentStep, setCurrentStep] = useState(0);

  const steps = [
    "Searching route alternatives...",
    "Evaluating lighting, crowd & CCTV factors...",
    "Computing safety index scores...",
    "Finalizing safety-aware recommendations..."
  ];

  useEffect(() => {
    const timer1 = setTimeout(() => setCurrentStep(1), 350);
    const timer2 = setTimeout(() => setCurrentStep(2), 700);
    const timer3 = setTimeout(() => setCurrentStep(3), 1050);

    return () => {
      clearTimeout(timer1);
      clearTimeout(timer2);
      clearTimeout(timer3);
    };
  }, []);

  return (
    <div className="p-6 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl space-y-4 shadow-xl text-center my-4">
      <div className="w-12 h-12 mx-auto rounded-2xl bg-indigo-50 dark:bg-indigo-950 border border-indigo-200 dark:border-indigo-800 flex items-center justify-center text-indigo-600 dark:text-indigo-400">
        <Loader2 className="w-6 h-6 animate-spin text-indigo-600 dark:text-indigo-400" />
      </div>

      <div className="space-y-1">
        <h3 className="font-bold text-base text-slate-900 dark:text-slate-100">
          Analyzing Safety Routes...
        </h3>
        <p className="text-xs text-slate-500 dark:text-slate-400">
          NEXORA Safety Engine is evaluating environmental risk factors
        </p>
      </div>

      <div className="space-y-2 text-left pt-2 max-w-xs mx-auto">
        {steps.map((text, idx) => {
          const isDone = idx < currentStep;
          const isCurrent = idx === currentStep;

          return (
            <div
              key={idx}
              className={`flex items-center gap-2.5 text-xs font-medium transition-all duration-300 ${
                isDone
                  ? "text-emerald-600 dark:text-emerald-400 font-semibold"
                  : isCurrent
                  ? "text-indigo-600 dark:text-indigo-400 font-bold"
                  : "text-slate-400 opacity-40"
              }`}
            >
              {isDone ? (
                <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0" />
              ) : isCurrent ? (
                <Loader2 className="w-4 h-4 text-indigo-500 animate-spin shrink-0" />
              ) : (
                <div className="w-4 h-4 rounded-full border border-slate-300 dark:border-slate-700 shrink-0"></div>
              )}
              <span>{text}</span>
            </div>
          );
        })}
      </div>
    </div>
  );
}
