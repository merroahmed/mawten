import { Router } from 'express';
import { db, now, tx } from '../db.js';
import { ensureUser } from '../auth.js';
import { XP, activeTree, addXp, award, courseProgress, growTree, lessonReady, userDone } from '../gamify.js';

const r = Router();
r.use(ensureUser);

const treeOut = (t) => t && { id: t.id, name: t.name, growth: t.growth, target: t.target, species: t.species, startedAt: t.started_at, completedAt: t.completed_at };

/** Everything the learner is expected to do, in one place. */
export function buildPlan(uid) {
  const done = userDone(uid);
  const courses = db.prepare('SELECT * FROM courses WHERE published = 1 ORDER BY sort').all();
  const learning = [];
  for (const c of courses) {
    const p = courseProgress(uid, c.id);
    const started = p.finished > 0 || p.levels.some((l) => l.state === 'done');
    if (!started || p.complete) continue;
    const open = p.levels.find((l) => l.state === 'open');
    if (!open) continue;
    const items = [
      ...open.lessons.filter(lessonReady).map((l) => ({ kind: 'lesson', id: l.id, title: { ar: l.title_ar, en: l.title_en }, done: done.lessons.has(l.id) })),
      ...open.tasks.map((t) => ({ kind: 'task', id: t.id, title: { ar: t.title_ar, en: t.title_en }, done: done.tasks.has(t.id) })),
    ];
    learning.push({
      course: { slug: c.slug, title: { ar: c.title_ar, en: c.title_en } },
      level: { id: open.id, idx: open.idx, title: { ar: open.title_ar, en: open.title_en } },
      items,
      courseFinished: p.finished,
      courseTotal: p.total,
    });
  }
  const goals = db.prepare(`SELECT * FROM goals WHERE user_id = ? ORDER BY done, COALESCE(target_date, '9999'), id`).all(uid);
  const todos = db.prepare(`SELECT * FROM todos WHERE user_id = ? AND in_plan = 1 ORDER BY done, COALESCE(due_at, '9999'), id`).all(uid);
  const learnItems = learning.flatMap((l) => l.items);
  const total = learnItems.length + goals.length + todos.length;
  const finished = learnItems.filter((i) => i.done).length + goals.filter((g) => g.done).length + todos.filter((t) => t.done).length;
  return {
    learning,
    goals: goals.map((g) => ({ id: g.id, title: g.title, targetDate: g.target_date, done: !!g.done })),
    todos: todos.map(todoOut),
    total,
    finished,
    percent: total ? Math.round((finished / total) * 100) : 0,
    tree: treeOut(activeTree(uid)),
    garden: db.prepare('SELECT * FROM trees WHERE user_id = ? AND completed_at IS NOT NULL ORDER BY completed_at').all(uid).map(treeOut),
  };
}

export const todoOut = (t) => ({ id: t.id, title: t.title, description: t.description, dueAt: t.due_at, inPlan: !!t.in_plan, done: !!t.done, doneAt: t.done_at, createdAt: t.created_at });

r.get('/plan', (req, res) => res.json(buildPlan(req.user.id)));

r.patch('/trees/current', (req, res) => {
  const t = activeTree(req.user.id);
  db.prepare('UPDATE trees SET name = ? WHERE id = ?').run(String(req.body.name || '').slice(0, 40), t.id);
  res.json({ tree: treeOut(activeTree(req.user.id)) });
});

/* ---------- goals ---------- */
r.post('/goals', (req, res) => {
  const title = String(req.body.title || '').trim().slice(0, 140);
  if (!title) return res.status(400).json({ error: 'title_required' });
  const date = /^\d{4}-\d{2}-\d{2}$/.test(req.body.targetDate || '') ? req.body.targetDate : null;
  db.prepare('INSERT INTO goals (user_id, title, target_date, created_at) VALUES (?,?,?,?)').run(req.user.id, title, date, now());
  res.json(buildPlan(req.user.id));
});
r.patch('/goals/:id', (req, res) => {
  const uid = req.user.id;
  const g = db.prepare('SELECT * FROM goals WHERE id = ? AND user_id = ?').get(Number(req.params.id), uid);
  if (!g) return res.status(404).json({ error: 'not_found' });
  tx(() => {
    if (typeof req.body.title === 'string' && req.body.title.trim()) db.prepare('UPDATE goals SET title = ? WHERE id = ?').run(req.body.title.trim().slice(0, 140), g.id);
    if ('targetDate' in req.body) db.prepare('UPDATE goals SET target_date = ? WHERE id = ?').run(/^\d{4}-\d{2}-\d{2}$/.test(req.body.targetDate || '') ? req.body.targetDate : null, g.id);
    if (typeof req.body.done === 'boolean' && req.body.done !== !!g.done) {
      db.prepare('UPDATE goals SET done = ?, done_at = ? WHERE id = ?').run(req.body.done ? 1 : 0, req.body.done ? now() : null, g.id);
      addXp(uid, req.body.done ? XP.goal : -XP.goal, `goal:${g.id}`);
      growTree(uid, req.body.done ? 1 : -1);
    }
  });
  res.json(buildPlan(uid));
});
r.delete('/goals/:id', (req, res) => {
  db.prepare('DELETE FROM goals WHERE id = ? AND user_id = ?').run(Number(req.params.id), req.user.id);
  res.json(buildPlan(req.user.id));
});

/* ---------- to-dos ---------- */
const DUE_RE = /^\d{4}-\d{2}-\d{2}(T\d{2}:\d{2})?$/;
r.get('/todos', (req, res) => {
  const rows = db.prepare(`SELECT * FROM todos WHERE user_id = ? ORDER BY done, COALESCE(due_at, '9999'), id DESC`).all(req.user.id);
  res.json({ todos: rows.map(todoOut) });
});
r.post('/todos', (req, res) => {
  const title = String(req.body.title || '').trim().slice(0, 140);
  if (!title) return res.status(400).json({ error: 'title_required' });
  const due = DUE_RE.test(req.body.dueAt || '') ? req.body.dueAt : null;
  const id = db.prepare('INSERT INTO todos (user_id, title, description, due_at, in_plan, created_at) VALUES (?,?,?,?,?,?)')
    .run(req.user.id, title, String(req.body.description || '').slice(0, 1000), due, req.body.inPlan ? 1 : 0, now()).lastInsertRowid;
  res.json({ todo: todoOut(db.prepare('SELECT * FROM todos WHERE id = ?').get(id)) });
});
r.patch('/todos/:id', (req, res) => {
  const uid = req.user.id;
  const t = db.prepare('SELECT * FROM todos WHERE id = ? AND user_id = ?').get(Number(req.params.id), uid);
  if (!t) return res.status(404).json({ error: 'not_found' });
  const b = req.body;
  tx(() => {
    if (typeof b.title === 'string' && b.title.trim()) db.prepare('UPDATE todos SET title = ? WHERE id = ?').run(b.title.trim().slice(0, 140), t.id);
    if (typeof b.description === 'string') db.prepare('UPDATE todos SET description = ? WHERE id = ?').run(b.description.slice(0, 1000), t.id);
    if ('dueAt' in b) db.prepare('UPDATE todos SET due_at = ? WHERE id = ?').run(DUE_RE.test(b.dueAt || '') ? b.dueAt : null, t.id);
    if (typeof b.inPlan === 'boolean') db.prepare('UPDATE todos SET in_plan = ? WHERE id = ?').run(b.inPlan ? 1 : 0, t.id);
    if (typeof b.done === 'boolean' && b.done !== !!t.done) {
      db.prepare('UPDATE todos SET done = ?, done_at = ? WHERE id = ?').run(b.done ? 1 : 0, b.done ? now() : null, t.id);
      addXp(uid, b.done ? XP.todo : -XP.todo, `todo:${t.id}`);
      growTree(uid, b.done ? 1 : -1);
      if (b.done && db.prepare('SELECT COUNT(*) AS n FROM todos WHERE user_id = ? AND done = 1').get(uid).n >= 5) award(uid, 'organized');
    }
  });
  res.json({ todo: todoOut(db.prepare('SELECT * FROM todos WHERE id = ?').get(t.id)) });
});
r.delete('/todos/:id', (req, res) => {
  db.prepare('DELETE FROM todos WHERE id = ? AND user_id = ?').run(Number(req.params.id), req.user.id);
  res.json({ ok: true });
});

export default r;
