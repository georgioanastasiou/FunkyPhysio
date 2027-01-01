import { createHash } from 'node:crypto';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { createVideoUpload } from '../src/server/exercises/video';

const GUID = '11111111-2222-3333-4444-555555555555';

beforeEach(() => {
  vi.stubEnv('BUNNY_LIBRARY_ID', '12345');
  vi.stubEnv('BUNNY_API_KEY', 'secret-api-key');
});
afterEach(() => {
  vi.unstubAllEnvs();
  vi.unstubAllGlobals();
});

describe('video upload', () => {
  it('creates the video and signs the upload without exposing the key', async () => {
    const fetchMock = vi.fn(async () => Response.json({ guid: GUID }));
    vi.stubGlobal('fetch', fetchMock);

    const signed = await createVideoUpload('Heel raises', 1_000_000_000_000);

    const expires = 1_000_000_000 + 6 * 60 * 60;
    expect(signed).toEqual({
      videoId: GUID,
      libraryId: '12345',
      expires,
      signature: createHash('sha256').update(`12345secret-api-key${expires}${GUID}`).digest('hex'),
    });
    expect(fetchMock).toHaveBeenCalledWith(
      'https://video.bunnycdn.com/library/12345/videos',
      expect.objectContaining({ method: 'POST', body: JSON.stringify({ title: 'Heel raises' }) }),
    );
    expect(JSON.stringify(signed)).not.toContain('secret-api-key');
  });

  it('does nothing until the key is set', async () => {
    vi.stubEnv('BUNNY_API_KEY', '');
    const fetchMock = vi.fn();
    vi.stubGlobal('fetch', fetchMock);
    expect(await createVideoUpload('x')).toBeNull();
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it('fails when Bunny refuses', async () => {
    vi.stubGlobal('fetch', vi.fn(async () => new Response('no', { status: 401 })));
    await expect(createVideoUpload('x')).rejects.toThrow('401');
  });
});
