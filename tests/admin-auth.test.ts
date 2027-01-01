import { hash } from '@node-rs/argon2';
import { SignJWT } from 'jose';
import { beforeAll, beforeEach, describe, expect, it, vi } from 'vitest';
import { testDb } from './setup';

const holder = vi.hoisted(() => ({ db: null as unknown, cookie: undefined as string | undefined }));
vi.mock('../src/server/exercises/db', () => ({ getDb: () => holder.db }));
vi.mock('next/headers', () => ({
  cookies: async () => ({
    get: () => (holder.cookie ? { value: holder.cookie } : undefined),
    set: (_: string, value: string) => void (holder.cookie = value),
    delete: () => void (holder.cookie = undefined),
  }),
  headers: async () => new Headers({ 'x-forwarded-for': '203.0.113.7' }),
}));
vi.mock('next/navigation', () => ({
  redirect: (to: string) => {
    throw new Error(`redirect:${to}`);
  },
  notFound: () => {
    throw new Error('notFound');
  },
}));
vi.mock('next/cache', () => ({ revalidatePath: () => {} }));

import * as actions from '../src/server/exercises/actions';
import * as repo from '../src/server/exercises/repo';
import { createSessionToken, isValidSession } from '../src/server/exercises/session';

const EMAIL = 'admin@example.com';
const PASSWORD = 'correct horse battery';

const form = (password: string) => {
  const data = new FormData();
  data.set('email', EMAIL);
  data.set('password', password);
  return data;
};

beforeAll(async () => {
  holder.db = await testDb();
  vi.stubEnv('ADMIN_EMAIL', EMAIL);
  vi.stubEnv('ADMIN_PASSWORD_HASH', Buffer.from(await hash(PASSWORD)).toString('base64'));
  vi.stubEnv('SESSION_SECRET', 'x'.repeat(40));
});
beforeEach(() => {
  holder.cookie = undefined;
});

// Every exported action except login, with harmless arguments.
const guarded: Record<string, () => Promise<unknown>> = {
  logout: () => actions.logout(),
  saveExercise: () => actions.saveExercise({}),
  setArchived: () => actions.setArchived('x', true),
  saveTemplate: () => actions.saveTemplate('x', []),
  createProgram: () => actions.createProgram({}),
  revokeProgram: () => actions.revokeProgram('x'),
  previewVideo: () => actions.previewVideo('abcdefgh'),
  startVideoUpload: () => actions.startVideoUpload('x'),
};

describe('admin auth', () => {
  it('covers every action', () => {
    expect(Object.keys(actions).sort()).toEqual([...Object.keys(guarded), 'login'].sort());
  });

  it.each(Object.keys(guarded))('%s rejects a signed-out request', async (name) => {
    await expect(guarded[name]()).rejects.toThrow('redirect:/admin/login');
  });

  it.each([
    ['library', () => import('../src/app/admin/page')],
    ['basket', () => import('../src/app/admin/basket/page')],
    ['programs', () => import('../src/app/admin/programs/page')],
    ['new exercise', () => import('../src/app/admin/exercises/new/page')],
  ])('the %s page rejects a signed-out request', async (_, load) => {
    const Page = (await load()).default as () => Promise<unknown>;
    await expect(Page()).rejects.toThrow('redirect:/admin/login');
  });

  it('the edit page rejects a signed-out request', async () => {
    const Page = (await import('../src/app/admin/exercises/[id]/page')).default;
    await expect(Page({ params: Promise.resolve({ id: 'x' }) })).rejects.toThrow('redirect:/admin/login');
  });

  it('accepts only its own unexpired tokens', async () => {
    const good = await createSessionToken();
    expect(await isValidSession(good)).toBe(true);
    expect(await isValidSession(`${good.slice(0, -4)}AAAA`)).toBe(false);
    const forged = await new SignJWT({ v: 'x' })
      .setProtectedHeader({ alg: 'HS256' })
      .setSubject(EMAIL)
      .setExpirationTime('1h')
      .sign(new TextEncoder().encode('y'.repeat(40)));
    expect(await isValidSession(forged)).toBe(false);
    vi.useFakeTimers();
    vi.setSystemTime(Date.now() + 8 * 24 * 60 * 60 * 1000);
    expect(await isValidSession(good)).toBe(false);
    vi.useRealTimers();
  });

  it('signs in with the right password and blocks repeated guesses', async () => {
    await expect(actions.login(null, form(PASSWORD))).rejects.toThrow('redirect:/admin');
    expect(await isValidSession(holder.cookie)).toBe(true);
    holder.cookie = undefined;
    for (let i = 0; i < 5; i++) expect(await actions.login(null, form('wrong'))).toMatch('Wrong email');
    expect(await actions.login(null, form(PASSWORD))).toMatch('Too many attempts');
    expect(holder.cookie).toBeUndefined();
  });

  it('fails closed when sign-in is not configured', async () => {
    const token = await createSessionToken();
    vi.stubEnv('SESSION_SECRET', '');
    expect(await isValidSession(token)).toBe(false);
    expect(await actions.login(null, form(PASSWORD))).toMatch('not set up');
    vi.stubEnv('SESSION_SECRET', 'x'.repeat(40));
    await repo.clearLoginAttempts('none');
  });
});
