import { query } from '../../config/database';

export async function up(): Promise<void> {
  // Store report files inside PostgreSQL so they survive redeploys on hosts with ephemeral disks
  await query(`
    ALTER TABLE medical_reports ADD COLUMN IF NOT EXISTS file_data BYTEA;
  `);
  console.log('✅ Migration 009: medical_reports.file_data column added');
}

export async function down(): Promise<void> {
  await query('ALTER TABLE medical_reports DROP COLUMN IF EXISTS file_data;');
  console.log('⬇️ Migration 009: medical_reports.file_data column dropped');
}
