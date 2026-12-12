// Builds MAWTEN for GitHub Pages into pages/: the site (running the server code in the browser, see
// site/src/static) at the root, and the CASE 001 game under play/case-001/.
// BASE is the folder the site is served from: /<repository>/ on GitHub Pages (default /mawten/).
import { execSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const out = path.join(root, 'pages');
let base = process.env.BASE || '/mawten/';
if (!base.endsWith('/')) base += '/';

const run = (cmd, cwd, env = {}) => execSync(cmd, { cwd: path.join(root, cwd), stdio: 'inherit', env: { ...process.env, ...env } });
const install = (dir) => run(fs.existsSync(path.join(root, dir, 'node_modules')) ? 'npm install --no-audit --no-fund' : 'npm ci --no-audit --no-fund', dir);

install('site');
install('game');
run('npm run build', 'game');
run('npm run build', 'site', { VITE_STATIC: '1', BASE: base });

fs.rmSync(out, { recursive: true, force: true });
fs.cpSync(path.join(root, 'site', 'dist'), out, { recursive: true });
fs.cpSync(path.join(root, 'game', 'dist'), path.join(out, 'play', 'case-001'), { recursive: true });
// GitHub Pages answers unknown addresses (e.g. /mawten/app/learn) with 404.html: make it the site, so its router takes over.
fs.copyFileSync(path.join(out, 'index.html'), path.join(out, '404.html'));
// Serve the files as they are (no Jekyll processing).
fs.writeFileSync(path.join(out, '.nojekyll'), '');
console.log(`GitHub Pages site ready in pages/ (served from ${base})`);
