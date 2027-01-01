// Saves the Bunny Stream library API key, needed to upload videos from the app.
// Run it yourself in a terminal: npm run bunny:key
// The key is checked with Bunny, written to .env.local, and never printed.
import { readFileSync, writeFileSync } from 'node:fs';
import { createInterface } from 'node:readline';
import { Writable } from 'node:stream';

if (!process.stdin.isTTY) {
  console.error('Run this in a terminal, so the key can be pasted privately.');
  process.exit(1);
}

const file = '.env.local';
const lines = readFileSync(file, 'utf8').split('\n');
const library = lines.find((l) => l.startsWith('BUNNY_LIBRARY_ID='))?.split('=')[1].trim();
if (!library) {
  console.error('Nothing saved: BUNNY_LIBRARY_ID is missing from .env.local.');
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
const key = await new Promise((resolve) => {
  rl.question('Paste the library API Key (it stays hidden) and press Enter: ', resolve);
  hidden = true;
});
hidden = false;
process.stdout.write('\n');
rl.close();

const answer = await fetch(`https://video.bunnycdn.com/library/${encodeURIComponent(library)}/videos?itemsPerPage=1`, {
  headers: { AccessKey: key.trim() },
});
if (!answer.ok) {
  console.error(`Nothing saved: Bunny refused that key (status ${answer.status}). Copy the API Key of library ${library}.`);
  process.exit(1);
}

const line = `BUNNY_API_KEY=${key.trim()}`;
const at = lines.findIndex((l) => l.startsWith('BUNNY_API_KEY='));
if (at >= 0) lines[at] = line;
else lines.splice(lines.at(-1) === '' ? lines.length - 1 : lines.length, 0, line);
writeFileSync(file, lines.join('\n'));
console.log('Key accepted by Bunny and saved to .env.local.');
