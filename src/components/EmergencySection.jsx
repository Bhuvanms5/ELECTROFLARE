import React, { useState } from 'react';
import { Truck, Activity, User, MapPin, AlertCircle, Heart, Thermometer, Gauge, Clock, X } from 'lucide-react';

const INITIAL_AMBULANCES = [
  { id: 1, name: 'Ambulance 1', isActive: false, patientName: 'Jane Miller', spo2: 96, bp: '118/75', temp: '98.4°F', hr: 78, location: '12th Avenue Block B', driverName: 'Officer Marcus', emergencyStatus: 'Routine Transfer' },
  { id: 2, name: 'Ambulance 2', isActive: false, patientName: 'Alice Cooper', spo2: 95, bp: '122/82', temp: '98.6°F', hr: 85, location: 'Broadway Plaza Lane 3', driverName: 'Officer Davis', emergencyStatus: 'Trauma Alert' },
  { id: 3, name: 'Ambulance 3', isActive: false, patientName: 'Arthur Dent', spo2: 97, bp: '120/80', temp: '98.6°F', hr: 72, location: 'Sector 4 Science Park', driverName: 'Officer Ford', emergencyStatus: 'Stable Transport' },
  { id: 4, name: 'Ambulance 4', isActive: true, patientName: 'William Thompson', spo2: 92, bp: '120/80', temp: '99.0°F', hr: 108, location: 'Metro Station Junction 4', driverName: 'Officer Roger', emergencyStatus: 'Cardiac Warning' },
  { id: 5, name: 'Ambulance 5', isActive: false, patientName: 'Clara Oswald', spo2: 98, bp: '110/70', temp: '98.2°F', hr: 80, location: 'Central Library Blvd', driverName: 'Officer Smith', emergencyStatus: 'Stable Transport' },
  { id: 6, name: 'Ambulance 6', isActive: false, patientName: 'Donna Noble', spo2: 91, bp: '135/90', temp: '100.2°F', hr: 115, location: 'North Highway Mile 42', driverName: 'Officer Tyler', emergencyStatus: 'Heat Stroke Crisis' },
  { id: 7, name: 'Ambulance 7', isActive: false, patientName: 'Rory Williams', spo2: 94, bp: '125/85', temp: '99.1°F', hr: 90, location: 'Westside Apartments Room 4B', driverName: 'Officer Amy', emergencyStatus: 'Severe Fracture' },
  { id: 8, name: 'Ambulance 8', isActive: false, patientName: 'Martha Jones', spo2: 89, bp: '140/95', temp: '101.5°F', hr: 120, location: 'South Industrial Docks', driverName: 'Officer Jack', emergencyStatus: 'Respiratory Distress' },
  { id: 9, name: 'Ambulance 9', isActive: false, patientName: 'Rose Tyler', spo2: 99, bp: '115/78', temp: '98.4°F', hr: 68, location: 'East Shopping District', driverName: 'Officer Mickey', emergencyStatus: 'Maternity Transfer' }
];

export default function EmergencySection() {
  const [ambulances, setAmbulances] = useState(INITIAL_AMBULANCES);
  const [selectedAmbulance, setSelectedAmbulance] = useState(null);

  // Toggles the active/inactive state of any ambulance
  const toggleAmbulanceStatus = (id, e) => {
    e.stopPropagation(); // Avoid opening modal when just clicking the toggle button
    setAmbulances(prev =>
      prev.map(amb =>
        amb.id === id ? { ...amb, isActive: !amb.isActive } : amb
      )
    );
  };

  const handleBoxClick = (amb) => {
    if (amb.isActive) {
      setSelectedAmbulance(amb);
    }
  };

  return (
    <div className="space-y-6">
      {/* Section Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold text-gray-800">Emergency Dispatch Monitor</h2>
          <p className="text-sm text-gray-500">Real-time status of the ambulance fleet. Click active units to monitor telemetry.</p>
        </div>
        <div className="flex items-center gap-2 text-xs bg-white border border-gray-200 px-3 py-1.5 rounded">
          <span className="flex h-2.5 w-2.5 rounded-full bg-emerald-500"></span>
          <span className="text-gray-500 mr-2">Idle</span>
          <span className="flex h-2.5 w-2.5 rounded-full bg-red-500 animate-pulse"></span>
          <span className="text-gray-500">Active Telemetry</span>
        </div>
      </div>

      {/* Grid Layout 3x3 */}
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
                  : 'bg-emerald-50/20 border-emerald-200 text-emerald-900 cursor-default'
              }`}
            >
              {/* Top Banner Indicator */}
              <div className="flex justify-between items-start mb-4">
                <span className={`inline-flex items-center gap-1.5 px-2 py-0.5 rounded text-xs font-semibold uppercase tracking-wider ${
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
                  className={`text-[10px] font-bold px-2 py-1 rounded border transition-colors ${
                    amb.isActive
                      ? 'bg-white border-red-200 text-red-600 hover:bg-red-100'
                      : 'bg-white border-emerald-200 text-emerald-600 hover:bg-emerald-50'
                  }`}
                  title="Simulate Dispatch State"
                >
                  {amb.isActive ? 'Deactivate' : 'Activate'}
                </button>
              </div>

              {/* Box Content */}
              <div className="flex items-center gap-4">
                <div className={`p-3 rounded-full ${
                  amb.isActive ? 'bg-red-100 text-red-600' : 'bg-emerald-100 text-emerald-600'
                }`}>
                  <Truck className="h-6 w-6" />
                </div>
                <div>
                  <h3 className="text-sm font-bold text-gray-800">{amb.name}</h3>
                  <p className="text-xs text-gray-500">
                    {amb.isActive ? `Driver: ${amb.driverName}` : 'No patient'}
                  </p>
                </div>
              </div>

              {amb.isActive && (
                <div className="mt-4 pt-3 border-t border-red-200/50 flex justify-between text-xs font-semibold text-red-700">
                  <span>Heart: {amb.hr} bpm</span>
                  <span>SPO2: {amb.spo2}%</span>
                </div>
              )}
            </div>
          );
        })}
      </div>

      {/* Patient Telemetry Modal / Panel */}
      {selectedAmbulance && (
        <div className="fixed inset-0 bg-black/40 backdrop-blur-xs flex items-center justify-center p-4 z-50 animate-fade-in">
          <div className="bg-white rounded-lg border border-gray-200 shadow-xl max-w-2xl w-full overflow-hidden">
            {/* Modal Header */}
            <div className="bg-red-600 px-6 py-4 text-white flex justify-between items-center">
              <div className="flex items-center gap-2">
                <AlertCircle className="h-5 w-5 animate-pulse" />
                <div>
                  <h3 className="font-bold text-base leading-none">Emergency Patient Telemetry</h3>
                  <span className="text-[10px] font-mono text-red-100 uppercase mt-0.5 block">
                    {selectedAmbulance.name} &bull; Driver: {selectedAmbulance.driverName}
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

            {/* Modal Content */}
            <div className="p-6 space-y-6">
              {/* Patient Basics */}
              <div className="grid grid-cols-2 md:grid-cols-3 gap-4 bg-gray-50 p-4 rounded border border-gray-200">
                <div>
                  <span className="text-[10px] text-gray-400 font-bold uppercase tracking-wider block">Patient Name</span>
                  <span className="text-sm font-semibold text-gray-800">{selectedAmbulance.patientName}</span>
                </div>
                <div>
                  <span className="text-[10px] text-gray-400 font-bold uppercase tracking-wider block">Location (GPS)</span>
                  <span className="text-sm font-semibold text-gray-800 flex items-center gap-1">
                    <MapPin className="h-3 w-3 text-red-500 shrink-0" />
                    {selectedAmbulance.location}
                  </span>
                </div>
                <div className="col-span-2 md:col-span-1">
                  <span className="text-[10px] text-gray-400 font-bold uppercase tracking-wider block">Emergency Status</span>
                  <span className="inline-flex items-center gap-1 bg-red-100 text-red-800 px-2 py-0.5 rounded text-xs font-semibold mt-0.5">
                    {selectedAmbulance.emergencyStatus}
                  </span>
                </div>
              </div>

              {/* Vitals Cards */}
              <div className="space-y-3">
                <h4 className="text-xs font-bold text-gray-400 uppercase tracking-wider">Patient Vitals Telemetry</h4>
                
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                  {/* SPO2 */}
                  <div className="bg-white p-4 rounded border border-gray-200 text-center space-y-1">
                    <div className="flex justify-center text-blue-600">
                      <Gauge className="h-5 w-5" />
                    </div>
                    <span className="text-[10px] text-gray-400 font-bold uppercase tracking-wider block">SPO2</span>
                    <span className={`text-xl font-black ${selectedAmbulance.spo2 < 95 ? 'text-red-600' : 'text-gray-800'}`}>
                      {selectedAmbulance.spo2}%
                    </span>
                  </div>

                  {/* BP */}
                  <div className="bg-white p-4 rounded border border-gray-200 text-center space-y-1">
                    <div className="flex justify-center text-emerald-600">
                      <Activity className="h-5 w-5" />
                    </div>
                    <span className="text-[10px] text-gray-400 font-bold uppercase tracking-wider block">Blood Pressure</span>
                    <span className="text-xl font-black text-gray-800">
                      {selectedAmbulance.bp}
                    </span>
                  </div>

                  {/* Temp */}
                  <div className="bg-white p-4 rounded border border-gray-200 text-center space-y-1">
                    <div className="flex justify-center text-amber-600">
                      <Thermometer className="h-5 w-5" />
                    </div>
                    <span className="text-[10px] text-gray-400 font-bold uppercase tracking-wider block">Temperature</span>
                    <span className="text-xl font-black text-gray-800">
                      {selectedAmbulance.temp}
                    </span>
                  </div>

                  {/* Heart Rate */}
                  <div className="bg-white p-4 rounded border border-gray-200 text-center space-y-1">
                    <div className="flex justify-center text-red-600">
                      <Heart className="h-5 w-5 animate-pulse" />
                    </div>
                    <span className="text-[10px] text-gray-400 font-bold uppercase tracking-wider block">Heart Rate</span>
                    <span className={`text-xl font-black ${selectedAmbulance.hr > 100 || selectedAmbulance.hr < 60 ? 'text-red-600' : 'text-gray-800'}`}>
                      {selectedAmbulance.hr} bpm
                    </span>
                  </div>
                </div>
              </div>

              {/* Status footer with action */}
              <div className="pt-4 border-t border-gray-100 flex items-center justify-between">
                <span className="text-xs text-gray-500 flex items-center gap-1">
                  <Clock className="h-3.5 w-3.5" />
                  Live update: Just now
                </span>
                <button
                  type="button"
                  onClick={() => setSelectedAmbulance(null)}
                  className="bg-gray-100 hover:bg-gray-200 text-gray-800 font-medium px-4 py-2 rounded text-xs transition-colors duration-150"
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
