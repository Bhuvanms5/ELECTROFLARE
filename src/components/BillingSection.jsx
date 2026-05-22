import React, { useState } from 'react';
import { Search, Receipt, CreditCard, Printer } from 'lucide-react';

const DUMMY_BILLS = {
  P001: {
    patientName: 'John Doe',
    icuCharges: 0,
    medicineCharges: 450.00,
    consultationFee: 150.00,
    ambulanceCharges: 120.00,
    oxygenCharges: 80.00,
    invoiceNo: 'INV-2026-001',
    date: '2026-05-22'
  },
  P002: {
    patientName: 'Sarah Jenkins',
    icuCharges: 0,
    medicineCharges: 650.00,
    consultationFee: 250.00,
    ambulanceCharges: 0,
    oxygenCharges: 0,
    invoiceNo: 'INV-2026-002',
    date: '2026-05-21'
  },
  P003: {
    patientName: 'Robert Chen',
    icuCharges: 2400.00,
    medicineCharges: 1250.00,
    consultationFee: 600.00,
    ambulanceCharges: 350.00,
    oxygenCharges: 450.00,
    invoiceNo: 'INV-2026-003',
    date: '2026-05-22'
  },
  P004: {
    patientName: 'Maria Rodriguez',
    icuCharges: 0,
    medicineCharges: 320.00,
    consultationFee: 120.00,
    ambulanceCharges: 0,
    oxygenCharges: 180.00,
    invoiceNo: 'INV-2026-004',
    date: '2026-05-20'
  },
  P005: {
    patientName: 'William Thompson',
    icuCharges: 1800.00,
    medicineCharges: 890.00,
    consultationFee: 450.00,
    ambulanceCharges: 350.00,
    oxygenCharges: 300.00,
    invoiceNo: 'INV-2026-005',
    date: '2026-05-22'
  },
  P006: {
    patientName: 'Emily Davis',
    icuCharges: 0,
    medicineCharges: 180.00,
    consultationFee: 150.00,
    ambulanceCharges: 0,
    oxygenCharges: 0,
    invoiceNo: 'INV-2026-006',
    date: '2026-05-19'
  },
  P007: {
    patientName: 'David Miller',
    icuCharges: 0,
    medicineCharges: 350.00,
    consultationFee: 200.00,
    ambulanceCharges: 120.00,
    oxygenCharges: 0,
    invoiceNo: 'INV-2026-007',
    date: '2026-05-18'
  },
  P008: {
    patientName: 'Jessica Taylor',
    icuCharges: 0,
    medicineCharges: 220.00,
    consultationFee: 150.00,
    ambulanceCharges: 120.00,
    oxygenCharges: 100.00,
    invoiceNo: 'INV-2026-008',
    date: '2026-05-22'
  }
};

export default function BillingSection() {
  const [patientId, setPatientId] = useState('');
  const [searchedId, setSearchedId] = useState('');
  const [errorMessage, setErrorMessage] = useState('');

  const handleSearch = (e) => {
    e.preventDefault();
    const cleanId = patientId.trim().toUpperCase();
    if (!cleanId) return;

    if (DUMMY_BILLS[cleanId]) {
      setSearchedId(cleanId);
      setErrorMessage('');
    } else {
      setSearchedId('');
      setErrorMessage(`No billing details found for ID "${cleanId}". Use P001 to P008.`);
    }
  };

  const selectedBill = searchedId ? DUMMY_BILLS[searchedId] : null;
  const totalAmount = selectedBill 
    ? selectedBill.icuCharges + 
      selectedBill.medicineCharges + 
      selectedBill.consultationFee + 
      selectedBill.ambulanceCharges + 
      selectedBill.oxygenCharges
    : 0;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h2 className="text-xl font-bold text-gray-800">Billing & Invoices</h2>
        <p className="text-sm text-gray-500">Search and generate patient bill statements.</p>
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
            className="bg-emerald-600 hover:bg-emerald-700 text-white font-medium px-5 py-2 rounded text-sm transition-colors duration-150"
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
            Available Patient IDs: <span className="font-mono text-gray-500 bg-gray-100 px-1 py-0.5 rounded">P001</span> to <span className="font-mono text-gray-500 bg-gray-100 px-1 py-0.5 rounded">P008</span>
          </p>
        </div>
      </div>

      {/* Bill Summary Card */}
      {selectedBill ? (
        <div className="bg-white rounded-lg border border-gray-200 shadow-sm max-w-xl overflow-hidden">
          {/* Invoice Header */}
          <div className="bg-gray-50 px-6 py-4 border-b border-gray-200 flex justify-between items-start">
            <div className="space-y-1">
              <div className="flex items-center gap-1 text-emerald-600 font-bold text-sm">
                <Receipt className="h-4 w-4" />
                <span>CITYCARE INVOICE</span>
              </div>
              <p className="text-xs text-gray-400 font-mono">No: {selectedBill.invoiceNo}</p>
            </div>
            <div className="text-right text-xs text-gray-500">
              <p>Date: {selectedBill.date}</p>
              <p>Due: On Receipt</p>
            </div>
          </div>

          {/* Invoice Info */}
          <div className="p-6 space-y-4">
            <div className="grid grid-cols-2 text-xs border-b border-gray-100 pb-3">
              <div>
                <p className="text-gray-400 font-semibold uppercase tracking-wider">Patient ID</p>
                <p className="text-sm font-semibold text-gray-800 font-mono">{searchedId}</p>
              </div>
              <div>
                <p className="text-gray-400 font-semibold uppercase tracking-wider">Patient Name</p>
                <p className="text-sm font-semibold text-gray-800">{selectedBill.patientName}</p>
              </div>
            </div>

            {/* Breakdown */}
            <div className="space-y-2.5">
              <p className="text-xs font-semibold text-gray-400 uppercase tracking-wider">Charges Breakdown</p>
              <div className="space-y-2 text-sm text-gray-600">
                <div className="flex justify-between">
                  <span>ICU Charges</span>
                  <span className="font-mono">${selectedBill.icuCharges.toFixed(2)}</span>
                </div>
                <div className="flex justify-between">
                  <span>Medicine Charges</span>
                  <span className="font-mono">${selectedBill.medicineCharges.toFixed(2)}</span>
                </div>
                <div className="flex justify-between">
                  <span>Consultation Fee</span>
                  <span className="font-mono">${selectedBill.consultationFee.toFixed(2)}</span>
                </div>
                <div className="flex justify-between">
                  <span>Ambulance Charges</span>
                  <span className="font-mono">${selectedBill.ambulanceCharges.toFixed(2)}</span>
                </div>
                <div className="flex justify-between">
                  <span>Oxygen Charges</span>
                  <span className="font-mono">${selectedBill.oxygenCharges.toFixed(2)}</span>
                </div>
              </div>
            </div>

            {/* Total Highlight */}
            <div className="border-t border-gray-200 pt-4 mt-4 flex items-center justify-between">
              <div>
                <span className="text-xs font-bold text-gray-400 uppercase tracking-wider block">Total Amount Due</span>
                <span className="text-2xl font-black text-emerald-600 font-mono">
                  ${totalAmount.toFixed(2)}
                </span>
              </div>
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => window.print()}
                  className="p-2 border border-gray-200 hover:bg-gray-50 rounded text-gray-500 hover:text-gray-700 transition-colors"
                  title="Print Invoice"
                >
                  <Printer className="h-4 w-4" />
                </button>
                <span className="inline-flex items-center gap-1 bg-emerald-50 text-emerald-700 px-3 py-1 rounded text-xs font-semibold border border-emerald-100">
                  <CreditCard className="h-3 w-3" />
                  Ready to Pay
                </span>
              </div>
            </div>
          </div>
        </div>
      ) : (
        searchedId === '' && !errorMessage && (
          <div className="bg-gray-50 border border-gray-200 border-dashed p-8 text-center rounded-lg max-w-xl text-gray-400 text-sm">
            Please enter a Patient ID above to retrieve the billing details.
          </div>
        )
      )}
    </div>
  );
}
