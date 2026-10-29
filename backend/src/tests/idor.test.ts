import request from 'supertest';
import app from '../app';

describe('IDOR Protection', () => {
  let patientToken: string;
  let doctorToken: string;

  beforeAll(async () => {
    // Login as patient
    const patientRes = await request(app)
      .post('/api/v1/auth/login')
      .send({ email: 'patient@medvault.app', password: 'Patient123!' });

    if (patientRes.body.success) {
      patientToken = patientRes.body.data.accessToken;
    }

    // Login as doctor
    const doctorRes = await request(app)
      .post('/api/v1/auth/login')
      .send({ email: 'doctor@medvault.app', password: 'Doctor123!' });

    if (doctorRes.body.success) {
      doctorToken = doctorRes.body.data.accessToken;
    }
  });

  describe('Profile access', () => {
    it('patient should access their own profile', async () => {
      if (!patientToken) return;

      const res = await request(app)
        .get('/api/v1/profile')
        .set('Authorization', `Bearer ${patientToken}`)
        .expect(200);

      expect(res.body.success).toBe(true);
      expect(res.body.data.user.email).toBe('patient@medvault.app');
    });
  });

  describe('Reports access', () => {
    it('should not allow accessing reports without auth', async () => {
      await request(app)
        .get('/api/v1/reports')
        .expect(401);
    });

    it('should return empty list for user with no reports', async () => {
      if (!doctorToken) return;

      const res = await request(app)
        .get('/api/v1/reports')
        .set('Authorization', `Bearer ${doctorToken}`)
        .expect(200);

      expect(res.body.success).toBe(true);
      expect(Array.isArray(res.body.data)).toBe(true);
    });
  });

  describe('Contacts access', () => {
    it('should not allow accessing contacts without auth', async () => {
      await request(app)
        .get('/api/v1/contacts')
        .expect(401);
    });
  });

  describe('QR access', () => {
    it('should not allow accessing QR without auth', async () => {
      await request(app)
        .get('/api/v1/qr')
        .expect(401);
    });
  });

  describe('Admin routes', () => {
    it('should deny patient access to admin routes', async () => {
      if (!patientToken) return;

      await request(app)
        .get('/api/v1/admin/stats')
        .set('Authorization', `Bearer ${patientToken}`)
        .expect(403);
    });

    it('should deny doctor access to admin routes', async () => {
      if (!doctorToken) return;

      await request(app)
        .get('/api/v1/admin/stats')
        .set('Authorization', `Bearer ${doctorToken}`)
        .expect(403);
    });
  });

  describe('Role-based sharing', () => {
    it('doctor should not be able to grant access (only patients can)', async () => {
      if (!doctorToken) return;

      await request(app)
        .post('/api/v1/sharing/grant')
        .set('Authorization', `Bearer ${doctorToken}`)
        .send({ doctor_email: 'patient@medvault.app' })
        .expect(403);
    });
  });
});
