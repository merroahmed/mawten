// Starts MAWTEN as one long-running server (locally, or on a host such as Render).
// On Vercel the same app runs as a function instead: see api/index.mjs at the project root.
import app from './app.js';
import { cleanup } from './auth.js';
import { mailEnabled } from './events.js';
import { PORT, ADMIN_EMAIL, PUBLIC_URL } from './config.js';

cleanup();
setInterval(cleanup, 60 * 60_000).unref();

app.listen(PORT, () => {
  console.log(`MAWTEN server on ${PUBLIC_URL} (port ${PORT})`);
  if (!ADMIN_EMAIL) console.log('  · ADMIN_EMAIL is not set: no admin account and no admin notifications.');
  if (!mailEnabled()) console.log('  · SMTP is not configured: emails are printed here instead of being sent.');
});
