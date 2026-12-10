import { Router } from 'express';
import { db, now } from '../db.js';
import { requireAdmin, publicUser } from '../auth.js';
import { courseProgress } from '../gamify.js';
import { logEvent, mailEnabled } from '../events.js';
import { ADMIN_EMAIL } from '../config.js';

const r = Router();
r.use('/admin', requireAdmin);

const n = (sql, ...a) => db.prepare(sql).get(...a).n;

r.get('/admin/overview', (_req, res) => {
  const day = new Date().toISOString().slice(0, 10);
  const since = new Date(Date.now() - 29 * 86400_000).toISOString().slice(0, 10);
  res.json({
    config: { adminEmail: ADMIN_EMAIL || null, mail: mailEnabled() },
    users: n('SELECT COUNT(*) AS n FROM users WHERE is_guest = 0'),
    newUsers7d: n('SELECT COUNT(*) AS n FROM users WHERE is_guest = 0 AND created_at > ?', now() - 7 * 86400_000),
    activeToday: n('SELECT COUNT(*) AS n FROM users WHERE is_guest = 0 AND last_seen > ?', now() - 86400_000),
    guestsToday: n('SELECT COUNT(*) AS n FROM users WHERE is_guest = 1 AND last_seen > ?', now() - 86400_000),
    certificates: n('SELECT COUNT(*) AS n FROM certificates WHERE revoked = 0'),
    openReports: n("SELECT COUNT(*) AS n FROM reports WHERE status = 'open'"),
    viewsToday: n('SELECT COUNT(*) AS n FROM pageviews WHERE day = ?', day),
    visitsToday: n('SELECT COUNT(*) AS n FROM pageviews WHERE day = ? AND new_visit = 1', day),
    daily: db.prepare('SELECT day, COUNT(*) AS views, SUM(new_visit) AS visits FROM pageviews WHERE day >= ? GROUP BY day ORDER BY day').all(since),
    topPages: db.prepare('SELECT path, COUNT(*) AS views FROM pageviews WHERE day >= ? GROUP BY path ORDER BY views DESC LIMIT 12').all(since),
    referrers: db.prepare("SELECT ref_host, COUNT(*) AS visits FROM pageviews WHERE day >= ? AND new_visit = 1 AND ref_host != '' GROUP BY ref_host ORDER BY visits DESC LIMIT 10").all(since),
  });
});

r.get('/admin/users', (req, res) => {
  const q = `%${String(req.query.q || '').trim()}%`;
  const rows = db.prepare('SELECT * FROM users WHERE is_guest = 0 AND (email LIKE ? OR name LIKE ?) ORDER BY created_at DESC LIMIT 200').all(q, q);
  res.json({ users: rows.map((u) => ({ ...publicUser(u), createdAt: u.created_at, lastSeen: u.last_seen })) });
});

r.get('/admin/users/:id', (req, res) => {
  const u = db.prepare('SELECT * FROM users WHERE id = ? AND is_guest = 0').get(Number(req.params.id));
  if (!u) return res.status(404).json({ error: 'not_found' });
  const courses = db.prepare('SELECT * FROM courses ORDER BY sort').all().map((c) => {
    const p = courseProgress(u.id, c.id);
    return { slug: c.slug, title: c.title_en, levelsDone: p.levels.filter((l) => l.state === 'done').length, levels: p.levels.length, finished: p.finished, total: p.total };
  });
  res.json({
    user: { ...publicUser(u), createdAt: u.created_at, lastSeen: u.last_seen },
    courses,
    games: db.prepare('SELECT * FROM game_results WHERE user_id = ?').all(u.id),
    certificates: db.prepare('SELECT * FROM certificates WHERE user_id = ?').all(u.id),
    activity: db.prepare('SELECT type, data, created_at FROM events WHERE user_id = ? ORDER BY id DESC LIMIT 50').all(u.id),
    pages: db.prepare('SELECT path, COUNT(*) AS views, MAX(created_at) AS last FROM pageviews WHERE user_id = ? GROUP BY path ORDER BY views DESC LIMIT 20').all(u.id),
  });
});

r.patch('/admin/users/:id', (req, res) => {
  const id = Number(req.params.id);
  if (req.body.role === 'admin' || req.body.role === 'user') {
    if (id === req.user.id && req.body.role !== 'admin') return res.status(400).json({ error: 'cannot_demote_self' });
    db.prepare('UPDATE users SET role = ? WHERE id = ? AND is_guest = 0').run(req.body.role, id);
    logEvent('admin.action', req.user.id, { action: 'set_role', target: id, role: req.body.role });
  }
  res.json({ ok: true });
});

r.get('/admin/events', (req, res) => {
  const type = String(req.query.type || '');
  const rows = type
    ? db.prepare('SELECT e.*, u.email FROM events e LEFT JOIN users u ON u.id = e.user_id WHERE e.type = ? ORDER BY e.id DESC LIMIT 200').all(type)
    : db.prepare('SELECT e.*, u.email FROM events e LEFT JOIN users u ON u.id = e.user_id ORDER BY e.id DESC LIMIT 200').all();
  res.json({ events: rows });
});

r.get('/admin/reports', (_req, res) => {
  res.json({ reports: db.prepare('SELECT r.*, u.email FROM reports r LEFT JOIN users u ON u.id = r.user_id ORDER BY r.id DESC LIMIT 200').all() });
});
r.patch('/admin/reports/:id', (req, res) => {
  db.prepare('UPDATE reports SET status = ? WHERE id = ?').run(req.body.status === 'open' ? 'open' : 'reviewed', Number(req.params.id));
  res.json({ ok: true });
});

r.get('/admin/certificates', (_req, res) => {
  res.json({ certificates: db.prepare('SELECT c.*, u.email, u.name FROM certificates c JOIN users u ON u.id = c.user_id ORDER BY c.issued_at DESC LIMIT 300').all() });
});
r.patch('/admin/certificates/:id', (req, res) => {
  db.prepare('UPDATE certificates SET revoked = ? WHERE id = ?').run(req.body.revoked ? 1 : 0, Number(req.params.id));
  logEvent('admin.action', req.user.id, { action: req.body.revoked ? 'revoke_certificate' : 'restore_certificate', certificate: req.params.id });
  res.json({ ok: true });
});

/* ---------- content management ---------- */
r.get('/admin/courses', (_req, res) => {
  const courses = db.prepare('SELECT * FROM courses ORDER BY sort').all();
  res.json({
    courses: courses.map((c) => ({
      ...c,
      levels: db.prepare('SELECT * FROM levels WHERE course_id = ? ORDER BY idx').all(c.id).map((lv) => ({
        ...lv,
        lessons: db.prepare('SELECT * FROM lessons WHERE level_id = ? ORDER BY idx').all(lv.id),
        tasks: db.prepare('SELECT * FROM tasks WHERE level_id = ? ORDER BY idx').all(lv.id),
      })),
    })),
  });
});

const str = (v, max = 4000) => (typeof v === 'string' ? v.slice(0, max) : undefined);
const num = (v) => (v === null || v === '' ? null : Number.isFinite(Number(v)) ? Number(v) : undefined);

function update(table, id, fields) {
  const entries = Object.entries(fields).filter(([, v]) => v !== undefined);
  if (!entries.length) return;
  db.prepare(`UPDATE ${table} SET ${entries.map(([k]) => `${k} = ?`).join(', ')} WHERE id = ?`).run(...entries.map(([, v]) => v), id);
}

r.patch('/admin/courses/:id', (req, res) => {
  const b = req.body;
  update('courses', Number(req.params.id), {
    title_ar: str(b.title_ar, 120), title_en: str(b.title_en, 120), desc_ar: str(b.desc_ar, 600), desc_en: str(b.desc_en, 600),
    source_note: str(b.source_note, 600), published: typeof b.published === 'boolean' ? (b.published ? 1 : 0) : undefined,
  });
  res.json({ ok: true });
});

r.post('/admin/courses/:id/levels', (req, res) => {
  const cid = Number(req.params.id);
  const idx = n('SELECT COUNT(*) AS n FROM levels WHERE course_id = ?', cid);
  const id = db.prepare('INSERT INTO levels (course_id, idx, title_ar, title_en, x, y) VALUES (?,?,?,?,?,?)').run(cid, idx, str(req.body.title_ar, 120) || 'مستوى جديد', str(req.body.title_en, 120) || 'New level', 50, 50).lastInsertRowid;
  db.prepare('INSERT INTO tasks (level_id, idx, title_ar, title_en) VALUES (?,?,?,?)').run(id, 0, 'تحدّي المستوى', 'Level challenge');
  res.json({ id });
});
r.patch('/admin/levels/:id', (req, res) => {
  const b = req.body;
  const clamp = (v) => (v === undefined ? undefined : Math.max(0, Math.min(100, Number(v))));
  update('levels', Number(req.params.id), {
    title_ar: str(b.title_ar, 120), title_en: str(b.title_en, 120), goal_ar: str(b.goal_ar, 400), goal_en: str(b.goal_en, 400),
    x: clamp(b.x), y: clamp(b.y),
  });
  res.json({ ok: true });
});
r.delete('/admin/levels/:id', (req, res) => {
  db.prepare('DELETE FROM levels WHERE id = ?').run(Number(req.params.id));
  res.json({ ok: true });
});

function lessonFields(b) {
  const f = {
    title_ar: str(b.title_ar, 160), title_en: str(b.title_en, 160), goal_ar: str(b.goal_ar, 400), goal_en: str(b.goal_en, 400),
    body_ar: str(b.body_ar, 20000), body_en: str(b.body_en, 20000), video_url: str(b.video_url, 500), source: str(b.source, 300),
    start_sec: num(b.start_sec), end_sec: num(b.end_sec), duration_min: num(b.duration_min),
  };
  if (f.video_url && !/^https:\/\//.test(f.video_url)) return { error: 'video_must_be_https' };
  // Each video part stays at or under 30 minutes.
  let mins = f.duration_min;
  if (f.start_sec != null && f.end_sec != null) {
    if (f.end_sec <= f.start_sec) return { error: 'bad_range' };
    mins = (f.end_sec - f.start_sec) / 60;
  }
  if (mins != null && mins > 30) return { error: 'part_over_30_min' };
  return { f };
}
r.post('/admin/levels/:id/lessons', (req, res) => {
  const lid = Number(req.params.id);
  const { f, error } = lessonFields(req.body);
  if (error) return res.status(400).json({ error });
  const idx = n('SELECT COUNT(*) AS n FROM lessons WHERE level_id = ?', lid);
  const id = db.prepare('INSERT INTO lessons (level_id, idx, title_ar, title_en) VALUES (?,?,?,?)').run(lid, idx, f.title_ar || 'درس جديد', f.title_en || 'New lesson').lastInsertRowid;
  update('lessons', id, f);
  res.json({ id });
});
r.patch('/admin/lessons/:id', (req, res) => {
  const { f, error } = lessonFields(req.body);
  if (error) return res.status(400).json({ error });
  update('lessons', Number(req.params.id), f);
  res.json({ ok: true });
});
r.delete('/admin/lessons/:id', (req, res) => {
  db.prepare('DELETE FROM lessons WHERE id = ?').run(Number(req.params.id));
  res.json({ ok: true });
});

r.post('/admin/levels/:id/tasks', (req, res) => {
  const lid = Number(req.params.id);
  const idx = n('SELECT COUNT(*) AS n FROM tasks WHERE level_id = ?', lid);
  const id = db.prepare('INSERT INTO tasks (level_id, idx, title_ar, title_en) VALUES (?,?,?,?)').run(lid, idx, 'تحدٍّ جديد', 'New challenge').lastInsertRowid;
  res.json({ id });
});
r.patch('/admin/tasks/:id', (req, res) => {
  const b = req.body;
  update('tasks', Number(req.params.id), { title_ar: str(b.title_ar, 160), title_en: str(b.title_en, 160), prompt_ar: str(b.prompt_ar, 2000), prompt_en: str(b.prompt_en, 2000) });
  res.json({ ok: true });
});
r.delete('/admin/tasks/:id', (req, res) => {
  db.prepare('DELETE FROM tasks WHERE id = ?').run(Number(req.params.id));
  res.json({ ok: true });
});

r.get('/admin/submissions', (_req, res) => {
  res.json({
    submissions: db.prepare(`SELECT p.submission, p.done_at, u.email, u.name, t.title_en, t.id AS task_id, c.slug
      FROM progress p JOIN users u ON u.id = p.user_id JOIN tasks t ON t.id = p.item_id JOIN levels lv ON lv.id = t.level_id JOIN courses c ON c.id = lv.course_id
      WHERE p.kind = 'task' ORDER BY p.done_at DESC LIMIT 200`).all(),
  });
});

export default r;
