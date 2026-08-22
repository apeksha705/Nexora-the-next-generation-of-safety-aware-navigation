import React from "react";
import { Shield, Moon, Sun, Sparkles, Server, LogIn, UserPlus } from "lucide-react";
import { PRESET_LOCATIONS } from "../services/mockData";
import UserProfileMenu from "./UserProfileMenu";

export default function Header({
  nightMode,
  onToggleNightMode,
  onSelectPreset,
  isApiConnected,
  user,
  onOpenAuth,
  onLogout,
}) {
  return (
    <header className="h-16 border-b border-slate-200 dark:border-slate-800 bg-white/90 dark:bg-slate-950/90 backdrop-blur-md px-4 lg:px-6 flex items-center justify-between sticky top-0 z-30 transition-colors duration-200">
      {/* Brand logo & name */}
      <div className="flex items-center gap-3">
        <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-indigo-600 via-indigo-700 to-blue-600 flex items-center justify-center text-white shadow-md shadow-indigo-500/20">
          <Shield className="w-5.5 h-5.5 text-white" />
        </div>
        <div>
          <div className="flex items-center gap-2">
            <h1 className="font-bold text-lg tracking-tight text-slate-900 dark:text-white flex items-center gap-1.5">
              NEXORA
            </h1>
            <span className="px-2 py-0.5 text-[10px] font-semibold tracking-wider uppercase rounded-full bg-indigo-50 dark:bg-indigo-950/80 text-indigo-700 dark:text-indigo-300 border border-indigo-200/80 dark:border-indigo-800">
              Safety-Aware
            </span>
          </div>
          <p className="text-xs text-slate-500 dark:text-slate-400 hidden sm:block">
            Intelligent Safety Navigation Platform
          </p>
        </div>
      </div>

      {/* Center/Right Actions */}
      <div className="flex items-center gap-2 sm:gap-3">
        {/* Preset Selector Dropdown for Hackathon Judging */}
        <div className="hidden md:flex items-center gap-1.5">
          <Sparkles className="w-4 h-4 text-amber-500" />
          <select
            onChange={(e) => {
              const preset = PRESET_LOCATIONS.find((p) => p.id === e.target.value);
              if (preset) onSelectPreset(preset);
            }}
            defaultValue=""
            className="text-xs font-medium bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-200 rounded-lg px-2.5 py-1.5 focus:outline-none focus:ring-2 focus:ring-indigo-500 cursor-pointer"
          >
            <option value="" disabled>⚡ Demo Presets...</option>
            {PRESET_LOCATIONS.map((preset) => (
              <option key={preset.id} value={preset.id}>
                {preset.label}
              </option>
            ))}
          </select>
        </div>

        {/* Backend Status Indicator */}
        <div className="hidden xl:flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-mono bg-slate-100 dark:bg-slate-900 text-slate-600 dark:text-slate-400 border border-slate-200 dark:border-slate-800">
          <Server className="w-3.5 h-3.5 text-slate-400" />
          <span>{isApiConnected ? "API Connected" : "Safety Engine Active"}</span>
        </div>

        {/* Night Journey Toggle */}
        <button
          onClick={onToggleNightMode}
          className={`flex items-center gap-2 px-3 py-1.5 rounded-full text-xs font-medium transition-all duration-200 border ${
            nightMode
              ? "bg-indigo-950 text-indigo-200 border-indigo-700/80 shadow-md shadow-indigo-900/30 ring-2 ring-indigo-500/20"
              : "bg-slate-100 text-slate-700 hover:bg-slate-200 border-slate-200 dark:bg-slate-900 dark:text-slate-300 dark:border-slate-800"
          }`}
          title="Toggle Night Journey Mode for weighted nocturnal safety assessment"
        >
          {nightMode ? (
            <>
              <Moon className="w-4 h-4 text-indigo-400 fill-indigo-400 animate-pulse-subtle" />
              <span className="font-semibold text-indigo-300 hidden sm:inline">Night Journey</span>
              <span className="w-2 h-2 rounded-full bg-emerald-400 animate-ping"></span>
            </>
          ) : (
            <>
              <Sun className="w-4 h-4 text-amber-500" />
              <span className="hidden sm:inline">Night Journey</span>
            </>
          )}
        </button>

        {/* Auth Actions: Logged In vs Logged Out */}
        {user ? (
          <UserProfileMenu user={user} onLogout={onLogout} />
        ) : (
          <div className="flex items-center gap-1.5">
            <button
              onClick={() => onOpenAuth("login")}
              className="px-3 py-1.5 text-xs font-semibold text-slate-700 hover:text-slate-900 dark:text-slate-200 dark:hover:text-white bg-slate-100 hover:bg-slate-200 dark:bg-slate-900 dark:hover:bg-slate-800 border border-slate-200 dark:border-slate-800 rounded-lg flex items-center gap-1.5 transition-all cursor-pointer"
            >
              <LogIn className="w-3.5 h-3.5 text-indigo-600 dark:text-indigo-400" />
              <span>Log In</span>
            </button>

            <button
              onClick={() => onOpenAuth("signup")}
              className="px-3 py-1.5 text-xs font-semibold text-white bg-indigo-600 hover:bg-indigo-700 rounded-lg flex items-center gap-1.5 shadow-sm shadow-indigo-500/20 transition-all cursor-pointer"
            >
              <UserPlus className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Sign Up</span>
            </button>
          </div>
        )}
      </div>
    </header>
  );
}
