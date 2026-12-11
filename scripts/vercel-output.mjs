// After the site and the game are built, put them together in public/, the folder Vercel serves:
// the site at the root and the game under /play/case-001, the same addresses the Express server uses.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const out = path.join(root, 'public');
const site = path.join(root, 'site', 'dist');
const game = path.join(root, 'game', 'dist');

for (const dir of [site, game]) {
  if (!fs.existsSync(path.join(dir, 'index.html'))) throw new Error(`Missing build: ${dir}`);
}
fs.rmSync(out, { recursive: true, force: true });
fs.cpSync(site, out, { recursive: true });
fs.cpSync(game, path.join(out, 'play', 'case-001'), { recursive: true });
console.log('Vercel output ready in public/');
