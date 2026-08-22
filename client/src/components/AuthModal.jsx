import React, { useState } from "react";
import { Shield, X, Mail, Lock, User, Eye, EyeOff, Sparkles, ArrowRight, Loader2, CheckCircle2 } from "lucide-react";
import { signInUser, signUpUser } from "../services/auth";

export default function AuthModal({ isOpen, onClose, onAuthSuccess, initialTab = "login" }) {
  const [activeTab, setActiveTab] = useState(initialTab); // 'login' or 'signup'
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [fullName, setFullName] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [successMsg, setSuccessMsg] = useState(null);

  if (!isOpen) return null;

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError(null);
    setSuccessMsg(null);
    setLoading(true);

    try {
      if (activeTab === "login") {
        const result = await signInUser({ email, password });
        if (result.success) {
          setSuccessMsg(result.message);
          setTimeout(() => {
            onAuthSuccess(result.user);
            onClose();
          }, 600);
        } else {
          setError(result.error);
        }
      } else {
        const result = await signUpUser({ email, password, fullName });
        if (result.success) {
          setSuccessMsg(result.message);
          setTimeout(() => {
            onAuthSuccess(result.user);
            onClose();
          }, 600);
        } else {
          setError(result.error);
        }
      }
    } catch (err) {
      setError("An unexpected error occurred. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  // Quick 1-click Demo Account handler for judges
  const handleQuickDemoLogin = async () => {
    setEmail("demo@nexora.io");
    setPassword("nexora123");
    setLoading(true);
    setError(null);

    const result = await signInUser({ email: "demo@nexora.io", password: "nexora123" });
    setLoading(false);
    if (result.success) {
      setSuccessMsg("Logged in with Demo Account!");
      setTimeout(() => {
        onAuthSuccess(result.user);
        onClose();
      }, 500);
    } else {
      setError(result.error);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/70 backdrop-blur-md animate-fadeIn">
      {/* Modal Dialog */}
      <div className="relative w-full max-w-md bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl shadow-2xl overflow-hidden space-y-0">
        
        {/* Header Header */}
        <div className="p-6 bg-gradient-to-br from-indigo-900 via-indigo-950 to-slate-950 text-white relative">
          <button
            onClick={onClose}
            className="absolute top-4 right-4 p-1.5 rounded-full bg-white/10 hover:bg-white/20 text-white transition-colors"
          >
            <X className="w-4 h-4" />
          </button>

          <div className="flex items-center gap-2.5 mb-2">
            <div className="w-8 h-8 rounded-lg bg-indigo-600 flex items-center justify-center text-white">
              <Shield className="w-4.5 h-4.5" />
            </div>
            <span className="font-bold tracking-tight text-lg">NEXORA</span>
          </div>

          <h2 className="font-bold text-xl text-white">
            {activeTab === "login" ? "Welcome Back to Nexora" : "Create Your Safety Account"}
          </h2>
          <p className="text-xs text-indigo-200/80 mt-1">
            {activeTab === "login"
              ? "Sign in to access personalized safety routes and history."
              : "Register to save preferred safety factors and custom routes."}
          </p>

          {/* Dual Tabs */}
          <div className="flex mt-4 p-1 bg-slate-900/60 rounded-xl border border-indigo-500/20 text-xs font-semibold">
            <button
              onClick={() => {
                setActiveTab("login");
                setError(null);
              }}
              className={`flex-1 py-2 rounded-lg transition-all ${
                activeTab === "login"
                  ? "bg-indigo-600 text-white shadow-md"
                  : "text-indigo-200 hover:text-white"
              }`}
            >
              Log In
            </button>
            <button
              onClick={() => {
                setActiveTab("signup");
                setError(null);
              }}
              className={`flex-1 py-2 rounded-lg transition-all ${
                activeTab === "signup"
                  ? "bg-indigo-600 text-white shadow-md"
                  : "text-indigo-200 hover:text-white"
              }`}
            >
              Sign Up
            </button>
          </div>
        </div>

        {/* Body Form */}
        <div className="p-6 space-y-4">
          
          {/* Quick Demo Trigger Button */}
          <button
            onClick={handleQuickDemoLogin}
            type="button"
            className="w-full py-2.5 px-3 bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-800/80 hover:bg-amber-100 dark:hover:bg-amber-900/50 rounded-xl text-xs font-semibold text-amber-900 dark:text-amber-200 flex items-center justify-between transition-colors group cursor-pointer"
          >
            <div className="flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-amber-500" />
              <span>1-Click Hackathon Demo User</span>
            </div>
            <span className="text-[10px] font-mono bg-amber-200 dark:bg-amber-900 px-1.5 py-0.5 rounded">
              demo@nexora.io
            </span>
          </button>

          {error && (
            <div className="p-3 bg-rose-50 dark:bg-rose-950/80 border border-rose-200 dark:border-rose-800 rounded-xl text-xs font-medium text-rose-800 dark:text-rose-200">
              {error}
            </div>
          )}

          {successMsg && (
            <div className="p-3 bg-emerald-50 dark:bg-emerald-950/80 border border-emerald-200 dark:border-emerald-800 rounded-xl text-xs font-semibold text-emerald-800 dark:text-emerald-200 flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-emerald-500" />
              {successMsg}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-3.5">
            {/* Full Name for Signup */}
            {activeTab === "signup" && (
              <div className="space-y-1">
                <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">Full Name</label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-400">
                    <User className="w-4 h-4" />
                  </div>
                  <input
                    type="text"
                    required
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    placeholder="e.g. Sarah Jenkins"
                    className="w-full pl-9 pr-3 py-2 bg-slate-50 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 rounded-xl text-xs font-medium text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  />
                </div>
              </div>
            )}

            {/* Email Field */}
            <div className="space-y-1">
              <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">Email Address</label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-400">
                  <Mail className="w-4 h-4" />
                </div>
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="user@example.com"
                  className="w-full pl-9 pr-3 py-2 bg-slate-50 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 rounded-xl text-xs font-medium text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                />
              </div>
            </div>

            {/* Password Field */}
            <div className="space-y-1">
              <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">Password</label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-400">
                  <Lock className="w-4 h-4" />
                </div>
                <input
                  type={showPassword ? "text" : "password"}
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full pl-9 pr-9 py-2 bg-slate-50 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 rounded-xl text-xs font-medium text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute inset-y-0 right-0 pr-3 flex items-center text-slate-400 hover:text-slate-600"
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            {/* Submit Button */}
            <button
              type="submit"
              disabled={loading}
              className="w-full py-2.5 px-4 bg-indigo-600 hover:bg-indigo-700 active:scale-[0.99] text-white font-bold text-xs rounded-xl shadow-lg shadow-indigo-600/20 flex items-center justify-center gap-2 transition-all cursor-pointer disabled:opacity-50 mt-2"
            >
              {loading ? (
                <Loader2 className="w-4 h-4 animate-spin text-white" />
              ) : (
                <>
                  <span>{activeTab === "login" ? "Sign In to Nexora" : "Create Free Account"}</span>
                  <ArrowRight className="w-4 h-4" />
                </>
              )}
            </button>
          </form>

          {/* Toggle Footnote */}
          <div className="text-center pt-1 text-xs text-slate-500 dark:text-slate-400">
            {activeTab === "login" ? (
              <span>
                Don't have an account?{" "}
                <button
                  onClick={() => {
                    setActiveTab("signup");
                    setError(null);
                  }}
                  className="font-bold text-indigo-600 dark:text-indigo-400 hover:underline"
                >
                  Sign Up
                </button>
              </span>
            ) : (
              <span>
                Already have an account?{" "}
                <button
                  onClick={() => {
                    setActiveTab("login");
                    setError(null);
                  }}
                  className="font-bold text-indigo-600 dark:text-indigo-400 hover:underline"
                >
                  Log In
                </button>
              </span>
            )}
          </div>

        </div>
      </div>
    </div>
  );
}
