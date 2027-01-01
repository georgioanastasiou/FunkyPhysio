'use server';

import { createHash } from 'node:crypto';
import { revalidatePath } from 'next/cache';
import { cookies, headers } from 'next/headers';
import { redirect } from 'next/navigation';
import { z } from 'zod';
import { t } from '../../components/exercises/strings';
import { BODY_PARTS } from '../../components/exercises/types';
import { requireAdmin } from './auth';
import * as repo from './repo';
import { checkCredentials, createSessionToken, isConfigured, SESSION_COOKIE, SESSION_SECONDS } from './session';
import { createVideoUpload, signedEmbedUrl, type SignedUpload } from './video';

// Every export here is a public endpoint. Each one except login must call requireAdmin first.

const text = (max: number) => z.string().trim().min(1).max(max);
const id = text(64);
const items = z.array(z.object({ exerciseId: id, dose: text(200) })).min(1).max(40)
  .refine((list) => new Set(list.map((i) => i.exerciseId)).size === list.length);
const exerciseInput = z.object({
  name: text(120),
  bodyPart: z.enum(BODY_PARTS),
  tags: z.array(text(40)).max(20),
  defaultDose: text(200),
  cues: z.array(text(300)).max(20),
  bunnyVideoId: z.string().trim().regex(/^[A-Za-z0-9-]{8,64}$/).nullable(),
});
const programInput = z.object({
  clientFirstName: text(40),
  title: text(120),
  note: z.string().trim().max(1000),
  days: z.number().int().min(1).max(365),
  items,
});

export async function login(_: string | null, form: FormData): Promise<string | null> {
  if (!isConfigured()) return t.login.notConfigured;
  const forwarded = (await headers()).get('x-forwarded-for')?.split(',')[0].trim() || 'unknown';
  const key = createHash('sha256').update(forwarded).digest('hex').slice(0, 32);
  if (!(await repo.takeLoginAttempt(key))) return t.login.tooMany;
  if (!(await checkCredentials(String(form.get('email') ?? ''), String(form.get('password') ?? '')))) {
    return t.login.wrong;
  }
  await repo.clearLoginAttempts(key);
  (await cookies()).set(SESSION_COOKIE, await createSessionToken(), {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax',
    path: '/',
    maxAge: SESSION_SECONDS,
  });
  redirect('/admin');
}

export async function logout() {
  await requireAdmin();
  (await cookies()).delete(SESSION_COOKIE);
  redirect('/admin/login');
}

export async function saveExercise(input: unknown, exerciseId?: string): Promise<{ error: string } | void> {
  await requireAdmin();
  const parsed = exerciseInput.safeParse(input);
  if (!parsed.success) return { error: t.form.invalid };
  await repo.saveExercise(parsed.data, exerciseId ? id.parse(exerciseId) : undefined);
  revalidatePath('/admin', 'layout');
}

export async function setArchived(exerciseId: string, archived: boolean) {
  await requireAdmin();
  await repo.setArchived(id.parse(exerciseId), z.boolean().parse(archived));
  revalidatePath('/admin', 'layout');
}

export async function saveTemplate(name: string, list: unknown) {
  await requireAdmin();
  await repo.createTemplate(text(80).parse(name), items.parse(list));
  revalidatePath('/admin', 'layout');
}

export async function createProgram(input: unknown): Promise<{ token: string } | { error: string }> {
  await requireAdmin();
  const parsed = programInput.safeParse(input);
  if (!parsed.success) return { error: t.basket.invalid };
  try {
    const token = await repo.createProgram(parsed.data);
    revalidatePath('/admin', 'layout');
    return { token };
  } catch {
    return { error: t.basket.failed };
  }
}

export async function revokeProgram(programId: string) {
  await requireAdmin();
  await repo.revokeProgram(id.parse(programId));
  revalidatePath('/admin', 'layout');
}

export async function previewVideo(videoId: string): Promise<string | null> {
  await requireAdmin();
  return signedEmbedUrl(z.string().trim().max(64).parse(videoId));
}

export async function startVideoUpload(title: string): Promise<SignedUpload | { error: string }> {
  await requireAdmin();
  const name = text(120).safeParse(title.slice(0, 120));
  if (!name.success) return { error: t.form.uploadFailed };
  try {
    return (await createVideoUpload(name.data)) ?? { error: t.form.uploadNotSetUp };
  } catch (error) {
    console.error(error instanceof Error ? error.message : error);
    return { error: t.form.uploadFailed };
  }
}
