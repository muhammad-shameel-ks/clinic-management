import { useState, useEffect } from "react";
import { searchPatients, createInvoice } from "../db";
import type { Patient, Invoice } from "../types";

interface NewInvoiceModalProps {
  onClose: () => void;
  onCreated: (inv: Invoice) => void;
}

export function NewInvoiceModal({
  onClose,
  onCreated,
}: NewInvoiceModalProps) {
  const [patientQuery, setPatientQuery] = useState("");
  const [patientsList, setPatientsList] = useState<Patient[]>([]);
  const [selectedPatient, setSelectedPatient] = useState<Patient | null>(null);

  const [date, setDate] = useState(new Date().toISOString().slice(0, 10));
  const [treatment, setTreatment] = useState("");
  const [amount, setAmount] = useState("");
  const [paidAmount, setPaidAmount] = useState("");

  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  // Search patients
  useEffect(() => {
    if (!patientQuery.trim() || selectedPatient) {
      setPatientsList([]);
      return;
    }
    const t = setTimeout(async () => {
      const list = await searchPatients(patientQuery);
      setPatientsList(list);
    }, 150);
    return () => clearTimeout(t);
  }, [patientQuery, selectedPatient]);

  // Handle autocomplete matching typical costs
  const handleTreatmentChange = (val: string) => {
    setTreatment(val);
    const txt = val.toLowerCase();
    let estimated = "";
    if (txt.includes("root canal")) estimated = "8500";
    else if (txt.includes("scaling") || txt.includes("cleaning")) estimated = "1800";
    else if (txt.includes("extraction")) estimated = "3500";
    else if (txt.includes("filling")) estimated = "2200";
    else if (txt.includes("veneer")) estimated = "24000";
    else if (txt.includes("whitening")) estimated = "6000";
    else if (txt.includes("implant")) estimated = "35000";
    else if (txt.includes("braces")) estimated = "45000";

    if (estimated) {
      setAmount(estimated);
      setPaidAmount(estimated); // default to fully paid
    }
  };

  const submit = async () => {
    if (!selectedPatient) {
      setError("Please search and select a patient first.");
      return;
    }
    if (!treatment.trim()) {
      setError("Please enter the treatment description.");
      return;
    }
    const billingAmount = parseFloat(amount);
    const billingPaid = parseFloat(paidAmount);
    if (isNaN(billingAmount) || billingAmount <= 0) {
      setError("Please enter a valid invoice amount.");
      return;
    }
    if (isNaN(billingPaid) || billingPaid < 0 || billingPaid > billingAmount) {
      setError("Paid amount must be between 0 and total invoice amount.");
      return;
    }

    setBusy(true);
    setError("");

    let status: "Paid" | "Unpaid" | "Partially Paid" = "Partially Paid";
    if (billingPaid === billingAmount) {
      status = "Paid";
    } else if (billingPaid === 0) {
      status = "Unpaid";
    }

    try {
      const inv = await createInvoice({
        patient_id: selectedPatient.id,
        patient_name: selectedPatient.name,
        date,
        treatment: treatment.trim(),
        amount: billingAmount,
        paid_amount: billingPaid,
        status,
      });
      onCreated(inv);
    } catch (err) {
      setError("Failed to create invoice: " + String(err));
      setBusy(false);
    }
  };

  const fieldStyle =
    "w-full rounded border border-clinical-200  bg-slate-50  px-3 py-2 text-xs outline-none transition focus:bg-white  focus:border-slate-900  text-slate-800 ";
  const labelStyle = "mb-1 block text-[10px] font-bold uppercase tracking-wider text-slate-500 ";

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-955/65 p-4 backdrop-blur-xs">
      <div className="w-full max-w-md rounded bg-white  p-6 shadow-xl border border-clinical-200  animate-slide">
        
        <div className="flex items-center justify-between border-b border-clinical-100  pb-4 mb-4">
          <h2 className="text-xs font-bold uppercase tracking-wider text-slate-900 ">Create Billing Invoice</h2>
          <button onClick={onClose} className="text-slate-400 hover:text-slate-600 transition cursor-pointer">
            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2.5">
              <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

        <div className="space-y-4">
          {/* Patient Selection */}
          <div className="relative">
            <label className={labelStyle}>Patient Selection *</label>
            {selectedPatient ? (
              <div className="flex items-center justify-between bg-slate-50  border border-clinical-200  p-2.5 rounded">
                <div className="text-left">
                  <span className="text-xs font-bold text-slate-900 ">{selectedPatient.name}</span>
                  <span className="block text-[9px] text-slate-500 font-mono mt-0.5">PT-{1000 + selectedPatient.id}</span>
                </div>
                <button
                  onClick={() => setSelectedPatient(null)}
                  className="text-[10px] text-red-600  font-bold hover:underline cursor-pointer"
                >
                  Clear Selection
                </button>
              </div>
            ) : (
              <div>
                <input
                  value={patientQuery}
                  onChange={(e) => setPatientQuery(e.target.value)}
                  placeholder="Search patient name, phone, or PT ID..."
                  className={fieldStyle}
                  autoFocus
                />
                {patientsList.length > 0 && (
                  <div className="absolute left-0 right-0 mt-1 max-h-48 overflow-y-auto bg-white  border border-clinical-200  rounded shadow-lg z-10 divide-y divide-slate-100 ">
                    {patientsList.map((p) => (
                      <button
                        key={p.id}
                        onClick={() => setSelectedPatient(p)}
                        className="w-full text-left px-4 py-2 hover:bg-slate-55/10 text-xs font-semibold text-slate-800  transition cursor-pointer"
                      >
                        <div className="flex justify-between">
                          <span>{p.name}</span>
                          <span className="font-mono text-slate-400">PT-{1000 + p.id}</span>
                        </div>
                        <span className="block text-[9px] font-normal text-slate-500 mt-0.5">{p.phone}</span>
                      </button>
                    ))}
                  </div>
                )}
              </div>
            )}
          </div>

          {/* Invoice Date */}
          <div>
            <label className={labelStyle}>Billing Date</label>
            <input
              type="date"
              className={fieldStyle}
              value={date}
              onChange={(e) => setDate(e.target.value)}
            />
          </div>

          {/* Treatment Done */}
          <div>
            <label className={labelStyle}>Treatment / Service Provided *</label>
            <input
              className={fieldStyle}
              value={treatment}
              onChange={(e) => handleTreatmentChange(e.target.value)}
              placeholder="e.g. Scaling & Polishing, Root Canal Completed"
            />
            <p className="text-[10px] text-slate-400 mt-1">
              Tip: Typical costs (Root Canal, Scaling, Veneers, Extraction, Whitening) will auto-populate fees.
            </p>
          </div>

          {/* Bill Fees details */}
          <div className="grid grid-cols-2 gap-3.5">
            <div>
              <label className={labelStyle}>Total Fee (₹)</label>
              <input
                type="number"
                className={fieldStyle}
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                placeholder="0"
              />
            </div>
            <div>
              <label className={labelStyle}>Amount Collected (₹)</label>
              <input
                type="number"
                className={fieldStyle}
                value={paidAmount}
                onChange={(e) => setPaidAmount(e.target.value)}
                placeholder="0"
              />
            </div>
          </div>
        </div>

        {error && <p className="mt-3.5 text-xs font-semibold text-red-600">{error}</p>}

        <div className="mt-6 flex justify-end gap-2.5">
          <button
            onClick={onClose}
            className="rounded-xl border border-slate-200  px-4 py-2.5 text-xs font-semibold text-slate-600  hover:bg-slate-50  transition duration-150 cursor-pointer"
          >
            Cancel
          </button>
          <button
            onClick={submit}
            disabled={busy}
            className="rounded-xl bg-teal-600  hover:bg-teal-700 px-5 py-2.5 text-xs font-semibold text-white transition duration-150 cursor-pointer disabled:opacity-60"
          >
            {busy ? "Creating..." : "Save Invoice"}
          </button>
        </div>
      </div>
    </div>
  );
}
