// Replaces server/src/config.js in the static (GitHub Pages) build: no server, no secrets, no email, no Google sign-in.
export const SERVER_DIR = '/';
export const ROOT_DIR = '/';
export const PORT = 0;
export const IS_PROD = false;
export const TRUST_PROXY = 'loopback';
export const DATA_DIR = '/data';
export const UPLOAD_DIR = '/data/uploads';
export const TURSO = { url: '', token: '' };
export const PUBLIC_URL = (location.origin + import.meta.env.BASE_URL).replace(/\/$/, '');
export const SITE_URL = PUBLIC_URL;
export const ADMIN_EMAIL = '';
export const SMTP = { host: '', port: 587, user: '', pass: '', from: '' };
export const AI = { provider: 'none', geminiKey: '', geminiModel: '', claudeModel: '', effort: 'low' };
// The Cloudflare Worker that talks to Gemini for this version (see ai-worker/). The key stays in the Worker.
// Set VITE_AI_URL to another address (or to an empty value, for no AI) when building.
export const AI_URL: string = import.meta.env.VITE_AI_URL ?? 'https://mawten-ai.coco-3adel.workers.dev';
export const GOOGLE = { clientId: '', clientSecret: '' };
export const DISCORD = {
  serverId: '1580694756604772526',
  inviteUrl: 'https://discord.gg/YEtExx8bh6',
  widgetbotChannel: '',
  widgetbot: true,
};
export const SESSION_DAYS = 3650;
// Everything is kept in this browser, so a guest's progress must not expire after a day as it does on the server.
export const GUEST_TTL_MS = 3650 * 24 * 60 * 60 * 1000;
