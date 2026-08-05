import { useState } from "react";
import { createVisit } from "../db";
import type { Visit } from "../types";

interface NewVisitModalProps {
  patientId: number;
  onClose: () => void;
  onCreated: (v: Visit) => void;
}

export function NewVisitModal({
  patientId,
  onClose,
  onCreated,
}: NewVisitModalProps) {
  const today = new Date().toISOString().slice(0, 10);
  const [date, setDate] = useState(today);
  const [complaint, setComplaint] = useState("");
  const [treatment, setTreatment] = useState("");
  const [remarks, setRemarks] = useState("");
  const [next, setNext] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  const submit = async () => {
    if (!complaint.trim() && !treatment.trim() && !remarks.trim()) {
      setError("Please add at least one detail to document this visit.");
      return;
    }
    setBusy(true);
    setError("");
    try {
      const v = await createVisit({
        patient_id: patientId,
        visit_date: date,
        complaint,
        treatment,
        remarks,
        next_appointment: next || null,
      });
      onCreated(v);
    } catch (e) {
      setError("Could not save visit: " + String(e));
      setBusy(false);
    }
  };

  const fieldStyle =
    "w-full rounded border border-clinical-200  bg-slate-50  px-3 py-2 text-xs outline-none transition focus:bg-white  focus:border-slate-900  text-slate-800 ";
  const labelStyle = "mb-1 block text-[10px] font-bold uppercase tracking-wider text-slate-500 ";

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-955/65 p-4 backdrop-blur-xs">
      <div className="w-full max-w-lg rounded bg-white  p-6 shadow-xl border border-clinical-200  animate-slide">
        
        <div className="flex items-center justify-between border-b border-clinical-100  pb-4 mb-4">
          <h2 className="text-xs font-bold uppercase tracking-wider text-slate-900 ">Log Clinical Visit Record</h2>
          <button onClick={onClose} className="text-slate-400 hover:text-slate-600 transition cursor-pointer">
            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2.5">
              <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

        <div className="space-y-4">
          <div className="grid grid-cols-2 gap-3.5">
            <div>
              <label className={labelStyle}>Visit Date</label>
              <input
                type="date"
                className={fieldStyle}
                value={date}
                onChange={(e) => setDate(e.target.value)}
              />
            </div>
            <div>
              <label className={labelStyle}>Next Recall Date</label>
              <input
                type="date"
                className={fieldStyle}
                value={next}
                onChange={(e) => setNext(e.target.value)}
              />
            </div>
          </div>

          <div>
            <label className={labelStyle}>Patient Complaint *</label>
            <input
              className={fieldStyle}
              value={complaint}
              onChange={(e) => setComplaint(e.target.value)}
              placeholder="e.g. Broken tooth 11, pain under hot drinks"
              autoFocus
            />
          </div>

          <div>
            <label className={labelStyle}>Treatment Performed *</label>
            <input
              className={fieldStyle}
              value={treatment}
              onChange={(e) => setTreatment(e.target.value)}
              placeholder="e.g. Root canal start tooth 16, composite filling"
            />
          </div>

          <div>
            <label className={labelStyle}>Advice / Clinical Remarks</label>
            <textarea
              className={fieldStyle}
              rows={2}
              value={remarks}
              onChange={(e) => setRemarks(e.target.value)}
              placeholder="e.g. Soft diet for 48 hours. Take prescribed antibiotics."
            />
          </div>
        </div>

        {error && <p className="mt-3.5 text-xs font-semibold text-red-600">{error}</p>}

        <div className="mt-6 flex justify-end gap-2.5">
          <button
            onClick={onClose}
            className="rounded-xl border border-slate-200  px-4 py-2.5 text-xs font-semibold text-slate-600  hover:bg-slate-50  transition duration-150 cursor-pointer"
          >
            Dismiss
          </button>
          <button
            onClick={submit}
            disabled={busy}
            className="rounded-xl bg-teal-600  hover:bg-teal-700 px-5 py-2.5 text-xs font-semibold text-white transition duration-150 cursor-pointer disabled:opacity-60"
          >
            {busy ? "Saving Record..." : "Save Visit Record"}
          </button>
        </div>
      </div>
    </div>
  );
}
