import { eq } from 'drizzle-orm';
import { beforeAll, describe, expect, it, vi } from 'vitest';
import { testDb } from './setup';

const holder = vi.hoisted(() => ({ db: null as unknown }));
vi.mock('../src/server/exercises/db', () => ({ getDb: () => holder.db }));

import { getClientView } from '../src/server/exercises/client-view';
import * as repo from '../src/server/exercises/repo';
import { programs } from '../src/server/exercises/schema';
import { signedEmbedUrl } from '../src/server/exercises/video';

let db: Awaited<ReturnType<typeof testDb>>;
const ids: Record<string, string> = {};

beforeAll(async () => {
  db = await testDb();
  holder.db = db;
  for (const name of ['Alpha', 'Bravo', 'Charlie']) {
    await repo.saveExercise({
      name,
      bodyPart: 'knee',
      tags: [],
      defaultDose: 'library dose',
      cues: [],
      bunnyVideoId: `video-${name.toLowerCase()}`,
    });
  }
  for (const e of await repo.listExercises()) ids[e.name] = e.id;
});

const create = (names: string[]) =>
  repo.createProgram({
    clientFirstName: 'Sam',
    title: 'Test program',
    note: '',
    days: 90,
    items: names.map((n) => ({ exerciseId: ids[n], dose: `dose for ${n}` })),
  });

describe('client links', () => {
  it('has a 128-bit URL-safe token', async () => {
    const [a, b] = [await create(['Alpha']), await create(['Alpha'])];
    expect(a).toMatch(/^[A-Za-z0-9_-]{22}$/);
    expect(a).not.toBe(b);
  });

  it('shows exactly the chosen exercises, in order, with the edited doses', async () => {
    const view = await getClientView(await create(['Charlie', 'Alpha']));
    expect(view!.items.map((i) => [i.position, i.name, i.dose])).toEqual([
      [1, 'Charlie', 'dose for Charlie'],
      [2, 'Alpha', 'dose for Alpha'],
    ]);
    const sent = JSON.stringify(view);
    expect(sent).not.toContain('Bravo');
    expect(sent).not.toContain(ids.Charlie);
  });

  it('keeps working when a library exercise is edited or archived', async () => {
    const token = await create(['Bravo']);
    const bravo = (await repo.getExercise(ids.Bravo))!;
    await repo.saveExercise({ ...bravo, defaultDose: 'changed later' }, ids.Bravo);
    await repo.setArchived(ids.Bravo, true);
    expect((await getClientView(token))!.items[0].dose).toBe('dose for Bravo');
    await expect(create(['Bravo'])).rejects.toThrow();
    await repo.setArchived(ids.Bravo, false);
  });

  it('closes expired, revoked and unknown links the same way', async () => {
    const expired = await create(['Alpha']);
    await db.update(programs).set({ expiresAt: new Date(Date.now() - 1000) }).where(eq(programs.token, expired));
    const revoked = await create(['Alpha']);
    const row = (await repo.listPrograms()).find((p) => p.token === revoked)!;
    expect(await getClientView(revoked)).not.toBeNull();
    await repo.revokeProgram(row.id);
    for (const token of [expired, revoked, 'A'.repeat(22), 'nonsense', "' or 1=1 --"]) {
      expect(await getClientView(token)).toBeNull();
    }
  });

  it('signs a video only for the exercise being played', async () => {
    vi.stubEnv('BUNNY_LIBRARY_ID', '123');
    vi.stubEnv('BUNNY_TOKEN_KEY', 'test-key');
    const view = await getClientView(await create(['Alpha', 'Charlie']), 2);
    expect(view!.items[0].videoUrl).toBeNull();
    expect(view!.items[1].videoUrl).toContain('/embed/123/video-charlie?token=');
    vi.unstubAllEnvs();
  });
});

describe('video signing', () => {
  it('matches SHA256(key + video id + expiry) and expires in an hour', async () => {
    vi.stubEnv('BUNNY_LIBRARY_ID', '759');
    vi.stubEnv('BUNNY_TOKEN_KEY', 'secret');
    const url = new URL(signedEmbedUrl('abcdefgh-1234', 1_000_000_000)!);
    const { createHash } = await import('node:crypto');
    expect(url.searchParams.get('expires')).toBe('1003600');
    expect(url.searchParams.get('token')).toBe(createHash('sha256').update('secretabcdefgh-12341003600').digest('hex'));
    expect(signedEmbedUrl('../../evil', 0)).toBeNull();
    vi.unstubAllEnvs();
    expect(signedEmbedUrl('abcdefgh-1234')).toBeNull();
  });
});
