import { loadEnvConfig } from '@next/env';
import { defineConfig } from 'drizzle-kit';

loadEnvConfig(process.cwd());

// Migrations use Neon's direct connection, which is the pooled host without "-pooler".
const url = (process.env.DATABASE_URL ?? '').replace('-pooler.', '.').replace('sslmode=require', 'sslmode=verify-full');

export default defineConfig({
  schema: './src/server/exercises/schema.ts',
  out: './drizzle',
  dialect: 'postgresql',
  dbCredentials: { url },
});
