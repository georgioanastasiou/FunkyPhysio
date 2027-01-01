import { createHash } from 'node:crypto';

const LIFETIME_SECONDS = 60 * 60;

/**
 * Bunny Stream "embed view token authentication":
 * token = SHA256_HEX(token security key + video id + expiry in unix seconds)
 */
export function signedEmbedUrl(videoId: string | null, now = Date.now()): string | null {
  const library = process.env.BUNNY_LIBRARY_ID;
  const key = process.env.BUNNY_TOKEN_KEY;
  if (!videoId || !library || !key || !/^[A-Za-z0-9-]{8,64}$/.test(videoId)) return null;
  const expires = Math.floor(now / 1000) + LIFETIME_SECONDS;
  const token = createHash('sha256').update(`${key}${videoId}${expires}`).digest('hex');
  return `https://player.mediadelivery.net/embed/${encodeURIComponent(library)}/${videoId}?token=${token}&expires=${expires}`;
}

const UPLOAD_SECONDS = 6 * 60 * 60;

export type SignedUpload = { videoId: string; libraryId: string; expires: number; signature: string };

/**
 * Creates an empty video in Bunny and signs a resumable upload for it:
 * signature = SHA256_HEX(library id + API key + expiry + video id).
 * The API key stays on the server. Returns null if uploading is not set up.
 */
export async function createVideoUpload(title: string, now = Date.now()): Promise<SignedUpload | null> {
  const libraryId = process.env.BUNNY_LIBRARY_ID;
  const key = process.env.BUNNY_API_KEY;
  if (!libraryId || !key) return null;

  const answer = await fetch(`https://video.bunnycdn.com/library/${encodeURIComponent(libraryId)}/videos`, {
    method: 'POST',
    headers: { AccessKey: key, 'Content-Type': 'application/json' },
    body: JSON.stringify({ title }),
    cache: 'no-store',
  });
  if (!answer.ok) throw new Error(`Bunny create video failed: ${answer.status}`);
  const { guid: videoId } = (await answer.json()) as { guid: string };

  const expires = Math.floor(now / 1000) + UPLOAD_SECONDS;
  const signature = createHash('sha256').update(`${libraryId}${key}${expires}${videoId}`).digest('hex');
  return { videoId, libraryId, expires, signature };
}
