import { useState, useEffect } from "react";
import { searchPatients, createAppointment } from "../db";
import type { Patient, Appointment } from "../types";

interface NewAppointmentModalProps {
  onClose: () => void;
  onCreated: (app: Appointment) => void;
}

export function NewAppointmentModal({
  onClose,
  onCreated,
}: NewAppointmentModalProps) {
  const [patientQuery, setPatientQuery] = useState("");
  const [patientsList, setPatientsList] = useState<Patient[]>([]);
  const [selectedPatient, setSelectedPatient] = useState<Patient | null>(null);

  const [date, setDate] = useState(new Date().toISOString().slice(0, 10));
  const [time, setTime] = useState("09:30");
  const [doctor, setDoctor] = useState("Dr. Priya Nair");
  const [reason, setReason] = useState("");

  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  const doctors = ["Dr. Priya Nair", "Dr. Alexander Park", "Dr. Sophia Chen"];

  // Search patients as the user types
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

  const submit = async () => {
    if (!selectedPatient) {
      setError("Please search and select a patient first.");
      return;
    }
    if (!reason.trim()) {
      setError("Please enter the reason for the appointment.");
      return;
    }

    setBusy(true);
    setError("");

    try {
      const app = await createAppointment({
        patient_id: selectedPatient.id,
        patient_name: selectedPatient.name,
        date,
        time,
        doctor,
        reason,
        status: "Scheduled",
      });
      onCreated(app);
    } catch (err) {
      setError("Failed to book slot: " + String(err));
      setBusy(false);
    }
  };

  const fieldStyle =
    "w-full rounded border border-clinical-200  bg-slate-50  px-3 py-2 text-xs outline-none transition focus:bg-white  focus:border-slate-900  text-slate-800 ";
  const labelStyle = "mb-1 block text-[10px] font-bold uppercase tracking-wider text-slate-500 ";

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4 backdrop-blur-xs">
      <div className="w-full max-w-md rounded bg-white  p-6 shadow-xl border border-clinical-200  animate-slide">
        <div className="flex items-center justify-between border-b border-clinical-100  pb-4 mb-4">
          <h2 className="text-xs font-bold uppercase tracking-wider text-slate-900 ">Book Consultation Slot</h2>
          <button onClick={onClose} className="text-slate-400 hover:text-slate-600 transition cursor-pointer">
            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2.5">
              <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

        <div className="space-y-4">
          {/* Patient Search */}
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
                  placeholder="Type patient name, phone, or PT ID..."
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

          {/* Date and Time selectors */}
          <div className="grid grid-cols-2 gap-3.5">
            <div>
              <label className={labelStyle}>Appointment Date</label>
              <input
                type="date"
                className={fieldStyle}
                value={date}
                onChange={(e) => setDate(e.target.value)}
              />
            </div>
            <div>
              <label className={labelStyle}>Appointment Time</label>
              <select
                className={fieldStyle}
                value={time}
                onChange={(e) => setTime(e.target.value)}
              >
                {["09:00", "09:30", "10:00", "10:30", "11:00", "11:30", "12:00", "12:30", "14:00", "14:30", "15:00", "15:30", "16:00", "16:30", "17:00", "17:30"].map((t) => (
                  <option key={t} value={t} className="">{t}</option>
                ))}
              </select>
            </div>
          </div>

          {/* Doctor Selector */}
          <div>
            <label className={labelStyle}>Assigned Doctor Specialist *</label>
            <select
              className={fieldStyle}
              value={doctor}
              onChange={(e) => setDoctor(e.target.value)}
            >
              {doctors.map((doc) => (
                <option key={doc} value={doc} className="">{doc}</option>
              ))}
            </select>
          </div>

          {/* Reason for Appointment */}
          <div>
            <label className={labelStyle}>Reason / Procedure *</label>
            <input
              className={fieldStyle}
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              placeholder="e.g. Root canal session 1, orthodontics checkup"
            />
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
            {busy ? "Booking..." : "Book Slot"}
          </button>
        </div>
      </div>
    </div>
  );
}
