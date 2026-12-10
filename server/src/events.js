import nodemailer from 'nodemailer';
import { db, now } from './db.js';
import { ADMIN_EMAIL, PUBLIC_URL, SMTP } from './config.js';

export const mailEnabled = () => !!(SMTP.host && SMTP.from);

let transport = null;
function getTransport() {
  if (!mailEnabled()) return null;
  transport ??= nodemailer.createTransport({
    host: SMTP.host,
    port: SMTP.port,
    secure: SMTP.port === 465,
    auth: SMTP.user ? { user: SMTP.user, pass: SMTP.pass } : undefined,
  });
  return transport;
}

/** Send an email. Without SMTP settings it is logged to the console instead (never silently "sent"). */
export async function sendMail({ to, subject, text }) {
  const t = getTransport();
  if (!t) {
    console.log(`[mail disabled — set SMTP_* in server/.env] to=${to} subject="${subject}"\n${text}\n`);
    return false;
  }
  try {
    await t.sendMail({ from: SMTP.from, to, subject, text });
    return true;
  } catch (e) {
    console.error('[mail] failed:', e.message);
    return false;
  }
}

const ADMIN_NOTIFY = new Set(['user.registered', 'course.completed', 'game.completed', 'report.created', 'admin.action']);

/** Record an event; important ones are emailed to the admin address. */
export function logEvent(type, userId, data = {}) {
  const id = db.prepare('INSERT INTO events (type, user_id, data, created_at) VALUES (?,?,?,?)').run(type, userId ?? null, JSON.stringify(data), now()).lastInsertRowid;
  if (ADMIN_EMAIL && ADMIN_NOTIFY.has(type)) {
    const lines = Object.entries(data).map(([k, v]) => `${k}: ${v}`);
    sendMail({
      to: ADMIN_EMAIL,
      subject: `[MAWTEN] ${type}`,
      text: `${type}\nuser: ${userId ?? '-'}\n${lines.join('\n')}\n\n${PUBLIC_URL}/admin`,
    }).then((ok) => ok && db.prepare('UPDATE events SET emailed = 1 WHERE id = ?').run(id));
  }
  return id;
}
