import { useEffect, useState } from "react";
import { listAppointments, updateAppointmentStatus } from "../db";
import { type Appointment } from "../types";

interface AppointmentsViewProps {
  onNewAppointment: () => void;
  onOpenPatient: (id: number) => void;
  refreshTrigger: number;
  triggerRefresh: () => void;
}

export function AppointmentsView({
  onNewAppointment,
  onOpenPatient,
  refreshTrigger,
  triggerRefresh,
}: AppointmentsViewProps) {
  const [selectedDate, setSelectedDate] = useState(new Date().toISOString().slice(0, 10));
  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [doctorFilter, setDoctorFilter] = useState("all");
  const [statusFilter, setStatusFilter] = useState("all");
  const [loading, setLoading] = useState(true);

  const doctors = ["Dr. Priya Nair", "Dr. Alexander Park", "Dr. Sophia Chen"];

  useEffect(() => {
    async function loadAppointments() {
      try {
        setLoading(true);
        const list = await listAppointments(selectedDate);
        setAppointments(list);
      } catch (err) {
        console.error("Error loading appointments:", err);
      } finally {
        setLoading(false);
      }
    }
    loadAppointments();
  }, [selectedDate, refreshTrigger]);

  const handleStatusChange = async (id: number, status: "Scheduled" | "Completed" | "Cancelled") => {
    try {
      await updateAppointmentStatus(id, status);
      triggerRefresh();
    } catch (e) {
      alert("Failed to update status: " + String(e));
    }
  };

  const shiftDate = (days: number) => {
    const d = new Date(selectedDate);
    d.setDate(d.getDate() + days);
    setSelectedDate(d.toISOString().slice(0, 10));
  };

  const filteredApps = appointments.filter((app) => {
    const docMatch = doctorFilter === "all" || app.doctor === doctorFilter;
    const statusMatch = statusFilter === "all" || app.status === statusFilter;
    return docMatch && statusMatch;
  });

  return (
    <div className="flex-1 overflow-y-auto px-8 py-6 bg-clinical-50 ">
      {/* Page Header */}
      <header className="mb-6 pb-5 border-b border-clinical-200  flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h2 className="text-lg font-bold text-slate-900  uppercase tracking-tight">
            Appointment Timetable
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Book slots, view specialist column boards, and update scheduled records.
          </p>
        </div>
        <button onClick={onNewAppointment} className="btn-primary">
          + Book Slot
        </button>
      </header>

      {/* Date & Filter Toolbar */}
      <section className="grid grid-cols-1 lg:grid-cols-3 items-center gap-4 panel p-4 mb-6">
        {/* Date Selector */}
        <div className="flex items-center gap-2 justify-between lg:justify-start">
          <button
            onClick={() => shiftDate(-1)}
            className="p-2 border border-clinical-200  rounded hover:bg-slate-50  cursor-pointer"
          >
            <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2.5">
              <path strokeLinecap="round" strokeLinejoin="round" d="M15 19l-7-7 7-7" />
            </svg>
          </button>
          
          <div className="flex items-center gap-2">
            <input
              type="date"
              value={selectedDate}
              onChange={(e) => setSelectedDate(e.target.value)}
              className="px-2 py-1.5 font-bold border border-clinical-200  rounded text-xs bg-slate-50  text-slate-800  focus:outline-none cursor-pointer"
            />
            <button
              onClick={() => setSelectedDate(new Date().toISOString().slice(0, 10))}
              className="text-[10px] font-bold text-slate-900  hover:underline cursor-pointer"
            >
              Today
            </button>
          </div>

          <button
            onClick={() => shiftDate(1)}
            className="p-2 border border-clinical-200  rounded hover:bg-slate-50  cursor-pointer"
          >
            <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2.5">
              <path strokeLinecap="round" strokeLinejoin="round" d="M9 5l7 7-7 7" />
            </svg>
          </button>
        </div>

        {/* Doctor Filter */}
        <div className="flex items-center gap-2 border border-clinical-200  rounded px-3 py-2 text-xs text-slate-600  bg-white ">
          <span className="font-semibold text-slate-400">Doctor:</span>
          <select
            value={doctorFilter}
            onChange={(e) => setDoctorFilter(e.target.value)}
            className="flex-1 bg-transparent font-semibold border-none text-slate-700  outline-none cursor-pointer"
          >
            <option value="all" className="">All Specialists</option>
            {doctors.map((doc) => (
              <option key={doc} value={doc} className="">{doc}</option>
            ))}
          </select>
        </div>

        {/* Status Filter */}
        <div className="flex items-center gap-2 border border-clinical-200  rounded px-3 py-2 text-xs text-slate-600  bg-white ">
          <span className="font-semibold text-slate-400">Status:</span>
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="flex-1 bg-transparent font-semibold border-none text-slate-700  outline-none cursor-pointer"
          >
            <option value="all" className="">All Statuses</option>
            <option value="Scheduled" className="">Scheduled</option>
            <option value="Completed" className="">Completed</option>
            <option value="Cancelled" className="">Cancelled</option>
          </select>
        </div>
      </section>

      {/* Specialist timetable lanes */}
      <section className="grid grid-cols-1 xl:grid-cols-3 gap-6">
        {doctors.map((doctor) => {
          const docApps = filteredApps.filter((a) => a.doctor === doctor);
          return (
            <div
              key={doctor}
              className="panel p-5 flex flex-col min-h-[380px]"
            >
              {/* Specialist Header */}
              <div className="flex items-center justify-between pb-3 border-b border-clinical-100  mb-4">
                <div>
                  <h3 className="font-bold text-xs text-slate-900  uppercase">{doctor}</h3>
                  <p className="text-[9px] text-slate-500 font-semibold uppercase tracking-wider mt-0.5">
                    {doctor.includes("Priya") ? "Pedodontics" : doctor.includes("Alexander") ? "Endodontics" : "Orthodontics"}
                  </p>
                </div>
                <span className="text-[9px] font-mono font-bold px-2 py-0.5 bg-slate-55/10 text-slate-600  border border-clinical-200/50  rounded">
                  {docApps.length} slots
                </span>
              </div>

              {/* Slot Cards List */}
              <div className="flex-1 space-y-2 overflow-y-auto">
                {loading ? (
                  <div className="py-12 text-center text-xs text-slate-400 animate-pulse font-semibold">Updating lanes...</div>
                ) : docApps.length === 0 ? (
                  <div className="py-20 text-center text-xs text-slate-400  border border-dashed border-clinical-200  rounded">
                    No active slots today.
                  </div>
                ) : (
                  docApps.map((app) => (
                    <div
                      key={app.id}
                      className="border border-clinical-200  bg-clinical-50/20  p-3 rounded hover:border-slate-400  transition duration-100 flex flex-col"
                    >
                      <div className="flex items-start justify-between gap-2 text-left">
                        <div>
                          <div className="text-[10px] font-bold text-slate-900  font-mono">
                            {app.time}
                          </div>
                          <button
                            onClick={() => onOpenPatient(app.patient_id)}
                            className="mt-1 block font-bold text-slate-800  hover:underline text-xs text-left cursor-pointer"
                          >
                            {app.patient_name}
                          </button>
                          <p className="text-[10px] text-slate-500 mt-0.5">
                            {app.reason}
                          </p>
                        </div>

                        {/* Status Label */}
                        <div className="shrink-0">
                          {app.status === "Completed" && (
                            <span className="text-[8px] font-bold uppercase border border-emerald-200 bg-emerald-50  text-emerald-700  px-1.5 py-0.5 rounded">
                              Completed
                            </span>
                          )}
                          {app.status === "Cancelled" && (
                            <span className="text-[8px] font-bold uppercase bg-slate-100  text-slate-500  px-1.5 py-0.5 rounded">
                              No Show
                            </span>
                          )}
                          {app.status === "Scheduled" && (
                            <span className="text-[8px] font-bold uppercase border border-teal-200 bg-teal-50  text-teal-700  px-1.5 py-0.5 rounded">
                              Booked
                            </span>
                          )}
                        </div>
                      </div>

                      {/* Status quick triggers */}
                      {app.status === "Scheduled" && (
                        <div className="mt-3 pt-3 border-t border-clinical-100  flex items-center justify-end gap-1.5">
                          <button
                            onClick={() => handleStatusChange(app.id, "Cancelled")}
                            className="px-2 py-0.5 bg-white  hover:bg-slate-55/15  text-slate-600  border border-slate-300  rounded text-[9px] font-bold cursor-pointer"
                          >
                            No Show
                          </button>
                          <button
                            onClick={() => handleStatusChange(app.id, "Completed")}
                            className="px-2 py-0.5 bg-white  hover:bg-slate-55/15  text-slate-600  border border-slate-300  rounded text-[9px] font-bold cursor-pointer"
                          >
                            Complete
                          </button>
                        </div>
                      )}
                    </div>
                  ))
                )}
              </div>
            </div>
          );
        })}
      </section>
    </div>
  );
}
