import { Router } from 'express';
import { db, now } from '../db.js';
import { ensureUser, rateLimit, requireAccount } from '../auth.js';
import { CHARACTER_IDS } from '../characters.js';
import { classifyError, streamReply } from '../ai.js';
import { buildPlan } from './plan.js';

const r = Router();

/** A short summary of where the learner is, so the companion can help plan. */
function learnerContext(uid) {
  try {
    const p = buildPlan(uid);
    const lines = [];
    for (const l of p.learning) lines.push(`- Studying "${l.course.title.en}", level ${l.level.idx + 1} "${l.level.title.en}" (${l.items.filter((i) => !i.done).length} items left).`);
    const openTodos = db.prepare('SELECT title, due_at FROM todos WHERE user_id = ? AND done = 0 ORDER BY due_at LIMIT 6').all(uid);
    for (const t of openTodos) lines.push(`- To-do: ${t.title}${t.due_at ? ` (due ${t.due_at})` : ''}`);
    lines.push(`- Study plan completion: ${p.percent}%. Growth tree: ${p.tree.growth}/${p.tree.target}.`);
    const g = db.prepare("SELECT best_score FROM game_results WHERE user_id = ? AND game_id = 'case-001'").get(uid);
    lines.push(g ? `- Finished the Case 001 game (best ${g.best_score}/100).` : '- Has not finished the Case 001 detective game yet.');
    return lines.join('\n');
  } catch {
    return '';
  }
}

r.get('/chat/conversations', requireAccount, (req, res) => {
  const rows = db.prepare('SELECT id, companion, title, updated_at FROM conversations WHERE user_id = ? ORDER BY updated_at DESC LIMIT 50').all(req.user.id);
  res.json({ conversations: rows.map((c) => ({ id: c.id, companion: c.companion, title: c.title, updatedAt: c.updated_at })) });
});

r.get('/chat/conversations/:id', requireAccount, (req, res) => {
  const c = db.prepare('SELECT * FROM conversations WHERE id = ? AND user_id = ?').get(Number(req.params.id), req.user.id);
  if (!c) return res.status(404).json({ error: 'not_found' });
  const msgs = db.prepare('SELECT role, content, created_at FROM messages WHERE conversation_id = ? ORDER BY id').all(c.id);
  res.json({ conversation: { id: c.id, companion: c.companion, title: c.title }, messages: msgs.map((m) => ({ role: m.role, content: m.content, at: m.created_at })) });
});

r.delete('/chat/conversations/:id', requireAccount, (req, res) => {
  db.prepare('DELETE FROM conversations WHERE id = ? AND user_id = ?').run(Number(req.params.id), req.user.id);
  res.json({ ok: true });
});

/**
 * Send a message and stream the reply as Server-Sent Events.
 * Accounts: the conversation is stored. Guests: the client sends the recent history and nothing is stored.
 */
r.post('/chat', ensureUser, async (req, res) => {
  const u = req.user;
  if (!rateLimit(`chat:${u.id}`, 40, 10 * 60_000)) return res.status(429).json({ error: 'too_many' });
  const text = String(req.body.message || '').trim().slice(0, 2000);
  if (!text) return res.status(400).json({ error: 'empty' });
  const companion = CHARACTER_IDS.includes(req.body.companion) ? req.body.companion : u.companion || 'omar';
  const lang = req.body.lang === 'en' ? 'en' : 'ar';
  const isGuest = !!u.is_guest;

  let convId = null;
  let newConv = false;
  let history;
  if (!isGuest) {
    if (req.body.conversationId) {
      const c = db.prepare('SELECT * FROM conversations WHERE id = ? AND user_id = ?').get(Number(req.body.conversationId), u.id);
      if (c) convId = c.id;
    }
    if (!convId) {
      convId = db.prepare('INSERT INTO conversations (user_id, companion, title, created_at, updated_at) VALUES (?,?,?,?,?)')
        .run(u.id, companion, text.slice(0, 60), now(), now()).lastInsertRowid;
      newConv = true;
    }
    const prev = db.prepare('SELECT role, content FROM messages WHERE conversation_id = ? ORDER BY id DESC LIMIT 30').all(convId).reverse();
    history = [...prev, { role: 'user', content: text }];
    db.prepare('INSERT INTO messages (conversation_id, role, content, created_at) VALUES (?,?,?,?)').run(convId, 'user', text, now());
  } else {
    const prev = Array.isArray(req.body.history) ? req.body.history.slice(-20) : [];
    history = [
      ...prev
        .filter((m) => (m.role === 'user' || m.role === 'assistant') && typeof m.content === 'string' && m.content.trim())
        .map((m) => ({ role: m.role, content: m.content.slice(0, 2000) })),
      { role: 'user', content: text },
    ];
  }
  // The API expects alternating turns starting with the user.
  while (history.length && history[0].role !== 'user') history.shift();
  const merged = [];
  for (const m of history) {
    const last = merged[merged.length - 1];
    if (last && last.role === m.role) last.content += `\n\n${m.content}`;
    else merged.push({ ...m });
  }
  history = merged;

  res.set({ 'Content-Type': 'text/event-stream; charset=utf-8', 'Cache-Control': 'no-cache, no-transform', Connection: 'keep-alive' });
  res.flushHeaders();
  const send = (event, data) => res.write(`event: ${event}\ndata: ${JSON.stringify(data)}\n\n`);
  send('start', { conversationId: convId, saved: !isGuest });

  const abort = new AbortController();
  res.on('close', () => abort.abort());

  let full = '';
  try {
    const stream = streamReply({ companionId: companion, lang, context: learnerContext(u.id), history, signal: abort.signal });
    let refused = false;
    for await (const chunk of stream) {
      if (chunk.refusal) refused = true;
      else if (chunk.text) {
        full += chunk.text;
        send('delta', { text: chunk.text });
      }
    }
    if (refused && !full) {
      full = lang === 'en' ? "Let's talk about something else — what would you like to learn today?" : 'خلّينا نتكلم في حاجة تانية — تحب نتعلم إيه النهارده؟';
      send('delta', { text: full });
    }
    if (convId && full) {
      db.prepare('INSERT INTO messages (conversation_id, role, content, created_at) VALUES (?,?,?,?)').run(convId, 'assistant', full, now());
      db.prepare('UPDATE conversations SET updated_at = ? WHERE id = ?').run(now(), convId);
    }
    send('done', { conversationId: convId });
  } catch (e) {
    if (!abort.signal.aborted) {
      const code = classifyError(e);
      console.error('[chat]', code, e?.message);
      send('error', { error: code });
      // don't keep an empty conversation behind when nothing was answered
      if (newConv && !full) db.prepare('DELETE FROM conversations WHERE id = ?').run(convId);
    }
  }
  res.end();
});

export default r;
