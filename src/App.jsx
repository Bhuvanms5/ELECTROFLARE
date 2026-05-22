import React, { useState } from 'react';
import LoginPage from './components/LoginPage';
import Sidebar from './components/Sidebar';
import DashboardSection from './components/DashboardSection';
import PatientsSection from './components/PatientsSection';
import BillingSection from './components/BillingSection';
import EmergencySection from './components/EmergencySection';
import { PATIENTS, DOCTORS, AMBULANCES, BEDS } from './data/dummyData';
import { User, Activity, Calendar, X, ShieldAlert, Award, Phone, Mail, MapPin, CheckCircle, Clock } from 'lucide-react';

export default function App() {
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [activeTab, setActiveTab] = useState('dashboard');
  
  // Lifted state
  const [patients, setPatients] = useState(PATIENTS);
  const [ambulances, setAmbulances] = useState(AMBULANCES);

  // Modal display states
  const [activeModal, setActiveModal] = useState(null); // 'inpatients' | 'doctors' | 'beds' | null
  const [selectedPatientId, setSelectedPatientId] = useState(null); // for global patient details modal

  // Calculate dynamic stats
  const inpatientsCount = patients.length;
  const activeDoctorsCount = DOCTORS.filter(d => d.status !== 'On Leave').length;
  const activeAmbulancesCount = ambulances.filter(a => a.isActive).length;
  
  // Dynamic occupancy calculation
  const totalOccupiedRooms = patients.filter(p => p.status === 'IN' && p.room !== 'N/A').length;
  const bedsAvailable = BEDS.icuAvailable + BEDS.generalAvailable + BEDS.emergencyAvailable;

  const handlePatientClick = (id) => {
    setSelectedPatientId(id);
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

  const currentDate = new Date().toLocaleDateString('en-US', {
    weekday: 'short',
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  });

  const selectedPatient = patients.find(p => p.id === selectedPatientId);

  return (
    <div className="flex bg-gray-50 min-h-screen">
      {/* Sidebar navigation */}
      <Sidebar
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        onLogout={() => {
          setIsLoggedIn(false);
          setActiveTab('dashboard');
          setActiveModal(null);
          setSelectedPatientId(null);
        }}
      />

      {/* Main Content Workspace */}
      <div className="flex-1 flex flex-col min-w-0">
        
        {/* Header bar */}
        <header className="h-16 bg-white border-b border-gray-200 flex items-center justify-between px-8 sticky top-0 z-40 select-none">
          <div className="flex items-center gap-2">
            <span className="text-sm font-semibold text-gray-800 uppercase tracking-wider">
              {getTabTitle()}
            </span>
          </div>

          <div className="flex items-center gap-6">
            <div className="flex items-center gap-1.5 text-xs text-emerald-600 bg-emerald-50 px-2.5 py-1 rounded-full border border-emerald-100 font-medium">
              <span className="h-2 w-2 rounded-full bg-emerald-500 animate-pulse"></span>
              <span>System Online</span>
            </div>

            <div className="hidden md:flex items-center gap-1.5 text-xs text-gray-500 font-medium">
              <Calendar className="h-4 w-4 text-gray-400" />
              <span>{currentDate}</span>
            </div>

            {/* Profile */}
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
          {activeTab === 'dashboard' && (
            <DashboardSection
              patientsCount={inpatientsCount}
              activeDoctorsCount={activeDoctorsCount}
              activeAmbulancesCount={activeAmbulancesCount}
              bedsAvailable={bedsAvailable}
              onCardClick={(type) => {
                if (type === 'ambulances') {
                  setActiveTab('emergency');
                } else {
                  setActiveModal(type);
                }
              }}
            />
          )}
          {activeTab === 'patients' && (
            <PatientsSection
              patients={patients}
              onPatientClick={handlePatientClick}
            />
          )}
          {activeTab === 'billing' && (
            <BillingSection
              patients={patients}
            />
          )}
          {activeTab === 'emergency' && (
            <EmergencySection
              ambulances={ambulances}
              setAmbulances={setAmbulances}
            />
          )}
        </main>
      </div>

      {/* Global Inpatients Modal */}
      {activeModal === 'inpatients' && (
        <div className="fixed inset-0 bg-black/40 backdrop-blur-xs flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-lg border border-gray-200 shadow-xl max-w-4xl w-full overflow-hidden flex flex-col max-h-[85vh]">
            <div className="bg-emerald-600 px-6 py-4 text-white flex justify-between items-center shrink-0">
              <h3 className="font-bold text-base">Inpatient Care Summary</h3>
              <button onClick={() => setActiveModal(null)} className="hover:bg-emerald-700 p-1.5 rounded text-white">
                <X className="h-5 w-5" />
              </button>
            </div>
            <div className="p-6 overflow-y-auto space-y-6">
              {/* Stats overview */}
              <div className="grid grid-cols-2 md:grid-cols-6 gap-4">
                <div className="bg-gray-50 p-3 rounded border border-gray-200 text-center">
                  <span className="text-[10px] text-gray-400 font-bold uppercase tracking-wider block">Total Patients</span>
                  <span className="text-xl font-extrabold text-gray-800">{patients.length}</span>
                </div>
                <div className="bg-gray-50 p-3 rounded border border-gray-200 text-center">
                  <span className="text-[10px] text-gray-400 font-bold uppercase tracking-wider block">IN Patients</span>
                  <span className="text-xl font-extrabold text-emerald-600">{patients.filter(p => p.status === 'IN').length}</span>
                </div>
                <div className="bg-gray-50 p-3 rounded border border-gray-200 text-center">
                  <span className="text-[10px] text-gray-400 font-bold uppercase tracking-wider block">OUT Patients</span>
                  <span className="text-xl font-extrabold text-gray-500">{patients.filter(p => p.status === 'OUT').length}</span>
                </div>
                <div className="bg-gray-50 p-3 rounded border border-gray-200 text-center">
                  <span className="text-[10px] text-gray-400 font-bold uppercase tracking-wider block">ICU Patients</span>
                  <span className="text-xl font-extrabold text-red-600">{patients.filter(p => p.status === 'IN' && p.room.startsWith('ICU')).length}</span>
                </div>
                <div className="bg-gray-50 p-3 rounded border border-gray-200 text-center col-span-2 md:col-span-2">
                  <span className="text-[10px] text-gray-400 font-bold uppercase tracking-wider block">Pending Bills Count</span>
                  <span className="text-xl font-extrabold text-amber-600">{patients.filter(p => p.billPaid === 'NO').length} Bills</span>
                </div>
              </div>

              {/* Preview Table */}
              <div className="space-y-2">
                <h4 className="text-xs font-bold text-gray-400 uppercase tracking-wider">Patient Registry Preview (First 8 Records)</h4>
                <div className="border border-gray-200 rounded overflow-hidden">
                  <table className="w-full text-left text-sm">
                    <thead>
                      <tr className="bg-gray-50 border-b border-gray-200 text-xs font-semibold text-gray-500 uppercase tracking-wider">
                        <th className="px-4 py-2">ID</th>
                        <th className="px-4 py-2">Name</th>
                        <th className="px-4 py-2">Gender / Age</th>
                        <th className="px-4 py-2">Disease</th>
                        <th className="px-4 py-2">Room</th>
                        <th className="px-4 py-2">Status</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-100">
                      {patients.slice(0, 8).map(p => (
                        <tr key={p.id} className="hover:bg-gray-50">
                          <td className="px-4 py-2 font-mono font-medium text-emerald-600">
                            <button
                              onClick={() => {
                                handlePatientClick(p.id);
                                setActiveModal(null);
                              }}
                              className="hover:underline font-bold text-left"
                            >
                              {p.id}
                            </button>
                          </td>
                          <td className="px-4 py-2 font-medium text-gray-800">{p.name}</td>
                          <td className="px-4 py-2 text-gray-600">{p.gender} ({p.age})</td>
                          <td className="px-4 py-2 text-gray-600">{p.disease}</td>
                          <td className="px-4 py-2 text-gray-700 font-medium">{p.room}</td>
                          <td className="px-4 py-2">
                            <span className={`px-2 py-0.5 rounded-full text-xs font-bold ${
                              p.status === 'IN' ? 'bg-emerald-50 text-emerald-700 border border-emerald-100' : 'bg-gray-100 text-gray-600'
                            }`}>
                              {p.status}
                            </span>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
            <div className="bg-gray-50 px-6 py-3 border-t border-gray-200 flex justify-end shrink-0">
              <button
                onClick={() => {
                  setActiveModal(null);
                  setActiveTab('patients');
                }}
                className="bg-emerald-600 hover:bg-emerald-700 text-white font-medium px-4 py-2 rounded text-xs transition-colors"
              >
                Go to Patients Section
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Global Doctors Modal */}
      {activeModal === 'doctors' && (
        <div className="fixed inset-0 bg-black/40 backdrop-blur-xs flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-lg border border-gray-200 shadow-xl max-w-4xl w-full overflow-hidden flex flex-col max-h-[85vh]">
            <div className="bg-emerald-600 px-6 py-4 text-white flex justify-between items-center shrink-0">
              <h3 className="font-bold text-base">Medical Directory & Availability</h3>
              <button onClick={() => setActiveModal(null)} className="hover:bg-emerald-700 p-1.5 rounded text-white">
                <X className="h-5 w-5" />
              </button>
            </div>
            <div className="p-6 overflow-y-auto">
              <div className="border border-gray-200 rounded overflow-hidden">
                <table className="w-full text-left text-sm">
                  <thead>
                    <tr className="bg-gray-50 border-b border-gray-200 text-xs font-semibold text-gray-500 uppercase tracking-wider">
                      <th className="px-4 py-3">Doctor</th>
                      <th className="px-4 py-3">Employee ID</th>
                      <th className="px-4 py-3">Specialization</th>
                      <th className="px-4 py-3">Credentials / Exp</th>
                      <th className="px-4 py-3">Status</th>
                      <th className="px-4 py-3">Contact</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-100">
                    {DOCTORS.map(doc => (
                      <tr key={doc.id} className="hover:bg-gray-50">
                        <td className="px-4 py-3 font-semibold text-gray-800">{doc.name}</td>
                        <td className="px-4 py-3 font-mono text-gray-500 text-xs">{doc.id}</td>
                        <td className="px-4 py-3 text-gray-600 font-medium">{doc.specialization}</td>
                        <td className="px-4 py-3 text-xs text-gray-500">
                          <div>{doc.education}</div>
                          <div className="font-semibold text-gray-600">{doc.experience}</div>
                        </td>
                        <td className="px-4 py-3">
                          <span className={`inline-block px-2 py-0.5 rounded-full text-xs font-bold ${
                            doc.status === 'Available' ? 'bg-emerald-50 text-emerald-700 border border-emerald-100' :
                            doc.status === 'On Duty' ? 'bg-blue-50 text-blue-700 border border-blue-100' :
                            'bg-red-50 text-red-700 border border-red-100'
                          }`}>
                            {doc.status}
                          </span>
                        </td>
                        <td className="px-4 py-3 text-xs text-gray-500">
                          <div>{doc.phone}</div>
                          <div className="text-[10px] lowercase text-gray-400">{doc.email}</div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
            <div className="bg-gray-50 px-6 py-3 border-t border-gray-200 flex justify-end shrink-0">
              <button
                onClick={() => setActiveModal(null)}
                className="bg-gray-200 hover:bg-gray-300 text-gray-800 font-medium px-4 py-2 rounded text-xs transition-colors"
              >
                Close Directory
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Global Beds Modal */}
      {activeModal === 'beds' && (
        <div className="fixed inset-0 bg-black/40 backdrop-blur-xs flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-lg border border-gray-200 shadow-xl max-w-xl w-full overflow-hidden">
            <div className="bg-emerald-600 px-6 py-4 text-white flex justify-between items-center">
              <h3 className="font-bold text-base">Bed Capacity Monitor</h3>
              <button onClick={() => setActiveModal(null)} className="hover:bg-emerald-700 p-1.5 rounded text-white">
                <X className="h-5 w-5" />
              </button>
            </div>
            <div className="p-6 space-y-6">
              <div className="grid grid-cols-3 gap-4">
                <div className="bg-red-50/50 p-4 rounded border border-red-100 text-center">
                  <span className="text-[10px] text-red-700 font-bold uppercase tracking-wider block">ICU Beds</span>
                  <span className="text-2xl font-black text-red-700">{BEDS.icuAvailable}</span>
                  <span className="text-[10px] text-gray-400 block mt-1">/{BEDS.icuTotal} Available</span>
                </div>
                <div className="bg-emerald-50/50 p-4 rounded border border-emerald-100 text-center">
                  <span className="text-[10px] text-emerald-700 font-bold uppercase tracking-wider block">General Beds</span>
                  <span className="text-2xl font-black text-emerald-700">{BEDS.generalAvailable}</span>
                  <span className="text-[10px] text-gray-400 block mt-1">/{BEDS.generalTotal} Available</span>
                </div>
                <div className="bg-amber-50/50 p-4 rounded border border-amber-100 text-center">
                  <span className="text-[10px] text-amber-700 font-bold uppercase tracking-wider block">ER Beds</span>
                  <span className="text-2xl font-black text-amber-700">{BEDS.emergencyAvailable}</span>
                  <span className="text-[10px] text-gray-400 block mt-1">/{BEDS.emergencyTotal} Available</span>
                </div>
              </div>

              {/* Bed Summary list */}
              <div className="space-y-3 bg-gray-50 p-4 rounded border border-gray-200">
                <h4 className="text-xs font-bold text-gray-400 uppercase tracking-wider border-b border-gray-200 pb-1">
                  Bed Allocation Summary
                </h4>
                <div className="space-y-2 text-sm text-gray-600">
                  <div className="flex justify-between">
                    <span>Total Bed Capacity</span>
                    <span className="font-bold text-gray-800">{BEDS.icuTotal + BEDS.generalTotal + BEDS.emergencyTotal}</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Total Available Beds</span>
                    <span className="font-bold text-emerald-600">{bedsAvailable}</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Occupied Beds (Current)</span>
                    <span className="font-bold text-red-600">
                      {BEDS.icuTotal + BEDS.generalTotal + BEDS.emergencyTotal - bedsAvailable}
                    </span>
                  </div>
                  <div className="flex justify-between text-xs text-gray-400 border-t border-gray-200 pt-2">
                    <span>* Occupancy counts update dynamically relative to active patient admissions.</span>
                  </div>
                </div>
              </div>
            </div>
            <div className="bg-gray-50 px-6 py-3 border-t border-gray-200 flex justify-end">
              <button
                onClick={() => setActiveModal(null)}
                className="bg-gray-200 hover:bg-gray-300 text-gray-800 font-medium px-4 py-2 rounded text-xs transition-colors"
              >
                Close Monitor
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Global Patient Detail Drawer / Overlay */}
      {selectedPatient && (
        <div className="fixed inset-0 bg-black/40 backdrop-blur-xs flex items-center justify-end z-50">
          <div className="bg-white h-screen w-full max-w-lg border-l border-gray-200 shadow-2xl flex flex-col animate-slide-left">
            {/* Drawer Header */}
            <div className="bg-emerald-600 px-6 py-4 text-white flex justify-between items-center shrink-0">
              <div className="flex items-center gap-2">
                <Activity className="h-5 w-5" />
                <div>
                  <h3 className="font-bold text-base leading-none">Patient Information Sheet</h3>
                  <span className="text-[10px] font-mono text-emerald-100 mt-1 block">ID: {selectedPatient.id}</span>
                </div>
              </div>
              <button onClick={() => setSelectedPatientId(null)} className="hover:bg-emerald-700 p-1.5 rounded text-white">
                <X className="h-5 w-5" />
              </button>
            </div>

            {/* Drawer Content */}
            <div className="p-6 overflow-y-auto space-y-6">
              {/* Profile Card */}
              <div className="flex items-center gap-4 bg-gray-50 p-4 rounded border border-gray-200">
                <div className="bg-emerald-100 text-emerald-700 h-12 w-12 rounded-full flex items-center justify-center font-bold text-lg border border-emerald-200 select-none">
                  {selectedPatient.name[0]}
                </div>
                <div>
                  <h4 className="font-bold text-gray-800 text-base leading-none">{selectedPatient.name}</h4>
                  <p className="text-xs text-gray-500 mt-1">{selectedPatient.gender}, {selectedPatient.age} years old &bull; Blood: <span className="font-semibold text-gray-700">{selectedPatient.bloodGroup}</span></p>
                </div>
              </div>

              {/* Admission Info */}
              <div className="grid grid-cols-2 gap-4 text-xs">
                <div className="bg-gray-50 p-3 rounded border border-gray-100">
                  <span className="text-gray-400 font-bold block mb-0.5 uppercase tracking-wider">Assigned Room</span>
                  <span className="font-bold text-gray-800 text-sm">{selectedPatient.room}</span>
                </div>
                <div className="bg-gray-50 p-3 rounded border border-gray-100">
                  <span className="text-gray-400 font-bold block mb-0.5 uppercase tracking-wider">Admission Date</span>
                  <span className="font-semibold text-gray-800 text-sm">{selectedPatient.admissionDate}</span>
                </div>
                <div className="bg-gray-50 p-3 rounded border border-gray-100">
                  <span className="text-gray-400 font-bold block mb-0.5 uppercase tracking-wider">Admitting Doctor</span>
                  <span className="font-semibold text-gray-800 text-sm">{selectedPatient.doctorAssigned}</span>
                </div>
                <div className="bg-gray-50 p-3 rounded border border-gray-100">
                  <span className="text-gray-400 font-bold block mb-0.5 uppercase tracking-wider">Current Status</span>
                  <span className={`inline-flex items-center px-2 py-0.5 rounded text-xs font-semibold mt-0.5 ${
                    selectedPatient.status === 'IN' ? 'bg-emerald-100 text-emerald-800' : 'bg-gray-100 text-gray-700'
                  }`}>
                    {selectedPatient.status}
                  </span>
                </div>
              </div>

              {/* Vitals / Disease */}
              <div className="space-y-1">
                <span className="text-[10px] text-gray-400 font-bold uppercase tracking-wider block">Admitted Diagnosis</span>
                <p className="text-sm font-semibold text-red-600 bg-red-50 p-3 rounded border border-red-100 flex items-center gap-2">
                  <ShieldAlert className="h-4 w-4 shrink-0" />
                  {selectedPatient.disease}
                </p>
              </div>

              {/* Contact Details */}
              <div className="space-y-2">
                <h4 className="text-xs font-bold text-gray-400 uppercase tracking-wider border-b border-gray-100 pb-1">
                  Contact Information
                </h4>
                <div className="space-y-2 text-xs text-gray-600">
                  <div className="flex items-center gap-2">
                    <Phone className="h-3.5 w-3.5 text-gray-400" />
                    <span>Phone: {selectedPatient.phone}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Mail className="h-3.5 w-3.5 text-gray-400" />
                    <span>Email: {selectedPatient.email}</span>
                  </div>
                  <div className="flex items-start gap-2">
                    <MapPin className="h-3.5 w-3.5 text-gray-400 mt-0.5" />
                    <span>Address: {selectedPatient.address}</span>
                  </div>
                </div>
              </div>

              {/* Point of Contact */}
              <div className="space-y-2">
                <h4 className="text-xs font-bold text-gray-400 uppercase tracking-wider border-b border-gray-100 pb-1">
                  Next of Kin / Contact Person
                </h4>
                <div className="space-y-1.5 text-xs text-gray-600">
                  <div>Name: <span className="font-semibold text-gray-800">{selectedPatient.poc}</span></div>
                  <div>Relationship: <span className="font-semibold text-gray-800">{selectedPatient.relation}</span></div>
                  <div>Phone: <span className="font-semibold text-gray-800">{selectedPatient.contactPhone}</span></div>
                </div>
              </div>

              {/* Billing Status */}
              <div className="space-y-2 bg-emerald-50/20 p-4 rounded border border-emerald-100">
                <h4 className="text-xs font-bold text-emerald-800 uppercase tracking-wider border-b border-emerald-100 pb-1">
                  Financial Status
                </h4>
                <div className="flex justify-between items-center pt-1.5 text-xs">
                  <div>
                    <span className="text-gray-400 font-bold block">Pending Bill Amount</span>
                    <span className="text-lg font-black text-emerald-600 font-mono">${selectedPatient.billDue.toFixed(2)}</span>
                  </div>
                  <div>
                    <span className="text-gray-400 font-bold block text-right">Bill Settled</span>
                    <span className={`inline-flex px-2 py-0.5 rounded text-xs font-bold uppercase mt-1 ${
                      selectedPatient.billPaid === 'YES' ? 'bg-emerald-100 text-emerald-800' : 'bg-red-100 text-red-800'
                    }`}>
                      {selectedPatient.billPaid}
                    </span>
                  </div>
                </div>
              </div>

              {/* Diagnosis Timeline */}
              <div className="space-y-3">
                <h4 className="text-xs font-bold text-gray-400 uppercase tracking-wider border-b border-gray-100 pb-1">
                  Diagnosis Timeline
                </h4>
                <div className="relative pl-4 border-l border-emerald-500 space-y-4 text-xs">
                  {selectedPatient.timeline.map((t, idx) => (
                    <div key={idx} className="relative">
                      {/* Timeline dot */}
                      <span className="absolute -left-[20.5px] top-1 bg-emerald-600 h-2.5 w-2.5 rounded-full border-2 border-white"></span>
                      <div className="text-gray-400 font-bold font-mono">{t.date}</div>
                      <div className="text-gray-700 font-medium mt-0.5">{t.event}</div>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Drawer Footer */}
            <div className="bg-gray-50 px-6 py-4 border-t border-gray-200 flex justify-between shrink-0">
              <button
                onClick={() => {
                  setSelectedPatientId(null);
                  setActiveTab('billing');
                }}
                className="bg-emerald-600 hover:bg-emerald-700 text-white font-medium px-4 py-2 rounded text-xs transition-colors"
              >
                Go to Billing Desk
              </button>
              <button
                onClick={() => setSelectedPatientId(null)}
                className="bg-gray-200 hover:bg-gray-300 text-gray-800 font-medium px-4 py-2 rounded text-xs transition-colors"
              >
                Close Drawer
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
