import api from './api';

export interface AccessLogEntry {
  id: number;
  access_type: string;
  ip_address: string | null;
  user_agent: string | null;
  created_at: string;
  accessed_by_name: string | null;
  accessed_by_email: string | null;
}

export const accessLogApi = {
  list: (params?: { access_type?: string; page?: number; limit?: number }) =>
    api.get<{ data: AccessLogEntry[]; meta: { total: number; totalPages: number } }>('/access-logs', { params }),
};
