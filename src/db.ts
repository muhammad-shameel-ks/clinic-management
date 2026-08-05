import * as tauriDb from "./db-tauri";
import * as browserDb from "./db-browser";
import type { Patient, Visit, Appointment, Invoice } from "./types";

const isTauri =
  typeof window !== "undefined" && "__TAURI_INTERNALS__" in window;

const impl = isTauri ? tauriDb : browserDb;

export const searchPatients: (query: string) => Promise<Patient[]> =
  impl.searchPatients;

export const getPatient: (id: number) => Promise<Patient | null> =
  impl.getPatient;

export const listVisits: (patientId: number) => Promise<Visit[]> =
  impl.listVisits;

export const createPatient: (input: {
  name: string;
  phone: string;
  age: number | null;
  allergies: string;
  medical_conditions: string;
}) => Promise<Patient> = impl.createPatient;

export const createVisit: (input: {
  patient_id: number;
  visit_date: string;
  complaint: string;
  treatment: string;
  remarks: string;
  next_appointment: string | null;
}) => Promise<Visit> = impl.createVisit;

// New functions
export const listAppointments: (queryDate?: string) => Promise<Appointment[]> =
  impl.listAppointments;

export const createAppointment: (input: {
  patient_id: number;
  patient_name: string;
  date: string;
  time: string;
  doctor: string;
  reason: string;
  status: "Scheduled" | "Completed" | "Cancelled";
}) => Promise<Appointment> = impl.createAppointment;

export const updateAppointmentStatus: (
  id: number,
  status: "Scheduled" | "Completed" | "Cancelled"
) => Promise<void> = impl.updateAppointmentStatus;

export const listInvoices: (patientId?: number) => Promise<Invoice[]> =
  impl.listInvoices;

export const createInvoice: (input: {
  patient_id: number;
  patient_name: string;
  date: string;
  treatment: string;
  amount: number;
  paid_amount: number;
  status: "Paid" | "Unpaid" | "Partially Paid";
}) => Promise<Invoice> = impl.createInvoice;

export const updateInvoicePayment: (
  id: number,
  paidAmount: number,
  status: "Paid" | "Unpaid" | "Partially Paid"
) => Promise<void> = impl.updateInvoicePayment;

export const getDashboardStats: () => Promise<{
  totalPatients: number;
  appointmentsToday: number;
  monthlyEarnings: number;
  activeAlerts: number;
}> = impl.getDashboardStats;
