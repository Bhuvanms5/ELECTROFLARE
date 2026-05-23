import React, { useState } from 'react';
import { Search, Calendar, Stethoscope, ChevronRight, User, Pill } from 'lucide-react';

export default function ConsultationsSection({ patients }) {
  const [searchTerm, setSearchTerm] = useState('');

  // Collect consultations across all patients
  const allConsultations = patients.flatMap((p) => {
    return (p.consultationHistory || []).map((c) => ({
      ...c,
      patientId: p.id,
      patientName: p.name,
      patientAge: p.age,
      patientGender: p.gender
    }));
  }).sort((a, b) => new Date(b.date) - new Date(a.date)); // descending chronologically

  // Filter based on search query
  const filteredConsultations = allConsultations.filter(
    (c) =>
      c.patientName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      c.doctor.toLowerCase().includes(searchTerm.toLowerCase()) ||
      c.specialty.toLowerCase().includes(searchTerm.toLowerCase()) ||
      c.diagnosis.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold text-gray-800">Historical Consultations</h2>
          <p className="text-sm text-gray-500 font-medium">Browse outpatient clinical visit summaries, attending physicians, and prescription directives.</p>
        </div>
        <div className="relative">
          <Search className="absolute left-3 top-2.5 h-4 w-4 text-gray-400" />
          <input
            type="text"
            placeholder="Search doctor, patient, diagnosis..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="pl-9 pr-4 py-2 border border-gray-300 rounded text-sm focus:outline-none focus:ring-1 focus:ring-emerald-500 focus:border-emerald-500 w-72 bg-white"
          />
        </div>
      </div>

      <div className="bg-white rounded-lg border border-gray-200 shadow-sm overflow-hidden">
        <div className="divide-y divide-gray-100">
          {filteredConsultations.length > 0 ? (
            filteredConsultations.map((c, idx) => (
              <div key={idx} className="p-5 hover:bg-gray-50/50 transition-colors flex flex-col md:flex-row gap-6 justify-between items-start md:items-center">
                {/* Attending provider and Date */}
                <div className="flex items-start gap-4">
                  <div className="w-10 h-10 rounded-full bg-emerald-50 border border-emerald-100 flex items-center justify-center text-emerald-600 shrink-0">
                    <Stethoscope className="h-5 w-5" />
                  </div>
                  <div>
                    <div className="flex items-center gap-2">
                      <h4 className="font-bold text-gray-800 text-sm leading-none">{c.doctor}</h4>
                      <span className="text-[10px] font-bold bg-emerald-100 text-emerald-800 px-2 py-0.5 rounded uppercase">
                        {c.specialty}
                      </span>
                    </div>
                    <div className="flex items-center gap-1.5 text-xs text-gray-400 mt-1.5 font-medium">
                      <Calendar className="h-3.5 w-3.5" />
                      <span>{c.date}</span>
                    </div>
                  </div>
                </div>

                {/* Patient Information */}
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded-full bg-slate-100 flex items-center justify-center text-gray-500 shrink-0">
                    <User className="h-4 w-4" />
                  </div>
                  <div>
                    <p className="text-xs font-semibold text-gray-500">Patient Chart</p>
                    <p className="text-xs font-bold text-gray-800 mt-0.5">
                      {c.patientName} <span className="font-mono text-gray-400">({c.patientId})</span>
                    </p>
                    <p className="text-[10px] text-gray-400 font-medium">{c.patientAge} yrs / {c.patientGender}</p>
                  </div>
                </div>

                {/* Clinical Notes & Diagnosis */}
                <div className="flex-1 md:max-w-md">
                  <p className="text-xs font-semibold text-gray-500">Clinical Diagnosis Summary</p>
                  <p className="text-xs text-gray-700 font-semibold mt-0.5 leading-relaxed">{c.diagnosis}</p>
                  
                  <div className="flex items-center gap-1.5 mt-2 bg-emerald-50/30 border border-emerald-100/50 rounded px-2.5 py-1 text-[10px] text-gray-600 font-medium w-fit">
                    <Pill className="h-3.5 w-3.5 text-emerald-600 shrink-0" />
                    <span>Rx: <strong className="text-gray-800">{c.prescription}</strong></span>
                  </div>
                </div>
              </div>
            ))
          ) : (
            <div className="p-12 text-center text-gray-400 text-sm">
              No historical consultation logs match your search.
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
