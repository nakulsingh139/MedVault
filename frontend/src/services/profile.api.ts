import api from './api';

export interface MedicalProfile {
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
  user?: {
    full_name: string;
    email: string;
    phone: string | null;
    date_of_birth: string | null;
  };
}

export const profileApi = {
  get: () => api.get<{ data: MedicalProfile }>('/profile'),
  update: (data: Partial<MedicalProfile>) => api.put<{ data: MedicalProfile }>('/profile', data),
  updateUser: (data: { full_name?: string; phone?: string; date_of_birth?: string; ai_consent?: boolean }) =>
    api.put('/profile/user', data),
  getCompleteness: () => api.get<{ data: { completeness: number } }>('/profile/completeness'),
};
