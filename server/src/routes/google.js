import { Router } from 'express';
import crypto from 'node:crypto';
import { db, now } from '../db.js';
import { GOOGLE, IS_PROD, PUBLIC_URL, SITE_URL } from '../config.js';
import { endSession, parseCookies, publicUser, roleFor, startSession } from '../auth.js';
import { logEvent } from '../events.js';

/**
 * "Sign in with Google" — the standard OAuth 2.0 authorization-code flow, done on the server.
 * The client secret never reaches the browser. Needs GOOGLE_CLIENT_ID / GOOGLE_CLIENT_SECRET in server/.env.
 */
const r = Router();
const REDIRECT = `${PUBLIC_URL}/api/auth/google/callback`;
const STATE_COOKIE = 'mw_gstate';
const enabled = () => !!(GOOGLE.clientId && GOOGLE.clientSecret);
const back = (res, path) => res.redirect(`${SITE_URL}${path}`);

r.get('/auth/providers', (_req, res) => res.json({ google: enabled() }));

r.get('/auth/google', (req, res) => {
  if (!enabled()) return back(res, '/login?error=google_not_configured');
  const state = crypto.randomBytes(18).toString('base64url');
  res.append('Set-Cookie', `${STATE_COOKIE}=${state}; Path=/api/auth/google; HttpOnly; SameSite=Lax; Max-Age=600${IS_PROD ? '; Secure' : ''}`);
  const p = new URLSearchParams({
    client_id: GOOGLE.clientId,
    redirect_uri: REDIRECT,
    response_type: 'code',
    scope: 'openid email profile',
    state,
    prompt: 'select_account',
  });
  res.redirect(`https://accounts.google.com/o/oauth2/v2/auth?${p}`);
});

r.get('/auth/google/callback', async (req, res) => {
  const state = parseCookies(req.headers.cookie)[STATE_COOKIE];
  res.append('Set-Cookie', `${STATE_COOKIE}=; Path=/api/auth/google; HttpOnly; SameSite=Lax; Max-Age=0`);
  if (!enabled()) return back(res, '/login?error=google_not_configured');
  if (req.query.error) return back(res, '/login?error=google_cancelled');
  if (!state || state !== req.query.state || !req.query.code) return back(res, '/login?error=google_failed');
  try {
    const tok = await fetch('https://oauth2.googleapis.com/token', {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body: new URLSearchParams({
        code: String(req.query.code), client_id: GOOGLE.clientId, client_secret: GOOGLE.clientSecret,
        redirect_uri: REDIRECT, grant_type: 'authorization_code',
      }),
    }).then((x) => x.json());
    if (!tok.access_token) throw new Error(tok.error || 'no token');
    const info = await fetch('https://openidconnect.googleapis.com/v1/userinfo', { headers: { Authorization: `Bearer ${tok.access_token}` } }).then((x) => x.json());
    if (!info.sub || !info.email || !info.email_verified) throw new Error('unverified email');

    const email = String(info.email).toLowerCase();
    const name = String(info.given_name || info.name || email.split('@')[0]).slice(0, 40);
    let u = db.prepare('SELECT * FROM users WHERE google_sub = ?').get(info.sub)
      || db.prepare('SELECT * FROM users WHERE email = ? AND is_guest = 0').get(email);
    let isNew = false;
    if (u) {
      db.prepare('UPDATE users SET google_sub = ?, last_seen = ? WHERE id = ?').run(info.sub, now(), u.id);
      // carry a guest's companion over if the account has none
      if (req.user?.is_guest && !u.companion && req.user.companion) db.prepare('UPDATE users SET companion = ?, onboarded = 1 WHERE id = ?').run(req.user.companion, u.id);
    } else if (req.user?.is_guest) {
      // the guest's trial becomes the account
      db.prepare('UPDATE users SET email = ?, name = ?, role = ?, is_guest = 0, google_sub = ?, last_seen = ? WHERE id = ?').run(email, name, roleFor(email), info.sub, now(), req.user.id);
      u = { id: req.user.id };
      isNew = true;
    } else {
      const id = db.prepare('INSERT INTO users (email, name, role, google_sub, created_at, last_seen) VALUES (?,?,?,?,?,?)').run(email, name, roleFor(email), info.sub, now(), now()).lastInsertRowid;
      u = { id };
      isNew = true;
    }
    if (req.user) endSession(req, res);
    startSession(res, u.id);
    logEvent(isNew ? 'user.registered' : 'user.login', u.id, isNew ? { email, name, via: 'google' } : { via: 'google' });
    const fresh = publicUser(db.prepare('SELECT * FROM users WHERE id = ?').get(u.id));
    back(res, fresh.companion ? '/app' : '/welcome');
  } catch (e) {
    console.error('[google]', e.message);
    back(res, '/login?error=google_failed');
  }
});

export default r;
