import React, { useState } from 'react';
import { Search, ChevronLeft, ChevronRight, User, Phone, MapPin, Mail, ShieldAlert, Pill, FileText, Calendar, Activity, X } from 'lucide-react';

export default function PatientsSection({ patients, selectedPatientId, onPatientClick, onCloseDrawer }) {
  const [searchTerm, setSearchTerm] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 10;

  // Filter patients by Name, ID, Disease, or Room
  const filteredPatients = patients.filter(
    (patient) =>
      patient.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      patient.id.toLowerCase().includes(searchTerm.toLowerCase()) ||
      patient.disease.toLowerCase().includes(searchTerm.toLowerCase()) ||
      patient.room.toLowerCase().includes(searchTerm.toLowerCase())
  );

  // Pagination calculation
  const totalItems = filteredPatients.length;
  const totalPages = Math.ceil(totalItems / itemsPerPage) || 1;
  const activePage = currentPage > totalPages ? totalPages : currentPage;
  
  const startIndex = (activePage - 1) * itemsPerPage;
  const paginatedPatients = filteredPatients.slice(startIndex, startIndex + itemsPerPage);

  const handlePageChange = (newPage) => {
    if (newPage >= 1 && newPage <= totalPages) {
      setCurrentPage(newPage);
    }
  };

  const selectedPatient = patients.find(p => p.id === selectedPatientId);

  return (
    <div className="relative flex gap-6 min-h-[calc(100vh-10rem)]">
      {/* Registry Table List */}
      <div className="flex-1 space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <h2 className="text-xl font-bold text-gray-800">Patients Registry</h2>
            <p className="text-sm text-gray-500 font-medium">Search and view comprehensive records for all admitted and discharged patients.</p>
          </div>
          <div className="flex items-center gap-2">
            <div className="relative">
              <Search className="absolute left-3 top-2.5 h-4 w-4 text-gray-400" />
              <input
                id="patient-search-input"
                type="text"
                placeholder="Search ID, name, diagnosis, room..."
                value={searchTerm}
                onChange={(e) => {
                  setSearchTerm(e.target.value);
                  setCurrentPage(1);
                }}
                className="pl-9 pr-4 py-2 border border-gray-300 rounded text-sm focus:outline-none focus:ring-1 focus:ring-emerald-500 focus:border-emerald-500 w-72 bg-white"
              />
            </div>
          </div>
        </div>

        <div className="bg-white rounded-lg border border-gray-200 shadow-sm overflow-hidden">
          <div className="overflow-x-auto font-sans">
            <table className="w-full text-left text-sm border-collapse">
              <thead>
                <tr className="bg-gray-50 border-b border-gray-200 text-xs font-semibold text-gray-500 uppercase tracking-wider">
                  <th className="px-6 py-3">Patient ID</th>
                  <th className="px-6 py-3">Patient Name</th>
                  <th className="px-6 py-3">Age / Gender</th>
                  <th className="px-6 py-3">Blood Group</th>
                  <th className="px-6 py-3">Disease / Diagnosis</th>
                  <th className="px-6 py-3">Room</th>
                  <th className="px-6 py-3">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {paginatedPatients.length > 0 ? (
                  paginatedPatients.map((patient, idx) => (
                    <tr
                      key={patient.id}
                      className={`hover:bg-gray-50/50 transition-colors cursor-pointer ${
                        patient.id === selectedPatientId ? 'bg-emerald-50/30' : idx % 2 === 0 ? 'bg-white' : 'bg-gray-50/30'
                      }`}
                      onClick={() => onPatientClick(patient.id)}
                    >
                      <td className="px-6 py-4">
                        <span className="font-mono font-bold text-emerald-600 hover:underline">
                          {patient.id}
                        </span>
                      </td>
                      <td className="px-6 py-4 font-semibold text-gray-800">{patient.name}</td>
                      <td className="px-6 py-4 text-gray-600">{patient.age} / {patient.gender}</td>
                      <td className="px-6 py-4 text-gray-600 font-medium">
                        <span className="bg-gray-100 text-gray-700 px-2.5 py-0.5 rounded text-xs border border-gray-200/50">
                          {patient.bloodGroup}
                        </span>
                      </td>
                      <td className="px-6 py-4 text-gray-600 font-medium">{patient.disease}</td>
                      <td className="px-6 py-4 font-mono font-semibold text-gray-700">{patient.room}</td>
                      <td className="px-6 py-4">
                        <span
                          className={`inline-block px-2.5 py-0.5 rounded-full text-xs font-bold ${
                            patient.status === 'IN'
                              ? 'bg-emerald-50 text-emerald-700 border border-emerald-100'
                              : 'bg-gray-100 text-gray-600 border border-gray-200'
                          }`}
                        >
                          {patient.status}
                        </span>
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan="7" className="px-6 py-12 text-center text-gray-400 text-sm">
                      No matching patient records found.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>

          {totalPages > 1 && (
            <div className="bg-gray-50 border-t border-gray-200 px-6 py-3 flex items-center justify-between">
              <div className="text-xs text-gray-500 font-medium">
                Showing <span className="font-semibold text-gray-800">{startIndex + 1}</span> to{' '}
                <span className="font-semibold text-gray-800">
                  {Math.min(startIndex + itemsPerPage, totalItems)}
                </span>{' '}
                of <span className="font-semibold text-gray-800">{totalItems}</span> records
              </div>
              
              <div className="flex items-center gap-2">
                <button
                  onClick={() => handlePageChange(activePage - 1)}
                  disabled={activePage === 1}
                  className="p-1.5 rounded border border-gray-200 bg-white text-gray-500 hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                >
                  <ChevronLeft className="h-4 w-4" />
                </button>
                
                <span className="text-xs text-gray-600 font-semibold">
                  Page {activePage} of {totalPages}
                </span>
                
                <button
                  onClick={() => handlePageChange(activePage + 1)}
                  disabled={activePage === totalPages}
                  className="p-1.5 rounded border border-gray-200 bg-white text-gray-500 hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                >
                  <ChevronRight className="h-4 w-4" />
                </button>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Side Drawer Panel (Zocpracto integrated features) */}
      {selectedPatient && (
        <div className="w-[30rem] bg-white border border-gray-200 rounded-lg shadow-lg flex flex-col h-[calc(100vh-10rem)] sticky top-24 overflow-hidden shrink-0 animate-in slide-in-from-right duration-200">
          {/* Drawer Header */}
          <div className="p-4 border-b border-gray-200 bg-gray-50 flex items-center justify-between">
            <div>
              <span className="text-xs font-mono font-bold bg-emerald-100 text-emerald-800 px-2 py-0.5 rounded">
                {selectedPatient.id}
              </span>
              <h3 className="text-lg font-bold text-gray-800 mt-1">{selectedPatient.name}</h3>
            </div>
            <button
              onClick={onCloseDrawer}
              className="p-1.5 hover:bg-gray-200 rounded-full transition-colors text-gray-500 hover:text-gray-800"
            >
              <X className="h-5 w-5" />
            </button>
          </div>

          {/* Drawer Body */}
          <div className="flex-1 overflow-y-auto p-5 space-y-6">
            {/* General Info */}
            <div className="grid grid-cols-2 gap-4 text-sm bg-gray-50/50 p-4 rounded-lg border border-gray-100">
              <div className="flex items-center gap-2 text-gray-600">
                <User className="h-4 w-4 text-gray-400" />
                <span>{selectedPatient.age} yrs / {selectedPatient.gender}</span>
              </div>
              <div className="flex items-center gap-2 text-gray-600 font-semibold text-rose-600">
                <Activity className="h-4 w-4 text-rose-500" />
                <span>Blood: {selectedPatient.bloodGroup}</span>
              </div>
              <div className="col-span-2 flex items-center gap-2 text-gray-600">
                <Phone className="h-4 w-4 text-gray-400" />
                <span>{selectedPatient.phone}</span>
              </div>
              <div className="col-span-2 flex items-center gap-2 text-gray-600">
                <Mail className="h-4 w-4 text-gray-400" />
                <span className="truncate">{selectedPatient.email}</span>
              </div>
              <div className="col-span-2 flex items-start gap-2 text-gray-600">
                <MapPin className="absolute mt-0.5 h-4 w-4 text-gray-400" />
                <span className="pl-6 text-xs">{selectedPatient.address}</span>
              </div>
            </div>

            {/* Clinical Dossier */}
            <div className="space-y-4">
              <h4 className="text-xs font-bold text-gray-400 uppercase tracking-wider">Clinical Dossier</h4>
              
              {/* Allergies */}
              <div className="p-3 bg-red-50/50 border border-red-100 rounded-lg">
                <p className="text-xs font-bold text-red-800 flex items-center gap-1.5 mb-1.5">
                  <ShieldAlert className="h-4 w-4 text-red-600" />
                  Allergies / Critical Warnings
                </p>
                <div className="flex flex-wrap gap-1.5">
                  {selectedPatient.allergies?.map((allergy, i) => (
                    <span key={i} className="text-xs font-semibold bg-red-100 text-red-700 px-2 py-0.5 rounded border border-red-200">
                      {allergy}
                    </span>
                  ))}
                  {(!selectedPatient.allergies || selectedPatient.allergies.length === 0) && (
                    <span className="text-xs text-gray-500">No known allergies.</span>
                  )}
                </div>
              </div>

              {/* Active Prescriptions */}
              <div className="p-3 bg-emerald-50/30 border border-emerald-100 rounded-lg">
                <p className="text-xs font-bold text-emerald-800 flex items-center gap-1.5 mb-1.5">
                  <Pill className="h-4 w-4 text-emerald-600" />
                  Active Prescribed Medications
                </p>
                <div className="flex flex-wrap gap-1.5">
                  {selectedPatient.prescriptions?.map((med, i) => (
                    <span key={i} className="text-xs font-medium bg-white text-gray-700 px-2 py-0.5 rounded border border-gray-200">
                      {med}
                    </span>
                  ))}
                </div>
              </div>

              {/* Clinical History Notes */}
              <div>
                <p className="text-xs font-bold text-gray-500 mb-1">Prior Medical Baseline</p>
                <p className="text-sm text-gray-600 bg-gray-50 p-2.5 rounded border border-gray-100">
                  {selectedPatient.medicalHistory || "No significant medical history logged."}
                </p>
              </div>
            </div>

            {/* Attendance details */}
            <div className="space-y-3">
              <h4 className="text-xs font-bold text-gray-400 uppercase tracking-wider">Hospital Allocation</h4>
              <div className="grid grid-cols-2 gap-4 text-xs">
                <div>
                  <span className="block text-gray-400 mb-0.5">Attending Doctor</span>
                  <span className="font-semibold text-gray-800">{selectedPatient.doctorAssigned || "Not assigned"}</span>
                </div>
                <div>
                  <span className="block text-gray-400 mb-0.5">Admission Date</span>
                  <span className="font-semibold text-gray-800">{selectedPatient.admissionDate || "N/A"}</span>
                </div>
              </div>
            </div>

            {/* Past Outpatient Consultation Timeline */}
            <div className="space-y-4">
              <h4 className="text-xs font-bold text-gray-400 uppercase tracking-wider flex items-center gap-1">
                <FileText className="h-4 w-4 text-gray-500" /> Past Consultations History
              </h4>
              <div className="border-l border-gray-200 pl-4 space-y-4">
                {selectedPatient.consultationHistory?.map((consult, i) => (
                  <div key={i} className="relative">
                    <div className="absolute -left-[21px] mt-1.5 w-2.5 h-2.5 rounded-full bg-emerald-500 border-2 border-white ring-4 ring-emerald-50" />
                    <p className="text-[10px] font-bold text-gray-400 font-mono">{consult.date}</p>
                    <p className="text-xs font-bold text-gray-800 mt-0.5">{consult.doctor} ({consult.specialty})</p>
                    <p className="text-xs text-gray-600 mt-0.5 font-medium">Diag: {consult.diagnosis}</p>
                    <p className="text-[11px] text-gray-500 mt-0.5 italic">Rx: {consult.prescription}</p>
                  </div>
                ))}
              </div>
            </div>

            {/* Outpatient Appointments Schedule */}
            <div className="space-y-3">
              <h4 className="text-xs font-bold text-gray-400 uppercase tracking-wider flex items-center gap-1">
                <Calendar className="h-4 w-4 text-gray-500" /> Appointment Schedule
              </h4>
              <div className="space-y-2">
                {selectedPatient.appointments?.map((apt, i) => (
                  <div key={i} className="p-3 bg-gray-50 rounded border border-gray-100 flex justify-between items-center text-xs">
                    <div>
                      <p className="font-bold text-gray-700">{apt.type} - {apt.doctor}</p>
                      <p className="text-gray-500 text-[10px]">{apt.date} @ {apt.time}</p>
                    </div>
                    <span className={`px-2 py-0.5 rounded font-bold uppercase text-[9px] ${
                      apt.status === 'Completed' ? 'bg-gray-200 text-gray-700' : 'bg-emerald-100 text-emerald-800'
                    }`}>
                      {apt.status}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
