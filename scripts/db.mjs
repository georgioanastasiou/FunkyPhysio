// Shared by the maintenance scripts: loads .env.local and opens one connection.
import nextEnv from '@next/env';
import pg from 'pg';

nextEnv.loadEnvConfig(process.cwd(), true, { info: () => {}, error: console.error });

export async function connect() {
  if (!process.env.DATABASE_URL) throw new Error('DATABASE_URL is not set');
  const client = new pg.Client({
    connectionString: process.env.DATABASE_URL.replace('sslmode=require', 'sslmode=verify-full'),
  });
  await client.connect();
  return client;
}
