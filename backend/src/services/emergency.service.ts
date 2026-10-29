import { query } from '../config/database';
import { decrypt } from '../utils/encryption';
import { AppError } from '../middleware/errorHandler';
import { EmergencyData } from '../types';
import { logger } from '../utils/logger';

export class EmergencyService {
  private safeDecryptJSON(encrypted: string | null, fallback: string[]): string[] {
    if (!encrypted) return fallback;
    try {
      return JSON.parse(decrypt(encrypted));
    } catch {
      return fallback;
    }
  }

  async getEmergencyData(token: string, ipAddress: string, userAgent: string): Promise<EmergencyData> {
    // Validate token format
    if (!token || token.length < 32 || !/^[a-f0-9]+$/.test(token)) {
      await this.logDeniedAccess(ipAddress, userAgent);
      throw new AppError('Not found', 404);
    }

    // Look up active QR record
    const qrResult = await query(
      `SELECT qr.profile_id, qr.is_active
       FROM qr_codes qr
       WHERE qr.qr_token = $1`,
      [token]
    );

    if (qrResult.rows.length === 0) {
      await this.logDeniedAccess(ipAddress, userAgent);
      throw new AppError('Not found', 404);
    }

    const qr = qrResult.rows[0];

    if (!qr.is_active) {
      await this.logDeniedAccess(ipAddress, userAgent, qr.profile_id);
      throw new AppError('Not found', 404);
    }

    // Get profile data
    const profileResult = await query(
      `SELECT mp.blood_group, mp.allergies_encrypted, mp.medical_conditions_encrypted,
              mp.current_medications_encrypted, mp.organ_donor,
              u.full_name, u.date_of_birth
       FROM medical_profiles mp
       JOIN users u ON u.id = mp.user_id
       WHERE mp.id = $1`,
      [qr.profile_id]
    );

    if (profileResult.rows.length === 0) {
      throw new AppError('Not found', 404);
    }

    const profile = profileResult.rows[0];

    // Calculate age
    let age: number | null = null;
    if (profile.date_of_birth) {
      const dob = new Date(profile.date_of_birth);
      const today = new Date();
      age = today.getFullYear() - dob.getFullYear();
      const monthDiff = today.getMonth() - dob.getMonth();
      if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < dob.getDate())) {
        age--;
      }
    }

    // Get emergency contacts
    const contactsResult = await query(
      `SELECT name, relationship, phone, is_primary
       FROM emergency_contacts
       WHERE profile_id = $1
       ORDER BY is_primary DESC`,
      [qr.profile_id]
    );

    // Log the access
    await this.logEmergencyAccess(qr.profile_id, ipAddress, userAgent);

    const emergencyData: EmergencyData = {
      full_name: profile.full_name,
      age,
      blood_group: profile.blood_group,
      allergies: this.safeDecryptJSON(profile.allergies_encrypted, []),
      medical_conditions: this.safeDecryptJSON(profile.medical_conditions_encrypted, []),
      current_medications: this.safeDecryptJSON(profile.current_medications_encrypted, []),
      organ_donor: profile.organ_donor,
      emergency_contacts: contactsResult.rows,
    };

    return emergencyData;
  }

  private async logEmergencyAccess(profileId: number, ipAddress: string, userAgent: string) {
    try {
      await query(
        `INSERT INTO access_logs (profile_id, access_type, ip_address, user_agent)
         VALUES ($1, 'emergency_scan', $2, $3)`,
        [profileId, ipAddress, userAgent]
      );
    } catch (error) {
      logger.error('Failed to log emergency access', { error });
    }
  }

  private async logDeniedAccess(ipAddress: string, userAgent: string, profileId?: number) {
    try {
      if (profileId) {
        await query(
          `INSERT INTO access_logs (profile_id, access_type, ip_address, user_agent)
           VALUES ($1, 'denied', $2, $3)`,
          [profileId, ipAddress, userAgent]
        );
      }
    } catch (error) {
      logger.error('Failed to log denied access', { error });
    }
  }
}

export const emergencyService = new EmergencyService();
