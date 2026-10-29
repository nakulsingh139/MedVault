import { query } from '../../config/database';

export async function up(): Promise<void> {
  await query(`
    CREATE TABLE IF NOT EXISTS emergency_contacts (
      id SERIAL PRIMARY KEY,
      profile_id INTEGER NOT NULL REFERENCES medical_profiles(id) ON DELETE CASCADE,
      name VARCHAR(255) NOT NULL,
      relationship VARCHAR(100) NOT NULL,
      phone VARCHAR(20) NOT NULL,
      is_primary BOOLEAN NOT NULL DEFAULT false
    );

    CREATE INDEX IF NOT EXISTS idx_emergency_contacts_profile_id ON emergency_contacts(profile_id);
  `);
  console.log('✅ Migration 004: emergency_contacts table created');
}

export async function down(): Promise<void> {
  await query('DROP TABLE IF EXISTS emergency_contacts CASCADE;');
  console.log('⬇️ Migration 004: emergency_contacts table dropped');
}
