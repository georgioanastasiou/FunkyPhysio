import { attachDatabasePool } from '@vercel/functions';
import { drizzle, type NodePgDatabase } from 'drizzle-orm/node-postgres';
import { Pool } from 'pg';
import * as schema from './schema';

let db: NodePgDatabase<typeof schema> | undefined;

/** Connects on first use, so the public site builds and runs without a database. */
export function getDb() {
  if (!db) {
    const url = process.env.DATABASE_URL;
    if (!url) throw new Error('DATABASE_URL is not set');
    // pg already verifies the certificate for "require"; naming it avoids its warning.
    const pool = new Pool({ connectionString: url.replace('sslmode=require', 'sslmode=verify-full') });
    attachDatabasePool(pool);
    db = drizzle(pool, { schema });
  }
  return db;
}
