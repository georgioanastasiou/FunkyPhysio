import { sql } from 'drizzle-orm';
import { index, integer, pgEnum, pgTable, primaryKey, serial, text, timestamp, uniqueIndex } from 'drizzle-orm/pg-core';
import { BODY_PARTS } from '../../components/exercises/types';

export const bodyPart = pgEnum('body_part', BODY_PARTS);

const id = () => text('id').primaryKey().default(sql`gen_random_uuid()::text`);
const at = (name: string) => timestamp(name, { withTimezone: true });

export const exercises = pgTable('exercises', {
  id: id(),
  name: text('name').notNull(),
  slug: text('slug').notNull().unique(),
  bodyPart: bodyPart('body_part').notNull(),
  tags: text('tags').array().notNull().default(sql`'{}'::text[]`),
  defaultDose: text('default_dose').notNull(),
  cues: text('cues').array().notNull().default(sql`'{}'::text[]`),
  bunnyVideoId: text('bunny_video_id'),
  archivedAt: at('archived_at'),
  createdAt: at('created_at').notNull().defaultNow(),
  updatedAt: at('updated_at').notNull().defaultNow(),
});

export const templates = pgTable('templates', {
  id: id(),
  name: text('name').notNull(),
  createdAt: at('created_at').notNull().defaultNow(),
});

export const templateExercises = pgTable(
  'template_exercises',
  {
    templateId: text('template_id').notNull().references(() => templates.id, { onDelete: 'cascade' }),
    exerciseId: text('exercise_id').notNull().references(() => exercises.id),
    position: integer('position').notNull(),
    dose: text('dose').notNull(),
  },
  (t) => [primaryKey({ columns: [t.templateId, t.position] })],
);

export const programs = pgTable('programs', {
  id: id(),
  token: text('token').notNull().unique(),
  clientFirstName: text('client_first_name').notNull(),
  title: text('title').notNull(),
  note: text('note'),
  createdAt: at('created_at').notNull().defaultNow(),
  expiresAt: at('expires_at').notNull(),
  revokedAt: at('revoked_at'),
});

export const programExercises = pgTable(
  'program_exercises',
  {
    id: id(),
    programId: text('program_id').notNull().references(() => programs.id, { onDelete: 'cascade' }),
    // No cascade: an exercise used in a sent program can never be hard-deleted.
    exerciseId: text('exercise_id').notNull().references(() => exercises.id),
    position: integer('position').notNull(),
    dose: text('dose').notNull(),
  },
  (t) => [uniqueIndex('program_exercises_position').on(t.programId, t.position)],
);

export const loginAttempts = pgTable(
  'login_attempts',
  {
    id: serial('id').primaryKey(),
    /** Hash of the caller's IP address. The address itself is not stored. */
    key: text('key').notNull(),
    createdAt: at('created_at').notNull().defaultNow(),
  },
  (t) => [index('login_attempts_key').on(t.key, t.createdAt)],
);
