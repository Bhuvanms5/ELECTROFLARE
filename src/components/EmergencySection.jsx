import React, { useState, useEffect } from 'react';
import { Truck, Activity, User, MapPin, AlertCircle, Heart, Thermometer, Gauge, Clock, X, Phone, UserCheck, Navigation } from 'lucide-react';

export default function EmergencySection({ ambulances, setAmbulances }) {
  const [selectedAmbulance, setSelectedAmbulance] = useState(null);
  const [routeProgress, setRouteProgress] = useState(0);

  // Animate the ambulance marker along the route when a modal is open
  useEffect(() => {
    if (!selectedAmbulance) return;
    
    // Reset progress when selecting a new ambulance
    setRouteProgress(0);

    const interval = setInterval(() => {
      setRouteProgress((prev) => {
        if (prev >= 100) {
          return 0; // Loop tracking simulation
        }
        return prev + 1.5;
      });
    }, 150);

    return () => clearInterval(interval);
  }, [selectedAmbulance]);

  // Toggle active status using the lifted state setter
  const toggleAmbulanceStatus = (id, e) => {
    e.stopPropagation(); // Stop click from opening details modal
    setAmbulances(prev =>
      prev.map(amb =>
        amb.id === id ? { ...amb, isActive: !amb.isActive } : amb
      )
    );
    // If the currently viewed ambulance gets deactivated, close the modal
    if (selectedAmbulance && selectedAmbulance.id === id) {
      setSelectedAmbulance(null);
    }
  };

  const handleBoxClick = (amb) => {
    if (amb.isActive) {
      setSelectedAmbulance(amb);
    }
  };

  const currentSelected = selectedAmbulance 
    ? ambulances.find(a => a.id === selectedAmbulance.id) 
    : null;

  // Simple route interpolation for 2D coordinate movement on the mock map grid
  // Route is shaped like an L/Z path from bottom-left (40, 160) to top-right (360, 40)
  const getAmbulanceCoordinates = (progress) => {
    const p = progress / 100;
    // Define 3 path points on a 400x200 canvas
    const p1 = { x: 40, y: 150 };
    const p2 = { x: 220, y: 150 };
    const p3 = { x: 220, y: 50 };
    const p4 = { x: 360, y: 50 };

    if (p < 0.33) {
      const segmentProgress = p / 0.33;
      return {
        x: p1.x + (p2.x - p1.x) * segmentProgress,
        y: p1.y + (p2.y - p1.y) * segmentProgress
      };
    } else if (p < 0.66) {
      const segmentProgress = (p - 0.33) / 0.33;
      return {
        x: p2.x + (p3.x - p2.x) * segmentProgress,
        y: p2.y + (p3.y - p2.y) * segmentProgress
      };
    } else {
      const segmentProgress = (p - 0.66) / 0.34;
      return {
        x: p3.x + (p4.x - p3.x) * segmentProgress,
        y: p3.y + (p4.y - p3.y) * segmentProgress
      };
    }
  };

  const currentCoords = getAmbulanceCoordinates(routeProgress);

  return (
    <div className="space-y-6">
      {/* Section Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold text-gray-800">Emergency Dispatch Monitor</h2>
          <p className="text-sm text-gray-500">Real-time status of the ambulance fleet. Click active units to monitor patient telemetry and live GPS routes.</p>
        </div>
        <div className="flex items-center gap-3 text-xs bg-white border border-gray-200 px-3.5 py-1.5 rounded shadow-xs">
          <span className="flex items-center gap-1">
            <span className="h-2.5 w-2.5 rounded-full bg-emerald-500"></span>
            <span className="text-gray-500 font-semibold uppercase tracking-wider text-[10px]">Idle</span>
          </span>
          <span className="flex items-center gap-1">
            <span className="h-2.5 w-2.5 rounded-full bg-red-500 animate-pulse"></span>
            <span className="text-gray-500 font-semibold uppercase tracking-wider text-[10px]">Active Emergency</span>
          </span>
        </div>
      </div>

      {/* 3x3 Grid Layout */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 max-w-4xl">
        {ambulances.map((amb) => {
          return (
            <div
              key={amb.id}
              id={`ambulance-box-${amb.id}`}
              onClick={() => handleBoxClick(amb)}
              className={`p-6 rounded-lg border transition-all duration-150 relative overflow-hidden select-none ${
                amb.isActive
                  ? 'bg-red-50/50 border-red-300 text-red-900 cursor-pointer hover:shadow-md'
                  : 'bg-emerald-50/20 border-emerald-200 text-emerald-950 cursor-default'
              }`}
            >
              {/* Status Header */}
              <div className="flex justify-between items-start mb-4">
                <span className={`inline-flex items-center gap-1.5 px-2 py-0.5 rounded text-[10px] font-bold uppercase tracking-wider ${
                  amb.isActive
                    ? 'bg-red-100 text-red-800 animate-blink'
                    : 'bg-emerald-100 text-emerald-800'
                }`}>
                  {amb.isActive ? (
                    <>
                      <span className="h-1.5 w-1.5 rounded-full bg-red-600"></span>
                      LIVE ACTIVE
                    </>
                  ) : (
                    'AVAILABLE'
                  )}
                </span>
                
                {/* Simulation Switch */}
                <button
                  id={`toggle-active-${amb.id}`}
                  onClick={(e) => toggleAmbulanceStatus(amb.id, e)}
                  className={`text-[9px] font-bold px-2 py-1 rounded border transition-colors ${
                    amb.isActive
                      ? 'bg-white border-red-200 text-red-600 hover:bg-red-100'
                      : 'bg-white border-emerald-200 text-emerald-600 hover:bg-emerald-50'
                  }`}
                  title="Simulate Dispatch State"
                >
                  {amb.isActive ? 'Deactivate' : 'Activate'}
                </button>
              </div>

              {/* Paramedic Unit Info */}
              <div className="flex items-center gap-4">
                <div className={`p-3 rounded-full ${
                  amb.isActive ? 'bg-red-100 text-red-600' : 'bg-emerald-100 text-emerald-600'
                }`}>
                  <Truck className="h-6 w-6" />
                </div>
                <div>
                  <h3 className="text-sm font-bold text-gray-800">{amb.name}</h3>
                  <p className="text-xs text-gray-500 font-medium">
                    {amb.isActive ? `Driver: ${amb.driverName}` : 'Standby Unit'}
                  </p>
                </div>
              </div>

              {amb.isActive && (
                <div className="mt-4 pt-3 border-t border-red-200/50 flex justify-between text-[11px] font-bold text-red-700 font-mono">
                  <span>HR: {amb.hr} bpm</span>
                  <span>SPO2: {amb.spo2}%</span>
                </div>
              )}
            </div>
          );
        })}
      </div>

      {/* Patient Telemetry & Live Map Modal Overlay */}
      {currentSelected && currentSelected.isActive && (
        <div className="fixed inset-0 bg-black/40 backdrop-blur-xs flex items-center justify-center p-4 z-50 overflow-y-auto">
          <div className="bg-white rounded-lg border border-gray-200 shadow-xl max-w-2xl w-full overflow-hidden font-sans my-8">
            
            {/* Modal Header */}
            <div className="bg-red-600 px-6 py-4 text-white flex justify-between items-center shrink-0">
              <div className="flex items-center gap-2">
                <AlertCircle className="h-5 w-5 animate-pulse" />
                <div>
                  <h3 className="font-bold text-base leading-none">Emergency Patient Telemetry</h3>
                  <span className="text-[10px] font-mono text-red-100 uppercase mt-1 block">
                    {currentSelected.name} &bull; Driver: {currentSelected.driverName}
                  </span>
                </div>
              </div>
              <button
                id="close-modal-btn"
                onClick={() => setSelectedAmbulance(null)}
                className="text-white/80 hover:text-white hover:bg-red-700 p-1.5 rounded transition-colors"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {/* Modal Scrollable Workspace */}
            <div className="p-6 space-y-6 max-h-[75vh] overflow-y-auto">
              
              {/* Vitals Summary Cards */}
              <div className="space-y-3">
                <h4 className="text-[10px] font-bold text-gray-400 uppercase tracking-wider border-b border-gray-100 pb-1">
                  Active Vitals Telemetry
                </h4>
                
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                  <div className="bg-white p-3.5 rounded border border-gray-200 text-center space-y-1">
                    <div className="flex justify-center text-blue-600">
                      <Gauge className="h-5 w-5" />
                    </div>
                    <span className="text-[9px] text-gray-400 font-bold uppercase tracking-wider block">SPO2</span>
                    <span className={`text-lg font-black font-mono ${currentSelected.spo2 < 93 ? 'text-red-600 animate-pulse' : 'text-gray-800'}`}>
                      {currentSelected.spo2}%
                    </span>
                  </div>

                  <div className="bg-white p-3.5 rounded border border-gray-200 text-center space-y-1">
                    <div className="flex justify-center text-emerald-600">
                      <Activity className="h-5 w-5" />
                    </div>
                    <span className="text-[9px] text-gray-400 font-bold uppercase tracking-wider block">Blood Pressure</span>
                    <span className="text-lg font-black text-gray-800 font-mono">
                      {currentSelected.bp}
                    </span>
                  </div>

                  <div className="bg-white p-3.5 rounded border border-gray-200 text-center space-y-1">
                    <div className="flex justify-center text-amber-600">
                      <Thermometer className="h-5 w-5" />
                    </div>
                    <span className="text-[9px] text-gray-400 font-bold uppercase tracking-wider block">Temperature</span>
                    <span className="text-lg font-black text-gray-800 font-mono">
                      {currentSelected.temp}
                    </span>
                  </div>

                  <div className="bg-white p-3.5 rounded border border-gray-200 text-center space-y-1">
                    <div className="flex justify-center text-red-600">
                      <Heart className="h-5 w-5 animate-pulse" />
                    </div>
                    <span className="text-[9px] text-gray-400 font-bold uppercase tracking-wider block">Heart Rate</span>
                    <span className={`text-lg font-black font-mono ${currentSelected.hr > 100 || currentSelected.hr < 60 ? 'text-red-600' : 'text-gray-800'}`}>
                      {currentSelected.hr} bpm
                    </span>
                  </div>
                </div>
              </div>

              {/* Patient Basics & Crew Info */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-3 bg-gray-50 p-4 rounded border border-gray-200 text-xs">
                  <span className="text-[9px] text-gray-400 font-bold uppercase tracking-wider block border-b border-gray-200/60 pb-1">
                    Emergency Patient Sheet
                  </span>
                  <div className="grid grid-cols-2 gap-2">
                    <div>
                      <span className="text-gray-400 font-bold block text-[9px] uppercase">Name</span>
                      <span className="font-semibold text-gray-800">{currentSelected.patientName}</span>
                    </div>
                    <div>
                      <span className="text-gray-400 font-bold block text-[9px] uppercase">Status</span>
                      <span className="text-red-600 font-bold flex items-center gap-1">
                        <span className="h-1.5 w-1.5 rounded-full bg-red-600 animate-ping"></span>
                        {currentSelected.emergencyStatus}
                      </span>
                    </div>
                  </div>
                </div>

                <div className="space-y-3 bg-gray-50 p-4 rounded border border-gray-200 text-xs">
                  <span className="text-[9px] text-gray-400 font-bold uppercase tracking-wider block border-b border-gray-200/60 pb-1">
                    Ambulance Crew
                  </span>
                  <div className="grid grid-cols-2 gap-2">
                    <div>
                      <span className="text-gray-400 font-bold block text-[9px] uppercase">Driver Name</span>
                      <span className="font-semibold text-gray-800">{currentSelected.driverName}</span>
                    </div>
                    <div>
                      <span className="text-gray-400 font-bold block text-[9px] uppercase">Driver Contact</span>
                      <span className="font-semibold text-gray-700 flex items-center gap-1">
                        <Phone className="h-3 w-3 shrink-0" />
                        {currentSelected.driverPhone}
                      </span>
                    </div>
                  </div>
                </div>
              </div>

              {/* Live Ambulance Location Map Section */}
              <div className="space-y-3">
                <h4 className="text-[10px] font-bold text-gray-400 uppercase tracking-wider border-b border-gray-100 pb-1">
                  Live Ambulance Location
                </h4>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  {/* Map Canvas */}
                  <div className="md:col-span-2 bg-slate-100 rounded-lg border border-slate-200 relative overflow-hidden h-48 select-none shadow-inner">
                    {/* SVG Blueprint Background Grid */}
                    <div className="absolute inset-0 bg-slate-50 bg-[linear-gradient(to_right,#e2e8f0_1px,transparent_1px),linear-gradient(to_bottom,#e2e8f0_1px,transparent_1px)] bg-[size:16px_16px] opacity-70"></div>
                    
                    {/* Simulated Map Streets */}
                    <svg className="absolute inset-0 h-full w-full">
                      {/* Grid Roads */}
                      <path d="M 40 0 L 40 200 M 220 0 L 220 200 M 360 0 L 360 200" stroke="#cbd5e1" strokeWidth="12" fill="none" opacity="0.6" />
                      <path d="M 0 50 L 400 50 M 0 150 L 400 150" stroke="#cbd5e1" strokeWidth="12" fill="none" opacity="0.6" />
                      
                      {/* Active Dispatch Route Line (Dashed) */}
                      <path 
                        d="M 40 150 L 220 150 L 220 50 L 360 50" 
                        stroke="#ef4444" 
                        strokeWidth="3" 
                        fill="none" 
                        strokeDasharray="5,5" 
                      />
                    </svg>

                    {/* Hospital Marker (Destination) */}
                    <div className="absolute" style={{ left: '360px', top: '50px', transform: 'translate(-50%, -50%)' }}>
                      <span className="flex h-6 w-6 relative items-center justify-center">
                        <span className="absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75 animate-ping"></span>
                        <span className="relative inline-flex rounded-full h-5 w-5 bg-emerald-600 border-2 border-white items-center justify-center text-white text-[9px] font-black">
                          H
                        </span>
                      </span>
                      <div className="absolute top-6 left-1/2 -translate-x-1/2 bg-white/90 border border-emerald-100 rounded px-1.5 py-0.5 shadow-xs whitespace-nowrap text-[9px] font-bold text-emerald-800">
                        CityCare Hospital
                      </div>
                    </div>

                    {/* Ambulance Marker (Moving Coordinates) */}
                    <div 
                      className="absolute transition-all duration-150 ease-linear" 
                      style={{ left: `${currentCoords.x}px`, top: `${currentCoords.y}px`, transform: 'translate(-50%, -50%)' }}
                    >
                      <span className="flex h-7 w-7 relative items-center justify-center">
                        <span className="absolute inline-flex h-full w-full rounded-full bg-red-400 opacity-75 animate-ping"></span>
                        <span className="relative inline-flex rounded-full h-6 w-6 bg-red-600 border-2 border-white items-center justify-center text-white shadow">
                          <Truck className="h-3.5 w-3.5" />
                        </span>
                      </span>
                      <div className="absolute -top-7 left-1/2 -translate-x-1/2 bg-red-600 border border-red-500 text-white rounded px-1.5 py-0.5 shadow-xs whitespace-nowrap text-[8px] font-extrabold uppercase flex items-center gap-0.5">
                        <span className="h-1 w-1 bg-white rounded-full animate-ping"></span>
                        {currentSelected.name}
                      </div>
                    </div>

                    {/* Compass Icon Overlay */}
                    <div className="absolute bottom-2 left-2 bg-white/80 p-1 rounded border border-slate-200">
                      <Navigation className="h-3.5 w-3.5 text-slate-500 rotate-45" />
                    </div>
                  </div>

                  {/* Route Telemetry Card */}
                  <div className="bg-gray-50 border border-gray-200 rounded-lg p-4 flex flex-col justify-between text-xs space-y-3 font-sans shadow-xs">
                    <span className="text-[9px] text-gray-400 font-bold uppercase tracking-wider block border-b border-gray-200/60 pb-1">
                      Route Telemetry
                    </span>
                    <div className="space-y-2 flex-1 flex flex-col justify-center">
                      <div>
                        <span className="text-gray-400 font-bold block text-[8px] uppercase">Current Location</span>
                        <span className="font-semibold text-gray-800 truncate block">{currentSelected.location}</span>
                      </div>
                      <div>
                        <span className="text-gray-400 font-bold block text-[8px] uppercase">Destination</span>
                        <span className="font-semibold text-gray-800 block">CityCare Emergency Center</span>
                      </div>
                      <div className="grid grid-cols-2 gap-2 pt-1 border-t border-gray-200/60">
                        <div>
                          <span className="text-gray-400 font-bold block text-[8px] uppercase">Distance</span>
                          <span className="font-bold text-gray-800">{currentSelected.distanceRemaining}</span>
                        </div>
                        <div>
                          <span className="text-gray-400 font-bold block text-[8px] uppercase">Est. ETA</span>
                          <span className="font-bold text-emerald-600 animate-pulse">{currentSelected.eta}</span>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              {/* Status footer with action */}
              <div className="pt-4 border-t border-gray-100 flex items-center justify-between">
                <span className="text-xs text-gray-500 flex items-center gap-1.5">
                  <Clock className="h-3.5 w-3.5 text-gray-400" />
                  GPS Telemetry Feed: <span className="text-emerald-600 font-bold animate-pulse">Connected</span>
                </span>
                <button
                  type="button"
                  onClick={() => setSelectedAmbulance(null)}
                  className="bg-gray-100 hover:bg-gray-200 text-gray-800 font-semibold px-4 py-2 rounded text-xs transition-colors duration-150 border border-gray-200"
                >
                  Dismiss Panel
                </button>
              </div>

            </div>
          </div>
        </div>
      )}
    </div>
  );
}
