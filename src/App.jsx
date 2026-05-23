import React, { useState, useEffect } from 'react';
import LoginPage from './components/LoginPage';
import Sidebar from './components/Sidebar';
import DashboardSection from './components/DashboardSection';
import PatientsSection from './patients/PatientsSection';
import DoctorsSection from './doctors/DoctorsSection';
import MedicalRecordsSection from './records/MedicalRecordsSection';
import ConsultationsSection from './consultations/ConsultationsSection';
import BillingSection from './billing/BillingSection';
import EmergencySection from './emergency/EmergencySection';
import { PATIENTS, DOCTORS, AMBULANCES, BEDS } from './data/dummyData';
import { isFirebaseConfigured, db, rtdb } from './firebase';
import { ref, onValue } from 'firebase/database';
import { seedDatabaseIfEmpty } from './data/firebaseService';
import { collection, onSnapshot, query, orderBy } from 'firebase/firestore';
import { User, Activity, Calendar, X, ShieldAlert, Phone, Mail, MapPin, CheckCircle, Clock, Database, Settings, RefreshCw, AlertTriangle, MessageSquare } from 'lucide-react';

export default function App() {
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [activeTab, setActiveTab] = useState('dashboard');
  
  // Dynamic datasets, starting with local dummy data as initial values
  const [patients, setPatients] = useState(PATIENTS);
  const [ambulances, setAmbulances] = useState(AMBULANCES);
  const [alertLogs, setAlertLogs] = useState([]);
  const [alertPopup, setAlertPopup] = useState(null);

  // Modal displays
  const [activeModal, setActiveModal] = useState(null); // 'inpatients' | 'doctors' | 'beds' | 'dbSettings' | null
  const [selectedPatientId, setSelectedPatientId] = useState(null);

  // Firebase Live status state (can switch dynamically if they save settings in UI)
  const [isLiveDatabase, setIsLiveDatabase] = useState(isFirebaseConfigured);

  // Form states for dynamic database configuration
  const [apiKeyInput, setApiKeyInput] = useState('');
  const [authDomainInput, setAuthDomainInput] = useState('');
  const [projectIdInput, setProjectIdInput] = useState('');
  const [storageBucketInput, setStorageBucketInput] = useState('');
  const [messagingSenderIdInput, setMessagingSenderIdInput] = useState('');
  const [appIdInput, setAppIdInput] = useState('');
  const [settingsStatusMessage, setSettingsStatusMessage] = useState('');

  // Target WhatsApp phone configurations
  const [targetWhatsApp, setTargetWhatsApp] = useState(() => localStorage.getItem('citycare_target_whatsapp') || '+91 ');

  // Load existing storage settings if available
  useEffect(() => {
    try {
      const stored = localStorage.getItem('citycare_firebase_config');
      if (stored) {
        const parsed = JSON.parse(stored);
        setApiKeyInput(parsed.apiKey || '');
        setAuthDomainInput(parsed.authDomain || '');
        setProjectIdInput(parsed.projectId || '');
        setStorageBucketInput(parsed.storageBucket || '');
        setMessagingSenderIdInput(parsed.messagingSenderId || '');
        setAppIdInput(parsed.appId || '');
      }
    } catch (e) {
      console.error(e);
    }
  }, []);

  const rtdbTelemetryRef = React.useRef(null);

  // Seed Firestore on mount and establish real-time updates
  useEffect(() => {
    if (isFirebaseConfigured && db) {
      // 1. Seed database if it's empty
      seedDatabaseIfEmpty();

      // 2. Establish Real-time Listener for Patients
      const patientsRef = collection(db, 'patients');
      const qPatients = query(patientsRef, orderBy('id', 'asc'));
      const unsubPatients = onSnapshot(qPatients, (snapshot) => {
        const items = [];
        snapshot.forEach((doc) => {
          items.push(doc.data());
        });
        if (items.length > 0) {
          setPatients(items);
        }
      }, (err) => {
        console.error("Firestore patients listener error:", err);
      });

      // 3. Establish Real-time Listener for Ambulances
      const ambulancesRef = collection(db, 'ambulances');
      const qAmbulances = query(ambulancesRef, orderBy('id', 'asc'));
      const unsubAmbulances = onSnapshot(qAmbulances, (snapshot) => {
        const items = [];
        snapshot.forEach((doc) => {
          items.push(doc.data());
        });
        if (items.length > 0) {
          items.sort((a, b) => Number(a.id) - Number(b.id));
          
          const latestTelemetry = rtdbTelemetryRef.current;
          const mergedItems = items.map((amb) => {
            if ((amb.id === 1 || amb.code === 'AMB101') && latestTelemetry) {
              const isActive = latestTelemetry.status !== "NO FINGER";
              return {
                ...amb,
                isActive: isActive,
                hr: latestTelemetry.heartRate !== undefined ? latestTelemetry.heartRate : amb.hr,
                spo2: latestTelemetry.spo2 !== undefined ? latestTelemetry.spo2 : amb.spo2,
                bp: latestTelemetry.bloodPressure || amb.bp,
                emergencyStatus: latestTelemetry.status || amb.emergencyStatus,
                status: latestTelemetry.status
              };
            }
            return amb;
          });
          setAmbulances(mergedItems);
        }
      }, (err) => {
        console.error("Firestore ambulances listener error:", err);
      });

      // 4. Establish Real-time Database listener for live ESP32 vitals from AMB101
      let unsubRtdb = () => {};
      if (rtdb) {
        const ambRef = ref(rtdb, 'ambulances/AMB101');
        unsubRtdb = onValue(ambRef, (snapshot) => {
          const data = snapshot.val();
          if (data) {
            console.log("Live ESP32 telemetry from Realtime Database:", data);
            rtdbTelemetryRef.current = data;
            
            const { heartRate, spo2, bloodPressure, status } = data;
            const isActive = status !== "NO FINGER";

            setAmbulances((prevAmbulances) => {
              return prevAmbulances.map((amb) => {
                if (amb.id === 1 || amb.code === 'AMB101') {
                  return {
                    ...amb,
                    isActive: isActive,
                    hr: heartRate !== undefined ? heartRate : amb.hr,
                    spo2: spo2 !== undefined ? spo2 : amb.spo2,
                    bp: bloodPressure || amb.bp,
                    emergencyStatus: status || amb.emergencyStatus,
                    status: status
                  };
                }
                return amb;
              });
            });
          }
        }, (err) => {
          console.error("Realtime Database listener error:", err);
        });
      }

      return () => {
        unsubPatients();
        unsubAmbulances();
        unsubRtdb();
      };
    }
  }, [isLiveDatabase]);

  // Handle saving credentials from the Settings UI
  const handleSaveDbSettings = (e) => {
    e.preventDefault();
    if (!apiKeyInput.trim() || !projectIdInput.trim()) {
      setSettingsStatusMessage('Error: API Key and Project ID are required.');
      return;
    }

    const configObject = {
      apiKey: apiKeyInput.trim(),
      authDomain: authDomainInput.trim(),
      projectId: projectIdInput.trim(),
      storageBucket: storageBucketInput.trim(),
      messagingSenderId: messagingSenderIdInput.trim(),
      appId: appIdInput.trim()
    };

    try {
      localStorage.setItem('citycare_firebase_config', JSON.stringify(configObject));
      setSettingsStatusMessage('Settings Saved! Reloading application to establish live link...');
      setTimeout(() => {
        window.location.reload();
      }, 1000);
    } catch (err) {
      setSettingsStatusMessage('Failed to store configurations.');
    }
  };

  const handleClearDbSettings = () => {
    localStorage.removeItem('citycare_firebase_config');
    setSettingsStatusMessage('Credentials cleared. Reverting to sandbox mode...');
    setTimeout(() => {
      window.location.reload();
    }, 1000);
  };

  const handleSaveWhatsApp = (e) => {
    e.preventDefault();
    localStorage.setItem('citycare_target_whatsapp', targetWhatsApp.trim());
    setAlertPopup({
      title: 'WhatsApp Configured',
      message: `Critical alerts will simulate WhatsApp dispatches to: ${targetWhatsApp.trim()}`,
      type: 'success'
    });
  };

  // Dynamic calculations
  const inpatientsCount = patients.length;
  const activeDoctorsCount = DOCTORS.filter(d => d.status !== 'On Leave').length;
  const activeAmbulancesCount = ambulances.filter(a => a.isActive).length;
  const bedsAvailable = BEDS.icuAvailable + BEDS.generalAvailable + BEDS.emergencyAvailable;

  const handlePatientClick = (id) => {
    setSelectedPatientId(id);
    setActiveTab('patients');
  };

  const getTabTitle = () => {
    switch (activeTab) {
      case 'dashboard':
        return 'OS Dashboard';
      case 'patients':
        return 'Patients Registry';
      case 'doctors':
        return 'Doctors Staff Directory';
      case 'records':
        return 'Clinical Charts Dossier';
      case 'consultations':
        return 'Consultation Summaries';
      case 'billing':
        return 'Billing Settlement Desk';
      case 'emergency':
        return 'Live Dispatch Telemetry';
      default:
        return 'Command Center';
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
        ambulances={ambulances}
        onLogout={() => {
          setIsLoggedIn(false);
          setActiveTab('dashboard');
          setActiveModal(null);
          setSelectedPatientId(null);
        }}
      />

      {/* Global Alert Notification Popup Overlay */}
      {alertPopup && (
        <div className="fixed top-4 left-1/2 -translate-x-1/2 z-[100] w-full max-w-md bg-red-600 border border-red-500 text-white rounded-lg shadow-2xl p-4 animate-in slide-in-from-top duration-300">
          <div className="flex gap-3">
            <AlertTriangle className="h-6 w-6 text-white animate-pulse shrink-0 mt-0.5" />
            <div className="flex-1">
              <h4 className="font-bold text-sm">{alertPopup.title}</h4>
              <p className="text-xs text-red-100 mt-1 leading-relaxed font-medium">{alertPopup.message}</p>
              <div className="mt-3 flex justify-between items-center">
                <span className="text-[10px] text-red-200 font-mono flex items-center gap-1">
                  <MessageSquare className="h-3.5 w-3.5" /> WhatsApp Sandbox Hook Active
                </span>
                <button
                  onClick={() => setAlertPopup(null)}
                  className="bg-white/10 hover:bg-white/20 text-white font-bold text-xs px-3 py-1 rounded transition-colors"
                >
                  Dismiss Alert
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Main Content Workspace */}
      <div className="flex-1 flex flex-col min-w-0">
        
        {/* Header bar */}
        <header className="h-16 bg-white border-b border-gray-200 flex items-center justify-between px-8 sticky top-0 z-40 select-none">
          <div className="flex items-center gap-2">
            <span className="text-sm font-bold text-gray-800 uppercase tracking-wider">
              {getTabTitle()}
            </span>
          </div>

          <div className="flex items-center gap-4">
            {/* WhatsApp settings button */}
            <button
              onClick={() => setActiveModal('whatsappSettings')}
              className="flex items-center gap-1.5 text-xs px-3 py-1 rounded-full border border-slate-200 bg-white hover:bg-gray-50 text-slate-600 font-semibold uppercase tracking-wider"
              title="Configure WhatsApp alert receiver"
            >
              <MessageSquare className="h-3.5 w-3.5 text-slate-500" />
              <span>Configure WhatsApp</span>
            </button>

            {/* Run mode connection status with Click-to-Configure hook */}
            <button
              onClick={() => setActiveModal('dbSettings')}
              id="db-badge-trigger"
              className={`flex items-center gap-1.5 text-xs px-3 py-1 rounded-full border font-semibold uppercase tracking-wider transition-all duration-150 hover:shadow-sm ${
                isLiveDatabase 
                  ? 'bg-emerald-50 text-emerald-700 border-emerald-100 hover:bg-emerald-100/60'
                  : 'bg-amber-50 text-amber-700 border-amber-100 hover:bg-amber-100/60'
              }`}
              title="Click to Connect Firestore Database"
            >
              <Database className="h-3.5 w-3.5" />
              <span>{isLiveDatabase ? 'Live Firebase' : 'Local Sandbox'}</span>
              <Settings className="h-3 w-3 opacity-60 ml-0.5" />
            </button>

            <div className="flex items-center gap-1.5 text-xs text-emerald-600 bg-emerald-50 px-2.5 py-1 rounded-full border border-emerald-100 font-medium">
              <span className="h-2 w-2 rounded-full bg-emerald-500 animate-pulse"></span>
              <span>System Online</span>
            </div>

            <div className="hidden md:flex items-center gap-1.5 text-xs text-gray-500 font-semibold">
              <Calendar className="h-4 w-4 text-gray-400" />
              <span>{currentDate}</span>
            </div>

            {/* Profile */}
            <div className="flex items-center gap-2.5 border-l border-gray-200 pl-4">
              <div className="bg-gray-100 p-1.5 rounded-full text-gray-600 border border-gray-200">
                <User className="h-4 w-4" />
              </div>
              <div className="text-left font-medium">
                <p className="text-xs font-bold text-gray-800 leading-none">Admin</p>
                <p className="text-[10px] text-gray-400 mt-0.5">Super User</p>
              </div>
            </div>
          </div>
        </header>

        {/* Content Area */}
        <main className="flex-1 p-8 overflow-y-auto w-full mx-auto">
          {activeTab === 'dashboard' && (
            <DashboardSection
              patientsCount={inpatientsCount}
              activeDoctorsCount={activeDoctorsCount}
              activeAmbulancesCount={activeAmbulancesCount}
              bedsAvailable={bedsAvailable}
              onCardClick={(type) => {
                if (type === 'ambulances') {
                  setActiveTab('emergency');
                } else if (type === 'inpatients') {
                  setActiveTab('patients');
                } else if (type === 'doctors') {
                  setActiveTab('doctors');
                } else if (type === 'beds') {
                  setActiveModal('beds');
                }
              }}
            />
          )}
          {activeTab === 'patients' && (
            <PatientsSection
              patients={patients}
              selectedPatientId={selectedPatientId}
              onPatientClick={handlePatientClick}
              onCloseDrawer={() => setSelectedPatientId(null)}
            />
          )}
          {activeTab === 'doctors' && (
            <DoctorsSection
              doctors={DOCTORS}
            />
          )}
          {activeTab === 'records' && (
            <MedicalRecordsSection
              patients={patients}
            />
          )}
          {activeTab === 'consultations' && (
            <ConsultationsSection
              patients={patients}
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
              patients={patients}
              alertLogs={alertLogs}
              setAlertLogs={setAlertLogs}
              onTriggerAlertPopup={setAlertPopup}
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
              {/* Stats */}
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

              {/* Preview */}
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
                          <td className="px-4 py-2 font-semibold text-gray-800">{p.name}</td>
                          <td className="px-4 py-2 text-gray-600">{p.gender} ({p.age})</td>
                          <td className="px-4 py-2 text-gray-600 font-medium">{p.disease}</td>
                          <td className="px-4 py-2 text-gray-700 font-bold font-mono">{p.room}</td>
                          <td className="px-4 py-2">
                            <span className={`px-2.5 py-0.5 rounded-full text-xs font-bold ${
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
                className="bg-emerald-600 hover:bg-emerald-700 text-white font-semibold px-4 py-2 rounded text-xs transition-colors"
              >
                Go to Patients Section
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
                  <span className="text-[10px] text-gray-400 block mt-1 font-semibold">/{BEDS.icuTotal} Available</span>
                </div>
                <div className="bg-emerald-50/50 p-4 rounded border border-emerald-100 text-center">
                  <span className="text-[10px] text-emerald-700 font-bold uppercase tracking-wider block">General Beds</span>
                  <span className="text-2xl font-black text-emerald-700">{BEDS.generalAvailable}</span>
                  <span className="text-[10px] text-gray-400 block mt-1 font-semibold">/{BEDS.generalTotal} Available</span>
                </div>
                <div className="bg-amber-50/50 p-4 rounded border border-amber-100 text-center">
                  <span className="text-[10px] text-amber-700 font-bold uppercase tracking-wider block">ER Beds</span>
                  <span className="text-2xl font-black text-amber-700">{BEDS.emergencyAvailable}</span>
                  <span className="text-[10px] text-gray-400 block mt-1 font-semibold">/{BEDS.emergencyTotal} Available</span>
                </div>
              </div>

              <div className="space-y-3 bg-gray-50 p-4 rounded border border-gray-200">
                <h4 className="text-xs font-bold text-gray-400 uppercase tracking-wider border-b border-gray-200 pb-1">
                  Bed Allocation Summary
                </h4>
                <div className="space-y-2 text-sm text-gray-600 font-medium">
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
                  <div className="flex justify-between text-xs text-gray-400 border-t border-gray-200 pt-2 font-medium">
                    <span>* Occupancy counts update dynamically relative to active patient admissions.</span>
                  </div>
                </div>
              </div>
            </div>
            <div className="bg-gray-50 px-6 py-3 border-t border-gray-200 flex justify-end">
              <button
                onClick={() => setActiveModal(null)}
                className="bg-gray-200 hover:bg-gray-300 text-gray-800 font-semibold px-4 py-2 rounded text-xs transition-colors"
              >
                Close Monitor
              </button>
            </div>
          </div>
        </div>
      )}

      {/* WhatsApp recipient configurator */}
      {activeModal === 'whatsappSettings' && (
        <div className="fixed inset-0 bg-black/40 backdrop-blur-xs flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-lg border border-gray-200 shadow-xl max-w-md w-full overflow-hidden flex flex-col font-sans">
            <div className="bg-emerald-600 px-6 py-4 text-white flex justify-between items-center shrink-0">
              <div className="flex items-center gap-2">
                <MessageSquare className="h-5 w-5" />
                <h3 className="font-bold text-base">WhatsApp Sandbox Configuration</h3>
              </div>
              <button onClick={() => setActiveModal(null)} className="hover:bg-emerald-700 p-1.5 rounded text-white">
                <X className="h-5 w-5" />
              </button>
            </div>
            <form onSubmit={handleSaveWhatsApp}>
              <div className="p-6 space-y-4 text-xs">
                <div>
                  <label className="text-gray-400 font-bold block mb-1 uppercase tracking-wider">Target Doctor WhatsApp Number</label>
                  <input
                    type="text"
                    placeholder="+91 98765 43210"
                    value={targetWhatsApp}
                    onChange={(e) => setTargetWhatsApp(e.target.value)}
                    className="w-full px-3 py-2 border border-gray-300 rounded text-xs focus:outline-none focus:ring-1 focus:ring-emerald-500 focus:border-emerald-500 bg-white font-semibold"
                    required
                  />
                  <p className="text-[10px] text-gray-400 leading-relaxed mt-1.5">
                    Enter the phone number registered with the Twilio WhatsApp Sandbox (e.g. +91 98765 43210 or your own number). Vitals crisis alerts will simulate instant dispatch notifications.
                  </p>
                </div>
              </div>
              <div className="bg-gray-50 px-6 py-4 border-t border-gray-200 flex justify-end gap-2 shrink-0">
                <button
                  type="button"
                  onClick={() => setActiveModal(null)}
                  className="bg-gray-200 hover:bg-gray-300 text-gray-800 font-semibold text-xs px-4 py-2 rounded transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="bg-emerald-600 hover:bg-emerald-700 text-white font-semibold text-xs px-4 py-2 rounded transition-colors"
                >
                  Save Config
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Dynamic Database Settings Modal */}
      {activeModal === 'dbSettings' && (
        <div className="fixed inset-0 bg-black/40 backdrop-blur-xs flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-lg border border-gray-200 shadow-xl max-w-lg w-full overflow-hidden flex flex-col font-sans">
            <div className="bg-emerald-600 px-6 py-4 text-white flex justify-between items-center shrink-0">
              <div className="flex items-center gap-2">
                <Database className="h-5 w-5" />
                <h3 className="font-bold text-base">Firebase Database Connector</h3>
              </div>
              <button onClick={() => { setActiveModal(null); setSettingsStatusMessage(''); }} className="hover:bg-emerald-700 p-1.5 rounded text-white">
                <X className="h-5 w-5" />
              </button>
            </div>
            <form onSubmit={handleSaveDbSettings} className="flex flex-col min-h-0">
              <div className="p-6 overflow-y-auto space-y-4 text-xs">
                
                {/* Visual Status Indicator */}
                <div className={`p-3 rounded border flex items-center gap-2.5 ${
                  isLiveDatabase 
                    ? 'bg-emerald-50 border-emerald-200 text-emerald-800'
                    : 'bg-amber-50 border-amber-200 text-amber-800'
                }`}>
                  <div className="shrink-0">
                    {isLiveDatabase ? (
                      <CheckCircle className="h-5 w-5 text-emerald-600" />
                    ) : (
                      <AlertCircle className="h-5 w-5 text-amber-600 animate-pulse" />
                    )}
                  </div>
                  <div>
                    <span className="font-bold uppercase tracking-wider block font-sans">
                      Connection Status: {isLiveDatabase ? 'CONNECTED (Firestore Live)' : 'LOCAL SANDBOX MODE'}
                    </span>
                    <p className="mt-0.5 text-gray-500 font-medium leading-relaxed">
                      {isLiveDatabase 
                        ? 'The application is actively hooked into your Firestore database. Vitals toggles, invoices, and coordinates will sync across all clients in real-time!' 
                        : 'Using the local mockup engine. Fill out your credentials below to connect your real database. Firestore collections will automatically seed upon first launch!'}
                    </p>
                  </div>
                </div>

                {/* Input Fields */}
                <div className="space-y-3 font-semibold">
                  <div>
                    <label className="text-gray-400 font-bold block mb-1 uppercase tracking-wider">VITE_FIREBASE_API_KEY *</label>
                    <input
                      type="password"
                      placeholder="AIzaSy..."
                      value={apiKeyInput}
                      onChange={(e) => setApiKeyInput(e.target.value)}
                      className="w-full px-3 py-2 border border-gray-300 rounded text-xs focus:outline-none focus:ring-1 focus:ring-emerald-500 focus:border-emerald-500 bg-white"
                      required
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="text-gray-400 font-bold block mb-1 uppercase tracking-wider">VITE_FIREBASE_PROJECT_ID *</label>
                      <input
                        type="text"
                        placeholder="citycare-hospital"
                        value={projectIdInput}
                        onChange={(e) => setProjectIdInput(e.target.value)}
                        className="w-full px-3 py-2 border border-gray-300 rounded text-xs focus:outline-none focus:ring-1 focus:ring-emerald-500 focus:border-emerald-500 bg-white"
                        required
                      />
                    </div>
                    <div>
                      <label className="text-gray-400 font-bold block mb-1 uppercase tracking-wider">VITE_FIREBASE_AUTH_DOMAIN</label>
                      <input
                        type="text"
                        placeholder="citycare.firebaseapp.com"
                        value={authDomainInput}
                        onChange={(e) => setAuthDomainInput(e.target.value)}
                        className="w-full px-3 py-2 border border-gray-300 rounded text-xs focus:outline-none focus:ring-1 focus:ring-emerald-500 focus:border-emerald-500 bg-white"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="text-gray-400 font-bold block mb-1 uppercase tracking-wider">MESSAGING_SENDER_ID</label>
                      <input
                        type="text"
                        placeholder="104928..."
                        value={messagingSenderIdInput}
                        onChange={(e) => setMessagingSenderIdInput(e.target.value)}
                        className="w-full px-3 py-2 border border-gray-300 rounded text-xs focus:outline-none focus:ring-1 focus:ring-emerald-500 focus:border-emerald-500 bg-white"
                      />
                    </div>
                    <div>
                      <label className="text-gray-400 font-bold block mb-1 uppercase tracking-wider">FIREBASE_APP_ID</label>
                      <input
                        type="text"
                        placeholder="1:104928:web:..."
                        value={appIdInput}
                        onChange={(e) => setAppIdInput(e.target.value)}
                        className="w-full px-3 py-2 border border-gray-300 rounded text-xs focus:outline-none focus:ring-1 focus:ring-emerald-500 focus:border-emerald-500 bg-white"
                      />
                    </div>
                  </div>
                </div>

                {settingsStatusMessage && (
                  <p className="text-xs font-bold text-center text-emerald-600 bg-emerald-50 p-2 rounded border border-emerald-200">
                    {settingsStatusMessage}
                  </p>
                )}

                {/* Helper notice */}
                <p className="text-[10px] text-gray-400 leading-relaxed font-semibold">
                  * Credentials are saved locally inside your browser's <span className="font-mono text-gray-500 bg-gray-100 px-0.5 rounded">localStorage</span>. Alternatively, you can rename <span className="font-mono text-gray-500 bg-gray-100 px-0.5 rounded">.env.example</span> to <span className="font-mono text-gray-500 bg-gray-100 px-0.5 rounded">.env</span> in your root folder and set your credentials there.
                </p>

              </div>
              <div className="bg-gray-50 px-6 py-4 border-t border-gray-200 flex justify-between items-center shrink-0">
                <button
                  type="button"
                  onClick={handleClearDbSettings}
                  className="text-red-600 hover:text-red-700 font-semibold text-xs border border-red-200/50 hover:bg-red-50 px-3.5 py-2 rounded transition-colors"
                >
                  Disconnect Credentials
                </button>
                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() => { setActiveModal(null); setSettingsStatusMessage(''); }}
                    className="bg-gray-200 hover:bg-gray-300 text-gray-800 font-semibold text-xs px-4 py-2 rounded transition-colors"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="bg-emerald-600 hover:bg-emerald-700 text-white font-semibold text-xs px-4 py-2 rounded transition-colors flex items-center gap-1"
                  >
                    <RefreshCw className="h-3.5 w-3.5" />
                    Save & Seed
                  </button>
                </div>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
