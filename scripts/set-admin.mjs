// Sets the admin email and password. Run it yourself in a terminal: npm run admin:password
// Only the Argon2id hash is written to .env.local, never the password.
import { randomBytes } from 'node:crypto';
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { createInterface } from 'node:readline';
import { Writable } from 'node:stream';
import { hash } from '@node-rs/argon2';

if (!process.stdin.isTTY) {
  console.error('Run this in a terminal, so the password can be typed privately.');
  process.exit(1);
}

let hidden = false;
const output = new Writable({
  write(chunk, _, done) {
    if (!hidden) process.stdout.write(chunk);
    done();
  },
});
const rl = createInterface({ input: process.stdin, output, terminal: true });
const ask = (question, secret = false) =>
  new Promise((resolve) => {
    rl.question(question, (answer) => {
      hidden = false;
      if (secret) process.stdout.write('\n');
      resolve(answer);
    });
    hidden = secret;
  });

const email = (await ask('Admin email: ')).trim();
const password = await ask('New password (at least 12 characters): ', true);
const again = await ask('Repeat password: ', true);
rl.close();
if (!email.includes('@') || password.length < 12 || password !== again) {
  console.error('Nothing saved: check the email, use 12 or more characters, and type the same password twice.');
  process.exit(1);
}

const file = '.env.local';
const lines = existsSync(file) ? readFileSync(file, 'utf8').split('\n') : [];
const set = (name, value) => {
  const at = lines.findIndex((l) => l.startsWith(`${name}=`));
  if (at >= 0) lines[at] = `${name}=${value}`;
  else lines.splice(lines.at(-1) === '' ? lines.length - 1 : lines.length, 0, `${name}=${value}`);
};
set('ADMIN_EMAIL', email);
set('ADMIN_PASSWORD_HASH', Buffer.from(await hash(password)).toString('base64'));
if (!lines.some((l) => /^SESSION_SECRET=.{32,}/.test(l))) set('SESSION_SECRET', randomBytes(32).toString('base64url'));
writeFileSync(file, lines.join('\n'));
console.log('Saved to .env.local. Restart the dev server, then sign in at /admin/login.');
