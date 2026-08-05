import { useState, useEffect } from "react";
import { Sidebar, type TabType } from "./components/Sidebar";
import { DashboardView } from "./components/DashboardView";
import { PatientsView } from "./components/PatientsView";
import { AppointmentsView } from "./components/AppointmentsView";
import { BillingView } from "./components/BillingView";
import { AnalyticsView } from "./components/AnalyticsView";
import { SettingsView } from "./components/SettingsView";
import { PatientDetail } from "./components/PatientDetail";
import { NewPatientModal } from "./components/NewPatientModal";
import { NewAppointmentModal } from "./components/NewAppointmentModal";
import { NewInvoiceModal } from "./components/NewInvoiceModal";

export default function App() {
  const [activeTab, setActiveTab] = useState<TabType>("dashboard");
  const [selectedPatientId, setSelectedPatientId] = useState<number | null>(null);
  
  // Refresh triggers to coordinate data updates across tables
  const [refreshTrigger, setRefreshTrigger] = useState(0);

  // Modals visibility
  const [showNewPatient, setShowNewPatient] = useState(false);
  const [showNewAppointment, setShowNewAppointment] = useState(false);
  const [showNewInvoice, setShowNewInvoice] = useState(false);

  // Force light mode theme
  useEffect(() => {
    document.body.classList.remove("dark-mode");
    localStorage.setItem("theme", "light");
  }, []);

  const triggerRefresh = () => {
    setRefreshTrigger((k) => k + 1);
  };

  const handleOpenPatient = (id: number) => {
    setSelectedPatientId(id);
    setActiveTab("patients");
  };

  return (
    <div className="flex h-full w-full bg-white overflow-hidden text-neutral-900">
      {/* Sidebar Navigation */}
      <Sidebar
        activeTab={activeTab}
        setActiveTab={(tab) => {
          setActiveTab(tab);
          // Reset patient details view if switching tabs
          if (tab !== "patients") {
            setSelectedPatientId(null);
          }
        }}
        onNewAppointment={() => setShowNewAppointment(true)}
      />

      {/* Main Content Panels */}
      <main className="flex-1 flex flex-col min-w-0 relative">
        {/* If a patient ID is selected and we are in patients tab, show details */}
        {activeTab === "patients" && selectedPatientId !== null ? (
          <PatientDetail
            patientId={selectedPatientId}
            onBack={() => setSelectedPatientId(null)}
          />
        ) : (
          <>
            {activeTab === "dashboard" && (
              <DashboardView
                onOpenPatient={handleOpenPatient}
                onNewPatient={() => setShowNewPatient(true)}
                onNewAppointment={() => setShowNewAppointment(true)}
                onNewInvoice={() => setShowNewInvoice(true)}
                refreshTrigger={refreshTrigger}
                triggerRefresh={triggerRefresh}
              />
            )}
            
            {activeTab === "patients" && (
              <PatientsView
                onOpenPatient={handleOpenPatient}
                onNewPatient={() => setShowNewPatient(true)}
                refreshTrigger={refreshTrigger}
              />
            )}
            
            {activeTab === "appointments" && (
              <AppointmentsView
                onNewAppointment={() => setShowNewAppointment(true)}
                onOpenPatient={handleOpenPatient}
                refreshTrigger={refreshTrigger}
                triggerRefresh={triggerRefresh}
              />
            )}
            
            {activeTab === "billing" && (
              <BillingView
                onNewInvoice={() => setShowNewInvoice(true)}
                refreshTrigger={refreshTrigger}
                triggerRefresh={triggerRefresh}
              />
            )}
            
            {activeTab === "analytics" && <AnalyticsView />}
            
            {activeTab === "settings" && (
              <SettingsView />
            )}
          </>
        )}
      </main>

      {/* MODAL OVERLAYS */}
      {showNewPatient && (
        <NewPatientModal
          onClose={() => setShowNewPatient(false)}
          onCreated={(p) => {
            setShowNewPatient(false);
            triggerRefresh();
            handleOpenPatient(p.id);
          }}
        />
      )}

      {showNewAppointment && (
        <NewAppointmentModal
          onClose={() => setShowNewAppointment(false)}
          onCreated={() => {
            setShowNewAppointment(false);
            triggerRefresh();
            setActiveTab("appointments");
          }}
        />
      )}

      {showNewInvoice && (
        <NewInvoiceModal
          onClose={() => setShowNewInvoice(false)}
          onCreated={() => {
            setShowNewInvoice(false);
            triggerRefresh();
            setActiveTab("billing");
          }}
        />
      )}
    </div>
  );
}
