// Writes every table to backups/. The files contain client first names: keep them private.
import { mkdirSync, writeFileSync } from 'node:fs';
import { connect } from './db.mjs';

const tables = ['exercises', 'templates', 'template_exercises', 'programs', 'program_exercises'];
const db = await connect();
const dump = {};
try {
  for (const table of tables) dump[table] = (await db.query(`select * from ${table}`)).rows;
} finally {
  await db.end();
}
mkdirSync('backups', { recursive: true });
const file = `backups/exercises-${new Date().toISOString().replace(/[:.]/g, '-')}.json`;
writeFileSync(file, JSON.stringify(dump, null, 2), { mode: 0o600 });
console.log(`Saved ${file}`);
