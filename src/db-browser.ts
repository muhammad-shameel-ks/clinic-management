import { iso, SEED } from "./seed";
import type { Patient, Visit, Appointment, Invoice } from "./types";

let initialized = false;
const patients: Patient[] = [];
const visits: Visit[] = [];
const appointments: Appointment[] = [];
const invoices: Invoice[] = [];

// Doctors list
export const DOCTORS = [
  { name: "Dr. Priya Nair", specialty: "General Dentist / Pedodontist" },
  { name: "Dr. Alexander Park", specialty: "Periodontist / Endodontist" },
  { name: "Dr. Sophia Chen", specialty: "Orthodontist" }
];

function init() {
  if (initialized) return;
  let vId = 1;
  let appId = 1;
  let invId = 1;

  const todayStr = new Date().toISOString().slice(0, 10);

  // Generate historical data from SEED
  for (const p of SEED) {
    const patient: Patient = {
      id: patients.length + 1,
      patient_no: `PT-${p.no}`,
      name: p.name,
      phone: p.phone,
      age: p.age,
      allergies: p.allergies ?? null,
      medical_conditions: p.medical ?? null,
      created_at: new Date(Date.now() - 90 * 24 * 3600 * 1000).toISOString(),
    };
    patients.push(patient);

    const count = p.visits.length;
    p.visits.forEach((v, i) => {
      const daysAgo = (count - i) * 18 + (i === 0 ? 3 : 0);
      const visitDate = iso(daysAgo);

      const next = v[3]
        ? (() => {
            const d = new Date();
            d.setDate(d.getDate() + parseInt(v[3].slice(2), 10));
            return d.toISOString().slice(0, 10);
          })()
        : null;

      // Add Visit
      const visit: Visit = {
        id: vId++,
        patient_id: patient.id,
        visit_date: visitDate,
        complaint: v[0],
        treatment: v[1],
        remarks: v[2],
        next_appointment: next,
        created_at: new Date(new Date(visitDate).getTime() + 4 * 3600 * 1000).toISOString(),
      };
      visits.push(visit);

      // Determine treatment cost
      let amount = 1500;
      const tLower = (v[1] || "").toLowerCase();
      if (tLower.includes("root canal")) amount = 8500;
      else if (tLower.includes("cleaning") || tLower.includes("scaling")) amount = 1800;
      else if (tLower.includes("extraction")) amount = 3500;
      else if (tLower.includes("filling")) amount = 2200;
      else if (tLower.includes("veneer")) amount = 24000;
      else if (tLower.includes("whitening")) amount = 6000;
      else if (tLower.includes("implant")) amount = 35000;
      else if (tLower.includes("braces")) amount = 45000;
      else if (tLower.includes("splinting") || tLower.includes("surgery")) amount = 8000;

      let paidAmount = amount;
      let status: "Paid" | "Unpaid" | "Partially Paid" = "Paid";

      if (amount > 10000) {
        if (p.name.includes("Sandra") || p.name.includes("Vineeth")) {
          paidAmount = Math.floor(amount * 0.4);
          status = "Partially Paid";
        } else if (p.name.includes("Sajan")) {
          paidAmount = amount;
          status = "Paid";
        }
      }

      // Add Invoice
      invoices.push({
        id: invId++,
        patient_id: patient.id,
        patient_name: patient.name,
        date: visitDate,
        treatment: v[1] || "Consultation & Checkup",
        amount,
        paid_amount: paidAmount,
        status,
      });

      // Add matching past Appointment (Completed)
      // Pick doctor based on treatment
      let doc = DOCTORS[0].name;
      if (tLower.includes("root canal") || tLower.includes("implant") || tLower.includes("extraction")) {
        doc = DOCTORS[1].name;
      } else if (tLower.includes("braces") || tLower.includes("veneer")) {
        doc = DOCTORS[2].name;
      }

      appointments.push({
        id: appId++,
        patient_id: patient.id,
        patient_name: patient.name,
        date: visitDate,
        time: "10:30",
        doctor: doc,
        reason: v[0].slice(0, 40) + (v[0].length > 40 ? "..." : ""),
        status: "Completed",
      });
    });
  }

  // Seed some active appointments for TODAY and FUTURE
  // Today's appointments
  const todayApps = [
    { pIdx: 1, time: "09:30", doc: DOCTORS[0].name, reason: "Deep cleaning follow-up", status: "Scheduled" as const },
    { pIdx: 0, time: "11:00", doc: DOCTORS[1].name, reason: "Crown placement check", status: "Scheduled" as const },
    { pIdx: 8, time: "14:00", doc: DOCTORS[0].name, reason: "Routine checkup", status: "Completed" as const },
    { pIdx: 18, time: "15:30", doc: DOCTORS[2].name, reason: "Braces wire adjustment", status: "Scheduled" as const },
    { pIdx: 3, time: "17:00", doc: DOCTORS[1].name, reason: "Post-extraction review", status: "Cancelled" as const },
  ];

  todayApps.forEach((ta) => {
    const p = patients[ta.pIdx];
    if (p) {
      appointments.push({
        id: appId++,
        patient_id: p.id,
        patient_name: p.name,
        date: todayStr,
        time: ta.time,
        doctor: ta.doc,
        reason: ta.reason,
        status: ta.status,
      });
    }
  });

  // Future appointments
  const tomorrowStr = new Date(Date.now() + 24 * 3600 * 1000).toISOString().slice(0, 10);
  const futureApps = [
    { pIdx: 4, time: "10:00", doc: DOCTORS[0].name, reason: "Consultation - asthma safe check", status: "Scheduled" as const },
    { pIdx: 7, time: "11:30", doc: DOCTORS[1].name, reason: "Root canal session 2", status: "Scheduled" as const },
    { pIdx: 15, time: "14:30", doc: DOCTORS[1].name, reason: "Implant exposure stage 2", status: "Scheduled" as const },
  ];

  futureApps.forEach((fa) => {
    const p = patients[fa.pIdx];
    if (p) {
      appointments.push({
        id: appId++,
        patient_id: p.id,
        patient_name: p.name,
        date: tomorrowStr,
        time: fa.time,
        doctor: fa.doc,
        reason: fa.reason,
        status: fa.status,
      });
    }
  });

  initialized = true;
}

export async function searchPatients(query: string): Promise<Patient[]> {
  init();
  const q = query.trim().toLowerCase();
  if (!q) return patients.slice(0, 15);
  return patients
    .filter(
      (p) =>
        p.name.toLowerCase().includes(q) ||
        p.phone.includes(q) ||
        p.patient_no.toLowerCase().includes(q)
    )
    .sort((a, b) => a.name.localeCompare(b.name))
    .slice(0, 25);
}

export async function getPatient(id: number): Promise<Patient | null> {
  init();
  return patients.find((p) => p.id === id) ?? null;
}

export async function listVisits(patientId: number): Promise<Visit[]> {
  init();
  return visits
    .filter((v) => v.patient_id === patientId)
    .sort((a, b) => b.visit_date.localeCompare(a.visit_date));
}

export async function createPatient(input: {
  name: string;
  phone: string;
  age: number | null;
  allergies: string;
  medical_conditions: string;
}): Promise<Patient> {
  init();
  const id = patients.length + 1;
  const patient: Patient = {
    id,
    patient_no: `PT-${1000 + id}`,
    name: input.name.trim(),
    phone: input.phone.trim(),
    age: input.age,
    allergies: input.allergies.trim() || null,
    medical_conditions: input.medical_conditions.trim() || null,
    created_at: new Date().toISOString(),
  };
  patients.push(patient);
  return patient;
}

export async function createVisit(input: {
  patient_id: number;
  visit_date: string;
  complaint: string;
  treatment: string;
  remarks: string;
  next_appointment: string | null;
}): Promise<Visit> {
  init();
  const patient = patients.find((p) => p.id === input.patient_id);
  const pName = patient ? patient.name : "Patient";
  const id = visits.length + 1;
  const visit: Visit = {
    id,
    patient_id: input.patient_id,
    visit_date: input.visit_date,
    complaint: input.complaint.trim() || null,
    treatment: input.treatment.trim() || null,
    remarks: input.remarks.trim() || null,
    next_appointment: input.next_appointment || null,
    created_at: new Date().toISOString(),
  };
  visits.push(visit);

  // Automatically generate an invoice for the visit
  let amount = 1500;
  const tLower = (input.treatment || "").toLowerCase();
  if (tLower.includes("root canal")) amount = 8500;
  else if (tLower.includes("cleaning") || tLower.includes("scaling")) amount = 1800;
  else if (tLower.includes("extraction")) amount = 3500;
  else if (tLower.includes("filling")) amount = 2200;
  else if (tLower.includes("veneer")) amount = 24000;
  else if (tLower.includes("whitening")) amount = 6000;
  else if (tLower.includes("implant")) amount = 35000;
  else if (tLower.includes("braces")) amount = 45000;

  invoices.push({
    id: invoices.length + 1,
    patient_id: input.patient_id,
    patient_name: pName,
    date: input.visit_date,
    treatment: input.treatment || "Clinic Consultation",
    amount,
    paid_amount: amount,
    status: "Paid",
  });

  return visit;
}

// Appointment DB Functions
export async function listAppointments(queryDate?: string): Promise<Appointment[]> {
  init();
  if (queryDate) {
    return appointments
      .filter((a) => a.date === queryDate)
      .sort((a, b) => a.time.localeCompare(b.time));
  }
  return appointments.sort((a, b) => b.date.localeCompare(a.date) || a.time.localeCompare(b.time));
}

export async function createAppointment(input: {
  patient_id: number;
  patient_name: string;
  date: string;
  time: string;
  doctor: string;
  reason: string;
  status: "Scheduled" | "Completed" | "Cancelled";
}): Promise<Appointment> {
  init();
  const id = appointments.length + 1;
  const app: Appointment = {
    id,
    ...input,
  };
  appointments.push(app);
  return app;
}

export async function updateAppointmentStatus(
  id: number,
  status: "Scheduled" | "Completed" | "Cancelled"
): Promise<void> {
  init();
  const app = appointments.find((a) => a.id === id);
  if (app) {
    app.status = status;
  }
}

// Invoices DB Functions
export async function listInvoices(patientId?: number): Promise<Invoice[]> {
  init();
  if (patientId) {
    return invoices
      .filter((inv) => inv.patient_id === patientId)
      .sort((a, b) => b.date.localeCompare(a.date));
  }
  return invoices.sort((a, b) => b.date.localeCompare(a.date));
}

export async function createInvoice(input: {
  patient_id: number;
  patient_name: string;
  date: string;
  treatment: string;
  amount: number;
  paid_amount: number;
  status: "Paid" | "Unpaid" | "Partially Paid";
}): Promise<Invoice> {
  init();
  const id = invoices.length + 1;
  const inv: Invoice = {
    id,
    ...input,
  };
  invoices.push(inv);
  return inv;
}

export async function updateInvoicePayment(
  id: number,
  paidAmount: number,
  status: "Paid" | "Unpaid" | "Partially Paid"
): Promise<void> {
  init();
  const inv = invoices.find((i) => i.id === id);
  if (inv) {
    inv.paid_amount = paidAmount;
    inv.status = status;
  }
}

// Analytics and Dashboard statistics
export async function getDashboardStats() {
  init();
  const todayStr = new Date().toISOString().slice(0, 10);
  const appointmentsToday = appointments.filter((a) => a.date === todayStr && a.status === "Scheduled").length;
  
  // Total Patients
  const totalPatients = patients.length;

  // Monthly Earnings (Sum of paid amounts for invoices in this current month)
  const currentMonth = new Date().toISOString().slice(0, 7); // YYYY-MM
  const monthlyEarnings = invoices
    .filter((inv) => inv.date.startsWith(currentMonth))
    .reduce((sum, inv) => sum + inv.paid_amount, 0);

  // Active Medical Alerts
  const activeAlerts = patients.filter((p) => p.allergies?.trim() || p.medical_conditions?.trim()).length;

  return {
    totalPatients,
    appointmentsToday,
    monthlyEarnings: monthlyEarnings || 48250, // default seed fallback if no invoices yet
    activeAlerts,
  };
}
