import { randomBytes } from 'node:crypto';
import { and, asc, count, desc, eq, gt, inArray, isNull, lt } from 'drizzle-orm';
import type { Exercise, Item, SentProgram, Template } from '../../components/exercises/types';
import { getDb } from './db';
import { exercises, loginAttempts, programExercises, programs, templateExercises, templates } from './schema';

const DAY_MS = 24 * 60 * 60 * 1000;

const toExercise = (row: typeof exercises.$inferSelect): Exercise => ({
  id: row.id,
  name: row.name,
  bodyPart: row.bodyPart,
  tags: row.tags,
  defaultDose: row.defaultDose,
  cues: row.cues,
  bunnyVideoId: row.bunnyVideoId,
  archived: row.archivedAt !== null,
});

export async function listExercises(): Promise<Exercise[]> {
  const rows = await getDb().select().from(exercises).orderBy(asc(exercises.bodyPart), asc(exercises.name));
  return rows.map(toExercise);
}

export async function getExercise(id: string): Promise<Exercise | null> {
  const [row] = await getDb().select().from(exercises).where(eq(exercises.id, id));
  return row ? toExercise(row) : null;
}

export type ExerciseInput = Omit<Exercise, 'id' | 'archived'>;

const slugify = (name: string) =>
  name
    .toLowerCase()
    .normalize('NFKD')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '') || 'exercise';

export async function saveExercise(input: ExerciseInput, id?: string) {
  if (id) {
    await getDb().update(exercises).set({ ...input, updatedAt: new Date() }).where(eq(exercises.id, id));
    return;
  }
  const slug = `${slugify(input.name)}-${randomBytes(3).toString('hex')}`;
  await getDb().insert(exercises).values({ ...input, slug });
}

export async function setArchived(id: string, archived: boolean) {
  await getDb()
    .update(exercises)
    .set({ archivedAt: archived ? new Date() : null, updatedAt: new Date() })
    .where(eq(exercises.id, id));
}

export async function listTemplates(): Promise<Template[]> {
  const db = getDb();
  const [list, rows] = await Promise.all([
    db.select().from(templates).orderBy(asc(templates.name)),
    db.select().from(templateExercises).orderBy(asc(templateExercises.position)),
  ]);
  return list.map((t) => ({
    id: t.id,
    name: t.name,
    items: rows.filter((r) => r.templateId === t.id).map((r) => ({ exerciseId: r.exerciseId, dose: r.dose })),
  }));
}

export async function createTemplate(name: string, items: Item[]) {
  await getDb().transaction(async (tx) => {
    const [template] = await tx.insert(templates).values({ name }).returning({ id: templates.id });
    await tx
      .insert(templateExercises)
      .values(items.map((item, i) => ({ templateId: template.id, position: i + 1, ...item })));
  });
}

export type ProgramInput = { clientFirstName: string; title: string; note: string; days: number; items: Item[] };

export async function createProgram(input: ProgramInput): Promise<string> {
  const token = randomBytes(16).toString('base64url'); // 128 bits
  await getDb().transaction(async (tx) => {
    const ids = input.items.map((i) => i.exerciseId);
    const usable = await tx
      .select({ id: exercises.id })
      .from(exercises)
      .where(and(inArray(exercises.id, ids), isNull(exercises.archivedAt)));
    if (usable.length !== ids.length) throw new Error('The basket has an exercise that is no longer available.');
    const [program] = await tx
      .insert(programs)
      .values({
        token,
        clientFirstName: input.clientFirstName,
        title: input.title,
        note: input.note || null,
        expiresAt: new Date(Date.now() + input.days * DAY_MS),
      })
      .returning({ id: programs.id });
    await tx
      .insert(programExercises)
      .values(input.items.map((item, i) => ({ programId: program.id, position: i + 1, ...item })));
  });
  return token;
}

export async function listPrograms(): Promise<SentProgram[]> {
  const db = getDb();
  const [list, rows] = await Promise.all([
    db.select().from(programs).orderBy(desc(programs.createdAt)),
    db.select().from(programExercises).orderBy(asc(programExercises.position)),
  ]);
  return list.map((p) => ({
    id: p.id,
    token: p.token,
    clientFirstName: p.clientFirstName,
    title: p.title,
    note: p.note ?? '',
    createdAt: p.createdAt.toISOString(),
    expiresAt: p.expiresAt.toISOString(),
    revokedAt: p.revokedAt?.toISOString() ?? null,
    items: rows.filter((r) => r.programId === p.id).map((r) => ({ exerciseId: r.exerciseId, dose: r.dose })),
  }));
}

export async function revokeProgram(id: string) {
  await getDb()
    .update(programs)
    .set({ revokedAt: new Date() })
    .where(and(eq(programs.id, id), isNull(programs.revokedAt)));
}

/**
 * The only query behind the client pages. Returns null alike for unknown,
 * expired and revoked links.
 */
export async function findActiveProgram(token: string) {
  if (!/^[A-Za-z0-9_-]{22}$/.test(token)) return null;
  const db = getDb();
  const [program] = await db
    .select()
    .from(programs)
    .where(and(eq(programs.token, token), isNull(programs.revokedAt), gt(programs.expiresAt, new Date())));
  if (!program) return null;
  const items = await db
    .select({
      dose: programExercises.dose,
      name: exercises.name,
      cues: exercises.cues,
      bunnyVideoId: exercises.bunnyVideoId,
    })
    .from(programExercises)
    .innerJoin(exercises, eq(exercises.id, programExercises.exerciseId))
    .where(eq(programExercises.programId, program.id))
    .orderBy(asc(programExercises.position));
  return { program, items: items.map((item, i) => ({ position: i + 1, ...item })) };
}

/** Records the attempt first, so parallel requests cannot slip past the limit. */
export async function takeLoginAttempt(key: string): Promise<boolean> {
  const db = getDb();
  const since = new Date(Date.now() - 15 * 60 * 1000);
  await db.delete(loginAttempts).where(lt(loginAttempts.createdAt, since));
  await db.insert(loginAttempts).values({ key });
  const [mine] = await db.select({ n: count() }).from(loginAttempts).where(eq(loginAttempts.key, key));
  const [all] = await db.select({ n: count() }).from(loginAttempts);
  return mine.n <= 5 && all.n <= 50;
}

export async function clearLoginAttempts(key: string) {
  await getDb().delete(loginAttempts).where(eq(loginAttempts.key, key));
}
