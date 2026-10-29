import fs from 'fs';
import path from 'path';
import { query } from '../config/database';
import { AppError } from '../middleware/errorHandler';
import { generateUniqueFilename, deleteFile, validateFileType } from '../utils/fileUtils';
import { CreateReportInput, UpdateReportInput } from '../validators/reports.validator';

export class ReportsService {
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

  async uploadReport(
    userId: number,
    file: Express.Multer.File,
    metadata: CreateReportInput
  ) {
    const profileId = await this.getProfileIdForUser(userId);

    // Validate file
    const validation = validateFileType(file.mimetype, file.originalname, file.buffer);
    if (!validation.valid) {
      throw new AppError(validation.error!, 400);
    }

    const uniqueFilename = generateUniqueFilename(file.originalname);
    // The file itself is stored in the database (file_data); file_path is just a marker
    const filePath = `db:${uniqueFilename}`;

    const result = await query(
      `INSERT INTO medical_reports (profile_id, title, report_type, lab_name, report_date, file_path, file_type, file_size, file_data)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)
       RETURNING id, title, report_type, lab_name, report_date, file_type, file_size, ai_summary, uploaded_at`,
      [
        profileId,
        metadata.title,
        metadata.report_type,
        metadata.lab_name || null,
        metadata.report_date || null,
        filePath,
        file.mimetype,
        file.size,
        file.buffer,
      ]
    );

    return result.rows[0];
  }

  async getReports(
    userId: number,
    filters: { type?: string; search?: string; page?: number; limit?: number }
  ) {
    const profileId = await this.getProfileIdForUser(userId);
    const page = filters.page || 1;
    const limit = Math.min(filters.limit || 10, 50);
    const offset = (page - 1) * limit;

    let whereClause = 'WHERE profile_id = $1';
    const params: unknown[] = [profileId];
    let paramIndex = 2;

    if (filters.type) {
      whereClause += ` AND report_type = $${paramIndex++}`;
      params.push(filters.type);
    }

    if (filters.search) {
      whereClause += ` AND title ILIKE $${paramIndex++}`;
      params.push(`%${filters.search}%`);
    }

    const countResult = await query(
      `SELECT COUNT(*) as total FROM medical_reports ${whereClause}`,
      params
    );
    const total = parseInt(countResult.rows[0].total);

    params.push(limit, offset);
    const result = await query(
      `SELECT id, title, report_type, lab_name, report_date, file_type, file_size, ai_summary, uploaded_at
       FROM medical_reports
       ${whereClause}
       ORDER BY uploaded_at DESC
       LIMIT $${paramIndex++} OFFSET $${paramIndex}`,
      params
    );

    return {
      reports: result.rows,
      meta: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit),
      },
    };
  }

  async getReport(reportId: number, userId: number) {
    const profileId = await this.getProfileIdForUser(userId);

    const result = await query(
      `SELECT id, title, report_type, lab_name, report_date, file_type, file_size, ai_summary, uploaded_at
       FROM medical_reports
       WHERE id = $1 AND profile_id = $2`,
      [reportId, profileId]
    );

    if (result.rows.length === 0) {
      throw new AppError('Report not found', 404);
    }

    return result.rows[0];
  }

  async getReportFile(reportId: number, userId: number) {
    const profileId = await this.getProfileIdForUser(userId);

    const result = await query(
      `SELECT title, file_path, file_type, file_data
       FROM medical_reports
       WHERE id = $1 AND profile_id = $2`,
      [reportId, profileId]
    );

    if (result.rows.length === 0) {
      throw new AppError('Report not found', 404);
    }

    const row = result.rows[0];
    let buffer: Buffer | null = row.file_data || null;

    // Fallback for files uploaded before the DB-storage migration (stored on disk)
    if (!buffer && row.file_path && !String(row.file_path).startsWith('db:')) {
      const fullPath = path.resolve(row.file_path);
      if (fs.existsSync(fullPath)) {
        buffer = fs.readFileSync(fullPath);
      }
    }

    if (!buffer) {
      throw new AppError('Report file not found on server', 404);
    }

    return {
      buffer,
      fileType: row.file_type as string,
      fileName: String(row.title).replace(/[^\w.\- ]+/g, '_'),
    };
  }

  async updateReport(reportId: number, userId: number, input: UpdateReportInput) {
    const profileId = await this.getProfileIdForUser(userId);

    const existing = await query(
      'SELECT id FROM medical_reports WHERE id = $1 AND profile_id = $2',
      [reportId, profileId]
    );

    if (existing.rows.length === 0) {
      throw new AppError('Report not found', 404);
    }

    const updates: string[] = [];
    const values: unknown[] = [];
    let paramIndex = 1;

    if (input.title !== undefined) {
      updates.push(`title = $${paramIndex++}`);
      values.push(input.title);
    }
    if (input.report_type !== undefined) {
      updates.push(`report_type = $${paramIndex++}`);
      values.push(input.report_type);
    }
    if (input.lab_name !== undefined) {
      updates.push(`lab_name = $${paramIndex++}`);
      values.push(input.lab_name);
    }
    if (input.report_date !== undefined) {
      updates.push(`report_date = $${paramIndex++}`);
      values.push(input.report_date);
    }

    if (updates.length === 0) {
      return this.getReport(reportId, userId);
    }

    values.push(reportId, profileId);
    const result = await query(
      `UPDATE medical_reports SET ${updates.join(', ')}
       WHERE id = $${paramIndex++} AND profile_id = $${paramIndex}
       RETURNING id, title, report_type, lab_name, report_date, file_type, file_size, ai_summary, uploaded_at`,
      values
    );

    return result.rows[0];
  }

  async deleteReport(reportId: number, userId: number) {
    const profileId = await this.getProfileIdForUser(userId);

    const result = await query(
      'SELECT file_path FROM medical_reports WHERE id = $1 AND profile_id = $2',
      [reportId, profileId]
    );

    if (result.rows.length === 0) {
      throw new AppError('Report not found', 404);
    }

    const storedPath = String(result.rows[0].file_path || '');
    if (storedPath && !storedPath.startsWith('db:')) {
      deleteFile(storedPath);
    }

    await query(
      'DELETE FROM medical_reports WHERE id = $1 AND profile_id = $2',
      [reportId, profileId]
    );
  }

  async updateAISummary(reportId: number, profileId: number, summary: string) {
    await query(
      'UPDATE medical_reports SET ai_summary = $1 WHERE id = $2 AND profile_id = $3',
      [summary, reportId, profileId]
    );
  }
}

export const reportsService = new ReportsService();
