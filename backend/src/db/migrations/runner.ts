import pool from '../../config/database';
import { up as up001, down as down001 } from './001_create_users';
import { up as up002, down as down002 } from './002_create_medical_profiles';
import { up as up003, down as down003 } from './003_create_medical_reports';
import { up as up004, down as down004 } from './004_create_emergency_contacts';
import { up as up005, down as down005 } from './005_create_qr_codes';
import { up as up006, down as down006 } from './006_create_access_logs';
import { up as up007, down as down007 } from './007_create_doctor_access';
import { up as up008, down as down008 } from './008_create_password_reset_tokens';
import { up as up009, down as down009 } from './009_add_report_file_data';

const migrations = [
  { name: '001_create_users', up: up001, down: down001 },
  { name: '002_create_medical_profiles', up: up002, down: down002 },
  { name: '003_create_medical_reports', up: up003, down: down003 },
  { name: '004_create_emergency_contacts', up: up004, down: down004 },
  { name: '005_create_qr_codes', up: up005, down: down005 },
  { name: '006_create_access_logs', up: up006, down: down006 },
  { name: '007_create_doctor_access', up: up007, down: down007 },
  { name: '008_create_password_reset_tokens', up: up008, down: down008 },
  { name: '009_add_report_file_data', up: up009, down: down009 },
];

async function runMigrations(direction: 'up' | 'down' = 'up') {
  console.log(`\n🔄 Running migrations (${direction})...\n`);

  const orderedMigrations = direction === 'down' ? [...migrations].reverse() : migrations;

  for (const migration of orderedMigrations) {
    try {
      if (direction === 'up') {
        await migration.up();
      } else {
        await migration.down();
      }
    } catch (error) {
      console.error(`❌ Migration ${migration.name} failed:`, error);
      throw error;
    }
  }

  console.log(`\n✅ All migrations completed (${direction})\n`);
}

async function main() {
  const direction = process.argv[2] === 'down' ? 'down' : 'up';

  try {
    await runMigrations(direction);
  } catch (error) {
    console.error('Migration failed:', error);
    process.exit(1);
  } finally {
    await pool.end();
  }
}

main();

export { runMigrations };
