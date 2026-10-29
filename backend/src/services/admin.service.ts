import { query } from '../config/database';
import { AppError } from '../middleware/errorHandler';

export class AdminService {
  async getStats() {
    const usersResult = await query('SELECT COUNT(*) as total FROM users');
    const activeUsersResult = await query("SELECT COUNT(*) as total FROM users WHERE is_active = true");
    const patientsResult = await query("SELECT COUNT(*) as total FROM users WHERE role = 'patient'");
    const doctorsResult = await query("SELECT COUNT(*) as total FROM users WHERE role = 'doctor'");
    const scansResult = await query("SELECT COUNT(*) as total FROM access_logs WHERE access_type = 'emergency_scan'");
    const uploadsResult = await query('SELECT COUNT(*) as total FROM medical_reports');
    const deniedResult = await query("SELECT COUNT(*) as total FROM access_logs WHERE access_type = 'denied'");

    return {
      total_users: parseInt(usersResult.rows[0].total),
      active_users: parseInt(activeUsersResult.rows[0].total),
      total_patients: parseInt(patientsResult.rows[0].total),
      total_doctors: parseInt(doctorsResult.rows[0].total),
      total_emergency_scans: parseInt(scansResult.rows[0].total),
      total_uploads: parseInt(uploadsResult.rows[0].total),
      total_denied_access: parseInt(deniedResult.rows[0].total),
    };
  }

  async getUsers(page: number = 1, limit: number = 20, search?: string) {
    const offset = (page - 1) * limit;
    let whereClause = '';
    const params: unknown[] = [];
    let paramIndex = 1;

    if (search) {
      whereClause = 'WHERE full_name ILIKE $1 OR email ILIKE $1';
      params.push(`%${search}%`);
      paramIndex = 2;
    }

    const countResult = await query(
      `SELECT COUNT(*) as total FROM users ${whereClause}`,
      params
    );
    const total = parseInt(countResult.rows[0].total);

    params.push(limit, offset);
    const result = await query(
      `SELECT id, full_name, email, phone, role, is_active, ai_consent, created_at
       FROM users
       ${whereClause}
       ORDER BY created_at DESC
       LIMIT $${paramIndex++} OFFSET $${paramIndex}`,
      params
    );

    return {
      users: result.rows,
      meta: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit),
      },
    };
  }

  async toggleUserStatus(userId: number, isActive: boolean) {
    const result = await query(
      `UPDATE users SET is_active = $1, updated_at = NOW()
       WHERE id = $2
       RETURNING id, full_name, email, role, is_active`,
      [isActive, userId]
    );

    if (result.rows.length === 0) {
      throw new AppError('User not found', 404);
    }

    return result.rows[0];
  }

  async getRecentActivity(limit: number = 20) {
    const result = await query(
      `SELECT al.id, al.access_type, al.ip_address, al.created_at,
              u.full_name as accessed_by_name,
              pu.full_name as patient_name
       FROM access_logs al
       LEFT JOIN users u ON u.id = al.accessed_by_user_id
       JOIN medical_profiles mp ON mp.id = al.profile_id
       JOIN users pu ON pu.id = mp.user_id
       ORDER BY al.created_at DESC
       LIMIT $1`,
      [limit]
    );

    return result.rows;
  }
}

export const adminService = new AdminService();
