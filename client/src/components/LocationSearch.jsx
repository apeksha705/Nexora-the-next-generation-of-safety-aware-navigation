import React, { useState } from "react";
import { Search, MapPin, Navigation, X, ArrowUpDown, ArrowDown, ArrowUp, Compass } from "lucide-react";
import { PRESET_LOCATIONS } from "../services/mockData";

export default function LocationSearch({
  startLocation,
  destination,
  onStartChange,
  onDestChange,
  onSwap,
  onFindRoute,
  isLoading
}) {
  const [showStartSuggestions, setShowStartSuggestions] = useState(false);
  const [showDestSuggestions, setShowDestSuggestions] = useState(false);

  const samplePlaces = [
    { name: "University North Gate", lat: 28.6139, lng: 77.2090, type: "Campus" },
    { name: "Downtown Central Plaza", lat: 28.6353, lng: 77.2250, type: "Commercial" },
    { name: "City Center Metro Station", lat: 28.5355, lng: 77.3910, type: "Transit" },
    { name: "Tech Innovation Hub", lat: 28.5480, lng: 77.4120, type: "Workplace" },
    { name: "Central Railway Terminal", lat: 19.0760, lng: 72.8777, type: "Station" },
    { name: "Green Valley Heights", lat: 19.0550, lng: 72.8350, type: "Residential" },
  ];

  const handleSelectStart = (place) => {
    onStartChange(place);
    setShowStartSuggestions(false);
  };

  const handleSelectDest = (place) => {
    onDestChange(place);
    setShowDestSuggestions(false);
  };

  return (
    <div className="space-y-3">
      <div className="relative space-y-2">
        {/* Start Location Input */}
        <div className="relative">
          <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none">
            <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 ring-4 ring-emerald-500/20"></span>
          </div>
          <input
            type="text"
            value={startLocation?.name || ""}
            onChange={(e) => onStartChange({ ...startLocation, name: e.target.value })}
            onFocus={() => setShowStartSuggestions(true)}
            onBlur={() => setTimeout(() => setShowStartSuggestions(false), 200)}
            placeholder="Search starting location..."
            className="w-full pl-9 pr-9 py-2.5 bg-slate-50 dark:bg-slate-900/90 border border-slate-200 dark:border-slate-800 rounded-xl text-sm font-medium text-slate-900 dark:text-slate-100 placeholder-slate-400 dark:placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/50 focus:border-indigo-500 transition-all duration-150"
          />
          {startLocation?.name && (
            <button
              onClick={() => onStartChange({ name: "", lat: 28.6139, lng: 77.2090 })}
              className="absolute inset-y-0 right-0 pr-3 flex items-center text-slate-400 hover:text-slate-600 dark:hover:text-slate-200"
            >
              <X className="w-4 h-4" />
            </button>
          )}

          {/* Autocomplete Popup Start */}
          {showStartSuggestions && (
            <div className="absolute top-full left-0 right-0 mt-1 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl shadow-xl z-50 overflow-hidden py-1 max-h-48 overflow-y-auto">
              <div className="px-3 py-1.5 text-[11px] font-semibold text-slate-400 dark:text-slate-500 uppercase tracking-wider">
                Suggested Locations
              </div>
              {samplePlaces.map((place, idx) => (
                <button
                  key={idx}
                  onMouseDown={() => handleSelectStart(place)}
                  className="w-full px-3 py-2 text-left hover:bg-indigo-50 dark:hover:bg-indigo-950/50 flex items-center justify-between group transition-colors"
                >
                  <div className="flex items-center gap-2">
                    <MapPin className="w-3.5 h-3.5 text-slate-400 group-hover:text-indigo-600 dark:group-hover:text-indigo-400" />
                    <span className="text-xs font-medium text-slate-700 dark:text-slate-200 group-hover:text-indigo-900 dark:group-hover:text-indigo-100">
                      {place.name}
                    </span>
                  </div>
                  <span className="text-[10px] text-slate-400 px-1.5 py-0.5 rounded bg-slate-100 dark:bg-slate-800">
                    {place.type}
                  </span>
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Swap Button Floating */}
        <div className="absolute right-3 top-[34px] -translate-y-1/2 z-10">
          <button
            onClick={onSwap}
            title="Swap start & destination"
            className="w-7 h-7 rounded-full bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 flex items-center justify-center text-slate-500 hover:text-indigo-600 dark:text-slate-400 dark:hover:text-indigo-400 shadow-sm hover:scale-105 transition-all"
          >
            <ArrowUpDown className="w-3.5 h-3.5 rotate-90" />
          </button>
        </div>

        {/* Destination Input */}
        <div className="relative">
          <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none">
            <span className="w-2.5 h-2.5 rounded-full bg-indigo-600 ring-4 ring-indigo-500/20"></span>
          </div>
          <input
            type="text"
            value={destination?.name || ""}
            onChange={(e) => onDestChange({ ...destination, name: e.target.value })}
            onFocus={() => setShowDestSuggestions(true)}
            onBlur={() => setTimeout(() => setShowDestSuggestions(false), 200)}
            placeholder="Where are you going?"
            className="w-full pl-9 pr-9 py-2.5 bg-slate-50 dark:bg-slate-900/90 border border-slate-200 dark:border-slate-800 rounded-xl text-sm font-medium text-slate-900 dark:text-slate-100 placeholder-slate-400 dark:placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/50 focus:border-indigo-500 transition-all duration-150"
          />
          {destination?.name && (
            <button
              onClick={() => onDestChange({ name: "", lat: 28.6353, lng: 77.2250 })}
              className="absolute inset-y-0 right-0 pr-3 flex items-center text-slate-400 hover:text-slate-600 dark:hover:text-slate-200"
            >
              <X className="w-4 h-4" />
            </button>
          )}

          {/* Autocomplete Popup Destination */}
          {showDestSuggestions && (
            <div className="absolute top-full left-0 right-0 mt-1 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl shadow-xl z-50 overflow-hidden py-1 max-h-48 overflow-y-auto">
              <div className="px-3 py-1.5 text-[11px] font-semibold text-slate-400 dark:text-slate-500 uppercase tracking-wider">
                Suggested Destinations
              </div>
              {samplePlaces.map((place, idx) => (
                <button
                  key={idx}
                  onMouseDown={() => handleSelectDest(place)}
                  className="w-full px-3 py-2 text-left hover:bg-indigo-50 dark:hover:bg-indigo-950/50 flex items-center justify-between group transition-colors"
                >
                  <div className="flex items-center gap-2">
                    <MapPin className="w-3.5 h-3.5 text-slate-400 group-hover:text-indigo-600 dark:group-hover:text-indigo-400" />
                    <span className="text-xs font-medium text-slate-700 dark:text-slate-200 group-hover:text-indigo-900 dark:group-hover:text-indigo-100">
                      {place.name}
                    </span>
                  </div>
                  <span className="text-[10px] text-slate-400 px-1.5 py-0.5 rounded bg-slate-100 dark:bg-slate-800">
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
