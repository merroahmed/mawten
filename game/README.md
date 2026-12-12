# MAWTEN — Detective Files

An interactive detective game (React + Vite). Case 001: **The Party Murder / قتيل الحفل**.
Served by the site at `/play/case-001/` (the site passes `?lang=ar|en`).

## Run
```
npm install
npm run dev      # http://localhost:5180
npm run build    # static build in dist/
```

## Flow
Home (hero + case cards, locked/open/solved) → story (narrated, subtitles) → transition into the case file →
investigation: **Case file** (18 documents) · **Info cards** · **Board** (drag, strings, notes, zoom/pan) · **Suspects** →
accusation → verdict (explanation, score, next case unlocked).

## Where things are
```
game background/        the original pictures, used as they are (never renamed)
src/assets.ts           shared sheets: الملفات (papers), المستندات (forms), info-card tickets, fingerprints
src/cases/index.ts      the case list and unlock order — add new cases here
src/cases/party-murder/ assets.ts · story.ts · documents.ts · people.ts (suspects, info cards, board items) · solution.ts
src/engine/             store (progress in localStorage), router, narrator, sound, scoring, types
src/screens/, src/ui/   the screens and shared components
scripts/narrate.mjs     records the male narrator (Gemini TTS) into public/narration/<case>/<lang>/NN.mp3
```

## Narration
`node scripts/narrate.mjs party-murder` (needs `GEMINI_API_KEY`, read from the environment or `../server/.env`).
Without the MP3 files the game uses the browser's voice (a male voice when one exists), and otherwise text only.

## Adding a case
Copy `src/cases/party-murder/`, edit its files, register it in `src/cases/index.ts` with `load`, record the narration.
The case before it must be solved to unlock it.

Note: the solution ships in the JavaScript bundle; progress and scoring are local to the browser.
