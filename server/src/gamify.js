import crypto from 'node:crypto';
import { db, now } from './db.js';
import { logEvent } from './events.js';

export const XP = { lesson: 10, task: 25, level: 50, course: 200, todo: 5, goal: 15, tree: 100 };

export const BADGES = {
  first_lesson: { ar: 'أول درس', en: 'First lesson', icon: '📘' },
  first_task: { ar: 'أول تحدٍّ', en: 'First challenge', icon: '🛠️' },
  first_level: { ar: 'أول مستوى', en: 'First level', icon: '🪜' },
  first_course: { ar: 'أول رحلة مكتملة', en: 'First journey complete', icon: '🏆' },
  detective: { ar: 'المحقق المبتدئ', en: 'Junior detective', icon: '🕵️' },
  first_tree: { ar: 'أول شجرة', en: 'First tree', icon: '🌳' },
  organized: { ar: 'منظّم', en: 'Organised', icon: '✅' },
  explorer: { ar: 'مستكشف', en: 'Explorer', icon: '🧭' },
};

export function addXp(uid, amount, reason, stars = 0) {
  if (!amount && !stars) return;
  db.prepare('UPDATE users SET xp = MAX(0, xp + ?), stars = stars + ? WHERE id = ?').run(amount, stars, uid);
  db.prepare('INSERT INTO xp_log (user_id, amount, reason, created_at) VALUES (?,?,?,?)').run(uid, amount, reason, now());
}

export function award(uid, badge) {
  const r = db.prepare('INSERT OR IGNORE INTO badges (user_id, badge, earned_at) VALUES (?,?,?)').run(uid, badge, now());
  return r.changes > 0;
}

/* ---------- growth tree ---------- */
export function activeTree(uid) {
  let t = db.prepare('SELECT * FROM trees WHERE user_id = ? AND completed_at IS NULL ORDER BY id DESC LIMIT 1').get(uid);
  if (!t) {
    const count = db.prepare('SELECT COUNT(*) AS n FROM trees WHERE user_id = ?').get(uid).n;
    const id = db.prepare('INSERT INTO trees (user_id, target, species, started_at) VALUES (?,?,?,?)').run(uid, 12, count % 4, now()).lastInsertRowid;
    t = db.prepare('SELECT * FROM trees WHERE id = ?').get(id);
  }
  return t;
}
/** Grow (or shrink) the active tree. Returns the tree after the change. */
export function growTree(uid, delta) {
  const t = activeTree(uid);
  const g = Math.max(0, Math.min(t.target, t.growth + delta));
  if (g >= t.target) {
    db.prepare('UPDATE trees SET growth = ?, completed_at = ? WHERE id = ?').run(g, now(), t.id);
    addXp(uid, XP.tree, 'tree', 1);
    award(uid, 'first_tree');
    logEvent('tree.completed', uid, { tree: t.id });
  } else {
    db.prepare('UPDATE trees SET growth = ? WHERE id = ?').run(g, t.id);
  }
  return db.prepare('SELECT * FROM trees WHERE id = ?').get(t.id);
}

/* ---------- learning ---------- */
export const lessonReady = (l) => !!(l.video_url || l.body_ar || l.body_en);

export function courseStructure(courseId) {
  const levels = db.prepare('SELECT * FROM levels WHERE course_id = ? ORDER BY idx').all(courseId);
  const lessons = db.prepare('SELECT le.* FROM lessons le JOIN levels lv ON lv.id = le.level_id WHERE lv.course_id = ? ORDER BY le.idx').all(courseId);
  const tasks = db.prepare('SELECT t.* FROM tasks t JOIN levels lv ON lv.id = t.level_id WHERE lv.course_id = ? ORDER BY t.idx').all(courseId);
  return levels.map((lv) => ({
    ...lv,
    lessons: lessons.filter((l) => l.level_id === lv.id),
    tasks: tasks.filter((t) => t.level_id === lv.id),
  }));
}

export function userDone(uid) {
  const rows = db.prepare('SELECT kind, item_id, submission, done_at FROM progress WHERE user_id = ?').all(uid);
  const lessons = new Map();
  const tasks = new Map();
  for (const r of rows) (r.kind === 'lesson' ? lessons : tasks).set(r.item_id, r);
  return { lessons, tasks };
}

/** Per-level state: done / open / locked, plus counts. */
export function courseProgress(uid, courseId) {
  const levels = courseStructure(courseId);
  const done = userDone(uid);
  const levelDone = new Set(db.prepare('SELECT level_id FROM level_done WHERE user_id = ?').all(uid).map((r) => r.level_id));
  let prevDone = true;
  let total = 0;
  let finished = 0;
  const out = levels.map((lv) => {
    const required = [...lv.lessons.filter(lessonReady).map((l) => ['l', l.id]), ...lv.tasks.map((t) => ['t', t.id])];
    const got = required.filter(([k, id]) => (k === 'l' ? done.lessons : done.tasks).has(id)).length;
    total += required.length;
    finished += got;
    const isDone = levelDone.has(lv.id);
    const state = isDone ? 'done' : prevDone ? 'open' : 'locked';
    prevDone = isDone;
    return { ...lv, state, required: required.length, finished: got };
  });
  return { levels: out, total, finished, complete: out.length > 0 && out.every((l) => l.state === 'done') };
}

function certCode() {
  return 'MW-' + crypto.randomBytes(5).toString('hex').toUpperCase();
}
export function issueCertificate(uid, kind, ref, titleAr, titleEn, score = null, stars = null) {
  const existing = db.prepare('SELECT * FROM certificates WHERE user_id = ? AND kind = ? AND ref = ?').get(uid, kind, ref);
  if (existing) {
    if (score !== null && (existing.score ?? -1) < score) {
      db.prepare('UPDATE certificates SET score = ?, stars = ? WHERE id = ?').run(score, stars, existing.id);
    }
    return db.prepare('SELECT * FROM certificates WHERE id = ?').get(existing.id);
  }
  db.prepare('INSERT INTO certificates (code, user_id, kind, ref, title_ar, title_en, score, stars, issued_at) VALUES (?,?,?,?,?,?,?,?,?)').run(
    certCode(), uid, kind, ref, titleAr, titleEn, score, stars, now(),
  );
  return db.prepare('SELECT * FROM certificates WHERE user_id = ? AND kind = ? AND ref = ?').get(uid, kind, ref);
}

/** After a lesson/task is completed: close levels, then the course, as earned. Returns what happened. */
export function settleLevel(uid, levelId) {
  const lv = db.prepare('SELECT * FROM levels WHERE id = ?').get(levelId);
  const course = db.prepare('SELECT * FROM courses WHERE id = ?').get(lv.course_id);
  const prog = courseProgress(uid, course.id);
  const me = prog.levels.find((l) => l.id === levelId);
  const result = { levelCompleted: false, courseCompleted: false, certificate: null };
  if (me && me.state === 'open' && me.required > 0 && me.finished === me.required) {
    db.prepare('INSERT OR IGNORE INTO level_done (user_id, level_id, done_at) VALUES (?,?,?)').run(uid, levelId, now());
    addXp(uid, XP.level, `level:${levelId}`);
    award(uid, 'first_level');
    growTree(uid, 2);
    result.levelCompleted = true;
    const after = courseProgress(uid, course.id);
    if (after.complete) {
      addXp(uid, XP.course, `course:${course.slug}`, 3);
      award(uid, 'first_course');
      result.certificate = issueCertificate(uid, 'course', course.slug, course.title_ar, course.title_en, null, 3);
      result.courseCompleted = true;
      logEvent('course.completed', uid, { course: course.slug });
    }
  }
  return result;
}
