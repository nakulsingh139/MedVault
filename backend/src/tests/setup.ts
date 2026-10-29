import dotenv from 'dotenv';
import path from 'path';

// Load test env
dotenv.config({ path: path.resolve(__dirname, '../../.env') });

// Suppress console logs during tests
if (process.env.NODE_ENV === 'test') {
  jest.spyOn(console, 'log').mockImplementation(() => {});
  jest.spyOn(console, 'debug').mockImplementation(() => {});
}
