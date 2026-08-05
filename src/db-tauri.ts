import Database from "@tauri-apps/plugin-sql";
import type { Patient, Visit, Appointment, Invoice } from "./types";
import { iso, SEED } from "./seed";

let db: Database | null = null;

export const DOCTORS = [
  { name: "Dr. Priya Nair", specialty: "General Dentist / Pedodontist" },
  { name: "Dr. Alexander Park", specialty: "Periodontist / Endodontist" },
  { name: "Dr. Sophia Chen", specialty: "Orthodontist" }
];

export async function getDb(): Promise<Database> {
  if (db) return db;
  const database = await Database.load("sqlite:clinic.db");
  
  // Make sure tables exist
  await database.execute(`
    CREATE TABLE IF NOT EXISTS appointments (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      patient_id INTEGER NOT NULL REFERENCES patients(id) ON DELETE CASCADE,
      patient_name TEXT NOT NULL,
      date TEXT NOT NULL,
      time TEXT NOT NULL,
      doctor TEXT NOT NULL,
      reason TEXT,
      status TEXT NOT NULL
    )
  `);

  await database.execute(`
    CREATE TABLE IF NOT EXISTS invoices (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      patient_id INTEGER NOT NULL REFERENCES patients(id) ON DELETE CASCADE,
      patient_name TEXT NOT NULL,
      date TEXT NOT NULL,
      treatment TEXT NOT NULL,
      amount REAL NOT NULL,
      paid_amount REAL NOT NULL,
      status TEXT NOT NULL
    )
  `);

  const row = (await database.select<{ c: number }[]>(
    "SELECT COUNT(*) AS c FROM patients"
  ))[0];
  
  if (row.c === 0) {
    await seed(database);
  }
  
  db = database;
  return db;
}

async function seed(database: Database): Promise<void> {
  const todayStr = new Date().toISOString().slice(0, 10);
  
  for (const p of SEED) {
    const patientNo = `PT-${p.no}`;
    const r = await database.execute(
      `INSERT INTO patients (patient_no, name, phone, age, allergies, medical_conditions, created_at)
       VALUES ($1, $2, $3, $4, $5, $6, $7)`,
      [
        patientNo,
        p.name,
        p.phone,
        p.age,
        p.allergies ?? null,
        p.medical ?? null,
        new Date(Date.now() - 90 * 24 * 3600 * 1000).toISOString()
      ]
    );
    const patientId = r.lastInsertId;
    if (patientId === undefined) continue;

    const count = p.visits.length;
    for (let i = 0; i < count; i++) {
      const v = p.visits[i];
      const daysAgo = (count - i) * 18 + (i === 0 ? 3 : 0);
      const visitDate = iso(daysAgo);
      
      const next = v[3]
        ? (() => {
            const d = new Date();
            const days = parseInt(v[3].slice(2), 10);
            d.setDate(d.getDate() + days);
            return d.toISOString().slice(0, 10);
          })()
        : null;

      // Add visit
      await database.execute(
        `INSERT INTO visits (patient_id, visit_date, complaint, treatment, remarks, next_appointment, created_at)
         VALUES ($1, $2, $3, $4, $5, $6, $7)`,
        [
          patientId,
          visitDate,
          v[0],
          v[1],
          v[2],
          next,
          new Date(new Date(visitDate).getTime() + 4 * 3600 * 1000).toISOString()
        ]
      );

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

      // Add invoice
      await database.execute(
        `INSERT INTO invoices (patient_id, patient_name, date, treatment, amount, paid_amount, status)
         VALUES ($1, $2, $3, $4, $5, $6, $7)`,
        [patientId, p.name, visitDate, v[1] || "Consultation & Checkup", amount, paidAmount, status]
      );

      // Add past Completed appointment
      let doc = DOCTORS[0].name;
      if (tLower.includes("root canal") || tLower.includes("implant") || tLower.includes("extraction")) {
        doc = DOCTORS[1].name;
      } else if (tLower.includes("braces") || tLower.includes("veneer")) {
        doc = DOCTORS[2].name;
      }

      await database.execute(
        `INSERT INTO appointments (patient_id, patient_name, date, time, doctor, reason, status)
         VALUES ($1, $2, $3, $4, $5, $6, $7)`,
        [patientId, p.name, visitDate, "10:30", doc, v[0].slice(0, 40), "Completed"]
      );
    }
  }

  // Add some scheduled appointments for today/future for the first few patients
  const patientsList = await database.select<Patient[]>("SELECT * FROM patients LIMIT 20");
  if (patientsList.length > 5) {
    // Today's appointments
    const todayApps = [
      { pIdx: 1, time: "09:30", doc: DOCTORS[0].name, reason: "Deep cleaning follow-up", status: "Scheduled" },
      { pIdx: 0, time: "11:00", doc: DOCTORS[1].name, reason: "Crown placement check", status: "Scheduled" },
      { pIdx: 8, time: "14:00", doc: DOCTORS[0].name, reason: "Routine checkup", status: "Completed" },
      { pIdx: 18, time: "15:30", doc: DOCTORS[2].name, reason: "Braces wire adjustment", status: "Scheduled" },
      { pIdx: 3, time: "17:00", doc: DOCTORS[1].name, reason: "Post-extraction review", status: "Cancelled" },
    ];

    for (const ta of todayApps) {
      const p = patientsList[ta.pIdx];
      if (p) {
        await database.execute(
          `INSERT INTO appointments (patient_id, patient_name, date, time, doctor, reason, status)
           VALUES ($1, $2, $3, $4, $5, $6, $7)`,
          [p.id, p.name, todayStr, ta.time, ta.doc, ta.reason, ta.status]
        );
      }
    }

    // Tomorrow's appointments
    const tomorrowStr = new Date(Date.now() + 24 * 3600 * 1000).toISOString().slice(0, 10);
    const futureApps = [
      { pIdx: 4, time: "10:00", doc: DOCTORS[0].name, reason: "Consultation - asthma safe check", status: "Scheduled" },
      { pIdx: 7, time: "11:30", doc: DOCTORS[1].name, reason: "Root canal session 2", status: "Scheduled" },
      { pIdx: 15, time: "14:30", doc: DOCTORS[1].name, reason: "Implant exposure stage 2", status: "Scheduled" },
    ];

    for (const fa of futureApps) {
      const p = patientsList[fa.pIdx];
      if (p) {
        await database.execute(
          `INSERT INTO appointments (patient_id, patient_name, date, time, doctor, reason, status)
           VALUES ($1, $2, $3, $4, $5, $6, $7)`,
          [p.id, p.name, tomorrowStr, fa.time, fa.doc, fa.reason, fa.status]
        );
      }
    }
  }
}

export async function searchPatients(query: string): Promise<Patient[]> {
  const database = await getDb();
  const q = `%${query.trim()}%`;
  return database.select<Patient[]>(
    `SELECT * FROM patients
     WHERE name LIKE $1 OR phone LIKE $1 OR patient_no LIKE $1
     ORDER BY name LIMIT 25`,
    [q]
  );
}

export async function getPatient(id: number): Promise<Patient | null> {
  const database = await getDb();
  const rows = await database.select<Patient[]>(
    "SELECT * FROM patients WHERE id = $1",
    [id]
  );
  return rows[0] ?? null;
}

export async function listVisits(patientId: number): Promise<Visit[]> {
  const database = await getDb();
  return database.select<Visit[]>(
    "SELECT * FROM visits WHERE patient_id = $1 ORDER BY visit_date DESC",
    [patientId]
  );
}

export async function createPatient(input: {
  name: string;
  phone: string;
  age: number | null;
  allergies: string;
  medical_conditions: string;
}): Promise<Patient> {
  const database = await getDb();
  const row = await database.select<{ next: number }[]>(
    "SELECT COALESCE(MAX(id), 0) + 1 AS next FROM patients"
  );
  const patientNo = `PT-${1000 + row[0].next}`;
  const r = await database.execute(
    `INSERT INTO patients (patient_no, name, phone, age, allergies, medical_conditions, created_at)
     VALUES ($1, $2, $3, $4, $5, $6, $7)`,
    [
      patientNo,
      input.name.trim(),
      input.phone.trim(),
      input.age,
      input.allergies.trim() || null,
      input.medical_conditions.trim() || null,
      new Date().toISOString()
    ]
  );
  const id = r.lastInsertId;
  if (id === undefined) throw new Error("Failed to insert patient");
  return (await getPatient(id))!;
}

export async function createVisit(input: {
  patient_id: number;
  visit_date: string;
  complaint: string;
  treatment: string;
  remarks: string;
  next_appointment: string | null;
}): Promise<Visit> {
  const database = await getDb();
  const r = await database.execute(
    `INSERT INTO visits (patient_id, visit_date, complaint, treatment, remarks, next_appointment, created_at)
     VALUES ($1, $2, $3, $4, $5, $6, $7)`,
    [
      input.patient_id,
      input.visit_date,
      input.complaint.trim() || null,
      input.treatment.trim() || null,
      input.remarks.trim() || null,
      input.next_appointment || null,
      new Date().toISOString()
    ]
  );
  
  const lastId = r.lastInsertId;
  const rows = await database.select<Visit[]>(
    "SELECT * FROM visits WHERE id = $1",
    [lastId]
  );

  // Automatically generate billing invoice in SQLite
  const patient = await getPatient(input.patient_id);
  if (patient) {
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

    await database.execute(
      `INSERT INTO invoices (patient_id, patient_name, date, treatment, amount, paid_amount, status)
       VALUES ($1, $2, $3, $4, $5, $6, $7)`,
      [input.patient_id, patient.name, input.visit_date, input.treatment || "Clinic Consultation", amount, amount, "Paid"]
    );
  }

  return rows[0];
}

// Appointment DB Functions
export async function listAppointments(queryDate?: string): Promise<Appointment[]> {
  const database = await getDb();
  if (queryDate) {
    return database.select<Appointment[]>(
      "SELECT * FROM appointments WHERE date = $1 ORDER BY time ASC",
      [queryDate]
    );
  }
  return database.select<Appointment[]>(
    "SELECT * FROM appointments ORDER BY date DESC, time ASC"
  );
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
  const database = await getDb();
  const r = await database.execute(
    `INSERT INTO appointments (patient_id, patient_name, date, time, doctor, reason, status)
     VALUES ($1, $2, $3, $4, $5, $6, $7)`,
    [input.patient_id, input.patient_name, input.date, input.time, input.doctor, input.reason, input.status]
  );
  
  const lastId = r.lastInsertId;
  const rows = await database.select<Appointment[]>(
    "SELECT * FROM appointments WHERE id = $1",
    [lastId]
  );
  return rows[0];
}

export async function updateAppointmentStatus(
  id: number,
  status: "Scheduled" | "Completed" | "Cancelled"
): Promise<void> {
  const database = await getDb();
  await database.execute(
    "UPDATE appointments SET status = $1 WHERE id = $2",
    [status, id]
  );
}

// Invoice DB Functions
export async function listInvoices(patientId?: number): Promise<Invoice[]> {
  const database = await getDb();
  if (patientId) {
    return database.select<Invoice[]>(
      "SELECT * FROM invoices WHERE patient_id = $1 ORDER BY date DESC",
      [patientId]
    );
  }
  return database.select<Invoice[]>(
    "SELECT * FROM invoices ORDER BY date DESC"
  );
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
  const database = await getDb();
  const r = await database.execute(
    `INSERT INTO invoices (patient_id, patient_name, date, treatment, amount, paid_amount, status)
     VALUES ($1, $2, $3, $4, $5, $6, $7)`,
    [input.patient_id, input.patient_name, input.date, input.treatment, input.amount, input.paid_amount, input.status]
  );
  
  const lastId = r.lastInsertId;
  const rows = await database.select<Invoice[]>(
    "SELECT * FROM invoices WHERE id = $1",
    [lastId]
  );
  return rows[0];
}

export async function updateInvoicePayment(
  id: number,
  paidAmount: number,
  status: "Paid" | "Unpaid" | "Partially Paid"
): Promise<void> {
  const database = await getDb();
  await database.execute(
    "UPDATE invoices SET paid_amount = $1, status = $2 WHERE id = $3",
    [paidAmount, status, id]
  );
}

// Analytics and Dashboard statistics
export async function getDashboardStats() {
  const database = await getDb();
  const todayStr = new Date().toISOString().slice(0, 10);
  
  // Appointments Today
  const appTodayRow = await database.select<{ c: number }[]>(
    "SELECT COUNT(*) AS c FROM appointments WHERE date = $1 AND status = 'Scheduled'",
    [todayStr]
  );
  const appointmentsToday = appTodayRow[0]?.c ?? 0;
  
  // Total Patients
  const patientsRow = await database.select<{ c: number }[]>(
    "SELECT COUNT(*) AS c FROM patients"
  );
  const totalPatients = patientsRow[0]?.c ?? 0;

  // Monthly Earnings
  const currentMonth = new Date().toISOString().slice(0, 7) + "%"; // YYYY-MM%
  const earningsRow = await database.select<{ sum: number }[]>(
    "SELECT SUM(paid_amount) AS sum FROM invoices WHERE date LIKE $1",
    [currentMonth]
  );
  const monthlyEarnings = earningsRow[0]?.sum ?? 48250;

  // Active Medical Alerts
  const alertsRow = await database.select<{ c: number }[]>(
    "SELECT COUNT(*) AS c FROM patients WHERE allergies IS NOT NULL AND allergies != '' OR medical_conditions IS NOT NULL AND medical_conditions != ''"
  );
  const activeAlerts = alertsRow[0]?.c ?? 0;

  return {
    totalPatients,
    appointmentsToday,
    monthlyEarnings,
    activeAlerts,
  };
}
