import path from 'node:path';
import { fileURLToPath } from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url));
export const SERVER_DIR = path.resolve(here, '..');
export const ROOT_DIR = path.resolve(SERVER_DIR, '..');

const env = process.env;

export const PORT = Number(env.PORT || 5300);
export const IS_PROD = env.NODE_ENV === 'production';
/** Running as a Vercel function: many short-lived copies of the server, and only /tmp can be written. */
export const ON_VERCEL = !!env.VERCEL;
/** Proxy hops in front of the app (1 behind a host such as Render or Vercel), so rate limits see the visitor's real address. */
export const TRUST_PROXY = env.TRUST_PROXY ? Number(env.TRUST_PROXY) : ON_VERCEL ? 1 : 'loopback';
export const DATA_DIR = path.resolve(SERVER_DIR, env.DATA_DIR || (ON_VERCEL ? '/tmp/mawten' : 'data'));
export const UPLOAD_DIR = path.join(DATA_DIR, 'uploads');
/** Optional Turso database (free hosted SQLite). Without it, data is kept in DATA_DIR on this machine. */
export const TURSO = { url: env.TURSO_DATABASE_URL || '', token: env.TURSO_AUTH_TOKEN || '' };
// Set automatically by the host: on Render the service's https address, on Vercel the production domain.
const vercelUrl = env.VERCEL_PROJECT_PRODUCTION_URL ? `https://${env.VERCEL_PROJECT_PRODUCTION_URL}` : '';
export const PUBLIC_URL = (env.PUBLIC_URL || env.RENDER_EXTERNAL_URL || vercelUrl || `http://localhost:${PORT}`).replace(/\/$/, '');
/** Where the site itself is opened (differs from PUBLIC_URL only in development, e.g. the Vite server on 5190). */
export const SITE_URL = (env.SITE_URL || PUBLIC_URL).replace(/\/$/, '');

/** The admin's address: receives notifications, and an account registered with it becomes admin. */
export const ADMIN_EMAIL = (env.ADMIN_EMAIL || '').trim().toLowerCase();

export const SMTP = {
  host: env.SMTP_HOST || '',
  port: Number(env.SMTP_PORT || 587),
  user: env.SMTP_USER || '',
  pass: env.SMTP_PASS || '',
  from: env.MAIL_FROM || env.SMTP_USER || '',
};

export const AI = {
  provider: (env.AI_PROVIDER || 'gemini').toLowerCase(), // 'gemini' (default) or 'claude'
  geminiKey: env.GEMINI_API_KEY || '',
  geminiModel: env.GEMINI_MODEL || 'gemini-2.5-flash',
  claudeModel: env.AI_MODEL || 'claude-opus-5-5',
  effort: env.AI_EFFORT || 'low',
};

/** Sign in with Google (OAuth client from Google Cloud Console). */
export const GOOGLE = {
  clientId: env.GOOGLE_CLIENT_ID || '',
  clientSecret: env.GOOGLE_CLIENT_SECRET || '',
};

export const DISCORD = {
  serverId: env.DISCORD_SERVER_ID || '',
  inviteUrl: env.DISCORD_INVITE_URL || '',
  widgetbotChannel: env.WIDGETBOT_CHANNEL_ID || '',
  // In-site chat through WidgetBot (the WidgetBot bot must be added to the Discord server first).
  widgetbot: env.WIDGETBOT_ENABLED === '1' || !!env.WIDGETBOT_CHANNEL_ID,
};

/** Vercel sends it with its daily cron call; when set, only that call may run the cleanup. */
export const CRON_SECRET = env.CRON_SECRET || '';

export const SESSION_DAYS = 30;
export const GUEST_TTL_MS = 24 * 60 * 60 * 1000;
