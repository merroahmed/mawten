import { Router } from 'express';
import { db, now, tx } from '../db.js';
import { ensureUser, publicUser } from '../auth.js';
import { BADGES, addXp, award, courseProgress, issueCertificate } from '../gamify.js';
import { logEvent } from '../events.js';

const r = Router();

export const GAMES = {
  'case-001': {
    id: 'case-001',
    title: { ar: 'ملفات المحقق — قتيل الحفل', en: 'Detective Files — The Party Murder' },
    desc: {
      ar: 'عِش قصة الجريمة، واقرأ ملف القضية، واربط الأدلة على سبورة التحقيق، ثم اكشف القاتل.',
      en: 'Live the story of the crime, read the case file, connect the clues on the board, and name the killer.',
    },
    skills: { ar: ['التفكير النقدي', 'مقارنة المصادر', 'الاستنتاج'], en: ['Critical thinking', 'Comparing sources', 'Deduction'] },
    path: '/play/case-001/',
    passScore: 60,
  },
};

const certOut = (c) => ({
  code: c.code, kind: c.kind, ref: c.ref, title: { ar: c.title_ar, en: c.title_en }, score: c.score, stars: c.stars, issuedAt: c.issued_at, revoked: !!c.revoked,
});

r.get('/games', (req, res) => {
  const results = req.user ? db.prepare('SELECT * FROM game_results WHERE user_id = ?').all(req.user.id) : [];
  res.json({
    games: Object.values(GAMES).map((g) => {
      const rr = results.find((x) => x.game_id === g.id);
      return { ...g, result: rr ? { bestScore: rr.best_score, stars: rr.stars, attempts: rr.attempts } : null };
    }),
  });
});

/**
 * The game reports its result when a report is filed.
 * Note: the game scores in the browser, so this score is self-reported (see README).
 */
r.post('/games/:id/result', ensureUser, (req, res) => {
  const g = GAMES[req.params.id];
  if (!g) return res.status(404).json({ error: 'not_found' });
  const score = Math.max(0, Math.min(100, Math.round(Number(req.body.score))));
  const stars = Math.max(0, Math.min(3, Math.round(Number(req.body.stars))));
  if (!Number.isFinite(score)) return res.status(400).json({ error: 'bad_score' });
  const uid = req.user.id;
  const out = tx(() => {
    const prev = db.prepare('SELECT * FROM game_results WHERE user_id = ? AND game_id = ?').get(uid, g.id);
    if (!prev) {
      db.prepare('INSERT INTO game_results (user_id, game_id, best_score, stars, completed_at) VALUES (?,?,?,?,?)').run(uid, g.id, score, stars, now());
      addXp(uid, score, `game:${g.id}`, stars);
    } else {
      db.prepare('UPDATE game_results SET attempts = attempts + 1, best_score = MAX(best_score, ?), stars = MAX(stars, ?) WHERE user_id = ? AND game_id = ?').run(score, stars, uid, g.id);
      // only the improvement counts, so replaying can't farm XP
      const gain = Math.max(0, score - prev.best_score);
      const starGain = Math.max(0, stars - prev.stars);
      if (gain || starGain) addXp(uid, gain, `game:${g.id}:improved`, starGain);
    }
    let certificate = null;
    if (score >= g.passScore) {
      award(uid, 'detective');
      certificate = certOut(issueCertificate(uid, 'game', g.id, g.title.ar, g.title.en, score, stars));
    }
    logEvent('game.completed', uid, { game: g.id, score, stars });
    return { certificate };
  });
  res.json({ ...out, user: publicUser(db.prepare('SELECT * FROM users WHERE id = ?').get(uid)) });
});

r.get('/achievements', ensureUser, (req, res) => {
  const uid = req.user.id;
  const u = db.prepare('SELECT * FROM users WHERE id = ?').get(uid);
  const earned = new Map(db.prepare('SELECT badge, earned_at FROM badges WHERE user_id = ?').all(uid).map((b) => [b.badge, b.earned_at]));
  const courses = db.prepare('SELECT * FROM courses WHERE published = 1 ORDER BY sort').all();
  const courseStats = courses.map((c) => {
    const p = courseProgress(uid, c.id);
    return { slug: c.slug, title: { ar: c.title_ar, en: c.title_en }, levelsDone: p.levels.filter((l) => l.state === 'done').length, levels: p.levels.length, complete: p.complete };
  });
  if (courseStats.filter((c) => c.levelsDone > 0).length >= 3) award(uid, 'explorer');
  res.json({
    user: publicUser(u),
    nextLevelXp: (Math.floor(u.xp / 500) + 1) * 500,
    badges: Object.entries(BADGES).map(([id, b]) => ({ id, ...b, earnedAt: earned.get(id) ?? null })),
    certificates: db.prepare('SELECT * FROM certificates WHERE user_id = ? AND revoked = 0 ORDER BY issued_at DESC').all(uid).map(certOut),
    courses: courseStats,
    games: db.prepare('SELECT * FROM game_results WHERE user_id = ?').all(uid).map((g) => ({ id: g.game_id, title: GAMES[g.game_id]?.title, bestScore: g.best_score, stars: g.stars, completedAt: g.completed_at })),
    history: db.prepare('SELECT amount, reason, created_at FROM xp_log WHERE user_id = ? ORDER BY id DESC LIMIT 40').all(uid),
    trees: db.prepare('SELECT COUNT(*) AS n FROM trees WHERE user_id = ? AND completed_at IS NOT NULL').get(uid).n,
  });
});

/** Certificate lookup by code (for viewing and verification). */
r.get('/certificates/:code', (req, res) => {
  const c = db.prepare('SELECT c.*, u.name AS user_name FROM certificates c JOIN users u ON u.id = c.user_id WHERE c.code = ?').get(req.params.code);
  if (!c) return res.status(404).json({ error: 'not_found' });
  res.json({ certificate: { ...certOut(c), name: c.user_name } });
});

export default r;
