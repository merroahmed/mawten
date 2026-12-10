import crypto from 'node:crypto';
import { db, now } from './db.js';
import { ADMIN_EMAIL, GUEST_TTL_MS, IS_PROD, SESSION_DAYS } from './config.js';

const COOKIE = 'mw_sid';

export const sha256 = (s) => crypto.createHash('sha256').update(s).digest('hex');
export const randomToken = (bytes = 32) => crypto.randomBytes(bytes).toString('base64url');

/* ---------- passwords (scrypt) ---------- */
export function hashPassword(pw) {
  const salt = crypto.randomBytes(16);
  const key = crypto.scryptSync(pw, salt, 64, { N: 16384, r: 8, p: 1 });
  return `scrypt$${salt.toString('base64')}$${key.toString('base64')}`;
}
export function verifyPassword(pw, stored) {
  if (!stored) return false;
  const [alg, s, k] = stored.split('$');
  if (alg !== 'scrypt') return false;
  const key = crypto.scryptSync(pw, Buffer.from(s, 'base64'), 64, { N: 16384, r: 8, p: 1 });
  const want = Buffer.from(k, 'base64');
  return want.length === key.length && crypto.timingSafeEqual(want, key);
}

/* ---------- cookies ---------- */
export function parseCookies(header = '') {
  const out = {};
  for (const part of header.split(';')) {
    const i = part.indexOf('=');
    if (i > 0) out[part.slice(0, i).trim()] = decodeURIComponent(part.slice(i + 1).trim());
  }
  return out;
}
function setCookie(res, token, maxAgeSec) {
  const attrs = [`${COOKIE}=${token}`, 'Path=/', 'HttpOnly', 'SameSite=Lax'];
  if (maxAgeSec !== undefined) attrs.push(`Max-Age=${maxAgeSec}`);
  if (IS_PROD) attrs.push('Secure');
  res.append('Set-Cookie', attrs.join('; '));
}
export function clearCookie(res) {
  res.append('Set-Cookie', `${COOKIE}=; Path=/; HttpOnly; SameSite=Lax; Max-Age=0`);
}

/* ---------- sessions ---------- */
export function startSession(res, userId, { guest = false } = {}) {
  const token = randomToken();
  const ttl = guest ? GUEST_TTL_MS : SESSION_DAYS * 86400_000;
  db.prepare('INSERT INTO sessions (token_hash, user_id, expires_at) VALUES (?,?,?)').run(sha256(token), userId, now() + ttl);
  setCookie(res, token, Math.floor(ttl / 1000));
}
export function endSession(req, res) {
  const token = parseCookies(req.headers.cookie)[COOKIE];
  if (token) db.prepare('DELETE FROM sessions WHERE token_hash = ?').run(sha256(token));
  clearCookie(res);
}

/** Attach req.user (or null). */
export function loadUser(req, _res, next) {
  req.user = null;
  const token = parseCookies(req.headers.cookie)[COOKIE];
  if (token) {
    const row = db
      .prepare('SELECT u.* FROM sessions s JOIN users u ON u.id = s.user_id WHERE s.token_hash = ? AND s.expires_at > ?')
      .get(sha256(token), now());
    if (row) {
      req.user = row;
      if (now() - row.last_seen > 60_000) db.prepare('UPDATE users SET last_seen = ? WHERE id = ?').run(now(), row.id);
    }
  }
  next();
}

/** Ensure there is a user; visitors without an account get a temporary guest. */
export function ensureUser(req, res, next) {
  if (!req.user) {
    const t = now();
    const id = db.prepare('INSERT INTO users (is_guest, created_at, last_seen) VALUES (1, ?, ?)').run(t, t).lastInsertRowid;
    startSession(res, id, { guest: true });
    req.user = db.prepare('SELECT * FROM users WHERE id = ?').get(id);
  }
  next();
}

export function requireAccount(req, res, next) {
  if (!req.user || req.user.is_guest) return res.status(401).json({ error: 'login_required' });
  next();
}
export function requireAdmin(req, res, next) {
  if (!req.user || req.user.role !== 'admin') return res.status(403).json({ error: 'forbidden' });
  next();
}

/** CSRF guard: state-changing API calls must carry a custom header (cross-site forms can't). */
export function csrfGuard(req, res, next) {
  if (['GET', 'HEAD', 'OPTIONS'].includes(req.method)) return next();
  if (req.get('X-MW') !== '1') return res.status(403).json({ error: 'bad_origin' });
  next();
}

export const roleFor = (email) => (ADMIN_EMAIL && email === ADMIN_EMAIL ? 'admin' : 'user');

/** Remove expired sessions and guests idle for longer than their TTL. */
export function cleanup() {
  const t = now();
  db.prepare('DELETE FROM sessions WHERE expires_at < ?').run(t);
  db.prepare('DELETE FROM users WHERE is_guest = 1 AND last_seen < ?').run(t - GUEST_TTL_MS);
  db.prepare('DELETE FROM password_resets WHERE expires_at < ?').run(t);
}

/* ---------- tiny in-memory rate limiter ---------- */
const buckets = new Map();
export function rateLimit(key, max, windowMs) {
  const t = now();
  const b = buckets.get(key);
  if (!b || b.reset < t) {
    buckets.set(key, { n: 1, reset: t + windowMs });
    return true;
  }
  b.n++;
  return b.n <= max;
}

export function publicUser(u) {
  if (!u) return null;
  return {
    id: u.id,
    email: u.is_guest ? null : u.email,
    name: u.name,
    role: u.role,
    guest: !!u.is_guest,
    hasPassword: !!u.password_hash,
    google: !!u.google_sub,
    avatar: !u.avatar ? null : u.avatar.startsWith('avatars/') ? `/uploads/${u.avatar}` : `/api/avatars/${u.id}?v=${u.avatar}`,
    companion: u.companion,
    lang: u.lang,
    sound: !!u.sound,
    motion: !!u.motion,
    notifyEmail: !!u.notify_email,
    onboarded: !!u.onboarded,
    tourDone: !!u.tour_done,
    xp: u.xp,
    stars: u.stars,
    level: Math.floor(u.xp / 500) + 1,
  };
}
