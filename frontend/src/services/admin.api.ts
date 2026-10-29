import api from './api';

export const adminApi = {
  getStats: () => api.get('/admin/stats'),
  getUsers: (params?: { page?: number; limit?: number; search?: string }) =>
    api.get('/admin/users', { params }),
  toggleUser: (id: number, is_active: boolean) =>
    api.patch(`/admin/users/${id}/toggle`, { is_active }),
  getActivity: (limit?: number) =>
    api.get('/admin/activity', { params: { limit } }),
};
