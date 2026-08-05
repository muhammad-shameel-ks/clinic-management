interface SettingsViewProps {
}

export function SettingsView({}: SettingsViewProps) {
  const handleResetDatabase = () => {
    if (confirm("Are you sure you want to reset and re-seed all tables? This will replace any custom changes with the dental clinic seed data.")) {
      localStorage.clear();
      window.location.reload();
    }
  };

  const specialists = [
    { name: "Dr. Priya Nair", role: "Chief General Dentist", field: "Pedodontics & Hygiene" },
    { name: "Dr. Alexander Park", role: "Lead Endodontist", field: "Root Canals & Extractions" },
    { name: "Dr. Sophia Chen", role: "Orthodontics Specialist", field: "Braces & Veneers" },
  ];

  return (
    <div className="flex-1 overflow-y-auto px-8 py-6 bg-clinical-50 ">
      {/* View Header */}
      <header className="mb-6 pb-5 border-b border-clinical-200 ">
        <h2 className="text-lg font-bold text-slate-900  uppercase tracking-tight">
          Clinic Settings
        </h2>
        <p className="text-xs text-slate-500 mt-0.5">
          Configure operating profile schedules, specialist rosters, and system maintenance logs.
        </p>
      </header>

      <section className="grid grid-cols-1 lg:grid-cols-2 gap-6 text-left">
        
        {/* Profile Card */}
        <div className="panel p-5">
          <h3 className="font-bold text-slate-900  text-xs uppercase tracking-wider mb-4">
            Practice Profile
          </h3>
          <div className="space-y-4 text-xs">
            <div>
              <label className="label-title">Clinic Brand Name</label>
              <input
                disabled
                value="SmileCare Dental Clinic"
                className="input-field disabled:opacity-60"
              />
            </div>

            <div>
              <label className="label-title">Practice Address</label>
              <input
                disabled
                value="12 Park Avenue, Kochi, Kerala, IN"
                className="input-field disabled:opacity-60"
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="label-title">Contact Phone</label>
                <input
                  disabled
                  value="+91 98470 12345"
                  className="input-field disabled:opacity-60"
                />
              </div>
              <div>
                <label className="label-title">Billing Currency</label>
                <input
                  disabled
                  value="INR (₹)"
                  className="input-field disabled:opacity-60"
                />
              </div>
            </div>
          </div>
        </div>

        {/* Operating Hours */}
        <div className="panel p-5">
          <h3 className="font-bold text-slate-900  text-xs uppercase tracking-wider mb-4">
            Practice Schedule Hours
          </h3>
          <div className="space-y-3.5 text-xs text-slate-700 ">
            {["Monday - Friday", "Saturday", "Sunday"].map((days) => (
              <div key={days} className="flex justify-between items-center py-1 border-b border-clinical-100  last:border-0 pb-2">
                <span className="font-semibold">{days}</span>
                <span className="font-bold">
                  {days.includes("Sunday") ? "Closed" : "09:00 AM - 06:00 PM"}
                </span>
              </div>
            ))}
          </div>
        </div>

        {/* Staff roster */}
        <div className="panel p-5">
          <h3 className="font-bold text-slate-900  text-xs uppercase tracking-wider mb-4">
            Specialists Roster
          </h3>
          <div className="space-y-4">
            {specialists.map((doc) => (
              <div key={doc.name} className="flex items-center gap-3 pb-3 border-b border-clinical-100  last:border-0 last:pb-0">
                <div className="h-8 w-8 rounded bg-slate-100  text-slate-800  font-bold text-xs flex items-center justify-center shrink-0">
                  {doc.name.split(" ").slice(-1)[0][0]}
                </div>
                <div>
                  <h4 className="font-bold text-xs text-slate-900 ">{doc.name}</h4>
                  <p className="text-[10px] text-slate-500 mt-0.5">{doc.role} · {doc.field}</p>
                </div>
                <span className="ml-auto text-[8px] font-bold px-2 py-0.5 bg-emerald-50  border border-emerald-200/50 text-emerald-700  rounded">
                  Active
                </span>
              </div>
            ))}
          </div>
        </div>

        {/* Administrative Maintenance */}
        <div className="panel p-5 flex flex-col justify-between">
          <div>
            <h3 className="font-bold text-slate-900  text-xs uppercase tracking-wider mb-2">
              Database Maintenance
            </h3>
            <p className="text-xs text-slate-500 mb-4">
              Clear tables, reset system parameters, and re-seed the clinic metadata.
            </p>
          </div>

          <div className="flex flex-col gap-3">
            <div className="flex items-center justify-between text-xs py-2 bg-slate-50  px-3 rounded border border-clinical-200 ">
              <span className="text-slate-500">Database Engine</span>
              <span className="font-bold font-mono text-slate-800  text-[11px]">SQLite/In-Memory</span>
            </div>
            
            <button
              onClick={handleResetDatabase}
              className="w-full flex items-center justify-center gap-2 py-2 px-4 rounded border border-red-200 hover:bg-red-50   text-red-700 font-bold transition duration-100 cursor-pointer text-xs"
            >
              Reset & Re-Seed Database
            </button>
          </div>
        </div>

      </section>
    </div>
  );
}
