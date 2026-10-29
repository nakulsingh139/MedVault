import api from './api';

export interface QRData {
  id: number;
  qr_token: string;
  is_active: boolean;
  created_at: string;
  regenerated_at: string | null;
  qr_image?: string;
  emergency_url?: string;
}

export const qrApi = {
  get: () => api.get<{ data: QRData }>('/qr'),
  download: () => api.get('/qr/download', { responseType: 'blob' }),
  regenerate: () => api.post<{ data: QRData }>('/qr/regenerate'),
  toggle: (is_active: boolean) => api.patch<{ data: QRData }>('/qr/toggle', { is_active }),
};
