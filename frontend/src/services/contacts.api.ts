import api from './api';

export interface EmergencyContact {
  id: number;
  name: string;
  relationship: string;
  phone: string;
  is_primary: boolean;
}

export const contactsApi = {
  list: () => api.get<{ data: EmergencyContact[] }>('/contacts'),
  create: (data: Omit<EmergencyContact, 'id'>) => api.post<{ data: EmergencyContact }>('/contacts', data),
  update: (id: number, data: Partial<EmergencyContact>) => api.put<{ data: EmergencyContact }>(`/contacts/${id}`, data),
  delete: (id: number) => api.delete(`/contacts/${id}`),
};
