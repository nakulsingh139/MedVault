import { query } from '../../config/database';

export async function up(): Promise<void> {
  await query(`
    CREATE TABLE IF NOT EXISTS medical_profiles (
      id SERIAL PRIMARY KEY,
      user_id INTEGER NOT NULL UNIQUE REFERENCES users(id) ON DELETE CASCADE,
      blood_group VARCHAR(10),
      allergies_encrypted TEXT,
      medical_conditions_encrypted TEXT,
      current_medications_encrypted TEXT,
      height DECIMAL(5,2),
      weight DECIMAL(5,2),
      organ_donor BOOLEAN NOT NULL DEFAULT false,
      notes_encrypted TEXT,
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
      updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    );

    CREATE INDEX IF NOT EXISTS idx_medical_profiles_user_id ON medical_profiles(user_id);
  `);
  console.log('✅ Migration 002: medical_profiles table created');
}

export async function down(): Promise<void> {
  await query('DROP TABLE IF EXISTS medical_profiles CASCADE;');
  console.log('⬇️ Migration 002: medical_profiles table dropped');
}
