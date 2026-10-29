import { query } from '../../config/database';

export async function up(): Promise<void> {
  await query(`
    CREATE TABLE IF NOT EXISTS access_logs (
      id SERIAL PRIMARY KEY,
      profile_id INTEGER NOT NULL REFERENCES medical_profiles(id) ON DELETE CASCADE,
      accessed_by_user_id INTEGER REFERENCES users(id) ON DELETE SET NULL,
      access_type VARCHAR(30) NOT NULL CHECK (access_type IN ('emergency_scan', 'authenticated_full', 'denied')),
      ip_address VARCHAR(45),
      user_agent TEXT,
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    );

    CREATE INDEX IF NOT EXISTS idx_access_logs_profile_id ON access_logs(profile_id);
    CREATE INDEX IF NOT EXISTS idx_access_logs_created_at ON access_logs(created_at);
    CREATE INDEX IF NOT EXISTS idx_access_logs_access_type ON access_logs(access_type);
  `);
  console.log('✅ Migration 006: access_logs table created');
}

export async function down(): Promise<void> {
  await query('DROP TABLE IF EXISTS access_logs CASCADE;');
  console.log('⬇️ Migration 006: access_logs table dropped');
}
