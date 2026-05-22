import React from 'react';
import { Users, Stethoscope, Truck, Bed } from 'lucide-react';

export default function DashboardSection() {
  const stats = [
    {
      title: 'Inpatients',
      value: '128',
      icon: Users,
      color: 'text-blue-600',
      bgColor: 'bg-blue-50',
      borderColor: 'border-blue-100',
    },
    {
      title: 'Active Doctors',
      value: '34',
      icon: Stethoscope,
      color: 'text-emerald-600',
      bgColor: 'bg-emerald-50',
      borderColor: 'border-emerald-100',
    },
    {
      title: 'Active Ambulances',
      value: '5',
      icon: Truck,
      color: 'text-red-600',
      bgColor: 'bg-red-50',
      borderColor: 'border-red-100',
    },
    {
      title: 'Available Beds',
      value: '42',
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
        <p className="text-sm text-gray-500">Real-time occupancy and resource status.</p>
      </div>

      {/* Grid of Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {stats.map((stat, idx) => {
          const Icon = stat.icon;
          return (
            <div
              key={idx}
              className="bg-white p-5 rounded-lg border border-gray-200 shadow-sm hover:shadow-md transition-shadow duration-150 flex items-center justify-between"
            >
              <div className="space-y-1">
                <p className="text-xs font-semibold text-gray-400 uppercase tracking-wider">
                  {stat.title}
                </p>
                <p className="text-2xl font-bold text-gray-800">{stat.value}</p>
              </div>
              <div className={`${stat.bgColor} ${stat.color} p-3 rounded-full border ${stat.borderColor}`}>
                <Icon className="h-6 w-6" />
              </div>
            </div>
          );
        })}
      </div>

      {/* Basic Hospital Rules Section for clean hackathon look */}
      <div className="bg-white p-5 rounded-lg border border-gray-200 shadow-sm">
        <h3 className="text-sm font-semibold text-gray-800 mb-3 border-b border-gray-100 pb-2">
          Emergency Command Center Protocols
        </h3>
        <ul className="text-xs text-gray-500 space-y-2 list-disc list-inside">
          <li>Monitor active ambulance vitals on the **Emergency** tab immediately upon telemetry alarm.</li>
          <li>Ambulance color indicators denote status: Green = Available/Idle, Red = In Route (Active Patient Vitals Blinking).</li>
          <li>Direct billing updates through the Patient ID lookup on the **Billing** tab.</li>
          <li>Verify room availability from available inpatient beds (currently 42 beds remaining).</li>
        </ul>
      </div>
    </div>
  );
}
