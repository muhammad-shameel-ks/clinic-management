export interface Patient {
  id: number;
  patient_no: string;
  name: string;
  phone: string;
  age: number | null;
  allergies: string | null;
  medical_conditions: string | null;
  created_at: string;
}

export interface Visit {
  id: number;
  patient_id: number;
  visit_date: string;
  complaint: string | null;
  treatment: string | null;
  remarks: string | null;
  next_appointment: string | null;
  created_at: string;
}

export interface Appointment {
  id: number;
  patient_id: number;
  patient_name: string;
  date: string; // YYYY-MM-DD
  time: string; // HH:MM
  doctor: string;
  reason: string;
  status: "Scheduled" | "Completed" | "Cancelled";
}

export interface Invoice {
  id: number;
  patient_id: number;
  patient_name: string;
  date: string; // YYYY-MM-DD
  treatment: string;
  amount: number;
  paid_amount: number;
  status: "Paid" | "Unpaid" | "Partially Paid";
}

export function hasAlerts(p: Pick<Patient, "allergies" | "medical_conditions">): boolean {
  return !!(p.allergies?.trim() || p.medical_conditions?.trim());
}

export function formatDate(iso: string): string {
  if (!iso) return "";
  const d = new Date(iso + (iso.length === 10 ? "T00:00:00" : ""));
  if (isNaN(d.getTime())) return iso;
  return d.toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" });
}

export function formatCurrency(amount: number): string {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(amount);
}
