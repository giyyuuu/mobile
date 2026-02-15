import { Patient, Appointment, Treatment } from '@/types/clinic';

function getItem<T>(key: string, fallback: T[]): T[] {
  try {
    const data = localStorage.getItem(key);
    return data ? JSON.parse(data) : fallback;
  } catch { return fallback; }
}

function setItem<T>(key: string, data: T[]) {
  localStorage.setItem(key, JSON.stringify(data));
}

function generateId() {
  return Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
}

// Patients
export function getPatients(): Patient[] { return getItem<Patient>('leorio_patients', []); }
export function getPatient(id: string): Patient | undefined { return getPatients().find(p => p.id === id); }
export function addPatient(p: Omit<Patient, 'id' | 'createdAt'>): Patient {
  const patient: Patient = { ...p, id: generateId(), createdAt: new Date().toISOString() };
  setItem('leorio_patients', [...getPatients(), patient]);
  return patient;
}
export function updatePatient(id: string, data: Partial<Patient>) {
  setItem('leorio_patients', getPatients().map(p => p.id === id ? { ...p, ...data } : p));
}
export function deletePatient(id: string) {
  setItem('leorio_patients', getPatients().filter(p => p.id !== id));
  setItem('leorio_appointments', getAppointments().filter(a => a.patientId !== id));
  setItem('leorio_treatments', getTreatments().filter(t => t.patientId !== id));
}

// Appointments
export function getAppointments(): Appointment[] { return getItem<Appointment>('leorio_appointments', []); }
export function addAppointment(a: Omit<Appointment, 'id' | 'createdAt'>): Appointment {
  const appt: Appointment = { ...a, id: generateId(), createdAt: new Date().toISOString() };
  setItem('leorio_appointments', [...getAppointments(), appt]);
  return appt;
}
export function updateAppointment(id: string, data: Partial<Appointment>) {
  setItem('leorio_appointments', getAppointments().map(a => a.id === id ? { ...a, ...data } : a));
}
export function deleteAppointment(id: string) {
  setItem('leorio_appointments', getAppointments().filter(a => a.id !== id));
}

// Treatments
export function getTreatments(): Treatment[] { return getItem<Treatment>('leorio_treatments', []); }
export function addTreatment(t: Omit<Treatment, 'id' | 'createdAt'>): Treatment {
  const treatment: Treatment = { ...t, id: generateId(), createdAt: new Date().toISOString() };
  setItem('leorio_treatments', [...getTreatments(), treatment]);
  return treatment;
}
export function updateTreatment(id: string, data: Partial<Treatment>) {
  setItem('leorio_treatments', getTreatments().map(t => t.id === id ? { ...t, ...data } : t));
}
export function deleteTreatment(id: string) {
  setItem('leorio_treatments', getTreatments().filter(t => t.id !== id));
}
