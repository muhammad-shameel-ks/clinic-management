import { useState } from "react";
import { createPatient } from "../db";
import type { Patient } from "../types";

interface NewPatientModalProps {
  onClose: () => void;
  onCreated: (p: Patient) => void;
}

export function NewPatientModal({ onClose, onCreated }: NewPatientModalProps) {
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [age, setAge] = useState("");
  const [allergies, setAllergies] = useState("");
  const [medical, setMedical] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  const submit = async () => {
    if (!name.trim() || !phone.trim()) {
      setError("Name and phone number are required.");
      return;
    }
    setBusy(true);
    setError("");
    try {
      const p = await createPatient({
        name,
        phone,
        age: age.trim() ? Number(age) : null,
        allergies,
        medical_conditions: medical,
      });
      onCreated(p);
    } catch (e) {
      setError("Could not save patient file: " + String(e));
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
          <h2 className="text-xs font-bold uppercase tracking-wider text-slate-900 ">Register New Patient File</h2>
          <button onClick={onClose} className="text-slate-400 hover:text-slate-600 transition cursor-pointer">
            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2.5">
              <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

        <p className="text-xs text-slate-500  mb-5">
          Patient number ID will be generated automatically upon saving to SQLite database.
        </p>

        <div className="space-y-4">
          <div>
            <label className={labelStyle}>Full Name *</label>
            <input
              className={fieldStyle}
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g. Shalini Nair"
              autoFocus
            />
          </div>
          <div className="grid grid-cols-2 gap-3.5">
            <div>
              <label className={labelStyle}>Phone Number *</label>
              <input
                className={fieldStyle}
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                inputMode="numeric"
                placeholder="e.g. 9847012345"
              />
            </div>
            <div>
              <label className={labelStyle}>Age (Years)</label>
              <input
                className={fieldStyle}
                value={age}
                onChange={(e) => setAge(e.target.value)}
                inputMode="numeric"
                placeholder="e.g. 42"
              />
            </div>
          </div>
          <div>
            <label className={labelStyle}>Allergies</label>
            <input
              className={fieldStyle}
              value={allergies}
              onChange={(e) => setAllergies(e.target.value)}
              placeholder="e.g. Penicillin, Latex (leave blank if none)"
            />
          </div>
          <div>
            <label className={labelStyle}>Systemic Medical Conditions</label>
            <input
              className={fieldStyle}
              value={medical}
              onChange={(e) => setMedical(e.target.value)}
              placeholder="e.g. Type 2 diabetes, Hypertension, Pacemaker"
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
            {busy ? "Saving File..." : "Save Patient File"}
          </button>
        </div>
      </div>
    </div>
  );
}
