// Sample content for development (spec section 11). Review it before any real
// client sees it. Cues are left empty on purpose. Safe to run more than once.
import { connect } from './db.mjs';

const seed = [
  ['neck', 'Chin tuck', '3 × 10 · daily', ['posture']],
  ['neck', 'Neck rotation, seated', '2 × 10 each side · daily', ['mobility']],
  ['shoulder', 'External rotation (band)', '3 × 12 · every other day', ['rotator cuff']],
  ['shoulder', 'Wall slide', '3 × 10 · daily', ['mobility']],
  ['elbow', 'Eccentric wrist extension', '3 × 15 · daily', ['forearm']],
  ['wrist', 'Wrist extensor stretch', '2 × 30 s · daily', ['stretch']],
  ['back', 'Cat-cow', '2 × 10 · daily', ['mobility']],
  ['back', 'Bird dog', '3 × 8 each side', ['core', 'balance']],
  ['hip', 'Side-lying hip abduction', '3 × 12 · every other day', ['glutes']],
  ['hip', 'Glute bridge', '3 × 12 · every other day', ['glutes']],
  ['knee', 'Spanish squat (band)', '3 × 45 s hold · daily', ['quads']],
  ['knee', 'Step-down, 15 cm box', '3 × 10 each leg · daily', ['balance']],
  ['knee', 'Quad stretch, standing', '2 × 30 s · after training', ['mobility']],
  ['ankle', 'Knee-to-wall', '3 × 10 each side · daily', ['mobility', 'dorsiflexion']],
  ['ankle', 'Calf raise', '3 × 15 · every other day', ['strength']],
];
const kneeStarter = ['Spanish squat (band)', 'Step-down, 15 cm box', 'Side-lying hip abduction', 'Quad stretch, standing'];
const slugify = (name) => name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');

const db = await connect();
try {
  await db.query('begin');
  for (const [bodyPart, name, dose, tags] of seed) {
    await db.query(
      `insert into exercises (name, slug, body_part, default_dose, tags) values ($1, $2, $3, $4, $5)
       on conflict (slug) do nothing`,
      [name, slugify(name), bodyPart, dose, tags],
    );
  }
  const existing = await db.query('select 1 from templates where name = $1', ['Knee starter']);
  if (!existing.rowCount) {
    const { rows } = await db.query('insert into templates (name) values ($1) returning id', ['Knee starter']);
    for (const [i, name] of kneeStarter.entries()) {
      await db.query(
        `insert into template_exercises (template_id, exercise_id, position, dose)
         select $1, id, $2, default_dose from exercises where slug = $3`,
        [rows[0].id, i + 1, slugify(name)],
      );
    }
  }
  await db.query('commit');
  const { rows } = await db.query('select count(*)::int as n from exercises');
  console.log(`Seed done. Exercises in the database: ${rows[0].n}`);
} finally {
  await db.end();
}
