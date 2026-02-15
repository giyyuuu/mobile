export interface Patient {
  id: string;
  fullName: string;
  age: number;
  gender: 'male' | 'female' | 'other';
  phone: string;
  address: string;
  medicalHistory: string;
  createdAt: string;
}

export interface Appointment {
  id: string;
  patientId: string;
  date: string;
  time: string;
  reason: string;
  status: 'scheduled' | 'completed' | 'cancelled';
  createdAt: string;
}

export interface Treatment {
  id: string;
  patientId: string;
  diagnosis: string;
  prescription: string;
  notes: string;
  followUpDate: string;
  status: 'ongoing' | 'completed';
  createdAt: string;
}
