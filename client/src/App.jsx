import React, { useState, useEffect, useCallback } from "react";
import Header from "./components/Header";
import LocationSearch from "./components/LocationSearch";
import PreferenceSlider from "./components/PreferenceSlider";
import NightModeToggle from "./components/NightModeToggle";
import RouteList from "./components/RouteList";
import SafetyScore from "./components/SafetyScore";
import SafetyFactors from "./components/SafetyFactors";
import RouteExplanation from "./components/RouteExplanation";
import MapView from "./components/MapView";
import LoadingState from "./components/LoadingState";
import AuthModal from "./components/AuthModal";
import { fetchGeneratedRoutes, checkBackendHealth } from "./services/api";
import { getActiveSession } from "./services/auth";
import { PRESET_LOCATIONS } from "./services/mockData";
import { Shield, Sparkles, Navigation, AlertTriangle, ArrowRight, Layers, MapPin } from "lucide-react";

export default function App() {
  // Authentication State
  const [user, setUser] = useState(null);
  const [authModalOpen, setAuthModalOpen] = useState(false);
  const [authInitialTab, setAuthInitialTab] = useState("login");

  // Routing Application State
  const [startLocation, setStartLocation] = useState(PRESET_LOCATIONS[0].start);
  const [destination, setDestination] = useState(PRESET_LOCATIONS[0].destination);
  const [preference, setPreference] = useState(0.5); // 0.0 Speed <---> 1.0 Safety
  const [nightMode, setNightMode] = useState(false);
  const [routes, setRoutes] = useState([]);
  const [selectedRouteId, setSelectedRouteId] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [isApiConnected, setIsApiConnected] = useState(false);
  const [activeMobileTab, setActiveMobileTab] = useState("map"); // 'map' or 'details'

  // Initialize Session and Backend Status on mount
  useEffect(() => {
    // Restore persistent user session if available
    const activeUser = getActiveSession();
    if (activeUser) {
      setUser(activeUser);
    }

    // Check Backend API Connection
    checkBackendHealth().then((connected) => setIsApiConnected(connected));
  }, []);

  // Handle Opening Auth Modal
  const handleOpenAuth = (tab = "login") => {
    setAuthInitialTab(tab);
    setAuthModalOpen(true);
  };

  // Generate Routes Function
  const handleGenerateRoutes = useCallback(
    async (overrideNightMode = nightMode, overridePref = preference) => {
      setLoading(true);
      setError(null);

      try {
        const response = await fetchGeneratedRoutes({
          start: startLocation,
          destination,
          preference: overridePref,
          nightMode: overrideNightMode,
        });

        if (response && response.data && response.data.routes) {
          const generatedRoutes = response.data.routes;
          setRoutes(generatedRoutes);

          // Default selected route is the recommended one or the first one
          const recRoute = generatedRoutes.find((r) => r.isRecommended) || generatedRoutes[0];
          setSelectedRouteId(recRoute.id);
        } else {
          throw new Error("Could not compute valid safety routes for these locations.");
        }
      } catch (err) {
        console.error("Route generation error:", err);
        setError("We couldn't find a safe route between these locations. Please adjust parameters.");
      } finally {
        setTimeout(() => setLoading(false), 1200); // minimum loading animation experience
      }
    },
    [startLocation, destination, preference, nightMode]
  );

  // Automatically recalculate route rankings when Preference Slider or Night Mode changes if routes are generated
  useEffect(() => {
    if (routes.length > 0) {
      handleGenerateRoutes(nightMode, preference);
    }
  }, [nightMode, preference]);

  // Handle Preset Selection
  const handleSelectPreset = (preset) => {
    setStartLocation(preset.start);
    setDestination(preset.destination);
    setRoutes([]);
    setSelectedRouteId(null);
  };

  // Swap Locations
  const handleSwapLocations = () => {
    const temp = startLocation;
    setStartLocation(destination);
    setDestination(temp);
  };

  // Selected Route Object
  const selectedRoute = routes.find((r) => r.id === selectedRouteId) || routes[0];

  return (
    <div className={`min-h-screen flex flex-col transition-colors duration-300 ${nightMode ? "night-journey-active bg-slate-950 text-slate-100" : "bg-slate-50 text-slate-900"}`}>
      {/* Header Navigation */}
      <Header
        nightMode={nightMode}
        onToggleNightMode={() => setNightMode((prev) => !prev)}
        onSelectPreset={handleSelectPreset}
        isApiConnected={isApiConnected}
        user={user}
        onOpenAuth={handleOpenAuth}
        onLogout={() => setUser(null)}
      />

      {/* Auth Modal for Login & Signup */}
      <AuthModal
        isOpen={authModalOpen}
        onClose={() => setAuthModalOpen(false)}
        initialTab={authInitialTab}
        onAuthSuccess={(authUser) => setUser(authUser)}
      />

      {/* Mobile Tab Toggle (Map vs Routes Controls) */}
      <div className="lg:hidden flex border-b border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 sticky top-16 z-20">
        <button
          onClick={() => setActiveMobileTab("controls")}
          className={`flex-1 py-2.5 text-xs font-bold text-center border-b-2 flex items-center justify-center gap-1.5 ${
            activeMobileTab === "controls"
              ? "border-indigo-600 text-indigo-600 dark:text-indigo-400"
              : "border-transparent text-slate-500"
          }`}
        >
          <Layers className="w-4 h-4" /> Controls & Results {routes.length > 0 && `(${routes.length})`}
        </button>
        <button
          onClick={() => setActiveMobileTab("map")}
          className={`flex-1 py-2.5 text-xs font-bold text-center border-b-2 flex items-center justify-center gap-1.5 ${
            activeMobileTab === "map"
              ? "border-indigo-600 text-indigo-600 dark:text-indigo-400"
              : "border-transparent text-slate-500"
          }`}
        >
          <MapPin className="w-4 h-4" /> Interactive Map
        </button>
      </div>

      {/* Main App Workspace Layout */}
      <main className="flex-1 max-w-7xl w-full mx-auto p-3 lg:p-6 grid grid-cols-1 lg:grid-cols-12 gap-5">
        
        {/* LEFT PANEL: Controls, Search, Route Cards & Analysis (5 cols) */}
        <div className={`lg:col-span-5 space-y-4 ${activeMobileTab === "controls" ? "block" : "hidden lg:block"}`}>
          
          {/* Main Control Panel Card */}
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-4 shadow-sm space-y-4">
            
            {/* Header Title inside panel */}
            <div className="space-y-1">
              <h2 className="text-base font-bold text-slate-900 dark:text-white flex items-center gap-2">
                <Shield className="w-5 h-5 text-indigo-600 dark:text-indigo-400" />
                Safety Route Planner
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Navigate with safety in mind. Find routes that balance safety, time and distance.
              </p>
            </div>

            {/* Location Inputs */}
            <LocationSearch
              startLocation={startLocation}
              destination={destination}
              onStartChange={setStartLocation}
              onDestChange={setDestination}
              onSwap={handleSwapLocations}
            />

            {/* Preference Slider */}
            <PreferenceSlider
              preference={preference}
              onChange={setPreference}
            />

            {/* Night Journey Active Context Info */}
            <NightModeToggle nightMode={nightMode} />

            {/* Submit CTA Button */}
            <button
              onClick={() => handleGenerateRoutes()}
              disabled={loading}
              className="w-full py-3 px-4 bg-gradient-to-r from-indigo-600 to-blue-600 hover:from-indigo-700 hover:to-blue-700 active:scale-[0.99] text-white font-bold text-sm rounded-xl shadow-lg shadow-indigo-500/25 flex items-center justify-center gap-2 transition-all cursor-pointer disabled:opacity-50"
            >
              {loading ? (
                <span>Evaluating Safety Factors...</span>
              ) : (
                <>
                  <Navigation className="w-4 h-4" />
                  <span>Find Safe Route</span>
                  <ArrowRight className="w-4 h-4" />
                </>
              )}
            </button>

            {/* Trust Statement */}
            <div className="text-[11px] text-slate-400 dark:text-slate-500 text-center italic">
              "Safety-aware route recommendations based on environmental risk factors."
            </div>
          </div>

          {/* Quick Preset Buttons if no routes yet */}
          {routes.length === 0 && !loading && (
            <div className="bg-slate-100/80 dark:bg-slate-900/40 border border-slate-200 dark:border-slate-800 rounded-2xl p-4 space-y-2">
              <span className="text-xs font-bold text-slate-500 uppercase tracking-wider flex items-center gap-1.5">
                <Sparkles className="w-3.5 h-3.5 text-amber-500" /> Quick Demo Scenarios
              </span>
              <div className="grid grid-cols-1 gap-2">
                {PRESET_LOCATIONS.map((preset) => (
                  <button
                    key={preset.id}
                    onClick={() => {
                      handleSelectPreset(preset);
                      handleGenerateRoutes();
                    }}
                    className="p-2.5 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 hover:border-indigo-400 dark:hover:border-indigo-600 text-left text-xs font-medium text-slate-700 dark:text-slate-200 flex items-center justify-between group transition-all"
                  >
                    <div>
                      <div className="font-bold text-slate-900 dark:text-slate-100 group-hover:text-indigo-600 dark:group-hover:text-indigo-400">
                        {preset.label}
                      </div>
                      <div className="text-[10px] text-slate-400">{preset.description}</div>
                    </div>
                    <ArrowRight className="w-4 h-4 text-slate-300 group-hover:text-indigo-600 transform group-hover:translate-x-0.5 transition-all" />
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Loading Animation */}
          {loading && <LoadingState />}

          {/* Error Banner */}
          {error && (
            <div className="p-4 bg-rose-50 dark:bg-rose-950/80 border border-rose-200 dark:border-rose-800 rounded-2xl text-rose-800 dark:text-rose-200 space-y-2 text-xs">
              <div className="flex items-center gap-2 font-bold">
                <AlertTriangle className="w-4 h-4 text-rose-600" /> Route Processing Warning
              </div>
              <p>{error}</p>
              <button
                onClick={() => handleGenerateRoutes()}
                className="px-3 py-1 bg-rose-600 text-white font-semibold rounded-lg hover:bg-rose-700"
              >
                Try Again
              </button>
            </div>
          )}

          {/* Generated Route Alternatives */}
          {!loading && routes.length > 0 && (
            <>
              <RouteList
                routes={routes}
                selectedRouteId={selectedRouteId}
                onSelectRoute={setSelectedRouteId}
              />

              {/* Selected Route Safety Analysis */}
              {selectedRoute && (
                <div className="space-y-4 pt-2">
                  <SafetyScore
                    score={selectedRoute.safetyScore}
                    riskLevel={selectedRoute.riskLevel}
                  />

                  <RouteExplanation
                    explanation={selectedRoute.explanation}
                    tradeoff={selectedRoute.tradeoff}
                    category={selectedRoute.category}
                  />

                  <SafetyFactors factors={selectedRoute.factors} />
                </div>
              )}
            </>
          )}
        </div>

        {/* RIGHT PANEL: Interactive Leaflet Map (7 cols) */}
        <div className={`lg:col-span-7 h-[calc(100vh-100px)] sticky top-20 ${activeMobileTab === "map" ? "block" : "hidden lg:block"}`}>
          <MapView
            start={startLocation}
            destination={destination}
            routes={routes}
            selectedRouteId={selectedRouteId}
            onSelectRoute={setSelectedRouteId}
            nightMode={nightMode}
          />
        </div>

      </main>
    </div>
  );
}
