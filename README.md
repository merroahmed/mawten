# mawten
## Deploy on Vercel (free Hobby plan)

`vercel.json` serves the site and the game as static files from `public/` and runs the Express API
(`server/src/app.js`) as one function, `api/index.mjs`.

1. On vercel.com, **Add New → Project**, import this GitHub repository, keep the settings `vercel.json` gives, and deploy.
2. In **Settings → Environment Variables** add:
   - `TURSO_DATABASE_URL`, `TURSO_AUTH_TOKEN`: required, or every account is lost when the function restarts.
     Create the database in the region closest to Vercel's (US East by default) so pages stay quick.
   - `GEMINI_API_KEY`: for the AI companions.
   - `ADMIN_EMAIL`, `CRON_SECRET` (any long random text), and optionally `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`,
     `SMTP_HOST`, `SMTP_USER`, `SMTP_PASS`, `DISCORD_SERVER_ID`, `DISCORD_INVITE_URL`, `WIDGETBOT_ENABLED=1`.
3. Redeploy so the variables take effect. A daily cron (`/api/cron/cleanup`) removes expired sessions and old guests.
