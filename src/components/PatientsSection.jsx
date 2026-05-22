import React, { useState } from 'react';
import { Search, ChevronLeft, ChevronRight } from 'lucide-react';

export default function PatientsSection({ patients, onPatientClick }) {
  const [searchTerm, setSearchTerm] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 10;

  // Filter patients by Name, ID, or Disease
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
  
  // Adjust current page if it exceeds total pages after filtering
  const activePage = currentPage > totalPages ? totalPages : currentPage;
  
  const startIndex = (activePage - 1) * itemsPerPage;
  const paginatedPatients = filteredPatients.slice(startIndex, startIndex + itemsPerPage);

  const handlePageChange = (newPage) => {
    if (newPage >= 1 && newPage <= totalPages) {
      setCurrentPage(newPage);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header and Search controls */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold text-gray-800">Patients Registry</h2>
          <p className="text-sm text-gray-500">Search and view complete records for admitted and discharged patients.</p>
        </div>
        <div className="flex items-center gap-2">
          <div className="relative">
            <Search className="absolute left-3 top-2.5 h-4 w-4 text-gray-400" />
            <input
              id="patient-search-input"
              type="text"
              placeholder="Search ID, name, disease, room..."
              value={searchTerm}
              onChange={(e) => {
                setSearchTerm(e.target.value);
                setCurrentPage(1); // reset to page 1 on search
              }}
              className="pl-9 pr-4 py-2 border border-gray-300 rounded text-sm focus:outline-none focus:ring-1 focus:ring-emerald-500 focus:border-emerald-500 w-72 bg-white"
            />
          </div>
        </div>
      </div>

      {/* Main Table Container */}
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
                    className={`hover:bg-gray-50/50 transition-colors ${
                      idx % 2 === 0 ? 'bg-white' : 'bg-gray-50/30'
                    }`}
                  >
                    {/* Clickable Patient ID */}
                    <td className="px-6 py-4">
                      <button
                        onClick={() => onPatientClick(patient.id)}
                        id={`patient-link-${patient.id}`}
                        className="font-mono font-bold text-emerald-600 hover:text-emerald-800 hover:underline text-left focus:outline-none"
                      >
                        {patient.id}
                      </button>
                    </td>
                    <td className="px-6 py-4 font-semibold text-gray-800">{patient.name}</td>
                    <td className="px-6 py-4 text-gray-600">{patient.age} / {patient.gender}</td>
                    <td className="px-6 py-4 text-gray-600">
                      <span className="inline-block bg-gray-100 text-gray-700 px-2 py-0.5 rounded text-xs font-medium border border-gray-200/50">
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
                    No matching patient records found in registry.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination Footer */}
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
                title="Previous Page"
              >
                <ChevronLeft className="h-4 w-4" />
              </button>
              
              <span className="text-xs text-gray-600 font-semibold select-none">
                Page {activePage} of {totalPages}
              </span>
              
              <button
                onClick={() => handlePageChange(activePage + 1)}
                disabled={activePage === totalPages}
                className="p-1.5 rounded border border-gray-200 bg-white text-gray-500 hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                title="Next Page"
              >
                <ChevronRight className="h-4 w-4" />
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
