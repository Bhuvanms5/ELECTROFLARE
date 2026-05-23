import React, { useState } from 'react';
import { Search, FolderHeart, Activity, ShieldAlert, Pill, FileText, Stethoscope, ChevronRight } from 'lucide-react';

export default function MedicalRecordsSection({ patients }) {
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedPatientId, setSelectedPatientId] = useState(patients[0]?.id || null);

  const filteredPatients = patients.filter(
    (patient) =>
      patient.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      patient.id.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const activePatient = patients.find(p => p.id === selectedPatientId) || patients[0];

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-xl font-bold text-gray-800">Centralized Medical Records</h2>
        <p className="text-sm text-gray-500 font-medium">Search complete patient clinical histories, drug allergies, active prescriptions, and timeline records.</p>
      </div>

      <div className="grid gap-6 lg:grid-cols-[16rem_1fr] items-start min-h-[calc(100vh-14rem)]">
        {/* Left Column: Quick Patient Selection */}
        <div className="bg-white rounded-lg border border-gray-200 shadow-sm p-4 space-y-4">
          <div className="relative">
            <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-gray-400" />
            <input
              type="text"
              placeholder="Quick search patient..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-8 pr-3 py-1.5 border border-gray-300 rounded text-xs focus:outline-none focus:ring-1 focus:ring-emerald-500 focus:border-emerald-500 bg-white"
            />
          </div>

          <div className="space-y-1 max-h-[calc(100vh-20rem)] overflow-y-auto pr-1">
            {filteredPatients.length > 0 ? (
              filteredPatients.map(p => (
                <button
                  key={p.id}
                  onClick={() => setSelectedPatientId(p.id)}
                  className={`w-full text-left px-3 py-2 rounded text-xs font-semibold flex items-center justify-between transition-colors ${
                    p.id === selectedPatientId
                      ? 'bg-emerald-50 text-emerald-700 border-l-4 border-emerald-600 pl-2'
                      : 'text-gray-600 hover:bg-gray-50 hover:text-gray-900 border-l-4 border-transparent'
                  }`}
                >
                  <span className="truncate">{p.name}</span>
                  <span className="font-mono text-[9px] text-gray-400 shrink-0">{p.id}</span>
                </button>
              ))
            ) : (
              <p className="text-xs text-gray-400 text-center py-4">No patients found</p>
            )}
          </div>
        </div>

        {/* Right Column: Record Details View */}
        {activePatient ? (
          <div className="bg-white rounded-lg border border-gray-200 shadow-sm p-6 space-y-6">
            {/* Record Header */}
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 border-b border-gray-100 pb-5">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-full bg-emerald-100 flex items-center justify-center text-emerald-700 shrink-0">
                  <FolderHeart className="h-5.5 w-5.5" />
                </div>
                <div>
                  <h3 className="text-lg font-bold text-gray-800 leading-tight">{activePatient.name}</h3>
                  <p className="text-xs text-gray-500 font-medium mt-1">
                    ID: <span className="font-mono font-bold">{activePatient.id}</span> &bull; Age: {activePatient.age} &bull; Gender: {activePatient.gender} &bull; Blood: {activePatient.bloodGroup}
                  </p>
                </div>
              </div>

              <div className="flex flex-col text-right text-xs">
                <span className="text-gray-400">Attending Provider</span>
                <span className="font-semibold text-gray-800">{activePatient.doctorAssigned}</span>
              </div>
            </div>

            <div className="grid gap-6 md:grid-cols-2">
              {/* Left Details Grid */}
              <div className="space-y-6">
                {/* Allergies Alerts */}
                <div className="p-4 bg-red-50/50 border border-red-100 rounded-lg">
                  <h4 className="text-xs font-bold text-red-800 flex items-center gap-1.5 mb-2">
                    <ShieldAlert className="h-4 w-4 text-red-600" />
                    Allergies & Critical Warnings
                  </h4>
                  <div className="flex flex-wrap gap-1.5">
                    {activePatient.allergies?.map((allergy, i) => (
                      <span key={i} className="text-xs font-semibold bg-red-100 text-red-700 px-2 py-0.5 rounded border border-red-200">
                        {allergy}
                      </span>
                    ))}
                    {(!activePatient.allergies || activePatient.allergies.length === 0) && (
                      <span className="text-xs text-gray-500">No known drug allergies reported.</span>
                    )}
                  </div>
                </div>

                {/* Chronic Conditions / Baseline */}
                <div className="space-y-2">
                  <h4 className="text-xs font-bold text-gray-400 uppercase tracking-wider">Chronic Medical Baseline</h4>
                  <div className="bg-gray-50 border border-gray-100 p-4 rounded-lg text-sm text-gray-700 leading-relaxed font-medium">
                    {activePatient.medicalHistory || "No past chronic health conditions logged."}
                  </div>
                </div>

                {/* Prescriptions */}
                <div className="p-4 bg-emerald-50/20 border border-emerald-100 rounded-lg space-y-2">
                  <h4 className="text-xs font-bold text-emerald-800 flex items-center gap-1.5">
                    <Pill className="h-4 w-4 text-emerald-600" />
                    Active Chronic Prescriptions
                  </h4>
                  <div className="grid gap-2">
                    {activePatient.prescriptions?.map((presc, i) => (
                      <div key={i} className="bg-white border border-gray-200/80 rounded px-3 py-1.5 text-xs text-gray-700 font-medium flex items-center gap-2">
                        <ChevronRight className="h-3 w-3 text-emerald-600 shrink-0" />
                        <span>{presc}</span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              {/* Right Details Grid */}
              <div className="space-y-6">
                {/* Past Outpatient Consultations */}
                <div className="space-y-4">
                  <h4 className="text-xs font-bold text-gray-400 uppercase tracking-wider flex items-center gap-1.5">
                    <FileText className="h-4 w-4 text-gray-500" /> Outpatient Consultations History
                  </h4>
                  <div className="border-l border-gray-200 pl-4 space-y-4">
                    {activePatient.consultationHistory?.map((consult, i) => (
                      <div key={i} className="relative">
                        <div className="absolute -left-[21px] mt-1.5 w-2.5 h-2.5 rounded-full bg-emerald-500 border-2 border-white ring-4 ring-emerald-50" />
                        <span className="text-[10px] font-bold text-gray-400 font-mono">{consult.date}</span>
                        <h5 className="text-xs font-bold text-gray-800 mt-0.5">{consult.doctor} &bull; <span className="text-emerald-700">{consult.specialty}</span></h5>
                        <p className="text-xs text-gray-600 mt-1">Diagnosis: {consult.diagnosis}</p>
                        <p className="text-[11px] text-gray-500 mt-0.5 italic">Rx: {consult.prescription}</p>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Admission timelines */}
                <div className="space-y-4 border-t border-gray-100 pt-6">
                  <h4 className="text-xs font-bold text-gray-400 uppercase tracking-wider flex items-center gap-1.5">
                    <Activity className="h-4 w-4 text-gray-500" /> Emergency & Inpatient History
                  </h4>
                  <div className="border-l border-gray-200 pl-4 space-y-4">
                    {activePatient.timeline?.map((event, i) => (
                      <div key={i} className="relative">
                        <div className="absolute -left-[21px] mt-1.5 w-2.5 h-2.5 rounded-full bg-blue-500 border-2 border-white ring-4 ring-blue-50" />
                        <span className="text-[10px] font-bold text-gray-400 font-mono">{event.date}</span>
                        <p className="text-xs font-medium text-gray-700 mt-0.5">{event.event}</p>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </div>
        ) : (
          <div className="bg-white rounded-lg border border-gray-200 shadow-sm p-12 text-center text-gray-400 text-sm">
            Select a patient record to inspect their medical dossier.
          </div>
        )}
      </div>
    </div>
  );
}
