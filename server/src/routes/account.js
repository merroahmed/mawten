import { Router } from 'express';
import express from 'express';
import fs from 'node:fs';
import path from 'node:path';
import { db, now } from '../db.js';
import { SITE_URL, UPLOAD_DIR } from '../config.js';
import { CHARACTER_IDS } from '../characters.js';
import {
  endSession, ensureUser, hashPassword, publicUser, randomToken, rateLimit, requireAccount, roleFor, sha256, startSession, verifyPassword,
} from '../auth.js';
import { logEvent, sendMail } from '../events.js';

const r = Router();
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const getUser = (id) => db.prepare('SELECT * FROM users WHERE id = ?').get(id);
const ip = (req) => req.ip || 'x';

r.get('/me', (req, res) => res.json({ user: publicUser(req.user) }));

r.post('/auth/register', (req, res) => {
  if (!rateLimit(`reg:${ip(req)}`, 10, 3600_000)) return res.status(429).json({ error: 'too_many' });
  const email = String(req.body.email || '').trim().toLowerCase();
  const password = String(req.body.password || '');
  const name = String(req.body.name || '').trim().slice(0, 40);
  if (!EMAIL_RE.test(email)) return res.status(400).json({ error: 'bad_email' });
  if (password.length < 8) return res.status(400).json({ error: 'weak_password' });
  if (!name) return res.status(400).json({ error: 'name_required' });
  if (db.prepare('SELECT 1 FROM users WHERE email = ?').get(email)) return res.status(409).json({ error: 'email_taken' });

  let id;
  const t = now();
  if (req.user?.is_guest) {
    // Keep what the guest already did: their trial becomes the account.
    id = req.user.id;
    db.prepare('UPDATE users SET email = ?, password_hash = ?, name = ?, role = ?, is_guest = 0, last_seen = ? WHERE id = ?')
      .run(email, hashPassword(password), name, roleFor(email), t, id);
    endSession(req, res);
  } else {
    id = db.prepare('INSERT INTO users (email, password_hash, name, role, created_at, last_seen) VALUES (?,?,?,?,?,?)')
      .run(email, hashPassword(password), name, roleFor(email), t, t).lastInsertRowid;
  }
  // Keep the choices the visitor already made on the welcome screens.
  const b = req.body;
  const cur = getUser(id);
  db.prepare('UPDATE users SET companion = ?, lang = ?, sound = ?, motion = ?, onboarded = ? WHERE id = ?').run(
    CHARACTER_IDS.includes(b.companion) ? b.companion : cur.companion,
    b.lang === 'en' || b.lang === 'ar' ? b.lang : cur.lang,
    typeof b.sound === 'boolean' ? (b.sound ? 1 : 0) : cur.sound,
    typeof b.motion === 'boolean' ? (b.motion ? 1 : 0) : cur.motion,
    b.onboarded === true || cur.onboarded ? 1 : 0,
    id,
  );
  startSession(res, id);
  logEvent('user.registered', id, { email, name });
  res.json({ user: publicUser(getUser(id)) });
});

r.post('/auth/login', (req, res) => {
  const email = String(req.body.email || '').trim().toLowerCase();
  if (!rateLimit(`login:${ip(req)}:${email}`, 8, 15 * 60_000)) return res.status(429).json({ error: 'too_many' });
  const u = db.prepare('SELECT * FROM users WHERE email = ? AND is_guest = 0').get(email);
  if (!u || !verifyPassword(String(req.body.password || ''), u.password_hash)) return res.status(401).json({ error: 'bad_credentials' });
  // Carry the guest's choices over if the account has none yet.
  if (req.user?.is_guest) {
    const g = req.user;
    if (!u.companion && g.companion) db.prepare('UPDATE users SET companion = ?, onboarded = 1 WHERE id = ?').run(g.companion, u.id);
    endSession(req, res);
  }
  startSession(res, u.id);
  logEvent('user.login', u.id);
  res.json({ user: publicUser(getUser(u.id)) });
});

r.post('/auth/logout', (req, res) => {
  endSession(req, res);
  res.json({ ok: true });
});

r.post('/auth/forgot', async (req, res) => {
  const email = String(req.body.email || '').trim().toLowerCase();
  if (!rateLimit(`forgot:${ip(req)}`, 5, 3600_000)) return res.status(429).json({ error: 'too_many' });
  const u = db.prepare('SELECT * FROM users WHERE email = ? AND is_guest = 0').get(email);
  if (u) {
    const token = randomToken();
    db.prepare('INSERT INTO password_resets (token_hash, user_id, expires_at) VALUES (?,?,?)').run(sha256(token), u.id, now() + 3600_000);
    const link = `${SITE_URL}/reset-password?token=${token}`;
    await sendMail({
      to: email,
      subject: 'MAWTEN | موطن — استعادة كلمة المرور / Password reset',
      text: `لإعادة تعيين كلمة المرور افتح الرابط التالي (صالح لمدة ساعة):\n${link}\n\nTo reset your password open this link (valid for 1 hour):\n${link}\n\nإذا لم تطلب ذلك تجاهل الرسالة. / If you didn't ask for this, ignore this email.`,
    });
  }
  res.json({ ok: true }); // same answer either way: don't reveal which emails exist
});

r.post('/auth/reset', (req, res) => {
  const token = String(req.body.token || '');
  const password = String(req.body.password || '');
  if (password.length < 8) return res.status(400).json({ error: 'weak_password' });
  const row = db.prepare('SELECT * FROM password_resets WHERE token_hash = ? AND used = 0 AND expires_at > ?').get(sha256(token), now());
  if (!row) return res.status(400).json({ error: 'bad_token' });
  db.prepare('UPDATE users SET password_hash = ? WHERE id = ?').run(hashPassword(password), row.user_id);
  db.prepare('UPDATE password_resets SET used = 1 WHERE token_hash = ?').run(row.token_hash);
  db.prepare('DELETE FROM sessions WHERE user_id = ?').run(row.user_id);
  startSession(res, row.user_id);
  res.json({ user: publicUser(getUser(row.user_id)) });
});

r.patch('/me', ensureUser, (req, res) => {
  const b = req.body;
  const sets = [];
  const vals = [];
  const put = (col, v) => { sets.push(`${col} = ?`); vals.push(v); };
  if (typeof b.name === 'string' && !req.user.is_guest) put('name', b.name.trim().slice(0, 40));
  if (typeof b.companion === 'string') {
    if (!CHARACTER_IDS.includes(b.companion)) return res.status(400).json({ error: 'bad_companion' });
    put('companion', b.companion);
  }
  if (b.lang === 'ar' || b.lang === 'en') put('lang', b.lang);
  for (const [k, col] of [['sound', 'sound'], ['motion', 'motion'], ['notifyEmail', 'notify_email'], ['onboarded', 'onboarded'], ['tourDone', 'tour_done']]) {
    if (typeof b[k] === 'boolean') put(col, b[k] ? 1 : 0);
  }
  if (sets.length) db.prepare(`UPDATE users SET ${sets.join(', ')} WHERE id = ?`).run(...vals, req.user.id);
  res.json({ user: publicUser(getUser(req.user.id)) });
});

r.post('/me/password', requireAccount, (req, res) => {
  // accounts created with Google have no password yet: they may set one
  if (req.user.password_hash && !verifyPassword(String(req.body.current || ''), req.user.password_hash)) return res.status(401).json({ error: 'bad_credentials' });
  const next = String(req.body.next || '');
  if (next.length < 8) return res.status(400).json({ error: 'weak_password' });
  db.prepare('UPDATE users SET password_hash = ? WHERE id = ?').run(hashPassword(next), req.user.id);
  res.json({ ok: true });
});

r.post('/me/email', requireAccount, (req, res) => {
  if (!verifyPassword(String(req.body.password || ''), req.user.password_hash)) return res.status(401).json({ error: 'bad_credentials' });
  const email = String(req.body.email || '').trim().toLowerCase();
  if (!EMAIL_RE.test(email)) return res.status(400).json({ error: 'bad_email' });
  if (db.prepare('SELECT 1 FROM users WHERE email = ? AND id != ?').get(email, req.user.id)) return res.status(409).json({ error: 'email_taken' });
  db.prepare('UPDATE users SET email = ? WHERE id = ?').run(email, req.user.id);
  res.json({ user: publicUser(getUser(req.user.id)) });
});

const IMAGE_TYPES = { 'image/png': 'png', 'image/jpeg': 'jpg', 'image/webp': 'webp' };
r.post('/me/avatar', requireAccount, express.raw({ type: Object.keys(IMAGE_TYPES), limit: '2mb' }), (req, res) => {
  const ext = IMAGE_TYPES[req.get('content-type')];
  if (!ext || !Buffer.isBuffer(req.body) || req.body.length < 100) return res.status(400).json({ error: 'bad_image' });
  // Check the file really is the image type it claims to be.
  const b = req.body;
  const ok = (ext === 'png' && b[0] === 0x89 && b[1] === 0x50) || (ext === 'jpg' && b[0] === 0xff && b[1] === 0xd8) || (ext === 'webp' && b.toString('ascii', 8, 12) === 'WEBP');
  if (!ok) return res.status(400).json({ error: 'bad_image' });
  db.prepare('INSERT INTO avatars (user_id, mime, data) VALUES (?,?,?) ON CONFLICT(user_id) DO UPDATE SET mime = excluded.mime, data = excluded.data').run(req.user.id, req.get('content-type'), b);
  removeOldAvatarFile(req.user.avatar);
  // users.avatar holds a version token, so the picture's address changes (and caches refresh) on every upload.
  db.prepare('UPDATE users SET avatar = ? WHERE id = ?').run(randomToken(6), req.user.id);
  res.json({ user: publicUser(getUser(req.user.id)) });
});

/** Avatars uploaded by older versions were files under uploads/avatars/. */
function removeOldAvatarFile(avatar) {
  if (avatar && avatar.startsWith('avatars/')) fs.rm(path.join(UPLOAD_DIR, avatar), { force: true }, () => {});
}

r.get('/avatars/:id', (req, res) => {
  const row = db.prepare('SELECT mime, data FROM avatars WHERE user_id = ?').get(Number(req.params.id));
  if (!row) return res.status(404).json({ error: 'not_found' });
  res.set({ 'Content-Type': row.mime, 'Cache-Control': 'public, max-age=31536000, immutable' }).send(Buffer.from(row.data));
});

r.delete('/me', requireAccount, (req, res) => {
  if (req.user.password_hash && !verifyPassword(String(req.body.password || ''), req.user.password_hash)) return res.status(401).json({ error: 'bad_credentials' });
  removeOldAvatarFile(req.user.avatar);
  db.prepare('DELETE FROM avatars WHERE user_id = ?').run(req.user.id);
  db.prepare('DELETE FROM users WHERE id = ?').run(req.user.id);
  endSession(req, res);
  res.json({ ok: true });
});

export default r;
