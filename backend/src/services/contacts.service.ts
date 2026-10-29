import { query } from '../config/database';
import { AppError } from '../middleware/errorHandler';
import { CreateContactInput, UpdateContactInput } from '../validators/contacts.validator';

export class ContactsService {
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

  async getContacts(userId: number) {
    const profileId = await this.getProfileIdForUser(userId);

    const result = await query(
      `SELECT id, name, relationship, phone, is_primary
       FROM emergency_contacts
       WHERE profile_id = $1
       ORDER BY is_primary DESC, name ASC`,
      [profileId]
    );

    return result.rows;
  }

  async createContact(userId: number, input: CreateContactInput) {
    const profileId = await this.getProfileIdForUser(userId);

    // If marking as primary, unmark others
    if (input.is_primary) {
      await query(
        'UPDATE emergency_contacts SET is_primary = false WHERE profile_id = $1',
        [profileId]
      );
    }

    const result = await query(
      `INSERT INTO emergency_contacts (profile_id, name, relationship, phone, is_primary)
       VALUES ($1, $2, $3, $4, $5)
       RETURNING id, name, relationship, phone, is_primary`,
      [profileId, input.name, input.relationship, input.phone, input.is_primary || false]
    );

    return result.rows[0];
  }

  async updateContact(userId: number, contactId: number, input: UpdateContactInput) {
    const profileId = await this.getProfileIdForUser(userId);

    const existing = await query(
      'SELECT id FROM emergency_contacts WHERE id = $1 AND profile_id = $2',
      [contactId, profileId]
    );

    if (existing.rows.length === 0) {
      throw new AppError('Contact not found', 404);
    }

    // If marking as primary, unmark others
    if (input.is_primary === true) {
      await query(
        'UPDATE emergency_contacts SET is_primary = false WHERE profile_id = $1',
        [profileId]
      );
    }

    const updates: string[] = [];
    const values: unknown[] = [];
    let paramIndex = 1;

    if (input.name !== undefined) {
      updates.push(`name = $${paramIndex++}`);
      values.push(input.name);
    }
    if (input.relationship !== undefined) {
      updates.push(`relationship = $${paramIndex++}`);
      values.push(input.relationship);
    }
    if (input.phone !== undefined) {
      updates.push(`phone = $${paramIndex++}`);
      values.push(input.phone);
    }
    if (input.is_primary !== undefined) {
      updates.push(`is_primary = $${paramIndex++}`);
      values.push(input.is_primary);
    }

    if (updates.length === 0) {
      const r = await query('SELECT id, name, relationship, phone, is_primary FROM emergency_contacts WHERE id = $1', [contactId]);
      return r.rows[0];
    }

    values.push(contactId, profileId);
    const result = await query(
      `UPDATE emergency_contacts SET ${updates.join(', ')}
       WHERE id = $${paramIndex++} AND profile_id = $${paramIndex}
       RETURNING id, name, relationship, phone, is_primary`,
      values
    );

    return result.rows[0];
  }

  async deleteContact(userId: number, contactId: number) {
    const profileId = await this.getProfileIdForUser(userId);

    const result = await query(
      'DELETE FROM emergency_contacts WHERE id = $1 AND profile_id = $2 RETURNING id',
      [contactId, profileId]
    );

    if (result.rows.length === 0) {
      throw new AppError('Contact not found', 404);
    }
  }
}

export const contactsService = new ContactsService();
