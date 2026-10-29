import { query } from '../config/database';
import { encrypt, decrypt } from '../utils/encryption';
import { AppError } from '../middleware/errorHandler';
import { UpdateProfileInput, UpdateUserInput } from '../validators/profile.validator';

export class ProfileService {
  private decryptProfile(row: any) {
    return {
      id: row.id,
      user_id: row.user_id,
      blood_group: row.blood_group,
      allergies: this.safeDecryptJSON(row.allergies_encrypted, []),
      medical_conditions: this.safeDecryptJSON(row.medical_conditions_encrypted, []),
      current_medications: this.safeDecryptJSON(row.current_medications_encrypted, []),
      height: row.height ? parseFloat(row.height) : null,
      weight: row.weight ? parseFloat(row.weight) : null,
      organ_donor: row.organ_donor,
      notes: this.safeDecrypt(row.notes_encrypted, ''),
      created_at: row.created_at,
      updated_at: row.updated_at,
    };
  }

  private safeDecrypt(encrypted: string | null, fallback: string): string {
    if (!encrypted) return fallback;
    try {
      return decrypt(encrypted);
    } catch {
      return fallback;
    }
  }

  private safeDecryptJSON(encrypted: string | null, fallback: string[]): string[] {
    if (!encrypted) return fallback;
    try {
      const decrypted = decrypt(encrypted);
      return JSON.parse(decrypted);
    } catch {
      return fallback;
    }
  }

  async getProfile(userId: number) {
    const result = await query(
      `SELECT mp.*, u.full_name, u.email, u.phone, u.date_of_birth
       FROM medical_profiles mp
       JOIN users u ON u.id = mp.user_id
       WHERE mp.user_id = $1`,
      [userId]
    );

    if (result.rows.length === 0) {
      throw new AppError('Profile not found', 404);
    }

    const profile = this.decryptProfile(result.rows[0]);
    const user = result.rows[0];

    return {
      ...profile,
      user: {
        full_name: user.full_name,
        email: user.email,
        phone: user.phone,
        date_of_birth: user.date_of_birth,
      },
    };
  }

  async getProfileByProfileId(profileId: number) {
    const result = await query(
      'SELECT * FROM medical_profiles WHERE id = $1',
      [profileId]
    );

    if (result.rows.length === 0) {
      throw new AppError('Profile not found', 404);
    }

    return this.decryptProfile(result.rows[0]);
  }

  async updateProfile(userId: number, input: UpdateProfileInput) {
    // Verify ownership
    const existing = await query(
      'SELECT id FROM medical_profiles WHERE user_id = $1',
      [userId]
    );

    if (existing.rows.length === 0) {
      throw new AppError('Profile not found', 404);
    }

    const profileId = existing.rows[0].id;
    const updates: string[] = [];
    const values: unknown[] = [];
    let paramIndex = 1;

    if (input.blood_group !== undefined) {
      updates.push(`blood_group = $${paramIndex++}`);
      values.push(input.blood_group);
    }

    if (input.allergies !== undefined) {
      updates.push(`allergies_encrypted = $${paramIndex++}`);
      values.push(encrypt(JSON.stringify(input.allergies)));
    }

    if (input.medical_conditions !== undefined) {
      updates.push(`medical_conditions_encrypted = $${paramIndex++}`);
      values.push(encrypt(JSON.stringify(input.medical_conditions)));
    }

    if (input.current_medications !== undefined) {
      updates.push(`current_medications_encrypted = $${paramIndex++}`);
      values.push(encrypt(JSON.stringify(input.current_medications)));
    }

    if (input.height !== undefined) {
      updates.push(`height = $${paramIndex++}`);
      values.push(input.height);
    }

    if (input.weight !== undefined) {
      updates.push(`weight = $${paramIndex++}`);
      values.push(input.weight);
    }

    if (input.organ_donor !== undefined) {
      updates.push(`organ_donor = $${paramIndex++}`);
      values.push(input.organ_donor);
    }

    if (input.notes !== undefined) {
      updates.push(`notes_encrypted = $${paramIndex++}`);
      values.push(encrypt(input.notes || ''));
    }

    if (updates.length === 0) {
      return this.getProfile(userId);
    }

    updates.push(`updated_at = NOW()`);
    values.push(profileId);

    await query(
      `UPDATE medical_profiles SET ${updates.join(', ')} WHERE id = $${paramIndex}`,
      values
    );

    return this.getProfile(userId);
  }

  async updateUser(userId: number, input: UpdateUserInput) {
    const updates: string[] = [];
    const values: unknown[] = [];
    let paramIndex = 1;

    if (input.full_name !== undefined) {
      updates.push(`full_name = $${paramIndex++}`);
      values.push(input.full_name);
    }

    if (input.phone !== undefined) {
      updates.push(`phone = $${paramIndex++}`);
      values.push(input.phone || null);
    }

    if (input.date_of_birth !== undefined) {
      updates.push(`date_of_birth = $${paramIndex++}`);
      values.push(input.date_of_birth || null);
    }

    if (input.ai_consent !== undefined) {
      updates.push(`ai_consent = $${paramIndex++}`);
      values.push(input.ai_consent);
    }

    if (updates.length === 0) {
      const result = await query('SELECT id, full_name, email, phone, date_of_birth, role, ai_consent FROM users WHERE id = $1', [userId]);
      return result.rows[0];
    }

    updates.push(`updated_at = NOW()`);
    values.push(userId);

    const result = await query(
      `UPDATE users SET ${updates.join(', ')} WHERE id = $${paramIndex}
       RETURNING id, full_name, email, phone, date_of_birth, role, ai_consent`,
      values
    );

    return result.rows[0];
  }

  async getProfileCompleteness(userId: number): Promise<number> {
    const profile = await this.getProfile(userId);
    const fields = [
      profile.blood_group,
      profile.allergies.length > 0,
      profile.medical_conditions.length > 0,
      profile.current_medications.length > 0,
      profile.height,
      profile.weight,
      profile.notes,
    ];

    // Also check emergency contacts
    const contactResult = await query(
      `SELECT COUNT(*) as count FROM emergency_contacts ec
       JOIN medical_profiles mp ON mp.id = ec.profile_id
       WHERE mp.user_id = $1`,
      [userId]
    );
    fields.push(parseInt(contactResult.rows[0].count) > 0);

    const filledCount = fields.filter(Boolean).length;
    return Math.round((filledCount / fields.length) * 100);
  }
}

export const profileService = new ProfileService();
