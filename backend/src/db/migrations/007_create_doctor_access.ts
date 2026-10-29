import { query } from '../../config/database';

export async function up(): Promise<void> {
  await query(`
    CREATE TABLE IF NOT EXISTS doctor_access (
      id SERIAL PRIMARY KEY,
      profile_id INTEGER NOT NULL REFERENCES medical_profiles(id) ON DELETE CASCADE,
      doctor_user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      granted_by_user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      expires_at TIMESTAMPTZ,
      is_revoked BOOLEAN NOT NULL DEFAULT false,
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
      updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
      UNIQUE(profile_id, doctor_user_id)
    );

    CREATE INDEX IF NOT EXISTS idx_doctor_access_profile_id ON doctor_access(profile_id);
    CREATE INDEX IF NOT EXISTS idx_doctor_access_doctor_user_id ON doctor_access(doctor_user_id);
    CREATE INDEX IF NOT EXISTS idx_doctor_access_is_revoked ON doctor_access(is_revoked);
  `);
  console.log('✅ Migration 007: doctor_access table created');
}

export async function down(): Promise<void> {
  await query('DROP TABLE IF EXISTS doctor_access CASCADE;');
  console.log('⬇️ Migration 007: doctor_access table dropped');
}
