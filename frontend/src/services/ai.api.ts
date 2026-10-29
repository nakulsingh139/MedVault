import api from './api';

// AI calls can take longer than normal API calls
const AI_TIMEOUT = 90000;

export const aiApi = {
  summarize: (formData: FormData) =>
    api.post('/ai/summarize', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
      timeout: 120000,
    }),
  autoFill: (formData: FormData) =>
    api.post('/ai/autofill', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
      timeout: 120000,
    }),
  drugCheck: (data: { medication: string; existing_medications: string[]; allergies: string[] }) =>
    api.post('/ai/drug-check', data, { timeout: AI_TIMEOUT }),
  translate: (data: { data: Record<string, unknown>; target_language: string }) =>
    api.post('/ai/translate', data, { timeout: AI_TIMEOUT }),
  chat: (message: string) => api.post('/ai/chat', { message }, { timeout: AI_TIMEOUT }),
  updateConsent: (ai_consent: boolean) => api.patch('/ai/consent', { ai_consent }),
};