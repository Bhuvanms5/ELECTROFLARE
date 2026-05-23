import React, { useState } from 'react';
import { Search, Stethoscope, Clock, ShieldCheck, Mail, Phone, MapPin, Users, HeartHandshake } from 'lucide-react';

export default function DoctorsSection({ doctors }) {
  const [searchTerm, setSearchTerm] = useState('');
  const [filterSpecialty, setFilterSpecialty] = useState('All');

  // Gather unique specialties
  const specialties = ['All', ...new Set(doctors.map(d => d.specialization))];

  // Filter logic
  const filteredDoctors = doctors.filter(doc => {
    const matchesSearch = doc.name.toLowerCase().includes(searchTerm.toLowerCase()) || 
                          doc.id.toLowerCase().includes(searchTerm.toLowerCase()) ||
                          doc.specialization.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesSpecialty = filterSpecialty === 'All' || doc.specialization === filterSpecialty;
    return matchesSearch && matchesSpecialty;
  });

  return (
    <div className="space-y-6">
      {/* Header and Filter Controls */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold text-gray-800">Doctors Directory</h2>
          <p className="text-sm text-gray-500 font-medium">Browse clinical staff profiles, availability, specialities, and active inpatient workloads.</p>
        </div>
        <div className="flex flex-wrap items-center gap-3">
          {/* Specialty Dropdown */}
          <select
            value={filterSpecialty}
            onChange={(e) => setFilterSpecialty(e.target.value)}
            className="px-3 py-2 border border-gray-300 rounded text-sm focus:outline-none focus:ring-1 focus:ring-emerald-500 focus:border-emerald-500 bg-white"
          >
            {specialties.map(spec => (
              <option key={spec} value={spec}>{spec}</option>
            ))}
          </select>
          {/* Search bar */}
          <div className="relative">
            <Search className="absolute left-3 top-2.5 h-4 w-4 text-gray-400" />
            <input
              type="text"
              placeholder="Search doctor or ID..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-9 pr-4 py-2 border border-gray-300 rounded text-sm focus:outline-none focus:ring-1 focus:ring-emerald-500 focus:border-emerald-500 w-64 bg-white"
            />
          </div>
        </div>
      </div>

      {/* Doctors Grid */}
      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
        {filteredDoctors.length > 0 ? (
          filteredDoctors.map((doc) => (
            <div key={doc.id} className="bg-white rounded-lg border border-gray-200 shadow-sm overflow-hidden flex flex-col justify-between hover:shadow-md transition-shadow">
              {/* Doctor Details Header */}
              <div className="p-5 border-b border-gray-100 bg-gray-50/50">
                <div className="flex items-start gap-4">
                  <div className="w-12 h-12 rounded-full bg-emerald-100 border border-emerald-200 flex items-center justify-center text-emerald-700 font-bold shrink-0">
                    <Stethoscope className="h-6 w-6 text-emerald-600" />
                  </div>
                  <div>
                    <h3 className="font-bold text-gray-800 text-base leading-tight">{doc.name}</h3>
                    <div className="flex items-center gap-1.5 mt-1">
                      <span className="text-[10px] font-mono font-bold bg-gray-200 text-gray-700 px-2 py-0.5 rounded">
                        {doc.id}
                      </span>
                      <span className="text-[10px] font-bold bg-emerald-100 text-emerald-800 px-2 py-0.5 rounded">
                        {doc.specialization}
                      </span>
                    </div>
                  </div>
                </div>
              </div>

              {/* Doctor Bio and Education */}
              <div className="p-5 space-y-4 flex-1">
                <div>
                  <p className="text-xs font-semibold text-gray-400 uppercase tracking-wider">Clinical Experience</p>
                  <p className="text-sm font-semibold text-gray-700 mt-1">{doc.experience}</p>
                </div>

                <div>
                  <p className="text-xs font-semibold text-gray-400 uppercase tracking-wider">Education & Credentials</p>
                  <p className="text-xs text-gray-600 mt-1 font-medium">{doc.education}</p>
                </div>

                {/* Consultation availability */}
                <div>
                  <p className="text-xs font-semibold text-gray-400 uppercase tracking-wider flex items-center gap-1">
                    <Clock className="h-3.5 w-3.5 text-gray-400" /> Weekly Office Hours
                  </p>
                  <div className="flex flex-wrap gap-1 mt-1.5">
                    {doc.availability?.map((slot, i) => (
                      <span key={i} className="text-[10px] font-medium bg-slate-100 text-slate-700 border border-slate-200/50 px-2 py-0.5 rounded">
                        {slot}
                      </span>
                    ))}
                    {(!doc.availability || doc.availability[0] === "None - On Leave") && (
                      <span className="text-xs text-amber-600 font-semibold uppercase">On Medical Leave</span>
                    )}
                  </div>
                </div>

                {/* Contact information */}
                <div className="border-t border-gray-100 pt-3 space-y-1.5 text-xs text-gray-500 font-medium">
                  <div className="flex items-center gap-2">
                    <Phone className="h-3.5 w-3.5 text-gray-400" />
                    <span>{doc.phone}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Mail className="h-3.5 w-3.5 text-gray-400" />
                    <span>{doc.email}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <MapPin className="h-3.5 w-3.5 text-gray-400" />
                    <span>{doc.address}</span>
                  </div>
                </div>
              </div>

              {/* Workload and Status Footer */}
              <div className="px-5 py-3 border-t border-gray-100 bg-gray-50/50 flex items-center justify-between text-xs">
                <span className="flex items-center gap-1.5 font-medium text-gray-500">
                  <Users className="h-4 w-4 text-emerald-600" />
                  Workload: <strong className="text-gray-800 font-bold">{doc.patientsAssigned?.length || 0} Admitted</strong>
                </span>
                
                <span className={`inline-flex items-center gap-1 font-bold rounded-full px-2 py-0.5 text-[10px] uppercase border ${
                  doc.status === 'Available'
                    ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                    : doc.status === 'On Duty'
                    ? 'bg-blue-50 text-blue-700 border-blue-200'
                    : 'bg-red-50 text-red-700 border-red-200'
                }`}>
                  <span className={`h-1.5 w-1.5 rounded-full ${
                    doc.status === 'Available' ? 'bg-emerald-500' : doc.status === 'On Duty' ? 'bg-blue-500' : 'bg-red-500'
                  }`} />
                  {doc.status}
                </span>
              </div>
            </div>
          ))
        ) : (
          <div className="col-span-full py-16 text-center text-gray-400 text-sm">
            No doctors found matching filters.
          </div>
        )}
      </div>
    </div>
  );
}
