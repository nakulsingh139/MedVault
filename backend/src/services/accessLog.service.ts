import { query } from '../config/database';
import { AppError } from '../middleware/errorHandler';

export class AccessLogService {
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

  async getLogs(
    userId: number,
    filters: {
      access_type?: string;
      page?: number;
      limit?: number;
    }
  ) {
    const profileId = await this.getProfileIdForUser(userId);
    const page = filters.page || 1;
    const limit = Math.min(filters.limit || 20, 100);
    const offset = (page - 1) * limit;

    let whereClause = 'WHERE al.profile_id = $1';
    const params: unknown[] = [profileId];
    let paramIndex = 2;

    if (filters.access_type) {
      whereClause += ` AND al.access_type = $${paramIndex++}`;
      params.push(filters.access_type);
    }

    const countResult = await query(
      `SELECT COUNT(*) as total FROM access_logs al ${whereClause}`,
      params
    );
    const total = parseInt(countResult.rows[0].total);

    params.push(limit, offset);
    const result = await query(
      `SELECT al.id, al.access_type, al.ip_address, al.user_agent, al.created_at,
              u.full_name as accessed_by_name, u.email as accessed_by_email
       FROM access_logs al
       LEFT JOIN users u ON u.id = al.accessed_by_user_id
       ${whereClause}
       ORDER BY al.created_at DESC
       LIMIT $${paramIndex++} OFFSET $${paramIndex}`,
      params
    );

    return {
      logs: result.rows,
      meta: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit),
      },
    };
  }

  async logAccess(
    profileId: number,
    accessType: 'emergency_scan' | 'authenticated_full' | 'denied',
    accessedByUserId?: number,
    ipAddress?: string,
    userAgent?: string
  ) {
    await query(
      `INSERT INTO access_logs (profile_id, accessed_by_user_id, access_type, ip_address, user_agent)
       VALUES ($1, $2, $3, $4, $5)`,
      [profileId, accessedByUserId || null, accessType, ipAddress || null, userAgent || null]
    );
  }
}

export const accessLogService = new AccessLogService();
