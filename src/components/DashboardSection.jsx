import React from 'react';
import { Users, Stethoscope, Truck, Bed } from 'lucide-react';

export default function DashboardSection({
  patientsCount,
  activeDoctorsCount,
  activeAmbulancesCount,
  bedsAvailable,
  onCardClick,
}) {
  const stats = [
    {
      type: 'inpatients',
      title: 'Inpatients',
      value: patientsCount,
      icon: Users,
      color: 'text-blue-600',
      bgColor: 'bg-blue-50',
      borderColor: 'border-blue-100',
    },
    {
      type: 'doctors',
      title: 'Active Doctors',
      value: activeDoctorsCount,
      icon: Stethoscope,
      color: 'text-emerald-600',
      bgColor: 'bg-emerald-50',
      borderColor: 'border-emerald-100',
    },
    {
      type: 'ambulances',
      title: 'Active Ambulances',
      value: activeAmbulancesCount,
      icon: Truck,
      color: 'text-red-600',
      bgColor: 'bg-red-50',
      borderColor: 'border-red-100',
    },
    {
      type: 'beds',
      title: 'Available Beds',
      value: bedsAvailable,
      icon: Bed,
      color: 'text-amber-600',
      bgColor: 'bg-amber-50',
      borderColor: 'border-amber-100',
    },
  ];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h2 className="text-xl font-bold text-gray-800">Hospital Overview</h2>
        <p className="text-sm text-gray-500">Real-time resource capacity and emergency tracking.</p>
      </div>

      {/* Grid of Clickable Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {stats.map((stat) => {
          const Icon = stat.icon;
          return (
            <div
              key={stat.type}
              id={`stat-card-${stat.type}`}
              onClick={() => onCardClick(stat.type)}
              className="bg-white p-5 rounded-lg border border-gray-200 shadow-sm hover:shadow-md hover:border-gray-300 transition-all duration-150 flex items-center justify-between cursor-pointer group"
            >
              <div className="space-y-1">
                <p className="text-[10px] font-bold text-gray-400 uppercase tracking-wider group-hover:text-emerald-600 transition-colors">
                  {stat.title}
                </p>
                <p className="text-2xl font-black text-gray-800 font-mono">{stat.value}</p>
              </div>
              <div className={`${stat.bgColor} ${stat.color} p-3 rounded-full border ${stat.borderColor} transition-transform group-hover:scale-105`}>
                <Icon className="h-6 w-6" />
              </div>
            </div>
          );
        })}
      </div>

      {/* Command Center Info Panel */}
      <div className="bg-white p-5 rounded-lg border border-gray-200 shadow-sm">
        <h3 className="text-xs font-bold text-gray-800 uppercase tracking-wider mb-3 border-b border-gray-100 pb-2">
          Emergency Command Center Protocols
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 text-xs text-gray-500">
          <div className="space-y-1">
            <span className="font-semibold text-gray-700 block">Fleet Management</span>
            <p>Monitor active ambulances under the Emergency tab. Click active units to display real-time vitals and GPS ETA telemetry.</p>
          </div>
          <div className="space-y-1">
            <span className="font-semibold text-gray-700 block">Patient Intake & Bed Allocation</span>
            <p>General admissions require recording status as "IN". Click Bed card to verify available capacities (ICU vs. General).</p>
          </div>
          <div className="space-y-1">
            <span className="font-semibold text-gray-700 block">Billing Clearance</span>
            <p>Ensure invoice statuses are updated on discharge. Query outstanding claims by entering the Patient ID in the Billing section.</p>
          </div>
        </div>
      </div>
    </div>
  );
}
