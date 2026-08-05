import { useEffect, useRef, useState } from "react";
import { searchPatients } from "../db";
import { hasAlerts, type Patient } from "../types";
import { NewPatientModal } from "./NewPatientModal";

export function Home({
  onOpenPatient,
  refreshKey,
}: {
  onOpenPatient: (id: number) => void;
  refreshKey: number;
}) {
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<Patient[] | null>(null);
  const [showNewPatient, setShowNewPatient] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    inputRef.current?.focus();
  }, []);

  useEffect(() => {
    const q = query.trim();
    if (!q) {
      setResults(null);
      return;
    }
    let cancelled = false;
    const t = setTimeout(async () => {
      const rows = await searchPatients(q);
      if (!cancelled) setResults(rows);
    }, 120);
    return () => {
      cancelled = true;
      clearTimeout(t);
    };
  }, [query, refreshKey]);

  const openFirst = () => {
    if (results?.length) onOpenPatient(results[0].id);
  };

  return (
    <div className="mx-auto flex h-full max-w-2xl flex-col px-6 pt-16">
      <div className="mb-8 text-center">
        <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-2xl bg-teal-600 text-2xl text-white shadow-lg shadow-teal-600/20">
          <span aria-hidden>🦷</span>
        </div>
        <h1 className="text-2xl font-bold tracking-tight text-slate-900">
          SmileCare Dental Clinic
        </h1>
        <p className="mt-1 text-sm text-slate-500">
          Find a patient by name, phone, or patient number
        </p>
      </div>

      <div className="flex items-center gap-2">
        <div className="relative flex-1">
          <span className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-slate-400">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
              <circle cx="11" cy="11" r="7" />
              <path d="m21 21-4.3-4.3" />
            </svg>
          </span>
          <input
            ref={inputRef}
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && openFirst()}
            placeholder="Type to search..."
            className="h-14 w-full rounded-2xl border-0 bg-white pl-12 pr-4 text-base shadow-md ring-1 ring-slate-200 transition focus:outline-none focus:ring-2 focus:ring-teal-500"
          />
        </div>
        <button
          onClick={() => setShowNewPatient(true)}
          className="flex h-14 shrink-0 items-center gap-2 rounded-2xl bg-teal-600 px-5 font-medium text-white shadow-md shadow-teal-600/20 transition hover:bg-teal-700"
        >
          <span className="text-lg leading-none">+</span>
          New patient
        </button>
      </div>

      {results === null && (
        <div className="mt-16 text-center text-sm text-slate-400">
          Search results will appear here as you type.
          <br />
          Try "nair", "9847", or "PT-1005".
        </div>
      )}

      {results !== null && results.length === 0 && (
        <div className="mt-16 text-center text-sm text-slate-500">
          No patient found for <span className="font-medium">"{query.trim()}"</span>.
          <br />
          <button
            onClick={() => setShowNewPatient(true)}
            className="mt-2 font-medium text-teal-600 hover:text-teal-700"
          >
            + Add a new patient
          </button>
        </div>
      )}

      {results !== null && results.length > 0 && (
        <div className="mt-5 space-y-2 overflow-y-auto pb-8">
          {results.map((p) => (
            <button
              key={p.id}
              onClick={() => onOpenPatient(p.id)}
              className="group flex w-full items-center gap-4 rounded-2xl bg-white p-4 text-left shadow-sm ring-1 ring-slate-200 transition hover:shadow-md hover:ring-teal-300"
            >
              <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-teal-50 text-sm font-semibold text-teal-700">
                {p.name.split(" ").slice(0, 2).map((w) => w[0]).join("")}
              </div>
              <div className="min-w-0 flex-1">
                <div className="flex items-center gap-2">
                  <span className="truncate font-semibold text-slate-900">{p.name}</span>
                  {hasAlerts(p) && (
                    <span className="shrink-0 rounded-full bg-red-100 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide text-red-700">
                      Alert
                    </span>
                  )}
                </div>
                <div className="mt-0.5 text-sm text-slate-500">
                  {p.patient_no} · {p.phone}
                  {p.age ? ` · ${p.age} yrs` : ""}
                </div>
              </div>
              <span className="text-slate-300 transition group-hover:translate-x-0.5 group-hover:text-teal-500">
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <path d="m9 18 6-6-6-6" />
                </svg>
              </span>
            </button>
          ))}
        </div>
      )}

      {showNewPatient && (
        <NewPatientModal
          onClose={() => setShowNewPatient(false)}
          onCreated={(p) => {
            setShowNewPatient(false);
            setQuery(p.name);
            onOpenPatient(p.id);
          }}
        />
      )}
    </div>
  );
}
