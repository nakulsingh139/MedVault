import api from './api';

export interface MedicalReport {
  id: number;
  title: string;
  report_type: string;
  lab_name: string | null;
  report_date: string | null;
  file_type: string;
  file_size: number;
  ai_summary: string | null;
  uploaded_at: string;
}

export const reportsApi = {
  list: (params?: { type?: string; search?: string; page?: number; limit?: number }) =>
    api.get<{ data: MedicalReport[]; meta: { total: number; page: number; totalPages: number } }>('/reports', { params }),

  get: (id: number) => api.get<{ data: MedicalReport }>(`/reports/${id}`),

  upload: (formData: FormData) =>
    api.post<{ data: MedicalReport }>('/reports', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    }),

  update: (id: number, data: Partial<MedicalReport>) =>
    api.put<{ data: MedicalReport }>(`/reports/${id}`, data),

  delete: (id: number) => api.delete(`/reports/${id}`),

  download: (id: number) =>
    api.get(`/reports/${id}/download`, { responseType: 'blob' }),
};
