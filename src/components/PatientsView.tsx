import { useEffect, useState } from "react";
import { searchPatients } from "../db";
import { hasAlerts, type Patient } from "../types";

interface PatientsViewProps {
  onOpenPatient: (id: number) => void;
  onNewPatient: () => void;
  refreshTrigger: number;
}

export function PatientsView({
  onOpenPatient,
  onNewPatient,
  refreshTrigger,
}: PatientsViewProps) {
  const [query, setQuery] = useState("");
  const [patients, setPatients] = useState<Patient[]>([]);
  const [filterAlertsOnly, setFilterAlertsOnly] = useState(false);
  const [sortBy, setSortBy] = useState<"name" | "newest" | "id">("name");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    async function loadPatients() {
      try {
        setLoading(true);
        const list = await searchPatients(query);
        if (active) {
          setPatients(list);
        }
      } catch (err) {
        console.error("Error searching patients:", err);
      } finally {
        if (active) setLoading(false);
      }
    }
    const timer = setTimeout(loadPatients, 100);
    return () => {
      active = false;
      clearTimeout(timer);
    };
  }, [query, refreshTrigger]);

  const filteredPatients = patients
    .filter((p) => {
      if (filterAlertsOnly) {
        return hasAlerts(p);
      }
      return true;
    })
    .sort((a, b) => {
      if (sortBy === "name") {
        return a.name.localeCompare(b.name);
      } else if (sortBy === "newest") {
        return b.created_at.localeCompare(a.created_at);
      } else {
        return b.id - a.id;
      }
    });

  return (
    <div className="flex-1 overflow-y-auto px-8 py-6 bg-clinical-50 ">
      {/* View Header */}
      <header className="mb-6 pb-5 border-b border-clinical-200  flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div>
          <h2 className="text-lg font-bold text-slate-900  uppercase tracking-tight">
            Patient Directory
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Search clinical files and access digital records for all registered clinic patients.
          </p>
        </div>
        <button onClick={onNewPatient} className="btn-primary">
          + Register Patient
        </button>
      </header>

      {/* Directory Filter Bar */}
      <section className="panel p-4 mb-6 flex flex-col md:flex-row items-center gap-4">
        {/* Search */}
        <div className="relative flex-1 w-full">
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search directory by patient name, phone number, or PT code..."
            className="input-field w-full pl-3"
          />
        </div>

        {/* Filters */}
        <div className="flex items-center gap-3 w-full md:w-auto shrink-0 justify-end">
          {/* Medical Alerts Toggle */}
          <button
            onClick={() => setFilterAlertsOnly(!filterAlertsOnly)}
            className={`px-3 py-2 border rounded text-xs font-semibold transition cursor-pointer ${
              filterAlertsOnly
                ? "bg-red-50  text-red-700  border-red-200 "
                : "border-clinical-200  hover:bg-slate-50  text-slate-600 "
            }`}
          >
            Allergy Flags Only
          </button>

          {/* Sort By Selector */}
          <div className="flex items-center gap-2 border border-clinical-200  rounded px-3 py-1.5 text-xs text-slate-600  bg-white ">
            <span className="font-semibold text-slate-400">Sort:</span>
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as any)}
              className="bg-transparent font-semibold border-none text-slate-700  outline-none cursor-pointer"
            >
              <option value="name" className="">Name (A-Z)</option>
              <option value="newest" className="">Newest Created</option>
              <option value="id" className="">ID Serial</option>
            </select>
          </div>
        </div>
      </section>

      {/* Patients Display Table */}
      <section className="panel overflow-hidden flex flex-col">
        {loading ? (
          <div className="py-20 text-center text-slate-400 text-xs animate-pulse uppercase tracking-wider font-semibold">
            Syncing database directories...
          </div>
        ) : filteredPatients.length === 0 ? (
          <div className="py-20 text-center text-slate-500 text-xs">
            No patient files found matching the search query context.
          </div>
        ) : (
          <div className="overflow-x-auto w-full">
            <table className="w-full text-left text-xs border-collapse">
              <thead>
                <tr className="bg-slate-50/50  text-slate-500  font-bold uppercase tracking-wider border-b border-clinical-200 ">
                  <th className="px-6 py-3.5">Patient Name</th>
                  <th className="px-6 py-3.5">Patient No</th>
                  <th className="px-6 py-3.5">Contact Phone</th>
                  <th className="px-6 py-3.5">Allergies / Risk Flags</th>
                  <th className="px-6 py-3.5 text-right">Records</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-clinical-200 ">
                {filteredPatients.map((p) => {
                  const hasAlert = hasAlerts(p);
                  return (
                    <tr
                      key={p.id}
                      className="hover:bg-slate-50/20  transition-colors duration-100"
                    >
                      <td className="px-6 py-4">
                        <button
                          onClick={() => onOpenPatient(p.id)}
                          className="font-bold text-slate-900  hover:underline text-left cursor-pointer"
                        >
                          {p.name}
                        </button>
                        <div className="text-[10px] text-slate-500 mt-0.5">
                          {p.age ? `${p.age} years` : "Age not logged"}
                        </div>
                      </td>
                      <td className="px-6 py-4 font-mono text-slate-500 ">
                        {p.patient_no}
                      </td>
                      <td className="px-6 py-4 text-slate-700  font-medium">
                        {p.phone}
                      </td>
                      <td className="px-6 py-4">
                        {hasAlert ? (
                          <div className="flex items-center gap-1.5 max-w-[200px] truncate">
                            <span className="shrink-0 rounded bg-red-50  px-1.5 py-0.5 text-[9px] font-bold uppercase text-red-700  border border-red-100/40">
                              Flag
                            </span>
                            <span className="text-red-700  truncate font-semibold">
                              {[p.allergies, p.medical_conditions].filter(Boolean).join(", ")}
                            </span>
                          </div>
                        ) : (
                          <span className="text-slate-400  font-medium">
                            None
                          </span>
                        )}
                      </td>
                      <td className="px-6 py-4 text-right">
                        <button
                          onClick={() => onOpenPatient(p.id)}
                          className="btn-secondary py-1 px-2.5 font-semibold text-[10px]"
                        >
                          Open File
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
}
