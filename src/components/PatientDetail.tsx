import { useCallback, useEffect, useState } from "react";
import { getPatient, listVisits, listInvoices, listAppointments, updateAppointmentStatus, updateInvoicePayment } from "../db";
import { formatDate, formatCurrency, type Patient, type Visit, type Invoice, type Appointment } from "../types";
import { NewVisitModal } from "./NewVisitModal";

interface PatientDetailProps {
  patientId: number;
  onBack: () => void;
}

export function PatientDetail({ patientId, onBack }: PatientDetailProps) {
  const [patient, setPatient] = useState<Patient | null>(null);
  const [visits, setVisits] = useState<Visit[]>([]);
  const [invoices, setInvoices] = useState<Invoice[]>([]);
  const [appointments, setAppointments] = useState<Appointment[]>([]);

  const [activeSubTab, setActiveSubTab] = useState<"visits" | "ledger" | "bookings">("visits");
  const [showNewVisit, setShowNewVisit] = useState(false);
  const [loading, setLoading] = useState(true);
  const [refreshTrigger, setRefreshTrigger] = useState(0);

  const [payInvoice, setPayInvoice] = useState<Invoice | null>(null);
  const [payAmount, setPayAmount] = useState("");

  const loadData = useCallback(async () => {
    try {
      setLoading(true);
      const [p, v, i, a] = await Promise.all([
        getPatient(patientId),
        listVisits(patientId),
        listInvoices(patientId),
        listAppointments(),
      ]);
      setPatient(p);
      setVisits(v);
      setInvoices(i);
      setAppointments(a.filter((app) => app.patient_id === patientId));
    } catch (err) {
      console.error("Error loading patient file details:", err);
    } finally {
      setLoading(false);
    }
  }, [patientId]);

  useEffect(() => {
    loadData();
  }, [loadData, refreshTrigger]);

  const handleStatusChange = async (id: number, status: "Scheduled" | "Completed" | "Cancelled") => {
    try {
      await updateAppointmentStatus(id, status);
      setRefreshTrigger((k) => k + 1);
    } catch (e) {
      alert("Failed to update status: " + String(e));
    }
  };

  const handleSavePayment = async () => {
    if (!payInvoice) return;
    const collected = parseFloat(payAmount);
    if (isNaN(collected) || collected < 0 || collected > payInvoice.amount) {
      alert("Please enter a valid amount.");
      return;
    }
    let status: "Paid" | "Unpaid" | "Partially Paid" = "Partially Paid";
    if (collected === payInvoice.amount) {
      status = "Paid";
    } else if (collected === 0) {
      status = "Unpaid";
    }

    try {
      await updateInvoicePayment(payInvoice.id, collected, status);
      setPayInvoice(null);
      setPayAmount("");
      setRefreshTrigger((k) => k + 1);
    } catch (e) {
      alert("Failed to update: " + String(e));
    }
  };

  if (loading && !patient) {
    return (
      <div className="p-8 text-center text-slate-400  text-xs font-semibold uppercase tracking-wider animate-pulse">
        Opening medical file...
      </div>
    );
  }

  if (!patient) {
    return (
      <div className="p-8 text-center text-red-500 text-xs">
        Patient record not found.
        <button onClick={onBack} className="block mx-auto mt-2 text-xs font-bold text-teal-600 hover:underline">
          Go back to directory
        </button>
      </div>
    );
  }

  const patientAlerts = [patient.allergies, patient.medical_conditions].filter(Boolean);

  const totalBilled = invoices.reduce((sum, inv) => sum + inv.amount, 0);
  const totalPaid = invoices.reduce((sum, inv) => sum + inv.paid_amount, 0);
  const outstandingBalance = totalBilled - totalPaid;

  return (
    <div className="flex-1 overflow-y-auto px-8 py-6 bg-clinical-50 ">
      {/* Back link */}
      <button
        onClick={onBack}
        className="mb-4 flex items-center gap-1 text-xs font-bold text-slate-500 hover:text-slate-900  transition cursor-pointer"
      >
        <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2.5">
          <path strokeLinecap="round" strokeLinejoin="round" d="M15 19l-7-7 7-7" />
        </svg>
        Back to Directory
      </button>

      {/* Patient Profile Header Card */}
      <section className="panel p-5 mb-6 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="text-left">
          <div className="flex items-center gap-2">
            <h2 className="text-base font-bold text-slate-900  uppercase tracking-tight">
              {patient.name}
            </h2>
            <span className="font-mono text-xs text-slate-400 font-bold">PT-{1000 + patient.id}</span>
          </div>
          <p className="text-xs text-slate-500 mt-1">
            Phone: {patient.phone} {patient.age ? `· Age: ${patient.age} yrs` : ""}
          </p>
        </div>

        <div className="flex items-center gap-4 bg-slate-50  p-3 rounded border border-clinical-200  self-start md:self-auto text-xs font-semibold">
          <div className="text-left">
            <span className="text-[9px] text-slate-400 uppercase block font-bold">Outstanding Due</span>
            <span className={`text-xs font-bold font-mono ${outstandingBalance > 0 ? "text-red-700" : "text-emerald-700"}`}>
              {formatCurrency(outstandingBalance)}
            </span>
          </div>
          <div className="h-6 w-px bg-slate-200 "></div>
          <button
            onClick={() => setShowNewVisit(true)}
            className="btn-primary py-1 px-3"
          >
            + Log Visit
          </button>
        </div>
      </section>

      {/* Grid: Alerts and Tabs content */}
      <section className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Left column: Alerts and Details */}
        <div className="flex flex-col gap-6">
          {/* Medical Alerts card */}
          <div className="panel p-5">
            <h3 className="font-bold text-xs uppercase tracking-wider text-slate-900  mb-4 border-b border-clinical-100  pb-2">
              Critical Warning Flags
            </h3>

            {patientAlerts.length === 0 ? (
              <p className="text-xs text-slate-400 ">
                No active drug allergies or systemic conditions reported.
              </p>
            ) : (
              <div className="space-y-2">
                {patient.allergies && (
                  <div className="p-3 bg-red-50/20  border border-red-200/50 rounded text-left">
                    <span className="block text-[8px] font-bold text-red-600 uppercase">Drug Allergy</span>
                    <p className="text-xs font-bold text-red-700  mt-0.5">{patient.allergies}</p>
                  </div>
                )}
                {patient.medical_conditions && (
                  <div className="p-3 bg-amber-50/20  border border-amber-200/50 rounded text-left">
                    <span className="block text-[8px] font-bold text-amber-600 uppercase">Systemic Risk</span>
                    <p className="text-xs font-bold text-amber-700  mt-0.5">{patient.medical_conditions}</p>
                  </div>
                )}
              </div>
            )}
          </div>

          {/* Registration Info */}
          <div className="panel p-5">
            <h3 className="font-bold text-xs uppercase tracking-wider text-slate-900  mb-4 border-b border-clinical-100  pb-2">
              Registration Meta
            </h3>
            <div className="space-y-3 text-xs text-slate-600 ">
              <div className="flex justify-between border-b border-clinical-100  pb-2">
                <span>Date Registered</span>
                <span className="font-mono font-bold text-slate-800 ">{formatDate(patient.created_at)}</span>
              </div>
              <div className="flex justify-between border-b border-clinical-100  pb-2">
                <span>Total Treatments</span>
                <span className="font-bold text-slate-800 ">{visits.length} logged visits</span>
              </div>
              <div className="flex justify-between">
                <span>Total Invoices</span>
                <span className="font-bold text-slate-800 ">{invoices.length} invoices</span>
              </div>
            </div>
          </div>
        </div>

        {/* Right columns: Tab Navigation & records */}
        <div className="lg:col-span-2 panel p-6 flex flex-col">
          {/* Tab Selection */}
          <div className="flex border-b border-clinical-200  pb-3 mb-5 gap-5">
            {[
              { id: "visits" as const, label: "Visits History" },
              { id: "ledger" as const, label: "Billing Ledger" },
              { id: "bookings" as const, label: "Scheduled Slots" },
            ].map((tab) => (
              <button
                key={tab.id}
                onClick={() => setActiveSubTab(tab.id)}
                className={`text-xs font-bold uppercase tracking-wider py-1 border-b-2 transition duration-100 cursor-pointer ${
                  activeSubTab === tab.id
                    ? "border-slate-900  text-slate-900 "
                    : "border-transparent text-slate-500 hover:text-slate-900 "
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          {/* TAB CONTENTS */}
          <div className="flex-1 overflow-y-auto max-h-[440px] pr-1">
            {/* Visits List */}
            {activeSubTab === "visits" && (
              <div className="space-y-3">
                {visits.length === 0 ? (
                  <div className="text-center py-16 text-slate-500 text-xs">
                    No clinical logs exist for this patient profile.
                  </div>
                ) : (
                  visits.map((v) => (
                    <div
                      key={v.id}
                      className="border border-clinical-200  bg-clinical-50/20  p-4 rounded text-left"
                    >
                      <div className="flex justify-between items-center mb-3">
                        <span className="px-2 py-0.5 bg-slate-900  text-white border border-slate-950 text-[9px] font-bold rounded">
                          {formatDate(v.visit_date)}
                        </span>
                        {v.next_appointment && (
                          <span className="text-[9px] font-bold text-slate-400">
                            Recall: <span className="text-slate-700 ">{formatDate(v.next_appointment)}</span>
                          </span>
                        )}
                      </div>
                      
                      <dl className="space-y-2.5 text-xs">
                        {v.complaint && (
                          <div>
                            <dt className="text-[9px] font-bold uppercase tracking-wider text-slate-400 mb-0.5">Reported Complaint</dt>
                            <dd className="font-bold text-slate-800 ">{v.complaint}</dd>
                          </div>
                        )}
                        {v.treatment && (
                          <div>
                            <dt className="text-[9px] font-bold uppercase tracking-wider text-slate-400 mb-0.5">Clinical Treatment Done</dt>
                            <dd className="font-bold text-slate-800 ">{v.treatment}</dd>
                          </div>
                        )}
                        {v.remarks && (
                          <div className="p-3 bg-slate-50  border border-clinical-200  rounded">
                            <dt className="text-[9px] font-bold uppercase tracking-wider text-slate-500 mb-0.5">Advice / Remarks</dt>
                            <dd className="italic text-slate-700 ">{v.remarks}</dd>
                          </div>
                        )}
                      </dl>
                    </div>
                  ))
                )}
              </div>
            )}

            {/* Invoices List */}
            {activeSubTab === "ledger" && (
              <div className="space-y-2">
                {invoices.length === 0 ? (
                  <div className="text-center py-16 text-slate-500 text-xs">
                    No financial billing statements exist.
                  </div>
                ) : (
                  invoices.map((inv) => (
                    <div
                      key={inv.id}
                      className="border border-clinical-200  p-3.5 rounded flex items-center justify-between"
                    >
                      <div className="text-left">
                        <span className="text-[9px] font-semibold text-slate-400 block mb-0.5">{formatDate(inv.date)}</span>
                        <h4 className="font-bold text-xs text-slate-900 ">{inv.treatment}</h4>
                        <div className="mt-1 text-[10px] text-slate-500">
                          Billed: <span className="font-bold font-mono">{formatCurrency(inv.amount)}</span> · 
                          Collected: <span className="font-bold font-mono text-teal-600 ">{formatCurrency(inv.paid_amount)}</span>
                        </div>
                      </div>

                      <div className="flex items-center gap-2">
                        {inv.status === "Paid" ? (
                          <span className="text-[8px] font-bold uppercase tracking-wider px-1.5 py-0.5 border border-emerald-200 bg-emerald-50  text-emerald-700  rounded">Paid</span>
                        ) : (
                          <div className="flex items-center gap-1.5">
                            <span className="text-[8px] font-bold uppercase tracking-wider px-1.5 py-0.5 border border-slate-250 bg-slate-50  text-slate-600  rounded">
                              {inv.status === "Unpaid" ? "Unpaid" : "Partial"}
                            </span>
                            <button
                              onClick={() => {
                                setPayInvoice(inv);
                                setPayAmount(String(inv.amount));
                              }}
                              className="px-2 py-0.5 bg-slate-900 hover:bg-slate-800 text-white rounded text-[9px] font-bold transition cursor-pointer"
                            >
                              Log Payment
                            </button>
                          </div>
                        )}
                      </div>
                    </div>
                  ))
                )}
              </div>
            )}

            {/* Appointments List */}
            {activeSubTab === "bookings" && (
              <div className="space-y-2">
                {appointments.length === 0 ? (
                  <div className="text-center py-16 text-slate-500 text-xs">
                    No scheduled consultation bookings exist.
                  </div>
                ) : (
                  appointments.map((app) => (
                    <div
                      key={app.id}
                      className="border border-clinical-200  p-3.5 rounded flex items-center justify-between"
                    >
                      <div className="flex items-center gap-3 text-left">
                        <div className="flex flex-col items-center justify-center shrink-0 w-11 h-9 bg-slate-900 text-white rounded font-bold text-[9px] font-mono">
                          <span>{app.time}</span>
                          <span className="text-[7px] uppercase font-semibold">{app.date.slice(5)}</span>
                        </div>
                        <div>
                          <h4 className="font-bold text-xs text-slate-900 ">{app.reason}</h4>
                          <p className="text-[10px] text-slate-500 mt-0.5">{app.doctor}</p>
                        </div>
                      </div>

                      <div>
                        {app.status === "Scheduled" ? (
                          <div className="flex items-center gap-1">
                            <button
                              onClick={() => handleStatusChange(app.id, "Completed")}
                              className="px-2 py-0.5 border border-slate-300  bg-white  text-[9px] font-bold hover:bg-slate-100 rounded cursor-pointer"
                              title="Complete"
                            >
                              ✓
                            </button>
                            <button
                              onClick={() => handleStatusChange(app.id, "Cancelled")}
                              className="px-2 py-0.5 border border-slate-300  bg-white  text-[9px] font-bold hover:bg-slate-100 rounded cursor-pointer"
                              title="Cancel"
                            >
                              ✕
                            </button>
                          </div>
                        ) : (
                          <span className="text-[8px] font-bold uppercase tracking-wider px-1.5 py-0.5 bg-slate-100  text-slate-500 rounded">
                            {app.status}
                          </span>
                        )}
                      </div>
                    </div>
                  ))
                )}
              </div>
            )}
          </div>
        </div>

      </section>

      {/* Record Visit Modal */}
      {showNewVisit && (
        <NewVisitModal
          patientId={patient.id}
          onClose={() => setShowNewVisit(false)}
          onCreated={async () => {
            setShowNewVisit(false);
            setRefreshTrigger((k) => k + 1);
          }}
        />
      )}

      {/* Payment collection modal */}
      {payInvoice && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-955/65 p-4 backdrop-blur-xs">
          <div className="w-full max-w-sm rounded bg-white  p-6 shadow-xl border border-clinical-200 ">
            <h3 className="text-sm font-bold uppercase tracking-wide text-slate-900 ">Log Collection</h3>
            <p className="mt-1 text-xs text-slate-500">
              Log collected payment for procedure: <span className="font-semibold">{payInvoice.treatment}</span>.
            </p>

            <div className="mt-4 space-y-3">
              <div>
                <label className="label-title">Collection Amount (₹) - Max {payInvoice.amount}</label>
                <input
                  type="number"
                  value={payAmount}
                  onChange={(e) => setPayAmount(e.target.value)}
                  className="input-field font-mono"
                  max={payInvoice.amount}
                />
              </div>
            </div>

            <div className="mt-6 flex justify-end gap-2">
              <button onClick={() => setPayInvoice(null)} className="btn-secondary">
                Dismiss
              </button>
              <button onClick={handleSavePayment} className="btn-primary">
                Record Payment
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
