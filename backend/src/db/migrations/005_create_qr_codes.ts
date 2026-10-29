import { query } from '../../config/database';

export async function up(): Promise<void> {
  await query(`
    CREATE TABLE IF NOT EXISTS qr_codes (
      id SERIAL PRIMARY KEY,
      profile_id INTEGER NOT NULL UNIQUE REFERENCES medical_profiles(id) ON DELETE CASCADE,
      qr_token VARCHAR(128) NOT NULL UNIQUE,
      is_active BOOLEAN NOT NULL DEFAULT true,
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
      regenerated_at TIMESTAMPTZ
    );

    CREATE INDEX IF NOT EXISTS idx_qr_codes_qr_token ON qr_codes(qr_token);
    CREATE INDEX IF NOT EXISTS idx_qr_codes_profile_id ON qr_codes(profile_id);
    CREATE INDEX IF NOT EXISTS idx_qr_codes_is_active ON qr_codes(is_active);
  `);
  console.log('✅ Migration 005: qr_codes table created');
}

export async function down(): Promise<void> {
  await query('DROP TABLE IF EXISTS qr_codes CASCADE;');
  console.log('⬇️ Migration 005: qr_codes table dropped');
}
