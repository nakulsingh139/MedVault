import { query } from '../../config/database';

export async function up(): Promise<void> {
  await query(`
    CREATE TABLE IF NOT EXISTS medical_reports (
      id SERIAL PRIMARY KEY,
      profile_id INTEGER NOT NULL REFERENCES medical_profiles(id) ON DELETE CASCADE,
      title VARCHAR(255) NOT NULL,
      report_type VARCHAR(100) NOT NULL,
      lab_name VARCHAR(255),
      report_date DATE,
      file_path VARCHAR(500) NOT NULL,
      file_type VARCHAR(50) NOT NULL,
      file_size INTEGER NOT NULL,
      ai_summary TEXT,
      uploaded_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    );

    CREATE INDEX IF NOT EXISTS idx_medical_reports_profile_id ON medical_reports(profile_id);
    CREATE INDEX IF NOT EXISTS idx_medical_reports_report_type ON medical_reports(report_type);
    CREATE INDEX IF NOT EXISTS idx_medical_reports_report_date ON medical_reports(report_date);
  `);
  console.log('✅ Migration 003: medical_reports table created');
}

export async function down(): Promise<void> {
  await query('DROP TABLE IF EXISTS medical_reports CASCADE;');
  console.log('⬇️ Migration 003: medical_reports table dropped');
}
