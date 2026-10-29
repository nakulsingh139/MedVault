import pool, { query } from '../config/database';
import { hashPassword } from '../utils/hash';
import { encrypt } from '../utils/encryption';
import { v4 as uuidv4 } from 'uuid';
import crypto from 'crypto';

async function seed() {
  console.log('\n🌱 Seeding database...\n');

  try {
    // Clear existing data in reverse dependency order
    await query('DELETE FROM access_logs');
    await query('DELETE FROM doctor_access');
    await query('DELETE FROM password_reset_tokens');
    await query('DELETE FROM qr_codes');
    await query('DELETE FROM emergency_contacts');
    await query('DELETE FROM medical_reports');
    await query('DELETE FROM medical_profiles');
    await query('DELETE FROM users');

    // Reset sequences
    await query("ALTER SEQUENCE users_id_seq RESTART WITH 1");
    await query("ALTER SEQUENCE medical_profiles_id_seq RESTART WITH 1");
    await query("ALTER SEQUENCE emergency_contacts_id_seq RESTART WITH 1");
    await query("ALTER SEQUENCE qr_codes_id_seq RESTART WITH 1");

    // Create users
    const patientHash = await hashPassword('Patient123!');
    const doctorHash = await hashPassword('Doctor123!');
    const adminHash = await hashPassword('Admin123!');

    const patientResult = await query(
      `INSERT INTO users (full_name, email, password_hash, phone, date_of_birth, role, ai_consent)
       VALUES ($1, $2, $3, $4, $5, $6, $7) RETURNING id`,
      ['Rajesh Kumar', 'patient@medvault.app', patientHash, '+91-9876543210', '1985-03-15', 'patient', true]
    );
    const patientId = patientResult.rows[0].id;

    const doctorResult = await query(
      `INSERT INTO users (full_name, email, password_hash, phone, date_of_birth, role, ai_consent)
       VALUES ($1, $2, $3, $4, $5, $6, $7) RETURNING id`,
      ['Dr. Priya Sharma', 'doctor@medvault.app', doctorHash, '+91-9876543211', '1980-07-22', 'doctor', true]
    );
    const doctorId = doctorResult.rows[0].id;

    const adminResult = await query(
      `INSERT INTO users (full_name, email, password_hash, phone, date_of_birth, role, ai_consent)
       VALUES ($1, $2, $3, $4, $5, $6, $7) RETURNING id`,
      ['Admin User', 'admin@medvault.app', adminHash, '+91-9876543212', '1990-01-01', 'admin', false]
    );
    const _adminId = adminResult.rows[0].id;

    console.log('✅ Users created');

    // Create medical profile for patient
    const allergiesEncrypted = encrypt(JSON.stringify(['Penicillin', 'Peanuts', 'Latex']));
    const conditionsEncrypted = encrypt(JSON.stringify(['Type 2 Diabetes', 'Hypertension', 'Asthma']));
    const medicationsEncrypted = encrypt(JSON.stringify(['Metformin 500mg', 'Amlodipine 5mg', 'Salbutamol Inhaler']));
    const notesEncrypted = encrypt('Patient requires insulin monitoring. Last HbA1c was 7.2%. Allergic reactions to penicillin include severe rash and breathing difficulty.');

    const profileResult = await query(
      `INSERT INTO medical_profiles (user_id, blood_group, allergies_encrypted, medical_conditions_encrypted, current_medications_encrypted, height, weight, organ_donor, notes_encrypted)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9) RETURNING id`,
      [patientId, 'B+', allergiesEncrypted, conditionsEncrypted, medicationsEncrypted, 175.5, 78.0, true, notesEncrypted]
    );
    const profileId = profileResult.rows[0].id;

    console.log('✅ Medical profile created');

    // Create emergency contacts
    await query(
      `INSERT INTO emergency_contacts (profile_id, name, relationship, phone, is_primary)
       VALUES ($1, $2, $3, $4, $5)`,
      [profileId, 'Sunita Kumar', 'Spouse', '+91-9876543220', true]
    );
    await query(
      `INSERT INTO emergency_contacts (profile_id, name, relationship, phone, is_primary)
       VALUES ($1, $2, $3, $4, $5)`,
      [profileId, 'Amit Kumar', 'Son', '+91-9876543221', false]
    );

    console.log('✅ Emergency contacts created');

    // Create QR code
    const qrToken = crypto.randomBytes(32).toString('hex');
    await query(
      `INSERT INTO qr_codes (profile_id, qr_token, is_active)
       VALUES ($1, $2, $3)`,
      [profileId, qrToken, true]
    );

    console.log('✅ QR code created');

    // Create medical profile for doctor (minimal)
    const doctorAllergies = encrypt(JSON.stringify([]));
    const doctorConditions = encrypt(JSON.stringify([]));
    const doctorMeds = encrypt(JSON.stringify([]));
    const doctorNotes = encrypt('');

    const doctorProfileResult = await query(
      `INSERT INTO medical_profiles (user_id, blood_group, allergies_encrypted, medical_conditions_encrypted, current_medications_encrypted, height, weight, organ_donor, notes_encrypted)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9) RETURNING id`,
      [doctorId, 'O+', doctorAllergies, doctorConditions, doctorMeds, 165.0, 60.0, false, doctorNotes]
    );
    const doctorProfileId = doctorProfileResult.rows[0].id;

    // QR for doctor too
    const doctorQrToken = crypto.randomBytes(32).toString('hex');
    await query(
      `INSERT INTO qr_codes (profile_id, qr_token, is_active)
       VALUES ($1, $2, $3)`,
      [doctorProfileId, doctorQrToken, true]
    );

    // Grant doctor access to patient
    await query(
      `INSERT INTO doctor_access (profile_id, doctor_user_id, granted_by_user_id, expires_at)
       VALUES ($1, $2, $3, $4)`,
      [profileId, doctorId, patientId, new Date(Date.now() + 30 * 24 * 60 * 60 * 1000)]
    );

    console.log('✅ Doctor access granted');

    // Create some access logs
    await query(
      `INSERT INTO access_logs (profile_id, access_type, ip_address, user_agent)
       VALUES ($1, $2, $3, $4)`,
      [profileId, 'emergency_scan', '192.168.1.100', 'Mozilla/5.0 (iPhone; CPU iPhone OS 17_0)']
    );

    console.log('✅ Access logs created');

    console.log('\n========================================');
    console.log('🌱 Seed completed successfully!');
    console.log('========================================');
    console.log('\nDemo Credentials:');
    console.log('  Patient: patient@medvault.app / Patient123!');
    console.log('  Doctor:  doctor@medvault.app / Doctor123!');
    console.log('  Admin:   admin@medvault.app / Admin123!');
    console.log(`\nPatient QR Token: ${qrToken}`);
    console.log(`Emergency URL: http://localhost:5173/emergency/${qrToken}`);
    console.log('========================================\n');

  } catch (error) {
    console.error('❌ Seed failed:', error);
    throw error;
  }
}

async function main() {
  try {
    await seed();
  } catch (error) {
    console.error('Seed error:', error);
    process.exit(1);
  } finally {
    await pool.end();
  }
}

main();

export { seed };
