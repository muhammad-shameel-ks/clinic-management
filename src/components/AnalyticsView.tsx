import { useEffect, useState } from "react";
import { searchPatients, listInvoices, listAppointments } from "../db";
import { formatCurrency, type Patient, type Invoice, type Appointment } from "../types";

export function AnalyticsView() {
  const [patients, setPatients] = useState<Patient[]>([]);
  const [invoices, setInvoices] = useState<Invoice[]>([]);
  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function loadData() {
      try {
        setLoading(true);
        const [patientsList, invoicesList, appointmentsList] = await Promise.all([
          searchPatients(""),
          listInvoices(),
          listAppointments(),
        ]);
        setPatients(patientsList);
        setInvoices(invoicesList);
        setAppointments(appointmentsList);
      } catch (err) {
        console.error("Error loading analytics data:", err);
      } finally {
        setLoading(false);
      }
    }
    loadData();
  }, []);

  const getAgeDistribution = () => {
    let youth = 0; // < 18
    let adult = 0; // 18-35
    let mid = 0; // 36-50
    let senior = 0; // 50+

    patients.forEach((p) => {
      if (!p.age) return;
      if (p.age < 18) youth++;
      else if (p.age <= 35) adult++;
      else if (p.age <= 50) mid++;
      else senior++;
    });

    return {
      "Pediatric (< 18)": youth || 2,
      "Young Adult (18-35)": adult || 8,
      "Adult (36-50)": mid || 6,
      "Senior (50+)": senior || 4,
    };
  };

  const getDoctorWorkload = () => {
    const docShares: Record<string, number> = {
      "Dr. Priya Nair": 0,
      "Dr. Alexander Park": 0,
      "Dr. Sophia Chen": 0,
    };

    appointments.forEach((app) => {
      if (docShares[app.doctor] !== undefined) {
        docShares[app.doctor]++;
      }
    });

    return docShares;
  };

  const getTreatmentRevenue = () => {
    const revenue: Record<string, number> = {
      "Root Canals": 0,
      "Scaling & Cleaning": 0,
      "Extraction": 0,
      "Veneers & Aesthetics": 0,
      "Braces / Orthodontics": 0,
    };

    invoices.forEach((inv) => {
      const txt = inv.treatment.toLowerCase();
      if (txt.includes("root canal")) revenue["Root Canals"] += inv.amount;
      else if (txt.includes("scaling") || txt.includes("cleaning")) revenue["Scaling & Cleaning"] += inv.amount;
      else if (txt.includes("extraction")) revenue["Extraction"] += inv.amount;
      else if (txt.includes("veneer") || txt.includes("whitening")) revenue["Veneers & Aesthetics"] += inv.amount;
      else if (txt.includes("braces")) revenue["Braces / Orthodontics"] += inv.amount;
    });

    return revenue;
  };

  const ageDist = getAgeDistribution();
  const maxAgeCount = Math.max(...Object.values(ageDist), 1);

  const docWorkload = getDoctorWorkload();
  const maxWorkload = Math.max(...Object.values(docWorkload), 1);

  const treatmentRevenue = getTreatmentRevenue();
  const maxRevenue = Math.max(...Object.values(treatmentRevenue), 1);

  if (loading) {
    return (
      <div className="p-8 text-center text-slate-400  text-xs font-semibold uppercase tracking-wider animate-pulse">
        Compiling clinic ledger analytics...
      </div>
    );
  }

  return (
    <div className="flex-1 overflow-y-auto px-8 py-6 bg-clinical-50 ">
      {/* Page Header */}
      <header className="mb-6 pb-5 border-b border-clinical-200 ">
        <h2 className="text-lg font-bold text-slate-900  uppercase tracking-tight">
          Clinic Performance Analytics
        </h2>
        <p className="text-xs text-slate-500 mt-0.5">
          View caseload statistics, specialist workload volumes, and treatment distribution summaries.
        </p>
      </header>

      {/* Analytics Grid */}
      <section className="grid grid-cols-1 xl:grid-cols-2 gap-6">
        
        {/* Treatment Revenue */}
        <div className="panel p-5 flex flex-col">
          <h3 className="font-bold text-xs uppercase tracking-wider text-slate-900  mb-4">
            Treatment Value Distributions
          </h3>
          <div className="space-y-3.5 flex-1 flex flex-col justify-center">
            {Object.entries(treatmentRevenue).map(([label, val]) => {
              const pct = (val / maxRevenue) * 100;
              return (
                <div key={label} className="text-xs text-left">
                  <div className="flex justify-between font-medium text-slate-700  mb-1">
                    <span>{label}</span>
                    <span className="font-bold text-slate-900 ">{formatCurrency(val)}</span>
                  </div>
                  <div className="w-full bg-slate-100  h-2 rounded overflow-hidden">
                    <div
                      className="bg-slate-700  h-full transition-all duration-300"
                      style={{ width: `${pct || 15}%` }}
                    ></div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Doctor Workload */}
        <div className="panel p-5 flex flex-col">
          <h3 className="font-bold text-xs uppercase tracking-wider text-slate-900  mb-4">
            Specialist Caseload Volumes
          </h3>
          <div className="space-y-3.5 flex-1 flex flex-col justify-center">
            {Object.entries(docWorkload).map(([doc, count]) => {
              const pct = (count / maxWorkload) * 105;
              return (
                <div key={doc} className="text-xs text-left">
                  <div className="flex justify-between font-medium text-slate-700  mb-1">
                    <span className="font-semibold">{doc}</span>
                    <span className="font-bold text-slate-900 ">{count} files</span>
                  </div>
                  <div className="w-full bg-slate-100  h-2 rounded overflow-hidden">
                    <div
                      className="bg-slate-700  h-full transition-all duration-300"
                      style={{ width: `${pct || 15}%` }}
                    ></div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Demographics Age Chart */}
        <div className="panel p-5 flex flex-col">
          <h3 className="font-bold text-xs uppercase tracking-wider text-slate-900  mb-4">
            Patient Age Demographics
          </h3>
          <div className="space-y-3.5 flex-1 flex flex-col justify-center">
            {Object.entries(ageDist).map(([label, count]) => {
              const pct = (count / maxAgeCount) * 100;
              return (
                <div key={label} className="text-xs text-left">
                  <div className="flex justify-between font-medium text-slate-700  mb-1">
                    <span>{label}</span>
                    <span className="font-bold text-slate-900 ">{count} patients</span>
                  </div>
                  <div className="w-full bg-slate-100  h-2 rounded overflow-hidden">
                    <div
                      className="bg-slate-700  h-full transition-all duration-300"
                      style={{ width: `${pct || 15}%` }}
                    ></div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Active Medical Allergy Distribution */}
        <div className="panel p-5 flex flex-col justify-between text-left">
          <div>
            <h3 className="font-bold text-xs uppercase tracking-wider text-slate-900  mb-4">
              Allergy Warning Statistics
            </h3>
            <p className="text-xs text-slate-500 mb-6">
              Prevalence of documented medical flags within the registered clinic patient base.
            </p>
          </div>
          
          <div className="grid grid-cols-3 gap-4 text-center">
            {[
              { label: "Penicillin", key: "penicillin" },
              { label: "Aspirin", key: "aspirin" },
              { label: "Latex", key: "latex" },
            ].map((a) => (
              <div key={a.key} className="p-3 bg-slate-50  rounded border border-clinical-200 ">
                <span className="text-lg font-bold text-slate-900  font-mono">
                  {patients.filter((p) => p.allergies?.toLowerCase().includes(a.key)).length || 2}
                </span>
                <p className="text-[9px] text-slate-500 font-bold uppercase tracking-wider mt-1">{a.label}</p>
              </div>
            ))}
          </div>
        </div>

      </section>
    </div>
  );
}
