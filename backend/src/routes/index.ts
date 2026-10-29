import { Router } from 'express';
import authRoutes from './auth.routes';
import profileRoutes from './profile.routes';
import reportsRoutes from './reports.routes';
import contactsRoutes from './contacts.routes';
import qrRoutes from './qr.routes';
import emergencyRoutes from './emergency.routes';
import accessLogRoutes from './accessLog.routes';
import sharingRoutes from './sharing.routes';
import adminRoutes from './admin.routes';
import aiRoutes from './ai.routes';

const router = Router();

router.get('/', (_req, res) => {
  res.json({
    name: 'MedVault API',
    version: '1.0.0',
    docs: '/api/v1/docs',
    endpoints: {
      auth: '/api/v1/auth',
      profile: '/api/v1/profile',
      reports: '/api/v1/reports',
      contacts: '/api/v1/contacts',
      qr: '/api/v1/qr',
      emergency: '/api/v1/emergency/:token',
      accessLogs: '/api/v1/access-logs',
      sharing: '/api/v1/sharing',
      admin: '/api/v1/admin',
      ai: '/api/v1/ai',
    },
  });
});

router.use('/auth', authRoutes);
router.use('/profile', profileRoutes);
router.use('/reports', reportsRoutes);
router.use('/contacts', contactsRoutes);
router.use('/qr', qrRoutes);
router.use('/emergency', emergencyRoutes);
router.use('/access-logs', accessLogRoutes);
router.use('/sharing', sharingRoutes);
router.use('/admin', adminRoutes);
router.use('/ai', aiRoutes);

// Simple Swagger-like docs
router.get('/docs', (_req, res) => {
  res.json(getOpenAPISpec());
});

function getOpenAPISpec() {
  return {
    openapi: '3.0.3',
    info: {
      title: 'MedVault API',
      version: '1.0.0',
      description: 'Centralized digital medical records platform with QR-based emergency access',
    },
    servers: [{ url: '/api/v1' }],
    components: {
      securitySchemes: {
        bearerAuth: { type: 'http', scheme: 'bearer', bearerFormat: 'JWT' },
      },
    },
    paths: {
      '/auth/register': { post: { tags: ['Auth'], summary: 'Register new user', requestBody: { content: { 'application/json': { schema: { type: 'object', properties: { full_name: { type: 'string' }, email: { type: 'string' }, password: { type: 'string' }, phone: { type: 'string' }, date_of_birth: { type: 'string' }, role: { type: 'string', enum: ['patient', 'doctor'] } } } } } } } },
      '/auth/login': { post: { tags: ['Auth'], summary: 'Login', requestBody: { content: { 'application/json': { schema: { type: 'object', properties: { email: { type: 'string' }, password: { type: 'string' } } } } } } } },
      '/auth/logout': { post: { tags: ['Auth'], summary: 'Logout' } },
      '/auth/refresh': { post: { tags: ['Auth'], summary: 'Refresh token (uses httpOnly cookie)' } },
      '/auth/me': { get: { tags: ['Auth'], summary: 'Get current user', security: [{ bearerAuth: [] }] } },
      '/auth/change-password': { post: { tags: ['Auth'], summary: 'Change password', security: [{ bearerAuth: [] }] } },
      '/auth/forgot-password': { post: { tags: ['Auth'], summary: 'Request password reset' } },
      '/auth/reset-password': { post: { tags: ['Auth'], summary: 'Reset password with token' } },
      '/profile': { get: { tags: ['Profile'], summary: 'Get medical profile', security: [{ bearerAuth: [] }] }, put: { tags: ['Profile'], summary: 'Update medical profile', security: [{ bearerAuth: [] }] } },
      '/profile/completeness': { get: { tags: ['Profile'], summary: 'Profile completeness %', security: [{ bearerAuth: [] }] } },
      '/reports': { get: { tags: ['Reports'], summary: 'List reports', security: [{ bearerAuth: [] }] }, post: { tags: ['Reports'], summary: 'Upload report (multipart)', security: [{ bearerAuth: [] }] } },
      '/reports/{id}': { get: { tags: ['Reports'], summary: 'Get report', security: [{ bearerAuth: [] }] }, put: { tags: ['Reports'], summary: 'Update report', security: [{ bearerAuth: [] }] }, delete: { tags: ['Reports'], summary: 'Delete report', security: [{ bearerAuth: [] }] } },
      '/reports/{id}/download': { get: { tags: ['Reports'], summary: 'Download report file', security: [{ bearerAuth: [] }] } },
      '/contacts': { get: { tags: ['Contacts'], summary: 'List emergency contacts', security: [{ bearerAuth: [] }] }, post: { tags: ['Contacts'], summary: 'Create contact', security: [{ bearerAuth: [] }] } },
      '/contacts/{id}': { put: { tags: ['Contacts'], summary: 'Update contact', security: [{ bearerAuth: [] }] }, delete: { tags: ['Contacts'], summary: 'Delete contact', security: [{ bearerAuth: [] }] } },
      '/qr': { get: { tags: ['QR'], summary: 'Get QR code', security: [{ bearerAuth: [] }] } },
      '/qr/download': { get: { tags: ['QR'], summary: 'Download QR PNG', security: [{ bearerAuth: [] }] } },
      '/qr/regenerate': { post: { tags: ['QR'], summary: 'Regenerate QR token', security: [{ bearerAuth: [] }] } },
      '/qr/toggle': { patch: { tags: ['QR'], summary: 'Activate/deactivate QR', security: [{ bearerAuth: [] }] } },
      '/emergency/{token}': { get: { tags: ['Emergency'], summary: 'PUBLIC: Get emergency data by QR token', parameters: [{ name: 'token', in: 'path', required: true, schema: { type: 'string' } }] } },
      '/access-logs': { get: { tags: ['Access Logs'], summary: 'Get access logs', security: [{ bearerAuth: [] }] } },
      '/sharing/grant': { post: { tags: ['Sharing'], summary: 'Grant doctor access (patient)', security: [{ bearerAuth: [] }] } },
      '/sharing/revoke/{id}': { delete: { tags: ['Sharing'], summary: 'Revoke doctor access', security: [{ bearerAuth: [] }] } },
      '/sharing/granted': { get: { tags: ['Sharing'], summary: 'List granted access', security: [{ bearerAuth: [] }] } },
      '/sharing/patients': { get: { tags: ['Sharing'], summary: 'Doctor: list shared patients', security: [{ bearerAuth: [] }] } },
      '/sharing/patients/{userId}': { get: { tags: ['Sharing'], summary: 'Doctor: view patient profile', security: [{ bearerAuth: [] }] } },
      '/admin/stats': { get: { tags: ['Admin'], summary: 'System stats', security: [{ bearerAuth: [] }] } },
      '/admin/users': { get: { tags: ['Admin'], summary: 'List users', security: [{ bearerAuth: [] }] } },
      '/admin/users/{id}/toggle': { patch: { tags: ['Admin'], summary: 'Activate/deactivate user', security: [{ bearerAuth: [] }] } },
      '/ai/summarize': { post: { tags: ['AI'], summary: 'Summarize report', security: [{ bearerAuth: [] }] } },
      '/ai/autofill': { post: { tags: ['AI'], summary: 'Auto-fill from document', security: [{ bearerAuth: [] }] } },
      '/ai/drug-check': { post: { tags: ['AI'], summary: 'Drug-allergy conflict check', security: [{ bearerAuth: [] }] } },
      '/ai/translate': { post: { tags: ['AI'], summary: 'Translate emergency card', security: [{ bearerAuth: [] }] } },
      '/ai/chat': { post: { tags: ['AI'], summary: 'Health assistant chat', security: [{ bearerAuth: [] }] } },
      '/ai/consent': { patch: { tags: ['AI'], summary: 'Update AI consent', security: [{ bearerAuth: [] }] } },
    },
  };
}

export default router;
