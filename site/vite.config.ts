import { defineConfig, type Plugin } from 'vite';
import react from '@vitejs/plugin-react';
import { fileURLToPath } from 'node:url';

// In development the API, uploads and the game are served by the backend (port 5300).
const backend = 'http://localhost:5300';

// VITE_STATIC=1 builds the site to run without a server (GitHub Pages): the server code in ../server/src is bundled
// into the page, with the few Node modules it uses swapped for the browser versions in src/static.
const STATIC = process.env.VITE_STATIC === '1';
const local = (p: string) => fileURLToPath(new URL(p, import.meta.url));

/** Inside ../server/src, use the static config.ts and ai.ts instead of the server's config.js and ai.js. */
function serverInBrowser(): Plugin {
  return {
    name: 'mawten-server-in-browser',
    enforce: 'pre',
    resolveId(source, importer) {
      if (!importer || !/[\\/]server[\\/]src[\\/]/.test(importer)) return null;
      if (/(^|\/)config\.js$/.test(source)) return local('./src/static/config.ts');
      if (/(^|\/)ai\.js$/.test(source)) return local('./src/static/ai.ts');
      return null;
    },
  };
}

export default defineConfig({
  // On GitHub Pages the site lives in a folder named after the repository, e.g. /mawten/.
  base: process.env.BASE || '/',
  plugins: [react(), STATIC && serverInBrowser()],
  resolve: {
    alias: {
      // The server code runs in the page only in the static build; the normal build gets a stub instead.
      '@mawten/static-server': local(STATIC ? './src/static/server.ts' : './src/static/unavailable.ts'),
      ...(STATIC && {
        express: local('./src/static/shims/express.ts'),
        libsql: local('./src/static/shims/libsql.ts'),
        nodemailer: local('./src/static/shims/nodemailer.ts'),
        'node:crypto': local('./src/static/shims/crypto.ts'),
        'node:fs': local('./src/static/shims/fs.ts'),
        'node:path': local('./src/static/shims/path.ts'),
      }),
    },
  },
  build: { target: 'es2022' },
  server: {
    port: 5190,
    proxy: STATIC ? undefined : { '/api': backend, '/uploads': backend, '/play': backend },
    fs: { allow: ['..'] },
  },
});
