import React, { useState } from 'react';
import LoginPage from './components/LoginPage';
import Sidebar from './components/Sidebar';
import DashboardSection from './components/DashboardSection';
import PatientsSection from './components/PatientsSection';
import BillingSection from './components/BillingSection';
import EmergencySection from './components/EmergencySection';
import { User, Activity, Calendar } from 'lucide-react';

export default function App() {
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [activeTab, setActiveTab] = useState('dashboard');

  const renderContent = () => {
    switch (activeTab) {
      case 'dashboard':
        return <DashboardSection />;
      case 'patients':
        return <PatientsSection />;
      case 'billing':
        return <BillingSection />;
      case 'emergency':
        return <EmergencySection />;
      default:
        return <DashboardSection />;
    }
  };

  const getTabTitle = () => {
    switch (activeTab) {
      case 'dashboard':
        return 'Dashboard';
      case 'patients':
        return 'Patients';
      case 'billing':
        return 'Billing';
      case 'emergency':
        return 'Emergency Monitor';
      default:
        return 'Dashboard';
    }
  };

  if (!isLoggedIn) {
    return <LoginPage onLogin={setIsLoggedIn} />;
  }

  // Get current date formatted nicely
  const currentDate = new Date().toLocaleDateString('en-US', {
    weekday: 'short',
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  });

  return (
    <div className="flex bg-gray-50 min-h-screen">
      {/* Navigation Sidebar - stays visible after login */}
      <Sidebar
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        onLogout={() => setIsLoggedIn(false)}
      />

      {/* Main Content Workspace */}
      <div className="flex-1 flex flex-col min-w-0">
        
        {/* Top Header Bar */}
        <header className="h-16 bg-white border-b border-gray-200 flex items-center justify-between px-8 sticky top-0 z-40 select-none">
          <div className="flex items-center gap-2">
            <span className="text-sm font-semibold text-gray-800 uppercase tracking-wider">
              {getTabTitle()}
            </span>
          </div>

          <div className="flex items-center gap-6">
            {/* Live Status indicator */}
            <div className="flex items-center gap-1.5 text-xs text-emerald-600 bg-emerald-50 px-2.5 py-1 rounded-full border border-emerald-100 font-medium">
              <span className="h-2 w-2 rounded-full bg-emerald-500 animate-pulse"></span>
              <span>System Online</span>
            </div>

            {/* Date Display */}
            <div className="hidden md:flex items-center gap-1.5 text-xs text-gray-500 font-medium">
              <Calendar className="h-4 w-4 text-gray-400" />
              <span>{currentDate}</span>
            </div>

            {/* User Profile */}
            <div className="flex items-center gap-2.5 border-l border-gray-200 pl-6">
              <div className="bg-gray-100 p-1.5 rounded-full text-gray-600 border border-gray-200">
                <User className="h-4 w-4" />
              </div>
              <div className="text-left">
                <p className="text-xs font-semibold text-gray-800 leading-none">Admin</p>
                <p className="text-[10px] text-gray-400 font-medium mt-0.5">Super User</p>
              </div>
            </div>
          </div>
        </header>

        {/* Content Area */}
        <main className="flex-1 p-8 overflow-y-auto max-w-7xl w-full mx-auto">
          {renderContent()}
        </main>
      </div>
    </div>
  );
}
