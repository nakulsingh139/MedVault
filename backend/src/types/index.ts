export interface User {
  id: number;
  full_name: string;
  email: string;
  password_hash: string;
  phone: string | null;
  date_of_birth: string | null;
  role: 'patient' | 'doctor' | 'admin';
  is_active: boolean;
  ai_consent: boolean;
  created_at: Date;
  updated_at: Date;
}

export interface MedicalProfile {
  id: number;
  user_id: number;
  blood_group: string | null;
  allergies_encrypted: string | null;
  medical_conditions_encrypted: string | null;
  current_medications_encrypted: string | null;
  height: number | null;
  weight: number | null;
  organ_donor: boolean;
  notes_encrypted: string | null;
  created_at: Date;
  updated_at: Date;
}

export interface MedicalProfileDecrypted {
  id: number;
  user_id: number;
  blood_group: string | null;
  allergies: string[];
  medical_conditions: string[];
  current_medications: string[];
  height: number | null;
  weight: number | null;
  organ_donor: boolean;
  notes: string | null;
  created_at: Date;
  updated_at: Date;
}

export interface MedicalReport {
  id: number;
  profile_id: number;
  title: string;
  report_type: string;
  lab_name: string | null;
  report_date: string | null;
  file_path: string;
  file_type: string;
  file_size: number;
  ai_summary: string | null;
  uploaded_at: Date;
}

export interface EmergencyContact {
  id: number;
  profile_id: number;
  name: string;
  relationship: string;
  phone: string;
  is_primary: boolean;
}

export interface QRCode {
  id: number;
  profile_id: number;
  qr_token: string;
  is_active: boolean;
  created_at: Date;
  regenerated_at: Date | null;
}

export interface AccessLog {
  id: number;
  profile_id: number;
  accessed_by_user_id: number | null;
  access_type: 'emergency_scan' | 'authenticated_full' | 'denied';
  ip_address: string | null;
  user_agent: string | null;
  created_at: Date;
}

export interface DoctorAccess {
  id: number;
  profile_id: number;
  doctor_user_id: number;
  granted_by_user_id: number;
  expires_at: Date | null;
  is_revoked: boolean;
  created_at: Date;
  updated_at: Date;
}

export interface PasswordResetToken {
  id: number;
  user_id: number;
  token: string;
  expires_at: Date;
  used: boolean;
  created_at: Date;
}

export interface TokenPayload {
  userId: number;
  email: string;
  role: 'patient' | 'doctor' | 'admin';
}

export interface EmergencyData {
  full_name: string;
  age: number | null;
  blood_group: string | null;
  allergies: string[];
  medical_conditions: string[];
  current_medications: string[];
  organ_donor: boolean;
  emergency_contacts: {
    name: string;
    relationship: string;
    phone: string;
    is_primary: boolean;
  }[];
}
