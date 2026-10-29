import api from './api';

export interface User {
  id: number;
  full_name: string;
  email: string;
  phone: string | null;
  date_of_birth: string | null;
  role: 'patient' | 'doctor' | 'admin';
  ai_consent: boolean;
  created_at?: string;
}

export interface AuthResponse {
  user: User;
  accessToken: string;
}

export const authApi = {
  register: (data: {
    full_name: string;
    email: string;
    password: string;
    phone?: string;
    date_of_birth?: string;
    role?: string;
  }) => api.post<{ data: AuthResponse }>('/auth/register', data),

  login: (data: { email: string; password: string }) =>
    api.post<{ data: AuthResponse }>('/auth/login', data),

  logout: () => api.post('/auth/logout'),

  getMe: () => api.get<{ data: User }>('/auth/me'),

  changePassword: (data: { current_password: string; new_password: string }) =>
    api.post('/auth/change-password', data),

  forgotPassword: (email: string) =>
    api.post('/auth/forgot-password', { email }),

  resetPassword: (token: string, new_password: string) =>
    api.post('/auth/reset-password', { token, new_password }),
};
