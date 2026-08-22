import React, { useState, useEffect } from "react";
import { MapPin, X, ArrowUpDown } from "lucide-react";
import { fetchLocations } from "../services/api";

export default function LocationSearch({
  startLocation,
  destination,
  onStartChange,
  onDestChange,
  onSwap,
}) {
  const [allLocations, setAllLocations] = useState([]);
  const [startQuery, setStartQuery] = useState("");
  const [destQuery, setDestQuery] = useState("");
  const [showStartSuggestions, setShowStartSuggestions] = useState(false);
  const [showDestSuggestions, setShowDestSuggestions] = useState(false);

  // Load all locations once on mount from the backend API
  useEffect(() => {
    fetchLocations().then(setAllLocations).catch(() => {});
  }, []);

  const filterLocations = (query) => {
    if (!query.trim()) return allLocations.slice(0, 8);
    const q = query.toLowerCase();
    return allLocations
      .filter(
        (loc) =>
          loc.name.toLowerCase().includes(q) ||
          loc.city.toLowerCase().includes(q) ||
          loc.state.toLowerCase().includes(q)
      )
      .slice(0, 8);
  };

  const handleSelectStart = (place) => {
    onStartChange(place);
    setStartQuery(place.name);
    setShowStartSuggestions(false);
  };

  const handleSelectDest = (place) => {
    onDestChange(place);
    setDestQuery(place.name);
    setShowDestSuggestions(false);
  };

  return (
    <div className="space-y-3">
      <div className="relative space-y-2">

        {/* ── Start Location Input ── */}
        <div className="relative">
          <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none">
            <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 ring-4 ring-emerald-500/20"></span>
          </div>
          <input
            type="text"
            value={startQuery || startLocation?.name || ""}
            onChange={(e) => {
              setStartQuery(e.target.value);
              setShowStartSuggestions(true);
            }}
            onFocus={() => setShowStartSuggestions(true)}
            onBlur={() => setTimeout(() => setShowStartSuggestions(false), 200)}
            placeholder="Search starting location..."
            className="w-full pl-9 pr-9 py-2.5 bg-slate-50 dark:bg-slate-900/90 border border-slate-200 dark:border-slate-800 rounded-xl text-sm font-medium text-slate-900 dark:text-slate-100 placeholder-slate-400 dark:placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/50 focus:border-indigo-500 transition-all duration-150"
          />
          {(startQuery || startLocation?.name) && (
            <button
              onClick={() => { onStartChange(null); setStartQuery(""); }}
              className="absolute inset-y-0 right-0 pr-3 flex items-center text-slate-400 hover:text-slate-600 dark:hover:text-slate-200"
            >
              <X className="w-4 h-4" />
            </button>
          )}
          {showStartSuggestions && (
            <div className="absolute top-full left-0 right-0 mt-1 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl shadow-xl z-50 overflow-hidden py-1 max-h-56 overflow-y-auto">
              <div className="px-3 py-1.5 text-[11px] font-semibold text-slate-400 dark:text-slate-500 uppercase tracking-wider">
                {allLocations.length > 0 ? `${allLocations.length} locations` : "Loading..."}
              </div>
              {filterLocations(startQuery).map((place, idx) => (
                <button
                  key={idx}
                  onMouseDown={() => handleSelectStart(place)}
                  className="w-full px-3 py-2 text-left hover:bg-indigo-50 dark:hover:bg-indigo-950/50 flex items-center justify-between group transition-colors"
                >
                  <div className="flex items-center gap-2">
                    <MapPin className="w-3.5 h-3.5 text-slate-400 group-hover:text-indigo-600 dark:group-hover:text-indigo-400" />
                    <div>
                      <div className="text-xs font-medium text-slate-700 dark:text-slate-200 group-hover:text-indigo-900 dark:group-hover:text-indigo-100">
                        {place.name}
                      </div>
                      <div className="text-[10px] text-slate-400">{place.city}, {place.state}</div>
                    </div>
                  </div>
                  <span className="text-[10px] text-slate-400 px-1.5 py-0.5 rounded bg-slate-100 dark:bg-slate-800 shrink-0">
                    {place.type}
                  </span>
                </button>
              ))}
            </div>
          )}
        </div>

        {/* ── Swap Button ── */}
        <div className="absolute right-3 top-[34px] -translate-y-1/2 z-10">
          <button
            onClick={onSwap}
            title="Swap start & destination"
            className="w-7 h-7 rounded-full bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 flex items-center justify-center text-slate-500 hover:text-indigo-600 dark:text-slate-400 dark:hover:text-indigo-400 shadow-sm hover:scale-105 transition-all"
          >
            <ArrowUpDown className="w-3.5 h-3.5 rotate-90" />
          </button>
        </div>

        {/* ── Destination Input ── */}
        <div className="relative">
          <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none">
            <span className="w-2.5 h-2.5 rounded-full bg-indigo-600 ring-4 ring-indigo-500/20"></span>
          </div>
          <input
            type="text"
            value={destQuery || destination?.name || ""}
            onChange={(e) => {
              setDestQuery(e.target.value);
              setShowDestSuggestions(true);
            }}
            onFocus={() => setShowDestSuggestions(true)}
            onBlur={() => setTimeout(() => setShowDestSuggestions(false), 200)}
            placeholder="Where are you going?"
            className="w-full pl-9 pr-9 py-2.5 bg-slate-50 dark:bg-slate-900/90 border border-slate-200 dark:border-slate-800 rounded-xl text-sm font-medium text-slate-900 dark:text-slate-100 placeholder-slate-400 dark:placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/50 focus:border-indigo-500 transition-all duration-150"
          />
          {(destQuery || destination?.name) && (
            <button
              onClick={() => { onDestChange(null); setDestQuery(""); }}
              className="absolute inset-y-0 right-0 pr-3 flex items-center text-slate-400 hover:text-slate-600 dark:hover:text-slate-200"
            >
              <X className="w-4 h-4" />
            </button>
          )}
          {showDestSuggestions && (
            <div className="absolute top-full left-0 right-0 mt-1 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl shadow-xl z-50 overflow-hidden py-1 max-h-56 overflow-y-auto">
              <div className="px-3 py-1.5 text-[11px] font-semibold text-slate-400 dark:text-slate-500 uppercase tracking-wider">
                {allLocations.length > 0 ? `${allLocations.length} locations` : "Loading..."}
              </div>
              {filterLocations(destQuery).map((place, idx) => (
                <button
                  key={idx}
                  onMouseDown={() => handleSelectDest(place)}
                  className="w-full px-3 py-2 text-left hover:bg-indigo-50 dark:hover:bg-indigo-950/50 flex items-center justify-between group transition-colors"
                >
                  <div className="flex items-center gap-2">
                    <MapPin className="w-3.5 h-3.5 text-slate-400 group-hover:text-indigo-600 dark:group-hover:text-indigo-400" />
                    <div>
                      <div className="text-xs font-medium text-slate-700 dark:text-slate-200 group-hover:text-indigo-900 dark:group-hover:text-indigo-100">
                        {place.name}
                      </div>
                      <div className="text-[10px] text-slate-400">{place.city}, {place.state}</div>
                    </div>
                  </div>
                  <span className="text-[10px] text-slate-400 px-1.5 py-0.5 rounded bg-slate-100 dark:bg-slate-800 shrink-0">
                    {place.type}
                  </span>
                </button>
              ))}
            </div>
          )}
        </div>

      </div>
    </div>
  );
}
