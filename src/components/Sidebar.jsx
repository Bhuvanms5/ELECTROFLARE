import React from 'react';
import { LayoutDashboard, Users, CreditCard, Siren, LogOut, Activity, Stethoscope, FolderHeart, FileText } from 'lucide-react';

export default function Sidebar({ activeTab, setActiveTab, onLogout, ambulances }) {
  // Check if any ambulance is currently active
  const hasActiveAmbulance = ambulances.some(a => a.isActive);

  const menuItems = [
    { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { id: 'emergency', label: 'Emergency Dispatch', icon: Siren, alertBadge: hasActiveAmbulance },
    { id: 'patients', label: 'Patients Registry', icon: Users },
    { id: 'doctors', label: 'Doctors Staff', icon: Stethoscope },
    { id: 'records', label: 'Medical Records', icon: FolderHeart },
    { id: 'consultations', label: 'Consultations', icon: FileText },
    { id: 'billing', label: 'Billing Desk', icon: CreditCard },
  ];

  return (
    <aside className="w-64 bg-white border-r border-gray-200 flex flex-col h-screen sticky top-0 shrink-0">
      {/* Sidebar Header */}
      <div className="p-5 border-b border-gray-100 flex items-center gap-2">
        <Activity className="h-6 w-6 text-emerald-600 animate-pulse" />
        <div>
          <h1 className="text-lg font-bold text-gray-800 tracking-tight leading-none">CityCare</h1>
          <span className="text-[10px] text-gray-400 font-medium tracking-wide uppercase">OS Command Center</span>
        </div>
      </div>

      {/* Navigation Items */}
      <nav className="flex-1 p-4 space-y-1 overflow-y-auto">
        {menuItems.map((item) => {
          const Icon = item.icon;
          const isActive = activeTab === item.id;
          return (
            <button
              key={item.id}
              id={`nav-${item.id}`}
              onClick={() => setActiveTab(item.id)}
              className={`w-full flex items-center gap-3 px-4 py-3 rounded text-sm font-semibold transition-all duration-150 ${
                isActive
                  ? 'bg-emerald-50 text-emerald-700 border-l-4 border-emerald-600 pl-3'
                  : 'text-gray-600 hover:bg-gray-50 hover:text-gray-900 border-l-4 border-transparent'
              }`}
            >
              <Icon className={`h-5 w-5 ${isActive ? 'text-emerald-700' : 'text-gray-400'}`} />
              <span>{item.label}</span>
              {item.alertBadge && (
                <span className="ml-auto flex h-2 w-2 relative">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-red-400 opacity-75"></span>
                  <span className="relative inline-flex rounded-full h-2 w-2 bg-red-500"></span>
                </span>
              )}
            </button>
          );
        })}
      </nav>

      {/* Logout Area */}
      <div className="p-4 border-t border-gray-100">
        <button
          id="logout-btn"
          onClick={() => onLogout()}
          className="w-full flex items-center gap-3 px-4 py-3 rounded text-sm font-semibold text-gray-500 hover:bg-red-50 hover:text-red-600 transition-all duration-150"
        >
          <LogOut className="h-5 w-5" />
          <span>Logout</span>
        </button>
      </div>
    </aside>
  );
}
