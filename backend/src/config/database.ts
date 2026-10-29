import { Pool } from 'pg';
import config from './index';

const pool = new Pool({
  connectionString: config.database.url,
  max: 20,
  idleTimeoutMillis: 30000,
  connectionTimeoutMillis: 10000,
  ssl: config.database.ssl ? { rejectUnauthorized: false } : undefined,
});

pool.on('error', (err) => {
  // Hosted databases (Neon, Render...) may drop idle connections; the pool reconnects on its own.
  console.error('Unexpected error on idle database client', err.message);
});

pool.on('connect', () => {
  if (config.isDevelopment) {
    console.log('📦 Database client connected');
  }
});

export const query = async (text: string, params?: unknown[]) => {
  const start = Date.now();
  const result = await pool.query(text, params);
  const duration = Date.now() - start;
  if (config.isDevelopment) {
    console.log('Executed query', { text: text.substring(0, 80), duration: `${duration}ms`, rows: result.rowCount });
  }
  return result;
};

export const getClient = async () => {
  const client = await pool.connect();
  return client;
};

export default pool;
