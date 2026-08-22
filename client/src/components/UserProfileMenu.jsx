import React, { useState } from "react";
import { User, LogOut, Shield, Heart, Bookmark, ChevronDown, CheckCircle2 } from "lucide-react";
import { signOutUser } from "../services/auth";

export default function UserProfileMenu({ user, onLogout }) {
  const [isOpen, setIsOpen] = useState(false);

  const handleSignOut = async () => {
    await signOutUser();
    setIsOpen(false);
    onLogout();
  };

  return (
    <div className="relative">
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="flex items-center gap-2 px-2.5 py-1.5 rounded-full bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 hover:border-indigo-400 dark:hover:border-indigo-600 transition-all cursor-pointer"
      >
        <div className="w-6 h-6 rounded-full bg-gradient-to-tr from-indigo-600 to-blue-600 text-white font-bold text-[10px] flex items-center justify-center shadow-sm">
          {user.avatarInitials || "NX"}
        </div>
        <span className="text-xs font-semibold text-slate-800 dark:text-slate-200 max-w-[100px] truncate hidden sm:block">
          {user.fullName || user.email}
        </span>
        <ChevronDown className="w-3.5 h-3.5 text-slate-400" />
      </button>

      {/* Popover Dropdown */}
      {isOpen && (
        <div className="absolute right-0 mt-2 w-56 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl shadow-2xl z-50 p-2 space-y-1.5">
          {/* User Info Header */}
          <div className="p-2.5 border-b border-slate-100 dark:border-slate-800 space-y-0.5">
            <div className="text-xs font-bold text-slate-900 dark:text-white truncate">
              {user.fullName}
            </div>
            <div className="text-[11px] text-slate-400 truncate font-mono">
              {user.email}
            </div>
            <div className="pt-1 flex items-center gap-1 text-[10px] font-semibold text-emerald-600 dark:text-emerald-400">
              <CheckCircle2 className="w-3 h-3" /> Safety Pass Active
            </div>
          </div>

          {/* Quick Account Links */}
          <div className="space-y-0.5 text-xs">
            <div className="px-2.5 py-1.5 rounded-xl hover:bg-slate-50 dark:hover:bg-slate-800/60 flex items-center justify-between text-slate-700 dark:text-slate-300">
              <span className="flex items-center gap-2">
                <Bookmark className="w-3.5 h-3.5 text-indigo-500" /> Saved Routes
              </span>
              <span className="text-[10px] font-bold px-1.5 py-0.2 rounded bg-indigo-50 dark:bg-indigo-950 text-indigo-600 dark:text-indigo-300">
                3
              </span>
            </div>

            <div className="px-2.5 py-1.5 rounded-xl hover:bg-slate-50 dark:hover:bg-slate-800/60 flex items-center justify-between text-slate-700 dark:text-slate-300">
              <span className="flex items-center gap-2">
                <Shield className="w-3.5 h-3.5 text-emerald-500" /> Safety Priority
              </span>
              <span className="text-[10px] font-bold text-slate-400">
                High
              </span>
            </div>
          </div>

          {/* Sign Out Action */}
          <div className="pt-1 border-t border-slate-100 dark:border-slate-800">
            <button
              onClick={handleSignOut}
              className="w-full px-2.5 py-2 rounded-xl text-left text-xs font-medium text-rose-600 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/40 flex items-center gap-2 transition-colors cursor-pointer"
            >
              <LogOut className="w-3.5 h-3.5" /> Sign Out Account
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
