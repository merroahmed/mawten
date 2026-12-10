import { Router } from 'express';
import { db, now } from '../db.js';
import { DISCORD } from '../config.js';
import { rateLimit } from '../auth.js';
import { logEvent } from '../events.js';

const r = Router();

/** If only an invite link is configured, look up the server id from Discord's public invite API (cached). */
let resolved = { at: 0, id: '', name: '' };
async function serverInfo() {
  if (DISCORD.serverId) return { id: DISCORD.serverId, name: '' };
  const code = (DISCORD.inviteUrl.match(/(?:discord\.gg|discord(?:app)?\.com\/invite)\/([\w-]+)/) || [])[1];
  if (!code) return { id: '', name: '' };
  if (Date.now() - resolved.at < 6 * 3600_000) return resolved;
  try {
    const j = await fetch(`https://discord.com/api/v10/invites/${code}`).then((x) => (x.ok ? x.json() : null));
    resolved = { at: Date.now(), id: j?.guild?.id || '', name: j?.guild?.name || '' };
  } catch {
    resolved = { at: Date.now() - 5.5 * 3600_000, id: '', name: '' }; // retry in ~30 min
  }
  return resolved;
}

r.get('/community/config', async (_req, res) => {
  const info = await serverInfo();
  res.json({
    discord: {
      serverId: info.id || null,
      serverName: info.name || null,
      inviteUrl: DISCORD.inviteUrl || null,
      widgetbot: DISCORD.widgetbot,
      widgetbotChannel: DISCORD.widgetbotChannel || null,
    },
  });
});

const CATEGORIES = ['bullying', 'inappropriate', 'spam', 'personal_info', 'danger', 'other'];
r.post('/community/report', (req, res) => {
  if (!rateLimit(`report:${req.ip}`, 10, 3600_000)) return res.status(429).json({ error: 'too_many' });
  const category = CATEGORIES.includes(req.body.category) ? req.body.category : 'other';
  const details = String(req.body.details || '').trim().slice(0, 3000);
  if (details.length < 10) return res.status(400).json({ error: 'details_required' });
  const uid = req.user && !req.user.is_guest ? req.user.id : null;
  const id = db.prepare('INSERT INTO reports (user_id, category, details, created_at) VALUES (?,?,?,?)').run(uid, category, details, now()).lastInsertRowid;
  logEvent('report.created', uid, { report: id, category });
  res.json({ ok: true });
});

/* ---------- privacy-friendly analytics ---------- */
// No IP address, no fingerprint, no third-party script. Anonymous visitors are counted, not identified.
r.post('/analytics/view', (req, res) => {
  const pathName = String(req.body.path || '/').slice(0, 120).replace(/[?#].*$/, '');
  let refHost = '';
  try {
    if (req.body.ref) refHost = new URL(String(req.body.ref)).hostname.slice(0, 80);
  } catch { /* ignore */ }
  const uid = req.user && !req.user.is_guest ? req.user.id : null;
  const d = new Date();
  db.prepare('INSERT INTO pageviews (day, path, ref_host, new_visit, user_id, created_at) VALUES (?,?,?,?,?,?)').run(
    d.toISOString().slice(0, 10), pathName, refHost, req.body.newVisit ? 1 : 0, uid, d.getTime(),
  );
  res.status(204).end();
});

export default r;
