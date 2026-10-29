import crypto from 'crypto';
import { query } from '../config/database';
import { AppError } from '../middleware/errorHandler';
import { generateQRDataURL, generateQRBuffer, getEmergencyUrl } from '../utils/qrGenerator';

export class QRService {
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

  async getQR(userId: number) {
    const profileId = await this.getProfileIdForUser(userId);

    const result = await query(
      `SELECT id, qr_token, is_active, created_at, regenerated_at
       FROM qr_codes
       WHERE profile_id = $1`,
      [profileId]
    );

    if (result.rows.length === 0) {
      throw new AppError('QR code not found', 404);
    }

    const qr = result.rows[0];
    const qrDataURL = await generateQRDataURL(qr.qr_token);
    const emergencyUrl = getEmergencyUrl(qr.qr_token);

    return {
      ...qr,
      qr_image: qrDataURL,
      emergency_url: emergencyUrl,
    };
  }

  async downloadQR(userId: number) {
    const profileId = await this.getProfileIdForUser(userId);

    const qrResult = await query(
      'SELECT qr_token, is_active FROM qr_codes WHERE profile_id = $1',
      [profileId]
    );

    if (qrResult.rows.length === 0) {
      throw new AppError('QR code not found', 404);
    }

    const qr = qrResult.rows[0];

    // Get user info for the card
    const userResult = await query(
      `SELECT u.full_name, mp.blood_group
       FROM users u
       JOIN medical_profiles mp ON mp.user_id = u.id
       WHERE u.id = $1`,
      [userId]
    );

    const user = userResult.rows[0];
    const qrBuffer = await generateQRBuffer(qr.qr_token);

    return {
      qrBuffer,
      fileName: `MedVault_QR_${user.full_name.replace(/\s+/g, '_')}.png`,
      fullName: user.full_name,
      bloodGroup: user.blood_group,
    };
  }

  async regenerateQR(userId: number) {
    const profileId = await this.getProfileIdForUser(userId);

    const newToken = crypto.randomBytes(32).toString('hex');

    const result = await query(
      `UPDATE qr_codes
       SET qr_token = $1, regenerated_at = NOW()
       WHERE profile_id = $2
       RETURNING id, qr_token, is_active, created_at, regenerated_at`,
      [newToken, profileId]
    );

    if (result.rows.length === 0) {
      throw new AppError('QR code not found', 404);
    }

    const qr = result.rows[0];
    const qrDataURL = await generateQRDataURL(qr.qr_token);
    const emergencyUrl = getEmergencyUrl(qr.qr_token);

    return {
      ...qr,
      qr_image: qrDataURL,
      emergency_url: emergencyUrl,
    };
  }

  async toggleQR(userId: number, isActive: boolean) {
    const profileId = await this.getProfileIdForUser(userId);

    const result = await query(
      `UPDATE qr_codes
       SET is_active = $1
       WHERE profile_id = $2
       RETURNING id, qr_token, is_active, created_at, regenerated_at`,
      [isActive, profileId]
    );

    if (result.rows.length === 0) {
      throw new AppError('QR code not found', 404);
    }

    return result.rows[0];
  }
}

export const qrService = new QRService();
