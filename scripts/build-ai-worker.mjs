// Bundles the Cloudflare Worker (ai-worker/src) into one file, ai-worker/worker.js,
// ready to paste into the Cloudflare dashboard's code editor.
import { build } from '../site/node_modules/esbuild/lib/main.js';

await build({
  entryPoints: ['ai-worker/src/index.js'],
  outfile: 'ai-worker/worker.js',
  bundle: true,
  format: 'esm',
  platform: 'neutral',
  target: 'es2022',
  charset: 'utf8',
  banner: { js: '// MAWTEN AI Worker: built from ai-worker/src by scripts/build-ai-worker.mjs. Paste this whole file into Cloudflare.' },
});
console.log('Worker ready: ai-worker/worker.js');
