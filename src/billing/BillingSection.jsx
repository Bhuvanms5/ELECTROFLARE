import React, { useState } from 'react';
import { Search, Receipt, CreditCard, Printer } from 'lucide-react';

export default function BillingSection({ patients }) {
  const [patientId, setPatientId] = useState('');
  const [searchedPatient, setSearchedPatient] = useState(null);
  const [errorMessage, setErrorMessage] = useState('');

  const handleSearch = (e) => {
    e.preventDefault();
    const cleanId = patientId.trim().toUpperCase();
    if (!cleanId) return;

    const patient = patients.find((p) => p.id === cleanId);
    if (patient) {
      setSearchedPatient(patient);
      setErrorMessage('');
    } else {
      setSearchedPatient(null);
      setErrorMessage(`No billing record found for ID "${cleanId}". Use P001 to P120.`);
    }
  };

  // Deterministic billing calculator based on patient properties
  const getBillingDetails = (patient) => {
    if (!patient) return null;
    
    const idx = parseInt(patient.id.replace('P', ''), 10) || 1;
    const isICU = patient.room.startsWith('ICU');
    const hasAmbulance = idx % 4 === 0 || patient.room.startsWith('ICU');
    
    const icuCharges = isICU ? (1500.00 + (idx % 5) * 150) : 0;
    const roomCharges = patient.status === 'IN' ? (isICU ? 600.00 : 250.00 + (idx % 3) * 50) : 0;
    const medicineCharges = 120.00 + (idx % 10) * 65.00;
    const consultationFee = 150.00 + (idx % 4) * 50.00;
    const ambulanceCharges = hasAmbulance ? 350.00 : 0;
    const oxygenCharges = isICU ? 450.00 : (idx % 3 === 0 ? 120.00 : 0);
    const laboratoryCharges = 180.00 + (idx % 6) * 45.00;
    
    const totalAmount = icuCharges + roomCharges + medicineCharges + consultationFee + ambulanceCharges + oxygenCharges + laboratoryCharges;
    const pendingAmount = patient.billPaid === 'YES' ? 0.00 : totalAmount;
    
    return {
      icuCharges,
      roomCharges,
      medicineCharges,
      consultationFee,
      ambulanceCharges,
      oxygenCharges,
      laboratoryCharges,
      totalAmount,
      pendingAmount,
      invoiceNo: `INV-2026-${String(1000 + idx)}`,
    };
  };

  const billDetails = getBillingDetails(searchedPatient);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h2 className="text-xl font-bold text-gray-800">Billing Desk</h2>
        <p className="text-sm text-gray-500 font-medium">Query invoice breakdowns and verify settlement claims.</p>
      </div>

      {/* Search Input Box */}
      <div className="bg-white p-5 rounded-lg border border-gray-200 shadow-sm max-w-xl">
        <form onSubmit={handleSearch} className="flex gap-2">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-2.5 h-4 w-4 text-gray-400" />
            <input
              id="billing-search-input"
              type="text"
              placeholder="Enter Patient ID (e.g. P001)"
              value={patientId}
              onChange={(e) => setPatientId(e.target.value)}
              className="w-full pl-9 pr-4 py-2 border border-gray-300 rounded text-sm focus:outline-none focus:ring-1 focus:ring-emerald-500 focus:border-emerald-500 bg-white"
            />
          </div>
          <button
            type="submit"
            id="billing-search-btn"
            className="bg-emerald-600 hover:bg-emerald-700 text-white font-semibold px-5 py-2 rounded text-sm transition-colors duration-150"
          >
            Search
          </button>
        </form>

        {errorMessage && (
          <p className="text-xs text-red-600 mt-2 font-medium">
            {errorMessage}
          </p>
        )}

        <div className="mt-3">
          <p className="text-xs text-gray-400">
            Search range: <span className="font-mono text-gray-500 bg-gray-100 px-1 py-0.5 rounded">P001</span> to <span className="font-mono text-gray-500 bg-gray-100 px-1 py-0.5 rounded">P120</span>
          </p>
        </div>
      </div>

      {/* Invoice Breakdown Card */}
      {searchedPatient && billDetails ? (
        <div className="bg-white rounded-lg border border-gray-200 shadow-sm max-w-xl overflow-hidden font-sans">
          {/* Top Branding Section */}
          <div className="bg-gray-50 px-6 py-4 border-b border-gray-200 flex justify-between items-start">
            <div className="space-y-1">
              <div className="flex items-center gap-1.5 text-emerald-600 font-bold text-sm">
                <Receipt className="h-4 w-4" />
                <span>CITYCARE HEALTH INVOICE</span>
              </div>
              <p className="text-xs text-gray-400 font-mono">No: {billDetails.invoiceNo}</p>
            </div>
            <div className="text-right text-xs text-gray-500">
              <p>Issued: {searchedPatient.admissionDate}</p>
              <p>Due: On Receipt</p>
            </div>
          </div>

          {/* Patient Details Row */}
          <div className="p-6 space-y-5">
            <div className="grid grid-cols-2 text-xs border-b border-gray-100 pb-3">
              <div>
                <span className="text-gray-400 font-bold uppercase tracking-wider block">Patient</span>
                <span className="text-sm font-bold text-gray-800">{searchedPatient.name}</span>
                <span className="text-[10px] text-gray-400 font-mono block">ID: {searchedPatient.id}</span>
              </div>
              <div>
                <span className="text-gray-400 font-bold uppercase tracking-wider block">Diagnosis & Room</span>
                <span className="text-sm font-semibold text-gray-800 block truncate">{searchedPatient.disease}</span>
                <span className="text-xs text-gray-500 block font-medium">Room: {searchedPatient.room}</span>
              </div>
            </div>

            {/* Invoice Charges Breakdown */}
            <div className="space-y-3">
              <span className="text-xs font-bold text-gray-400 uppercase tracking-wider block">Detailed Ledger</span>
              <div className="space-y-2 text-sm text-gray-600 border-b border-gray-100 pb-3 font-medium">
                {billDetails.icuCharges > 0 && (
                  <div className="flex justify-between">
                    <span>ICU Facility Care</span>
                    <span className="font-mono font-medium">${billDetails.icuCharges.toFixed(2)}</span>
                  </div>
                )}
                {billDetails.roomCharges > 0 && (
                  <div className="flex justify-between">
                    <span>Room Accommodation</span>
                    <span className="font-mono font-medium">${billDetails.roomCharges.toFixed(2)}</span>
                  </div>
                )}
                <div className="flex justify-between">
                  <span>Pharmacy & Medicines</span>
                  <span className="font-mono font-medium">${billDetails.medicineCharges.toFixed(2)}</span>
                </div>
                <div className="flex justify-between">
                  <span>Clinical Consultations</span>
                  <span className="font-mono font-medium">${billDetails.consultationFee.toFixed(2)}</span>
                </div>
                {billDetails.ambulanceCharges > 0 && (
                  <div className="flex justify-between">
                    <span>Paramedic Ambulance Transport</span>
                    <span className="font-mono font-medium">${billDetails.ambulanceCharges.toFixed(2)}</span>
                  </div>
                )}
                {billDetails.oxygenCharges > 0 && (
                  <div className="flex justify-between">
                    <span>Inhalation Oxygen Therapy</span>
                    <span className="font-mono font-medium">${billDetails.oxygenCharges.toFixed(2)}</span>
                  </div>
                )}
                <div className="flex justify-between">
                  <span>Laboratory Diagnostics</span>
                  <span className="font-mono font-medium">${billDetails.laboratoryCharges.toFixed(2)}</span>
                </div>
              </div>
            </div>

            {/* Total Highlight vs Pending Amount */}
            <div className="flex justify-between items-center bg-gray-50 p-4 rounded border border-gray-200">
              <div>
                <span className="text-[10px] text-gray-400 font-bold uppercase tracking-wider block">Total Amount</span>
                <span className="text-xl font-bold text-gray-800 font-mono">
                  ${billDetails.totalAmount.toFixed(2)}
                </span>
              </div>
              <div className="text-right">
                <span className="text-[10px] text-gray-400 font-bold uppercase tracking-wider block">Pending Balance</span>
                <span className={`text-xl font-black font-mono ${billDetails.pendingAmount > 0 ? 'text-red-600' : 'text-emerald-600'}`}>
                  ${billDetails.pendingAmount.toFixed(2)}
                </span>
              </div>
            </div>

            {/* Invoice footer actions */}
            <div className="pt-2 flex items-center justify-between">
              <span className={`inline-flex items-center gap-1 px-3 py-1 rounded text-xs font-bold uppercase border ${
                searchedPatient.billPaid === 'YES'
                  ? 'bg-emerald-50 text-emerald-700 border-emerald-100'
                  : 'bg-red-50 text-red-700 border-red-100'
              }`}>
                <CreditCard className="h-3.5 w-3.5" />
                {searchedPatient.billPaid === 'YES' ? 'Settled (PAID)' : 'Unsettled (DUE)'}
              </span>

              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => window.print()}
                  className="inline-flex items-center gap-1 text-xs border border-gray-200 bg-white hover:bg-gray-50 text-gray-600 hover:text-gray-800 px-3 py-1.5 rounded transition-colors font-semibold"
                >
                  <Printer className="h-4 w-4" />
                  Print invoice
                </button>
              </div>
            </div>

          </div>
        </div>
      ) : (
        !errorMessage && (
          <div className="bg-gray-50 border border-gray-200 border-dashed p-8 text-center rounded-lg max-w-xl text-gray-400 text-sm">
            Please search for a Patient ID to view ledger items and verify bills.
          </div>
        )
      )}
    </div>
  );
}
