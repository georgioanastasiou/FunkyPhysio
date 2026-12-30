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
