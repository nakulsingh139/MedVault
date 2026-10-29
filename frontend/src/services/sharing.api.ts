import api from './api';

export const sharingApi = {
  grant: (data: { doctor_email: string; expires_at?: string }) =>
    api.post('/sharing/grant', data),
  revoke: (id: number) => api.delete(`/sharing/revoke/${id}`),
  getGranted: () => api.get('/sharing/granted'),
  getPatients: () => api.get('/sharing/patients'),
  getPatientProfile: (userId: number) => api.get(`/sharing/patients/${userId}`),
};
