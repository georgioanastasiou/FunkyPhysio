import { createHash } from 'node:crypto';
import { verify } from '@node-rs/argon2';
import { jwtVerify, SignJWT } from 'jose';

export const SESSION_COOKIE = 'fp_admin';
export const SESSION_SECONDS = 7 * 24 * 60 * 60;

/** ADMIN_PASSWORD_HASH is base64, because a raw Argon2 hash gets mangled by "$" expansion in .env files. */
function passwordHash(): string {
  const value = process.env.ADMIN_PASSWORD_HASH ?? '';
  return value.startsWith('$') ? value : Buffer.from(value, 'base64').toString('utf8');
}

function config() {
  const secret = process.env.SESSION_SECRET ?? '';
  const email = (process.env.ADMIN_EMAIL ?? '').toLowerCase();
  const hash = passwordHash();
  if (secret.length < 32 || !email || !hash.startsWith('$argon2')) return null;
  return {
    email,
    hash,
    key: new TextEncoder().encode(secret),
    // Changing the password signs out existing sessions.
    version: createHash('sha256').update(hash).digest('hex').slice(0, 16),
  };
}

export const isConfigured = () => config() !== null;

export async function checkCredentials(email: string, password: string) {
  const c = config();
  if (!c) return false;
  // Always verify, so a wrong email takes as long as a wrong password.
  const passwordOk = await verify(c.hash, password).catch(() => false);
  return passwordOk && email.trim().toLowerCase() === c.email;
}

export async function createSessionToken() {
  const c = config();
  if (!c) throw new Error('Admin sign-in is not configured');
  return new SignJWT({ v: c.version })
    .setProtectedHeader({ alg: 'HS256' })
    .setSubject(c.email)
    .setIssuedAt()
    .setExpirationTime(`${SESSION_SECONDS}s`)
    .sign(c.key);
}

export async function isValidSession(token: string | undefined) {
  const c = config();
  if (!c || !token) return false;
  try {
    const { payload } = await jwtVerify(token, c.key, { algorithms: ['HS256'] });
    return payload.sub === c.email && payload.v === c.version;
  } catch {
    return false;
  }
}
