import React, { useState, useEffect, useRef } from 'react';
import { Truck, Activity, User, MapPin, AlertCircle, Heart, Thermometer, Gauge, Clock, X, Phone, ShieldAlert, Pill, FileText, Bell, Navigation, Volume2, VolumeX } from 'lucide-react';
import { isFirebaseConfigured, rtdb } from '../firebase';
import { updateAmbulanceInDb } from '../data/firebaseService';
import { ref, onValue } from 'firebase/database';

export default function EmergencySection({ 
  ambulances, 
  setAmbulances, 
  patients, 
  alertLogs, 
  setAlertLogs, 
  onTriggerAlertPopup 
}) {
  const [selectedAmbulance, setSelectedAmbulance] = useState(null);
  const [rtdbVitals, setRtdbVitals] = useState({
    heartRate: null,
    spo2: null,
    bloodPressure: null,
    temperature: null,
    status: null
  });
  const [mlPrediction, setMlPrediction] = useState(null);
  const [mlPredictionLoading, setMlPredictionLoading] = useState(Boolean(rtdb));
  const [mlPredictionError, setMlPredictionError] = useState(false);
  const [voiceAlertsEnabled, setVoiceAlertsEnabled] = useState(false);
  const predictionInitializedRef = useRef(false);
  const previousPredictionRef = useRef(null);
  const lastAlertKeyRef = useRef(null);
  const voiceAlertsEnabledRef = useRef(false);
  const speechAvailable = typeof window !== 'undefined' && 'speechSynthesis' in window && 'SpeechSynthesisUtterance' in window;

  useEffect(() => {
    voiceAlertsEnabledRef.current = voiceAlertsEnabled;
  }, [voiceAlertsEnabled]);

  // Real-time Database listener directly for ambulances/AMB101 to bind Telemetry UI
  useEffect(() => {
    if (rtdb) {
      const ambRef = ref(rtdb, 'ambulances/AMB101');
      const unsub = onValue(ambRef, (snapshot) => {
        const data = snapshot.val();
        if (data) {
          setRtdbVitals({
            heartRate: data.heartRate !== undefined ? data.heartRate : data.hr,
            spo2: data.spo2,
            bloodPressure: data.bloodPressure || data.bp,
            temperature: data.temperatureC ?? null,
            status: data.status || data.emergencyStatus,
            active: data.active !== undefined ? data.active : (data.status !== null && data.status !== "NO FINGER" && data.status !== undefined)
          });
        }
      }, (err) => {
        console.error("EmergencySection: RTDB listener error:", err);
      });
      return unsub;
    }
  }, [rtdb]);

  // Real-time Database listener for Raspberry Pi ML predictions for AMB101
  useEffect(() => {
    if (!rtdb) {
      return undefined;
    }

    const predictionRef = ref(rtdb, 'predictions/AMB101');
    const unsub = onValue(predictionRef, (snapshot) => {
      setMlPrediction(snapshot.val());
      setMlPredictionLoading(false);
      setMlPredictionError(false);
    }, (err) => {
      console.error("EmergencySection: ML prediction listener error:", err);
      setMlPredictionLoading(false);
      setMlPredictionError(true);
    });

    return unsub;
  }, []);

  // Speak only newly received predictive alerts, never the initial Firebase snapshot.
  useEffect(() => {
    if (!mlPrediction) return;

    const previousPrediction = previousPredictionRef.current;
    const alertKey = `${mlPrediction.message || ''}|${mlPrediction.alertVital || ''}`;

    if (!predictionInitializedRef.current) {
      predictionInitializedRef.current = true;
      previousPredictionRef.current = mlPrediction;
      lastAlertKeyRef.current = mlPrediction.alert === true ? alertKey : null;
      return;
    }

    previousPredictionRef.current = mlPrediction;

    if (mlPrediction.alert !== true) {
      lastAlertKeyRef.current = null;
      return;
    }

    const isNewAlert = previousPrediction?.alert !== true || lastAlertKeyRef.current !== alertKey;
    if (!isNewAlert) return;

    lastAlertKeyRef.current = alertKey;
    if (!voiceAlertsEnabledRef.current || !speechAvailable) return;

    try {
      window.speechSynthesis.cancel();
      const announcement = `AMBULINK predictive alert. ${mlPrediction.message || 'New prediction requires attention.'}`;
      const utterance = new SpeechSynthesisUtterance(announcement);
      const englishVoice = window.speechSynthesis.getVoices().find((voice) => voice.lang.toLowerCase().startsWith('en'));
      if (englishVoice) utterance.voice = englishVoice;
      utterance.lang = englishVoice?.lang || 'en-US';
      utterance.rate = 0.9;
      utterance.onend = null;
      utterance.onerror = (error) => console.warn('EmergencySection: speech alert failed:', error);
      window.speechSynthesis.speak(utterance);
    } catch (error) {
      console.warn('EmergencySection: speech synthesis unavailable:', error);
    }
  }, [mlPrediction, speechAvailable]);

  // Stop queued speech when voice alerts are disabled or this section unmounts.
  useEffect(() => {
    if (!voiceAlertsEnabled && speechAvailable) {
      window.speechSynthesis.cancel();
    }

    return () => {
      if (speechAvailable) window.speechSynthesis.cancel();
    };
  }, [voiceAlertsEnabled, speechAvailable]);

  const [routeProgress, setRouteProgress] = useState(0);

  // Animate the ambulance marker along the route when a modal is open
  useEffect(() => {
    if (!selectedAmbulance) return;
    setRouteProgress(0);

    const interval = setInterval(() => {
      setRouteProgress((prev) => {
        if (prev >= 100) return 0; // Loop tracking
        return prev + 1.5;
      });
    }, 150);

    return () => clearInterval(interval);
  }, [selectedAmbulance]);

  // Vitals safety monitor check
  
const isVitalsCritical = (amb) => {
  if (!amb || !amb.isActive) return false;
  if (amb.status === 'CRITICAL') return true;

  const rawTemp = amb.temp;
  const cleanTemp =
    typeof rawTemp === 'number'
      ? rawTemp
      : typeof rawTemp === 'string'
        ? parseFloat(rawTemp.replace('°F', '').trim())
        : NaN;

  return (
    amb.spo2 < 90 ||
    amb.hr > 120 ||
    (Number.isFinite(cleanTemp) && cleanTemp > 102)
  );
};


  // Check and trigger alerts automatically on vitals change
  useEffect(() => {
    ambulances.forEach(amb => {
      if (amb.isActive && isVitalsCritical(amb)) {
        // Trigger alerts
        const timestamp = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' });
        
        // Prevent duplicate alerts in log for the same critical event
        const hasLog = alertLogs.some(log => log.ambId === amb.id && log.spo2 === amb.spo2 && log.hr === amb.hr);
        if (!hasLog) {
          const logMsg = `Critical Alert: ${amb.patientName} (${amb.name}) Vitals Exceeded Safe Levels!`;
          
          setAlertLogs(prev => [
            { 
              timestamp, 
              msg: `WhatsApp alert sent to Attending ICU team regarding ${amb.patientName}`, 
              ambId: amb.id, 
              spo2: amb.spo2, 
              hr: amb.hr 
            },
            { 
              timestamp, 
              msg: `Hospital emergency notification triggered for ${amb.name}`, 
              ambId: amb.id, 
              spo2: amb.spo2, 
              hr: amb.hr 
            },
            prev[0] ? null : { 
              timestamp, 
              msg: `Doctor notified successfully. Ready for arrival.`, 
              ambId: amb.id, 
              spo2: amb.spo2, 
              hr: amb.hr 
            }
          ].filter(Boolean).concat(prev));

          onTriggerAlertPopup({
            title: `⚠ CRITICAL VITAL SIGN CRISIS`,
            message: `Patient ${amb.patientName} SPO2 dropped to ${amb.spo2}%, Heart Rate reached ${amb.hr} bpm. Attending Physician alerted.`,
            type: 'critical'
          });

          // Dispatch fetch alert request to backend (Twilio server simulation)
          const targetWhatsAppNumber = localStorage.getItem('citycare_target_whatsapp') || '+91YOURNUMBER';
          const alertUrl = `http://localhost:5000/send-alert?to=whatsapp:${encodeURIComponent(targetWhatsAppNumber)}&name=${encodeURIComponent(amb.patientName)}&ambulance=${encodeURIComponent(amb.name)}&spo2=${amb.spo2}&hr=${amb.hr}&temp=${encodeURIComponent(amb.temp)}&eta=${encodeURIComponent(amb.eta)}`;
          
          fetch(alertUrl).catch(err => {
            console.log("Twilio backend server not running on port 5000. Alert recorded in local logger sandbox.");
          });
        }
      }
    });
  }, [ambulances]);

  // Toggle active status using database modifiers or local state fallback
  const toggleAmbulanceStatus = async (id, e) => {
    e.stopPropagation();
    
    const targetAmb = ambulances.find(a => a.id === id);
    if (!targetAmb) return;
    const newStatus = !targetAmb.isActive;

    if (isFirebaseConfigured) {
      await updateAmbulanceInDb(id, newStatus);
    } else {
      setAmbulances(prev =>
        prev.map(amb =>
          amb.id === id ? { ...amb, isActive: newStatus } : amb
        )
      );
    }

    if (selectedAmbulance && selectedAmbulance.id === id && !newStatus) {
      setSelectedAmbulance(null);
    }
  };

  const forceCrisisVitals = (id) => {
    // Force patient vitals into critical ranges to trigger SMS/WhatsApp integrations
    setAmbulances(prev =>
      prev.map(amb =>
        amb.id === id
          ? { ...amb, spo2: 84, hr: 128, temp: '103.1°F', emergencyStatus: 'Critical Heart Block' }
          : amb
      )
    );
    // If database configured, optionally write to Firebase
    if (isFirebaseConfigured) {
      updateAmbulanceInDb(id, true);
    }
  };

  const handleBoxClick = (amb) => {
    if (amb.isActive) {
      setSelectedAmbulance(amb);
    }
  };

  const currentSelected = selectedAmbulance 
    ? ambulances.find(a => a.id === selectedAmbulance.id) 
    : null;

  // Retrieve patient dossier details from main registry
  const patientDossier = currentSelected
    ? patients.find(p => p.id === currentSelected.patientId || p.name === currentSelected.patientName)
    : null;

  // Simple route interpolation for 2D coordinate movement on the mock map grid
  const getAmbulanceCoordinates = (progress) => {
    const p = progress / 100;
    const p1 = { x: 40, y: 150 };
    const p2 = { x: 220, y: 150 };
    const p3 = { x: 220, y: 50 };
    const p4 = { x: 360, y: 50 };

    if (p < 0.33) {
      const segmentProgress = p / 0.33;
      return {
        x: p1.x + (p2.x - p1.x) * segmentProgress,
        y: p1.y + (p2.y - p1.y) * segmentProgress
      };
    } else if (p < 0.66) {
      const segmentProgress = (p - 0.33) / 0.33;
      return {
        x: p2.x + (p3.x - p2.x) * segmentProgress,
        y: p2.y + (p3.y - p2.y) * segmentProgress
      };
    } else {
      const segmentProgress = (p - 0.66) / 0.34;
      return {
        x: p3.x + (p4.x - p3.x) * segmentProgress,
        y: p3.y + (p4.y - p3.y) * segmentProgress
      };
    }
  };

  const currentCoords = getAmbulanceCoordinates(routeProgress);
  const isAmb1 = currentSelected && (currentSelected.id === 1 || currentSelected.code === 'AMB101');

  return (
    <div className="space-y-6">
      {/* Section Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold text-gray-800">Emergency Dispatch Monitor</h2>
          <p className="text-sm text-gray-500 font-medium">Real-time status of the ambulance fleet. Click active units to monitor patient telemetry, live GPS routes, and pre-arrival dossiers.</p>
        </div>
        <div className="flex items-center gap-3 text-xs bg-white border border-gray-200 px-3.5 py-1.5 rounded shadow-sm">
          <span className="flex items-center gap-1 font-semibold">
            <span className="h-2.5 w-2.5 rounded-full bg-emerald-500"></span>
            <span className="text-gray-500 uppercase tracking-wider text-[10px]">Idle Available</span>
          </span>
          <span className="flex items-center gap-1 font-semibold">
            <span className="h-2.5 w-2.5 rounded-full bg-red-500 animate-pulse"></span>
            <span className="text-gray-500 uppercase tracking-wider text-[10px]">Active Emergency</span>
          </span>
        </div>
      </div>

      {/* Main Workspace Layout with Grid and Log Panel */}
      <div className="grid gap-6 lg:grid-cols-[1fr_20rem] items-start">
        
        {/* Ambulance Units Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
          {ambulances.map((amb) => {
            const isAmb1Target = amb.id === 1 || amb.code === 'AMB101';
            const finalIsActive = isAmb1Target ? (rtdbVitals.active === true || (rtdbVitals.status !== null && rtdbVitals.status !== "NO FINGER" && rtdbVitals.status !== undefined)) : amb.isActive;
            const finalHr = isAmb1Target ? rtdbVitals.heartRate : amb.hr;
            const finalSpo2 = isAmb1Target ? rtdbVitals.spo2 : amb.spo2;
            const finalStatus = isAmb1Target ? rtdbVitals.status : amb.status;

            const critical = isVitalsCritical({
              isActive: finalIsActive,
              spo2: finalSpo2,
              hr: finalHr,
              temp: isAmb1Target && rtdbVitals.temperature !== null
              ? `${(Number(rtdbVitals.temperature) * 9 / 5 + 32).toFixed(1)}°F`
              : amb.temp,
              status: finalStatus
            });

            const isCritical = critical || finalStatus === 'CRITICAL';
            const isLowBpm = finalStatus === 'LOW BPM';
            const isNormal = finalStatus === 'NORMAL';

            // Determine custom styling based on status value (Realtime Database Integration)
            let cardBgClass = 'bg-emerald-50/20 border-emerald-200 text-emerald-950 cursor-default';
            let badgeBgClass = 'bg-emerald-100 text-emerald-800';
            let badgeText = 'AVAILABLE';
            let toggleBtnClass = 'bg-white border-emerald-200 text-emerald-600 hover:bg-emerald-50';
            let iconBgClass = 'bg-emerald-100 text-emerald-600';
            let textTitleClass = 'text-gray-800';
            let textSubClass = 'text-gray-500';
            let telemetryBorderClass = 'border-red-200/50 text-red-700';

            if (finalIsActive) {
               if (isCritical) {
                 cardBgClass = 'bg-red-600 border-red-700 text-white cursor-pointer hover:shadow-lg shadow-red-200';
                 badgeBgClass = 'bg-white text-red-800 animate-pulse';
                 badgeText = '🚨 CRISIS WARNING';
                 toggleBtnClass = 'bg-white border-white text-red-700 hover:bg-red-100';
                 iconBgClass = 'bg-white/20 text-white';
                 textTitleClass = 'text-white';
                 textSubClass = 'text-red-100';
                 telemetryBorderClass = 'border-white/30 text-white';
               } else if (isLowBpm) {
                 cardBgClass = 'bg-yellow-500 border-yellow-600 text-gray-900 cursor-pointer hover:shadow-lg shadow-yellow-100';
                 badgeBgClass = 'bg-white text-yellow-800 animate-pulse';
                 badgeText = '⚠️ LOW BPM ALERT';
                 toggleBtnClass = 'bg-white border-yellow-400 text-yellow-700 hover:bg-yellow-50';
                 iconBgClass = 'bg-white/30 text-yellow-950';
                 textTitleClass = 'text-gray-950 font-bold';
                 textSubClass = 'text-gray-800';
                 telemetryBorderClass = 'border-yellow-600/30 text-yellow-950';
               } else if (isNormal) {
                 cardBgClass = 'bg-emerald-600 border-emerald-700 text-white cursor-pointer hover:shadow-lg shadow-emerald-200';
                 badgeBgClass = 'bg-white text-emerald-800 animate-pulse';
                 badgeText = '🟢 LIVE NORMAL';
                 toggleBtnClass = 'bg-white border-white text-emerald-700 hover:bg-emerald-50';
                 iconBgClass = 'bg-white/20 text-white';
                 textTitleClass = 'text-white';
                 textSubClass = 'text-emerald-100';
                 telemetryBorderClass = 'border-white/30 text-white';
               } else {
                 // Default Live Active Fallback (original active layout)
                 cardBgClass = 'bg-red-50/50 border-red-300 text-red-900 cursor-pointer hover:shadow-md';
                 badgeBgClass = 'bg-red-100 text-red-800 animate-blink';
                 badgeText = 'LIVE ACTIVE';
                 toggleBtnClass = 'bg-white border-red-200 text-red-600 hover:bg-red-100';
                 iconBgClass = 'bg-red-100 text-red-600';
                 textTitleClass = 'text-gray-800';
                 textSubClass = 'text-gray-500';
                 telemetryBorderClass = 'border-red-200/50 text-red-700';
               }
             }
             return (
              <div
                key={amb.id}
                id={`ambulance-box-${amb.id}`}
                onClick={() => handleBoxClick(amb)}
                className={`p-6 rounded-lg border transition-all duration-150 relative overflow-hidden select-none ${cardBgClass}`}
              >
                {/* Status Header */}
                <div className="flex justify-between items-start mb-4">
                  <span className={`inline-flex items-center gap-1.5 px-2 py-0.5 rounded text-[10px] font-bold uppercase tracking-wider ${badgeBgClass}`}>
                    {finalIsActive ? (
                      <>
                        <span className={`h-1.5 w-1.5 rounded-full ${isCritical ? 'bg-red-600' : 'bg-red-600 animate-ping'}`}></span>
                        {badgeText}
                      </>
                    ) : (
                      'AVAILABLE'
                    )}
                  </span>
                  
                  {/* Simulation Switch */}
                  {(amb.id === 1 && !rtdbVitals.status) ? (
                    <span className="text-[9px] font-bold px-2 py-1 bg-gray-50 text-gray-400 border border-gray-200/60 rounded cursor-not-allowed select-none">
                      Offline
                    </span>
                  ) : (
                    <button
                      id={`toggle-active-${amb.id}`}
                      onClick={(e) => toggleAmbulanceStatus(amb.id, e)}
                      className={`text-[9px] font-bold px-2 py-1 rounded border transition-colors ${toggleBtnClass}`}
                    >
                      {finalIsActive ? 'Deactivate' : 'Activate'}
                    </button>
                  )}
                </div>

                {/* Paramedic Unit Info */}
                <div className="flex items-center gap-4">
                  <div className={`p-3 rounded-full ${iconBgClass}`}>
                    <Truck className="h-6 w-6" />
                  </div>
                  <div>
                    <h3 className={`text-sm font-bold ${textTitleClass}`}>{amb.name}</h3>
                    <p className={`text-xs font-medium ${textSubClass}`}>
                      {finalIsActive 
                        ? `Driver: ${amb.driverName}` 
                        : (amb.id === 1 && !rtdbVitals.status) 
                        ? 'Waiting for telemetry' 
                        : 'Standby Unit'}
                    </p>
                  </div>
                </div>

                {finalIsActive && (
                  <div className={`mt-4 pt-3 border-t flex justify-between text-[11px] font-bold font-mono ${telemetryBorderClass}`}>
                    <span>HR: {finalHr} bpm</span>
                    <span>SPO2: {finalSpo2}%</span>
                  </div>
                )}

                {isAmb1Target && (
                  <div className={`mt-4 p-3 rounded border text-xs ${
                    mlPrediction?.alert === true
                      ? 'bg-red-50 border-red-200 text-red-900'
                      : 'bg-white/70 border-gray-200 text-gray-700'
                  }`}>
                    <div className="flex items-center justify-between gap-2 mb-2">
                      <span className="text-[9px] font-bold uppercase tracking-wider">ML Prediction</span>
                      <div className="flex items-center gap-2">
                        {mlPrediction?.alert === true && (
                          <span className="text-[9px] font-black tracking-wider text-red-700">PREDICTIVE ALERT</span>
                        )}
                        <button
                          type="button"
                          onClick={() => setVoiceAlertsEnabled((enabled) => !enabled)}
                          disabled={!speechAvailable}
                          aria-pressed={voiceAlertsEnabled}
                          aria-label={speechAvailable ? `${voiceAlertsEnabled ? 'Disable' : 'Enable'} spoken predictive alerts` : 'Spoken predictive alerts unavailable'}
                          title={speechAvailable ? 'Toggle spoken predictive alerts' : 'Spoken predictive alerts unavailable in this browser'}
                          className={`inline-flex items-center gap-1 rounded border px-1.5 py-1 text-[9px] font-bold transition-colors ${
                            !speechAvailable
                              ? 'cursor-not-allowed border-gray-200 text-gray-300'
                              : voiceAlertsEnabled
                                ? 'border-emerald-200 bg-emerald-50 text-emerald-700 hover:bg-emerald-100'
                                : 'border-gray-200 bg-white text-gray-500 hover:bg-gray-50'
                          }`}
                        >
                          {voiceAlertsEnabled ? <Volume2 className="h-3 w-3" /> : <VolumeX className="h-3 w-3" />}
                          {speechAvailable ? `Voice ${voiceAlertsEnabled ? 'on' : 'off'}` : 'Voice unavailable'}
                        </button>
                      </div>
                    </div>
                    {mlPredictionLoading ? (
                      <p className="text-[11px] text-gray-400">Loading prediction...</p>
                    ) : mlPredictionError || !mlPrediction ? (
                      <p className="text-[11px] text-gray-400">Prediction unavailable</p>
                    ) : (
                      <div className="space-y-1.5">
                        <p className={`font-semibold ${mlPrediction.alert === true ? 'text-red-800' : 'text-gray-700'}`}>
                          {mlPrediction.alert === true ? 'Predictive alert detected' : 'No predictive alert'}
                        </p>
                        {mlPrediction.message && <p className="text-[11px] leading-relaxed">{mlPrediction.message}</p>}
                        <div className="grid grid-cols-2 gap-x-3 gap-y-1 text-[10px] text-gray-500">
                          {mlPrediction.alertVital && <span>Affected vital: <strong>{mlPrediction.alertVital}</strong></span>}
                          {mlPrediction.horizonSeconds !== undefined && <span>Forecast: <strong>{mlPrediction.horizonSeconds}s</strong></span>}
                          {mlPrediction.patientId && <span>Patient ID: <strong>{mlPrediction.patientId}</strong></span>}
                        </div>
                      </div>
                    )}
                  </div>
                )}
              </div>
            );
          })}
        </div>

        {/* SMS / ALERT LOG PANEL */}
        <div className="bg-white rounded-lg border border-gray-200 shadow-sm p-4 space-y-4">
          <h3 className="text-xs font-bold text-gray-400 uppercase tracking-wider flex items-center gap-2">
            <Bell className="h-4 w-4 text-emerald-600" /> Recent Emergency Alerts
          </h3>
          <div className="divide-y divide-gray-100 max-h-[30rem] overflow-y-auto pr-1 space-y-3">
            {alertLogs.length > 0 ? (
              alertLogs.map((log, index) => (
                <div key={index} className="pt-2 text-xs flex gap-2.5 items-start">
                  <div className="mt-0.5 h-1.5 w-1.5 rounded-full bg-rose-500 shrink-0" />
                  <div>
                    <p className="font-semibold text-gray-700">{log.msg}</p>
                    <span className="text-[10px] text-gray-400 font-mono mt-0.5 block">{log.timestamp}</span>
                  </div>
                </div>
              ))
            ) : (
              <p className="text-xs text-gray-400 text-center py-6">No emergency alerts logged in this session.</p>
            )}
          </div>
        </div>

      </div>

      {/* Patient Telemetry & Live Map Modal Overlay */}
      {currentSelected && currentSelected.isActive && (
        <div className="fixed inset-0 bg-black/40 backdrop-blur-xs flex items-center justify-center p-4 z-50 overflow-y-auto">
          <div className="bg-white rounded-lg border border-gray-200 shadow-xl max-w-2xl w-full overflow-hidden font-sans my-8">
            
            {/* Modal Header */}
            <div className="bg-red-600 px-6 py-4 text-white flex justify-between items-center shrink-0">
              <div className="flex items-center gap-2">
                <AlertCircle className="h-5 w-5 animate-pulse" />
                <div>
                  <h3 className="font-bold text-base leading-none">Emergency Patient Telemetry</h3>
                  <span className="text-[10px] font-mono text-red-100 uppercase mt-1 block">
                    {currentSelected.name} &bull; Driver: {currentSelected.driverName}
                  </span>
                </div>
              </div>
              <button
                id="close-modal-btn"
                onClick={() => setSelectedAmbulance(null)}
                className="text-white/80 hover:text-white hover:bg-red-700 p-1.5 rounded transition-colors"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {/* Modal Scrollable Workspace */}
            <div className="p-6 space-y-6 max-h-[75vh] overflow-y-auto">
              
              {/* Vitals Summary Cards */}
              <div className="space-y-3">
                <div className="flex justify-between items-center border-b border-gray-100 pb-1">
                  <h4 className="text-[10px] font-bold text-gray-400 uppercase tracking-wider">
                    Active Vitals Telemetry
                  </h4>
                  {/* Simulation Vital Signs Crisis */}
                  <button
                    onClick={() => forceCrisisVitals(currentSelected.id)}
                    className="text-[9px] font-bold bg-red-100 text-red-700 hover:bg-red-200 border border-red-200 rounded px-2.5 py-1 transition-colors uppercase tracking-wider"
                  >
                    Simulate Critical Vitals
                  </button>
                </div>
                
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                  <div className="bg-white p-3.5 rounded border border-gray-200 text-center space-y-1">
                    <div className="flex justify-center text-blue-600">
                      <Gauge className="h-5 w-5" />
                    </div>
                    <span className="text-[9px] text-gray-400 font-bold uppercase tracking-wider block">SPO2</span>
                    <span className={`text-lg font-black font-mono ${(isAmb1 ? (rtdbVitals.spo2 ?? 0) : currentSelected.spo2) < 90 ? 'text-red-600 animate-pulse font-black' : 'text-gray-800'}`}>
                      {isAmb1 ? (rtdbVitals.spo2 !== null ? `${rtdbVitals.spo2}%` : 'Waiting...') : `${currentSelected.spo2}%`}
                    </span>
                  </div>

                  <div className="bg-white p-3.5 rounded border border-gray-200 text-center space-y-1">
                    <div className="flex justify-center text-emerald-600">
                      <Activity className="h-5 w-5" />
                    </div>
                    <span className="text-[9px] text-gray-400 font-bold uppercase tracking-wider block">Blood Pressure</span>
                    <span className="text-lg font-black text-gray-800 font-mono">
                      {isAmb1 ? (rtdbVitals.bloodPressure || 'Waiting...') : currentSelected.bp}
                    </span>
                  </div>

                  
<div className="bg-white p-3.5 rounded border border-gray-200 text-center space-y-1">
  <div className="flex justify-center text-amber-600">
    <Thermometer className="h-5 w-5" />
  </div>

  <span className="text-[9px] text-gray-400 font-bold uppercase tracking-wider block">
    Temperature
  </span>

  <span
    className={`text-lg font-black font-mono ${
      isAmb1 &&
      rtdbVitals.temperature !== null &&
      Number.isFinite(Number(rtdbVitals.temperature)) &&
      (Number(rtdbVitals.temperature) * 9 / 5 + 32) > 102
        ? 'text-red-600 animate-pulse'
        : 'text-gray-800'
    }`}
  >
    {isAmb1 &&
    rtdbVitals.temperature !== null &&
    Number.isFinite(Number(rtdbVitals.temperature))
      ? `${(Number(rtdbVitals.temperature) * 9 / 5 + 32).toFixed(1)}°F`
      : isAmb1
        ? 'Waiting...'
        : currentSelected.temp}
  </span>
</div>


                  <div className="bg-white p-3.5 rounded border border-gray-200 text-center space-y-1">
                    <div className="flex justify-center text-red-600">
                      <Heart className="h-5 w-5 animate-pulse" />
                    </div>
                    <span className="text-[9px] text-gray-400 font-bold uppercase tracking-wider block">Heart Rate</span>
                    <span className={`text-lg font-black font-mono ${(isAmb1 ? (rtdbVitals.heartRate ?? 72) : currentSelected.hr) > 120 || (isAmb1 ? (rtdbVitals.heartRate ?? 72) : currentSelected.hr) < 60 ? 'text-red-600 animate-pulse' : 'text-gray-800'}`}>
                      {isAmb1 ? (rtdbVitals.heartRate !== null ? `${rtdbVitals.heartRate} bpm` : 'Waiting...') : `${currentSelected.hr} bpm`}
                    </span>
                  </div>
                </div>
              </div>

              {/* Emergency Patient Basics & Ambulance Crew Info */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-3 bg-gray-50 p-4 rounded border border-gray-200 text-xs">
                  <span className="text-[9px] text-gray-400 font-bold uppercase tracking-wider block border-b border-gray-200/60 pb-1">
                    Emergency Patient Sheet
                  </span>
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <span className="text-gray-400 font-bold block text-[9px] uppercase">Patient Name</span>
                      <span className="font-semibold text-gray-800 block text-xs mt-0.5">{currentSelected.patientName}</span>
                    </div>
                    <div>
                      <span className="text-gray-400 font-bold block text-[9px] uppercase">Incident Status</span>
                      <span className="text-red-600 font-semibold flex items-center gap-1 text-xs mt-0.5">
                        <span className="h-1.5 w-1.5 rounded-full bg-red-600 animate-ping"></span>
                        {isAmb1 ? (rtdbVitals.status || 'Waiting for telemetry') : currentSelected.emergencyStatus}
                      </span>
                    </div>
                    <div className="col-span-2 pt-1 border-t border-gray-200/50">
                      <span className="text-gray-400 font-bold block text-[9px] uppercase">Emergency Location</span>
                      <span className="font-medium text-gray-700 block text-xs mt-0.5">{currentSelected.location}</span>
                    </div>
                  </div>
                </div>

                <div className="space-y-3 bg-gray-50 p-4 rounded border border-gray-200 text-xs">
                  <span className="text-[9px] text-gray-400 font-bold uppercase tracking-wider block border-b border-gray-200/60 pb-1">
                    Ambulance Crew Details
                  </span>
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <span className="text-gray-400 font-bold block text-[9px] uppercase">Driver Name</span>
                      <span className="font-semibold text-gray-800 block text-xs mt-0.5">{currentSelected.driverName}</span>
                    </div>
                    <div>
                      <span className="text-gray-400 font-bold block text-[9px] uppercase">Employee ID</span>
                      <span className="font-mono text-gray-700 font-semibold block text-xs mt-0.5">{currentSelected.employeeId || 'DRV-102'}</span>
                    </div>
                    <div className="col-span-2 pt-1 border-t border-gray-200/50">
                      <span className="text-gray-400 font-bold block text-[9px] uppercase">Driver Contact</span>
                      <span className="font-medium text-gray-700 flex items-center gap-1 text-xs mt-0.5">
                        <Phone className="h-3 w-3 text-gray-400 shrink-0" />
                        {currentSelected.driverPhone}
                      </span>
                    </div>
                  </div>
                </div>
              </div>

              {/* HOSPITAL EMERGENCY INTAKE - PRE-ARRIVAL PATIENT DOSSIER (CORE WORKFLOW MERGE) */}
              {patientDossier && (
                <div className="border border-emerald-200 bg-emerald-50/20 rounded-lg p-5 space-y-4">
                  <div className="flex items-center justify-between border-b border-emerald-100 pb-2">
                    <h4 className="text-[10px] font-bold text-emerald-800 uppercase tracking-wider flex items-center gap-1.5">
                      <ShieldAlert className="h-4 w-4 text-emerald-700" /> Hospital Intake: Pre-Arrival Medical Dossier
                    </h4>
                    <span className="text-[10px] font-mono font-bold bg-emerald-100 text-emerald-800 px-2 py-0.5 rounded">
                      Chart No: {patientDossier.id}
                    </span>
                  </div>

                  <div className="grid gap-4 md:grid-cols-2 text-xs">
                    {/* Allergies Alerts */}
                    <div className="bg-red-50 border border-red-100 p-3 rounded">
                      <span className="text-[9px] font-bold text-red-800 block mb-1">ALLERGIES / DRUG HYPERSENSITIVITY</span>
                      <div className="flex flex-wrap gap-1">
                        {patientDossier.allergies?.map((allergy, idx) => (
                          <span key={idx} className="bg-red-100 text-red-700 font-semibold px-2 py-0.5 rounded text-[10px] border border-red-200">
                            {allergy}
                          </span>
                        ))}
                        {(!patientDossier.allergies || patientDossier.allergies.length === 0) && (
                          <span className="text-gray-500">None Reported</span>
                        )}
                      </div>
                    </div>

                    {/* Assigned doctor */}
                    <div className="bg-white border border-slate-200 p-3 rounded">
                      <span className="text-[9px] font-bold text-slate-400 block mb-1">ASSIGNED ATTENDING PHYSICIAN</span>
                      <span className="font-bold text-slate-800 block text-xs">{patientDossier.doctorAssigned}</span>
                    </div>

                    {/* Medical Baseline */}
                    <div className="bg-white border border-slate-200 p-3 rounded md:col-span-2">
                      <span className="text-[9px] font-bold text-slate-400 block mb-1">CHRONIC CONDITIONS & BASELINE HISTORY</span>
                      <span className="font-semibold text-slate-700 text-xs block leading-relaxed">{patientDossier.medicalHistory}</span>
                    </div>

                    {/* Prescriptions */}
                    <div className="bg-white border border-slate-200 p-3 rounded">
                      <span className="text-[9px] font-bold text-slate-400 block mb-1">ACTIVE CHRONIC PRESCRIPTIONS</span>
                      <div className="space-y-1 mt-1 text-[11px] font-medium text-slate-700">
                        {patientDossier.prescriptions?.map((presc, idx) => (
                          <div key={idx} className="flex items-center gap-1">
                            <span className="w-1.5 h-1.5 rounded-full bg-emerald-600" />
                            <span>{presc}</span>
                          </div>
                        ))}
                      </div>
                    </div>

                    {/* Recommended Emergency Medicines */}
                    <div className="bg-emerald-50 border border-emerald-200 p-3 rounded">
                      <span className="text-[9px] font-bold text-emerald-800 block mb-1">RECOMMENDED EMERGENCY PHARMACY READY</span>
                      <div className="space-y-1 mt-1 text-[11px] font-semibold text-emerald-700">
                        {patientDossier.recommendedMeds?.map((med, idx) => (
                          <div key={idx} className="flex items-center gap-1">
                            <span className="text-emerald-600 font-bold">&bull;</span>
                            <span>{med} (Staged at ER)</span>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>

                  {/* Timeline Outpatient Consultation */}
                  <div className="border-t border-emerald-100 pt-3">
                    <span className="text-[9px] font-bold text-slate-400 block mb-2">TIMELINE OUTPATIENT CONSULTATION HISTORIES</span>
                    <div className="space-y-2.5 text-xs">
                      {patientDossier.consultationHistory?.slice(0, 2).map((consult, idx) => (
                        <div key={idx} className="flex gap-2 items-start bg-white/50 p-2 rounded border border-slate-100">
                          <FileText className="h-4 w-4 text-emerald-600 shrink-0 mt-0.5" />
                          <div>
                            <p className="font-semibold text-gray-800">
                              {consult.doctor} ({consult.specialty}) &bull; <span className="font-mono text-[9px] text-gray-400">{consult.date}</span>
                            </p>
                            <p className="text-[11px] text-gray-600 mt-0.5">Diag: {consult.diagnosis}</p>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              )}

              {/* Live Ambulance Location Map Section */}
              <div className="space-y-3">
                <h4 className="text-[10px] font-bold text-gray-400 uppercase tracking-wider border-b border-gray-100 pb-1">
                  Live Ambulance Location Route
                </h4>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  {/* Map Canvas */}
                  <div className="md:col-span-2 bg-slate-100 rounded-lg border border-slate-200 relative overflow-hidden h-48 select-none shadow-inner">
                    <div className="absolute inset-0 bg-slate-50 bg-[linear-gradient(to_right,#e2e8f0_1px,transparent_1px),linear-gradient(to_bottom,#e2e8f0_1px,transparent_1px)] bg-[size:16px_16px] opacity-70"></div>
                    
                    <svg className="absolute inset-0 h-full w-full">
                      <path d="M 40 0 L 40 200 M 220 0 L 220 200 M 360 0 L 360 200" stroke="#cbd5e1" strokeWidth="12" fill="none" opacity="0.6" />
                      <path d="M 0 50 L 400 50 M 0 150 L 400 150" stroke="#cbd5e1" strokeWidth="12" fill="none" opacity="0.6" />
                      <path 
                        d="M 40 150 L 220 150 L 220 50 L 360 50" 
                        stroke="#ef4444" 
                        strokeWidth="3" 
                        fill="none" 
                        strokeDasharray="5,5" 
                      />
                    </svg>

                    {/* Hospital Marker (Destination) */}
                    <div className="absolute" style={{ left: '360px', top: '50px', transform: 'translate(-50%, -50%)' }}>
                      <span className="flex h-6 w-6 relative items-center justify-center">
                        <span className="absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75 animate-ping"></span>
                        <span className="relative inline-flex rounded-full h-5 w-5 bg-emerald-600 border-2 border-white items-center justify-center text-white text-[9px] font-black">
                          H
                        </span>
                      </span>
                    </div>

                    {/* Ambulance Marker */}
                    <div 
                      className="absolute transition-all duration-150 ease-linear" 
                      style={{ left: `${currentCoords.x}px`, top: `${currentCoords.y}px`, transform: 'translate(-50%, -50%)' }}
                    >
                      <span className="flex h-7 w-7 relative items-center justify-center">
                        <span className="absolute inline-flex h-full w-full rounded-full bg-red-400 opacity-75 animate-ping"></span>
                        <span className="relative inline-flex rounded-full h-6 w-6 bg-red-600 border-2 border-white items-center justify-center text-white shadow">
                          <Truck className="h-3.5 w-3.5" />
                        </span>
                      </span>
                    </div>
                  </div>

                  {/* Route Telemetry Card */}
                  <div className="bg-gray-50 border border-gray-200 rounded-lg p-4 flex flex-col justify-between text-xs space-y-3 font-sans shadow-xs">
                    <span className="text-[9px] text-gray-400 font-bold uppercase tracking-wider block border-b border-gray-200/60 pb-1">
                      Route Telemetry
                    </span>
                    <div className="space-y-2 flex-1 flex flex-col justify-center font-medium">
                      <div>
                        <span className="text-gray-400 font-bold block text-[8px] uppercase">Current Location</span>
                        <span className="font-semibold text-gray-800 truncate block">{currentSelected.location}</span>
                      </div>
                      <div>
                        <span className="text-gray-400 font-bold block text-[8px] uppercase">Destination</span>
                        <span className="font-semibold text-gray-800 block">CityCare Emergency Center</span>
                      </div>
                      <div className="grid grid-cols-2 gap-2 pt-1 border-t border-gray-200/60">
                        <div>
                          <span className="text-gray-400 font-bold block text-[8px] uppercase">Distance</span>
                          <span className="font-bold text-gray-800">{currentSelected.distanceRemaining}</span>
                        </div>
                        <div>
                          <span className="text-gray-400 font-bold block text-[8px] uppercase">Est. ETA</span>
                          <span className="font-bold text-emerald-600 animate-pulse">{currentSelected.eta}</span>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              {/* Status footer with action */}
              <div className="pt-4 border-t border-gray-100 flex items-center justify-between">
                <span className="text-xs text-gray-500 flex items-center gap-1.5 font-medium">
                  <Clock className="h-3.5 w-3.5 text-gray-400" />
                  GPS Telemetry Feed: <span className="text-emerald-600 font-bold animate-pulse">Connected</span>
                </span>
                <button
                  type="button"
                  onClick={() => setSelectedAmbulance(null)}
                  className="bg-gray-100 hover:bg-gray-200 text-gray-800 font-semibold px-4 py-2 rounded text-xs transition-colors duration-150 border border-gray-200"
                >
                  Dismiss Panel
                </button>
              </div>

            </div>
          </div>
        </div>
      )}
    </div>
  );
}
