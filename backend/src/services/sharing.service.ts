import { query } from '../config/database';
import { AppError } from '../middleware/errorHandler';
import { GrantAccessInput } from '../validators/sharing.validator';
import { notificationService } from './notification.service';

export class SharingService {
  private async getProfileIdForUser(userId: number): Promise<number> {
    const result = await query(
      'SELECT id FROM medical_profiles WHERE user_id = $1',
      [userId]
    );
    if (result.rows.length === 0) {
      throw new AppError('Medical profile not found', 404);
    }
    return result.rows[0].id;
  }

  async grantAccess(patientUserId: number, input: GrantAccessInput) {
    const profileId = await this.getProfileIdForUser(patientUserId);

    // Find doctor by email
    const doctorResult = await query(
      "SELECT id, full_name, email, role FROM users WHERE email = $1 AND role = 'doctor' AND is_active = true",
      [input.doctor_email]
    );

    if (doctorResult.rows.length === 0) {
      throw new AppError('No active doctor found with this email', 404);
    }

    const doctor = doctorResult.rows[0];

    if (doctor.id === patientUserId) {
      throw new AppError('You cannot grant access to yourself', 400);
    }

    // Check if access already exists
    const existing = await query(
      'SELECT id, is_revoked FROM doctor_access WHERE profile_id = $1 AND doctor_user_id = $2',
      [profileId, doctor.id]
    );

    if (existing.rows.length > 0) {
      if (!existing.rows[0].is_revoked) {
        throw new AppError('This doctor already has access', 409);
      }
      // Re-grant if previously revoked
      const expiresAt = input.expires_at ? new Date(input.expires_at) : null;
      await query(
        `UPDATE doctor_access
         SET is_revoked = false, expires_at = $1, updated_at = NOW()
         WHERE id = $2`,
        [expiresAt, existing.rows[0].id]
      );
    } else {
      const expiresAt = input.expires_at ? new Date(input.expires_at) : null;
      await query(
        `INSERT INTO doctor_access (profile_id, doctor_user_id, granted_by_user_id, expires_at)
         VALUES ($1, $2, $3, $4)`,
        [profileId, doctor.id, patientUserId, expiresAt]
      );
    }

    // Notify doctor
    const patientResult = await query('SELECT full_name FROM users WHERE id = $1', [patientUserId]);
    await notificationService.sendNotification({
      type: 'access_granted',
      recipient: { name: doctor.full_name, email: doctor.email },
      data: {
        patient_name: patientResult.rows[0]?.full_name,
        message: `${patientResult.rows[0]?.full_name} has shared their medical records with you.`,
      },
    });

    return { message: `Access granted to ${doctor.full_name}` };
  }

  async revokeAccess(patientUserId: number, accessId: number) {
    const profileId = await this.getProfileIdForUser(patientUserId);

    const result = await query(
      `UPDATE doctor_access
       SET is_revoked = true, updated_at = NOW()
       WHERE id = $1 AND profile_id = $2 AND is_revoked = false
       RETURNING id, doctor_user_id`,
      [accessId, profileId]
    );

    if (result.rows.length === 0) {
      throw new AppError('Access record not found or already revoked', 404);
    }

    return { message: 'Access revoked successfully' };
  }

  async getGrantedAccess(patientUserId: number) {
    const profileId = await this.getProfileIdForUser(patientUserId);

    const result = await query(
      `SELECT da.id, da.expires_at, da.is_revoked, da.created_at, da.updated_at,
              u.id as doctor_id, u.full_name as doctor_name, u.email as doctor_email
       FROM doctor_access da
       JOIN users u ON u.id = da.doctor_user_id
       WHERE da.profile_id = $1
       ORDER BY da.created_at DESC`,
      [profileId]
    );

    return result.rows;
  }

  async getDoctorPatients(doctorUserId: number) {
    const result = await query(
      `SELECT da.id as access_id, da.expires_at, da.is_revoked, da.created_at,
              u.id as patient_id, u.full_name as patient_name, u.email as patient_email,
              mp.blood_group
       FROM doctor_access da
       JOIN medical_profiles mp ON mp.id = da.profile_id
       JOIN users u ON u.id = mp.user_id
       WHERE da.doctor_user_id = $1 AND da.is_revoked = false
         AND (da.expires_at IS NULL OR da.expires_at > NOW())
       ORDER BY da.created_at DESC`,
      [doctorUserId]
    );

    return result.rows;
  }

  async checkDoctorAccess(doctorUserId: number, patientProfileId: number): Promise<boolean> {
    const result = await query(
      `SELECT id FROM doctor_access
       WHERE doctor_user_id = $1 AND profile_id = $2 AND is_revoked = false
         AND (expires_at IS NULL OR expires_at > NOW())`,
      [doctorUserId, patientProfileId]
    );
    return result.rows.length > 0;
  }

  async getPatientFullProfileForDoctor(doctorUserId: number, patientUserId: number) {
    // Get patient's profile ID
    const profileResult = await query(
      'SELECT id FROM medical_profiles WHERE user_id = $1',
      [patientUserId]
    );

    if (profileResult.rows.length === 0) {
      throw new AppError('Patient profile not found', 404);
    }

    const profileId = profileResult.rows[0].id;

    // Check access
    const hasAccess = await this.checkDoctorAccess(doctorUserId, profileId);
    if (!hasAccess) {
      throw new AppError('You do not have access to this patient\'s records', 403);
    }

    // Get full profile (decrypted)
    const { decrypt } = await import('../utils/encryption');

    const profileData = await query(
      `SELECT mp.*, u.full_name, u.email, u.phone, u.date_of_birth
       FROM medical_profiles mp
       JOIN users u ON u.id = mp.user_id
       WHERE mp.user_id = $1`,
      [patientUserId]
    );

    if (profileData.rows.length === 0) {
      throw new AppError('Profile not found', 404);
    }

    const row = profileData.rows[0];

    const safeDecryptJSON = (enc: string | null): string[] => {
      if (!enc) return [];
      try { return JSON.parse(decrypt(enc)); } catch { return []; }
    };
    const safeDecrypt = (enc: string | null): string => {
      if (!enc) return '';
      try { return decrypt(enc); } catch { return ''; }
    };

    const profile = {
      id: row.id,
      user_id: row.user_id,
      blood_group: row.blood_group,
      allergies: safeDecryptJSON(row.allergies_encrypted),
      medical_conditions: safeDecryptJSON(row.medical_conditions_encrypted),
      current_medications: safeDecryptJSON(row.current_medications_encrypted),
      height: row.height ? parseFloat(row.height) : null,
      weight: row.weight ? parseFloat(row.weight) : null,
      organ_donor: row.organ_donor,
      notes: safeDecrypt(row.notes_encrypted),
      user: {
        full_name: row.full_name,
        email: row.email,
        phone: row.phone,
        date_of_birth: row.date_of_birth,
      },
    };

    // Get contacts
    const contacts = await query(
      'SELECT id, name, relationship, phone, is_primary FROM emergency_contacts WHERE profile_id = $1',
      [profileId]
    );

    // Get reports (metadata only, no file paths exposed)
    const reports = await query(
      `SELECT id, title, report_type, lab_name, report_date, file_type, file_size, ai_summary, uploaded_at
       FROM medical_reports WHERE profile_id = $1 ORDER BY uploaded_at DESC`,
      [profileId]
    );

    // Log this access
    await query(
      `INSERT INTO access_logs (profile_id, accessed_by_user_id, access_type, ip_address, user_agent)
       VALUES ($1, $2, 'authenticated_full', $3, $4)`,
      [profileId, doctorUserId, null, null]
    );

    return {
      profile,
      emergency_contacts: contacts.rows,
      reports: reports.rows,
    };
  }
}

export const sharingService = new SharingService();
