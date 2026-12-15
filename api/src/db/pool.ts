import 'dotenv/config';
import { Pool } from 'pg';

// Comparte conexiones PostgreSQL y habilita SSL para conexiones configuradas por URL.
export const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
  ...(process.env.DATABASE_URL === undefined ? {} : { ssl: { rejectUnauthorized: false } }),
});
