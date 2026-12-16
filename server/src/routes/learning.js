import { Router } from 'express';
import { db, now, tx } from '../db.js';
import { ensureUser } from '../auth.js';
import { XP, addXp, award, courseProgress, courseStructure, growTree, lessonReady, settleLevel, userDone } from '../gamify.js';
import { logEvent } from '../events.js';
import { levelGuide, youtubeId } from '../seed/curriculum.js';

const r = Router();

const courseOut = (c) => ({
  id: c.id, slug: c.slug, track: c.track,
  title: { ar: c.title_ar, en: c.title_en },
  desc: { ar: c.desc_ar, en: c.desc_en },
  map: c.map_image ? `/${c.map_image}` : null,
  sourceNote: c.source_note,
});

r.get('/courses', (req, res) => {
  const courses = db.prepare('SELECT * FROM courses WHERE published = 1 ORDER BY sort').all();
  res.json({
    courses: courses.map((c) => {
      const p = req.user ? courseProgress(req.user.id, c.id) : null;
      const levels = db.prepare('SELECT COUNT(*) AS n FROM levels WHERE course_id = ?').get(c.id).n;
      return {
        ...courseOut(c),
        levels,
        progress: p ? { finished: p.finished, total: p.total, levelsDone: p.levels.filter((l) => l.state === 'done').length, complete: p.complete } : null,
      };
    }),
  });
});

r.get('/courses/:slug', (req, res) => {
  const c = db.prepare('SELECT * FROM courses WHERE slug = ? AND published = 1').get(req.params.slug);
  if (!c) return res.status(404).json({ error: 'not_found' });
  const uid = req.user?.id;
  const prog = uid ? courseProgress(uid, c.id) : { levels: courseStructure(c.id).map((l, i) => ({ ...l, state: i === 0 ? 'open' : 'locked', finished: 0, required: 0 })), complete: false };
  const done = uid ? userDone(uid) : { lessons: new Map(), tasks: new Map() };
  res.json({
    course: courseOut(c),
    complete: prog.complete,
    certificate: uid ? db.prepare("SELECT code FROM certificates WHERE user_id = ? AND kind = 'course' AND ref = ? AND revoked = 0").get(uid, c.slug)?.code ?? null : null,
    levels: prog.levels.map((lv) => ({
      id: lv.id, idx: lv.idx, x: lv.x, y: lv.y, state: lv.state, finished: lv.finished, required: lv.required,
      title: { ar: lv.title_ar, en: lv.title_en },
      goal: { ar: lv.goal_ar, en: lv.goal_en },
      lessons: lv.lessons.map((l) => ({
        id: l.id,
        // The written guide belongs to the curriculum video; an admin who swaps the video gets their own text instead.
        guide: (() => {
          const g = levelGuide(c.slug, lv.idx);
          return g && youtubeId(l.video_url) === g.v ? { ar: g.ar, en: g.en, channel: g.ch } : null;
        })(),
        title: { ar: l.title_ar, en: l.title_en },
        goal: { ar: l.goal_ar, en: l.goal_en },
        body: { ar: l.body_ar, en: l.body_en },
        videoUrl: l.video_url, startSec: l.start_sec, endSec: l.end_sec, durationMin: l.duration_min, source: l.source,
        ready: lessonReady(l),
        done: done.lessons.has(l.id),
      })),
      tasks: lv.tasks.map((t) => ({
        id: t.id,
        title: { ar: t.title_ar, en: t.title_en },
        prompt: { ar: t.prompt_ar, en: t.prompt_en },
        done: done.tasks.has(t.id),
        submission: done.tasks.get(t.id)?.submission ?? '',
      })),
    })),
  });
});

/** Is this level open for the user? */
function levelOpen(uid, levelId) {
  const lv = db.prepare('SELECT course_id FROM levels WHERE id = ?').get(levelId);
  if (!lv) return false;
  return courseProgress(uid, lv.course_id).levels.find((l) => l.id === levelId)?.state === 'open';
}

r.post('/lessons/:id/complete', ensureUser, (req, res) => {
  const uid = req.user.id;
  const l = db.prepare('SELECT * FROM lessons WHERE id = ?').get(Number(req.params.id));
  if (!l) return res.status(404).json({ error: 'not_found' });
  if (!lessonReady(l)) return res.status(409).json({ error: 'content_pending' });
  if (!levelOpen(uid, l.level_id)) return res.status(409).json({ error: 'level_locked' });
  const result = tx(() => {
    const ins = db.prepare('INSERT OR IGNORE INTO progress (user_id, kind, item_id, done_at) VALUES (?,?,?,?)').run(uid, 'lesson', l.id, now());
    if (ins.changes) {
      addXp(uid, XP.lesson, `lesson:${l.id}`);
      award(uid, 'first_lesson');
      growTree(uid, 1);
    }
    return settleLevel(uid, l.level_id);
  });
  res.json(result);
});

r.post('/tasks/:id/submit', ensureUser, (req, res) => {
  const uid = req.user.id;
  const t = db.prepare('SELECT * FROM tasks WHERE id = ?').get(Number(req.params.id));
  if (!t) return res.status(404).json({ error: 'not_found' });
  const submission = String(req.body.submission || '').trim().slice(0, 4000);
  if (submission.length < 10) return res.status(400).json({ error: 'submission_too_short' });
  if (!levelOpen(uid, t.level_id)) return res.status(409).json({ error: 'level_locked' });
  const result = tx(() => {
    const prev = db.prepare("SELECT 1 FROM progress WHERE user_id = ? AND kind = 'task' AND item_id = ?").get(uid, t.id);
    db.prepare("INSERT INTO progress (user_id, kind, item_id, submission, done_at) VALUES (?, 'task', ?, ?, ?) ON CONFLICT(user_id, kind, item_id) DO UPDATE SET submission = excluded.submission")
      .run(uid, t.id, submission, now());
    if (!prev) {
      addXp(uid, XP.task, `task:${t.id}`);
      award(uid, 'first_task');
      growTree(uid, 1);
      logEvent('task.submitted', uid, { task: t.id });
    }
    return settleLevel(uid, t.level_id);
  });
  res.json(result);
});

export default r;
