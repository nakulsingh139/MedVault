import request from 'supertest';
import app from '../app';
import { query } from '../config/database';

describe('Emergency API', () => {
  let validToken: string;

  beforeAll(async () => {
    // Get a valid QR token from the seed data
    const result = await query(
      "SELECT qr_token FROM qr_codes WHERE is_active = true LIMIT 1"
    );
    if (result.rows.length > 0) {
      validToken = result.rows[0].qr_token;
    }
  });

  describe('GET /api/v1/emergency/:token', () => {
    it('should return emergency data for valid token', async () => {
      if (!validToken) {
        console.warn('Skipping: no seed data available');
        return;
      }

      const res = await request(app)
        .get(`/api/v1/emergency/${validToken}`)
        .expect(200);

      expect(res.body.success).toBe(true);
      expect(res.body.data).toHaveProperty('full_name');
      expect(res.body.data).toHaveProperty('blood_group');
      expect(res.body.data).toHaveProperty('allergies');
      expect(res.body.data).toHaveProperty('emergency_contacts');

      // Should NOT contain sensitive fields
      expect(res.body.data).not.toHaveProperty('password_hash');
      expect(res.body.data).not.toHaveProperty('email');
      expect(res.body.data).not.toHaveProperty('notes');
    });

    it('should return 404 for invalid token', async () => {
      const res = await request(app)
        .get('/api/v1/emergency/0000000000000000000000000000000000000000000000000000000000000000')
        .expect(404);

      expect(res.body.success).toBe(false);
      // Should be generic "Not found", not "QR code not found" or similar
      expect(res.body.message).toBe('Not found');
    });

    it('should return 404 for malformed token', async () => {
      const res = await request(app)
        .get('/api/v1/emergency/short')
        .expect(404);

      expect(res.body.success).toBe(false);
    });

    it('should return 404 for token with invalid characters', async () => {
      const res = await request(app)
        .get('/api/v1/emergency/INVALID-TOKEN-WITH-DASHES-AND-UPPERCASE-LETTERS-HERE')
        .expect(404);

      expect(res.body.success).toBe(false);
    });
  });
});
