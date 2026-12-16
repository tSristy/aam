// Puts together the folder that is uploaded to the host after `next build`.
//
// Next.js writes a self-contained server to .next/standalone, but leaves the
// static assets (.next/static) and the public/ folder outside it. This copies
// them in, so deploy/frontend/ can be uploaded as it is and started with
// `node server.js` (cPanel "Application startup file": server.js).
import { cpSync, existsSync, mkdirSync, rmSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const standalone = join(root, '.next', 'standalone');
const out = join(root, 'deploy', 'frontend');

if (!existsSync(join(standalone, 'server.js'))) {
  console.error('No .next/standalone/server.js found. Run "next build" with output: "standalone" first.');
  process.exit(1);
}

rmSync(out, { recursive: true, force: true });
mkdirSync(out, { recursive: true });
cpSync(standalone, out, { recursive: true, dereference: true });
cpSync(join(root, '.next', 'static'), join(out, '.next', 'static'), { recursive: true });
cpSync(join(root, 'public'), join(out, 'public'), { recursive: true });

// Local .env files must never be uploaded: the host's settings are used instead.
for (const name of ['.env', '.env.local', '.env.production', '.env.production.local']) {
  rmSync(join(out, name), { force: true });
}

// Touching tmp/restart.txt makes Passenger (cPanel) restart the app.
mkdirSync(join(out, 'tmp'), { recursive: true });
writeFileSync(join(out, 'tmp', 'restart.txt'), new Date().toISOString());

console.log(`Ready to upload: ${out}`);
