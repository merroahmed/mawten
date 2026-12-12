# mawten
## Publish on GitHub Pages

The site and the CASE 001 game run on GitHub Pages without a server: the server's own code (`server/src`) is
bundled into the page and runs in the visitor's browser, on an SQLite database kept in that browser
(see `site/src/static/`). So each visitor's account and progress stay on their own device, and the AI companions
answer with a short note instead of chatting (an AI key in a public page could be copied by anyone).

1. Once, on GitHub: **Settings → Pages → Build and deployment → Source: GitHub Actions**.
2. Every push to `main` then builds and publishes the site (`.github/workflows/pages.yml`) at
   `https://<user>.github.io/<repository>/`.

To check a build locally: `npm run build:pages`, then `node scripts/preview-pages.mjs` and open
http://localhost:5400/mawten/.
