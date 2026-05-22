import React, { useState } from 'react';
import { Search, UserPlus } from 'lucide-react';

const DUMMY_PATIENTS = [
  { id: 'P001', name: 'John Doe', age: 45, bloodGroup: 'O+', disease: 'Cardiorespiratory Distress', room: '102', status: 'Stable' },
  { id: 'P002', name: 'Sarah Jenkins', age: 29, bloodGroup: 'A-', disease: 'Acute Appendicitis', room: '204', status: 'Recovering' },
  { id: 'P003', name: 'Robert Chen', age: 62, bloodGroup: 'B+', disease: 'Ischemic Stroke', room: 'ICU-01', status: 'Critical' },
  { id: 'P004', name: 'Maria Rodriguez', age: 53, bloodGroup: 'O-', disease: 'Severe Pneumonia', room: '108', status: 'Stable' },
  { id: 'P005', name: 'William Thompson', age: 71, bloodGroup: 'AB+', disease: 'Acute Heart Failure', room: 'ICU-02', status: 'Critical' },
  { id: 'P006', name: 'Emily Davis', age: 38, bloodGroup: 'A+', disease: 'Diabetic Ketoacidosis', room: '302', status: 'Stable' },
  { id: 'P007', name: 'David Miller', age: 48, bloodGroup: 'B-', disease: 'Femur Fracture', room: '115', status: 'Stable' },
  { id: 'P008', name: 'Jessica Taylor', age: 31, bloodGroup: 'O+', disease: 'Severe Asthma Attack', room: '201', status: 'Recovering' },
];

export default function PatientsSection() {
  const [searchTerm, setSearchTerm] = useState('');

  const filteredPatients = DUMMY_PATIENTS.filter(
    (patient) =>
      patient.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      patient.id.toLowerCase().includes(searchTerm.toLowerCase()) ||
      patient.disease.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="space-y-6">
      {/* Header with Search and Actions */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold text-gray-800">Patients Registry</h2>
          <p className="text-sm text-gray-500">View and search inpatient records.</p>
        </div>
        <div className="flex items-center gap-2">
          {/* Simple Search Input */}
          <div className="relative">
            <Search className="absolute left-3 top-2.5 h-4 w-4 text-gray-400" />
            <input
              id="patient-search-input"
              type="text"
              placeholder="Search by ID, name, disease..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-9 pr-4 py-2 border border-gray-300 rounded text-sm focus:outline-none focus:ring-1 focus:ring-emerald-500 focus:border-emerald-500 w-64 bg-white"
            />
          </div>
        </div>
      </div>

      {/* Patient Table Card */}
      <div className="bg-white rounded-lg border border-gray-200 shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm border-collapse">
            <thead>
              <tr className="bg-gray-50 border-b border-gray-200 text-xs font-semibold text-gray-500 uppercase tracking-wider">
                <th className="px-6 py-3">Patient ID</th>
                <th className="px-6 py-3">Patient Name</th>
                <th className="px-6 py-3">Age</th>
                <th className="px-6 py-3">Blood Group</th>
                <th className="px-6 py-3">Disease</th>
                <th className="px-6 py-3">Room Number</th>
                <th className="px-6 py-3">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {filteredPatients.length > 0 ? (
                filteredPatients.map((patient, idx) => (
                  <tr
                    key={patient.id}
                    className={`hover:bg-gray-50 transition-colors ${
                      idx % 2 === 0 ? 'bg-white' : 'bg-gray-50/50'
                    }`}
                  >
                    <td className="px-6 py-4 font-mono font-medium text-emerald-700">{patient.id}</td>
                    <td className="px-6 py-4 font-medium text-gray-800">{patient.name}</td>
                    <td className="px-6 py-4 text-gray-600">{patient.age}</td>
                    <td className="px-6 py-4 text-gray-600">
                      <span className="inline-block bg-gray-100 text-gray-700 px-2 py-0.5 rounded text-xs font-medium">
                        {patient.bloodGroup}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-gray-600">{patient.disease}</td>
                    <td className="px-6 py-4 font-medium text-gray-700">{patient.room}</td>
                    <td className="px-6 py-4">
                      <span
                        className={`inline-block px-2.5 py-0.5 rounded-full text-xs font-semibold ${
                          patient.status === 'Critical'
                            ? 'bg-red-50 text-red-700 border border-red-100'
                            : patient.status === 'Recovering'
                            ? 'bg-blue-50 text-blue-700 border border-blue-100'
                            : 'bg-emerald-50 text-emerald-700 border border-emerald-100'
                        }`}
                      >
                        {patient.status}
                      </span>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan="7" className="px-6 py-10 text-center text-gray-400 text-sm">
                    No patient records found matching your search.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
