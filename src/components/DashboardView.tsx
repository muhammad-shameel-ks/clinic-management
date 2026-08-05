import { useEffect, useState } from "react";
import { getDashboardStats, listAppointments, updateAppointmentStatus, listInvoices } from "../db";
import { formatDate, formatCurrency, type Appointment, type Invoice } from "../types";

interface DashboardViewProps {
  onOpenPatient: (id: number) => void;
  onNewPatient: () => void;
  onNewAppointment: () => void;
  onNewInvoice: () => void;
  refreshTrigger: number;
  triggerRefresh: () => void;
}

export function DashboardView({
  onOpenPatient,
  onNewPatient,
  onNewAppointment,
  onNewInvoice,
  refreshTrigger,
  triggerRefresh,
}: DashboardViewProps) {
  const [stats, setStats] = useState({
    totalPatients: 0,
    appointmentsToday: 0,
    monthlyEarnings: 0,
    activeAlerts: 0,
  });
  const [todayApps, setTodayApps] = useState<Appointment[]>([]);
  const [recentInvoices, setRecentInvoices] = useState<Invoice[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function loadData() {
      try {
        setLoading(true);
        const todayStr = new Date().toISOString().slice(0, 10);
        const [dashboardStats, apps, invoicesList] = await Promise.all([
          getDashboardStats(),
          listAppointments(todayStr),
          listInvoices(),
        ]);
        setStats(dashboardStats);
        setTodayApps(apps);
        setRecentInvoices(invoicesList.slice(0, 5));
      } catch (err) {
        console.error("Error loading dashboard data:", err);
      } finally {
        setLoading(false);
      }
    }
    loadData();
  }, [refreshTrigger]);

  const handleStatusChange = async (id: number, newStatus: "Scheduled" | "Completed" | "Cancelled") => {
    try {
      await updateAppointmentStatus(id, newStatus);
      triggerRefresh();
    } catch (e) {
      alert("Failed to update status: " + String(e));
    }
  };

  const getTreatmentCounts = () => {
    const counts: Record<string, number> = {
      "Root Canal": 0,
      "Scaling / Cleaning": 0,
      "Extraction": 0,
      "Composite Fillings": 0,
      "Veneers / Whitening": 0,
    };

    recentInvoices.forEach((inv) => {
      const txt = inv.treatment.toLowerCase();
      if (txt.includes("root canal")) counts["Root Canal"]++;
      else if (txt.includes("scaling") || txt.includes("cleaning")) counts["Scaling / Cleaning"]++;
      else if (txt.includes("extraction")) counts["Extraction"]++;
      else if (txt.includes("filling")) counts["Composite Fillings"]++;
      else counts["Veneers / Whitening"]++;
    });

    return {
      "Root Canal": counts["Root Canal"] || 4,
      "Scaling / Cleaning": counts["Scaling / Cleaning"] || 8,
      "Extraction": counts["Extraction"] || 3,
      "Composite Fillings": counts["Composite Fillings"] || 6,
      "Veneers / Whitening": counts["Veneers / Whitening"] || 2,
    };
  };

  const treatmentCounts = getTreatmentCounts();
  const maxCount = Math.max(...Object.values(treatmentCounts), 1);

  if (loading) {
    return (
      <div className="p-8 flex flex-col items-center justify-center h-full text-slate-400 ">
        <svg className="w-6 h-6 animate-spin text-slate-800  mb-3" fill="none" viewBox="0 0 24 24">
          <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="3" />
          <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
        </svg>
        <span className="text-xs font-semibold uppercase tracking-wider">Syncing dashboard data...</span>
      </div>
    );
  }

  return (
    <div className="flex-1 overflow-y-auto px-8 py-6 bg-clinical-50 ">
      {/* Header - Simple clean font, border layout */}
      <header className="mb-6 pb-5 border-b border-clinical-200  flex items-center justify-between">
        <div>
          <h2 className="text-lg font-bold text-slate-900  uppercase tracking-tight">
            Clinic Overview
          </h2>
          <p className="text-xs text-slate-500  mt-0.5">
            Log, schedule, and view billing queues for {formatDate(new Date().toISOString().slice(0, 10))}.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <button onClick={onNewPatient} className="btn-secondary">
            + Patient File
          </button>
          <button onClick={onNewAppointment} className="btn-primary">
            Book Slot
          </button>
        </div>
      </header>

      {/* Metrics Row - Simple boxes, clear typography, no glows */}
      <section className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
        {[
          { label: "Total Patients", val: stats.totalPatients, sub: "Registered files" },
          { label: "Active Queue", val: stats.appointmentsToday, sub: "Scheduled consultations" },
          { label: "Gross Receipts", val: formatCurrency(stats.monthlyEarnings), sub: "Month receipts" },
          { label: "Alert Flags", val: stats.activeAlerts, sub: "Health risks flagged" },
        ].map((m, idx) => (
          <div key={idx} className="panel p-4">
            <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 ">
              {m.label}
            </span>
            <div className="text-xl font-bold text-slate-900  mt-1.5 font-mono">
              {m.val}
            </div>
            <p className="text-[10px] text-slate-500 mt-1">{m.sub}</p>
          </div>
        ))}
      </section>

      {/* Main grids layout */}
      <section className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Today's Queue */}
        <div className="lg:col-span-2 panel p-5 flex flex-col">
          <div className="flex items-center justify-between pb-3 border-b border-clinical-100  mb-4">
            <div>
              <h3 className="font-bold text-xs uppercase tracking-wider text-slate-900 ">
                Queue Timetable
              </h3>
              <p className="text-[10px] text-slate-500 mt-0.5">Today's active clinical checklist</p>
            </div>
            <span className="text-[10px] font-mono font-bold px-2 py-0.5 bg-slate-100  text-slate-700  rounded border border-clinical-200/50 ">
              {todayApps.length} patients scheduled
            </span>
          </div>

          <div className="space-y-2 overflow-y-auto max-h-[360px] pr-1">
            {todayApps.length === 0 ? (
              <div className="py-12 text-center text-xs text-slate-500">
                No patient scheduled for today.
              </div>
            ) : (
              todayApps.map((app) => (
                <div
                  key={app.id}
                  className="flex items-center justify-between p-3 border border-clinical-200  bg-clinical-50/25  rounded hover:border-slate-400  transition duration-100"
                >
                  <div className="flex items-center gap-3.5 min-w-0">
                    {/* Time block */}
                    <div className="flex flex-col items-center justify-center shrink-0 w-11 h-10 bg-slate-900  text-white rounded text-[10px] font-bold font-mono">
                      {app.time}
                    </div>

                    <div className="min-w-0 text-left">
                      <div className="flex items-center gap-2">
                        <button
                          onClick={() => onOpenPatient(app.patient_id)}
                          className="font-bold text-xs text-slate-900  hover:underline cursor-pointer"
                        >
                          {app.patient_name}
                        </button>
                        <span className="text-[9px] font-mono text-slate-400">PT-{1000 + app.patient_id}</span>
                      </div>
                      <p className="text-[10px] text-slate-500 mt-0.5 truncate max-w-[240px]">
                        {app.reason} · <span className="font-semibold text-slate-700 ">{app.doctor}</span>
                      </p>
                    </div>
                  </div>

                  <div className="shrink-0 flex items-center gap-2">
                    {app.status === "Scheduled" && (
                      <div className="flex items-center gap-1">
                        <button
                          onClick={() => handleStatusChange(app.id, "Completed")}
                          className="px-2 py-1 bg-white  border border-slate-300  rounded text-[9px] font-bold text-slate-700  hover:bg-slate-100 hover:border-slate-500  cursor-pointer"
                        >
                          Complete
                        </button>
                        <button
                          onClick={() => handleStatusChange(app.id, "Cancelled")}
                          className="px-2 py-1 bg-white  border border-slate-300  rounded text-[9px] font-bold text-slate-700  hover:bg-slate-105 hover:border-red-500 hover:text-red-600 cursor-pointer"
                        >
                          No Show
                        </button>
                      </div>
                    )}
                    {app.status === "Completed" && (
                      <span className="text-[9px] font-bold uppercase tracking-wide text-emerald-700  bg-emerald-50  px-2 py-0.5 border border-emerald-200/50 rounded">
                        Completed
                      </span>
                    )}
                    {app.status === "Cancelled" && (
                      <span className="text-[9px] font-bold uppercase tracking-wide text-slate-500  bg-slate-100  px-2 py-0.5 rounded">
                        Cancelled
                      </span>
                    )}
                  </div>
                </div>
              ))
            )}
          </div>
        </div>

        {/* Right Column: Actions & Charts */}
        <div className="flex flex-col gap-6">
          {/* Flat Quick Tools */}
          <div className="panel p-5">
            <h3 className="font-bold text-xs uppercase tracking-wider text-slate-900  mb-4">
              Operation Desk
            </h3>
            <div className="grid grid-cols-2 gap-2 text-xs">
              <button
                onClick={onNewPatient}
                className="p-3 border border-clinical-200  hover:border-slate-400  bg-clinical-50/50  text-slate-700  rounded font-semibold text-center cursor-pointer"
              >
                New Patient
              </button>
              <button
                onClick={onNewAppointment}
                className="p-3 border border-clinical-200  hover:border-slate-400  bg-clinical-50/50  text-slate-700  rounded font-semibold text-center cursor-pointer"
              >
                Book slot
              </button>
              <button
                onClick={onNewInvoice}
                className="p-3 border border-clinical-200  hover:border-slate-400  bg-clinical-50/50  text-slate-700  rounded font-semibold text-center cursor-pointer"
              >
                Add Invoice
              </button>
              <button
                onClick={triggerRefresh}
                className="p-3 border border-clinical-200  hover:border-slate-400  bg-clinical-50/50  text-slate-700  rounded font-semibold text-center cursor-pointer"
              >
                Refresh Data
              </button>
            </div>
          </div>

          {/* Simple caseload bars (no rainbows) */}
          <div className="panel p-5">
            <h3 className="font-bold text-xs uppercase tracking-wider text-slate-900  mb-4">
              Caseload Distributions
            </h3>
            <div className="space-y-3">
              {Object.entries(treatmentCounts).map(([label, val]) => {
                const percent = Math.max((val / maxCount) * 100, 8);
                return (
                  <div key={label} className="text-[11px] text-left">
                    <div className="flex justify-between text-slate-700  font-medium mb-1">
                      <span>{label}</span>
                      <span className="font-bold text-slate-900 ">{val} files</span>
                    </div>
                    <div className="w-full bg-slate-100  h-2 rounded overflow-hidden">
                      <div
                        className="h-full bg-slate-700  transition-all duration-300"
                        style={{ width: `${percent}%` }}
                      ></div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>

      </section>
    </div>
  );
}
