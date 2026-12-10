import express from 'express';
import compression from 'compression';
import fs from 'node:fs';
import path from 'node:path';
import './db.js';
import { PORT, TRUST_PROXY, ROOT_DIR, UPLOAD_DIR, ADMIN_EMAIL, PUBLIC_URL } from './config.js';
import { cleanup, csrfGuard, loadUser } from './auth.js';
import { mailEnabled } from './events.js';
import account from './routes/account.js';
import learning from './routes/learning.js';
import plan from './routes/plan.js';
import achievements from './routes/achievements.js';
import chat from './routes/chat.js';
import community from './routes/community.js';
import admin from './routes/admin.js';
import google from './routes/google.js';

const app = express();
app.disable('x-powered-by');
app.set('trust proxy', TRUST_PROXY);
// Gzip text responses, but never the chat stream (it must reach the visitor word by word).
app.use(compression({ filter: (req, res) => !req.path.startsWith('/api/chat') && compression.filter(req, res) }));

app.use((_req, res, next) => {
  res.set({
    'X-Content-Type-Options': 'nosniff',
    'Referrer-Policy': 'strict-origin-when-cross-origin',
    'Permissions-Policy': 'camera=(), geolocation=(), microphone=(self)',
  });
  next();
});

const api = express.Router();
api.use(express.json({ limit: '200kb' }));
api.use(csrfGuard);
api.use(loadUser);
api.get('/health', (_req, res) => res.json({ ok: true }));
api.use(account, google, learning, plan, achievements, chat, community, admin);
api.use((_req, res) => res.status(404).json({ error: 'not_found' }));
api.use((err, _req, res, _next) => {
  console.error('[api]', err);
  res.status(err.status || 500).json({ error: err.type === 'entity.too.large' ? 'too_large' : 'server_error' });
});
app.use('/api', api);

app.use('/uploads', express.static(UPLOAD_DIR, { maxAge: '7d', fallthrough: false }));

// The detective game (its own build) and the site (SPA).
const gameDist = path.join(ROOT_DIR, 'game', 'dist');
const siteDist = path.join(ROOT_DIR, 'site', 'dist');
if (fs.existsSync(gameDist)) app.use('/play/case-001', express.static(gameDist, { maxAge: '1h' }));
if (fs.existsSync(siteDist)) {
  // Built files have hashed names, so they can be cached for a year; index.html is always re-checked.
  app.use('/assets', express.static(path.join(siteDist, 'assets'), { maxAge: '1y', immutable: true }));
  app.use(express.static(siteDist, { index: false, maxAge: '7d' }));
  app.get(/^\/(?!api\/|uploads\/|play\/).*/, (_req, res) => res.set('Cache-Control', 'no-cache').sendFile(path.join(siteDist, 'index.html')));
} else {
  app.get('/', (_req, res) => res.type('text').send('MAWTEN API is running. Build the site (npm run build) or use the Vite dev server.'));
}

cleanup();
setInterval(cleanup, 60 * 60_000).unref();

app.listen(PORT, () => {
  console.log(`MAWTEN server on ${PUBLIC_URL} (port ${PORT})`);
  if (!ADMIN_EMAIL) console.log('  · ADMIN_EMAIL is not set: no admin account and no admin notifications.');
  if (!mailEnabled()) console.log('  · SMTP is not configured: emails are printed here instead of being sent.');
});
