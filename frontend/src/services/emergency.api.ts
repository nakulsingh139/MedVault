import api from './api';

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

export const emergencyApi = {
  getByToken: (token: string) =>
    api.get<{ data: EmergencyData }>(`/emergency/${token}`),
};
