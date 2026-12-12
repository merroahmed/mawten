// Starts MAWTEN as a server (locally, or on a host that runs Node).
// The GitHub Pages version runs the same routes inside the browser instead: see site/src/static/server.ts.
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
