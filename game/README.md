# MAWTEN — Detective Game (Case 001: The Missing Prototype)

A self-contained interactive investigation game. It lives entirely in this
`game/` folder and does not touch the rest of MAWTEN.

## Run

```
cd game
npm install
npm run dev      # http://localhost:5180
npm run build    # static build in game/dist
```

## Structure

```
src/
  cases/case001/
    case.ts        public case data: documents, suspects, evidence, timeline events, stages + hints, companion knowledge, report questions
    content.ts     verbatim document text (names, times, facts) — English
    case.ar.ts     Arabic overrides of case.ts (same ids, same facts)
    content.ar.ts  Arabic document text
    index.ts       case + content per language
    solution.ts    answer key — imported ONLY by engine/reportService.ts
  engine/
    types.ts         shared types for any case
    store.tsx        game state, stage/unlock logic, autosave
    progressRepo.ts  persistence boundary (localStorage today)
    reportService.ts scoring boundary (local today)
    sound.ts         synthesized sound effects (Web Audio)
  components/       intro, room, viewer, docs/*, board, timeline, companion, report, case-closed
  styles/           base / room / docs / tools CSS, rtl.css (Arabic fonts + right-to-left mirroring)
```

## Languages

Arabic (default) and English. Switch with the عربي / EN toggle on the intro screen, in the case header, or in Settings.
The choice is saved with progress. Arabic sets `dir=rtl` on the page and uses Cairo, Noto Naskh Arabic, Aref Ruqaa and Reem Kufi.
Scoring understands written explanations in either language; the result screen re-expresses a filed result in the current language.
To add a string in a component use `L('English', 'عربي')` from `useGame()`.

## Backend status (honest)

There is no backend yet. Progress is stored in the browser's localStorage, and the
report is scored in the browser. The answer key is kept out of the UI, but it is
still included in the JavaScript bundle. To make it secure:

1. Move `cases/case001/solution.ts` and `evaluate()` to a server endpoint, e.g.
   `POST /api/cases/:caseId/report`.
2. Replace `localReportService` with a version that calls that endpoint.
3. Replace `localProgressRepo` with an authenticated API (`GET/PUT /api/progress/:caseId`).

The UI only talks to these two interfaces, so nothing else needs to change.

## Adding a future case

1. Copy `src/cases/case001/` to `src/cases/case002/` and edit `case.ts`, `content.ts`, `solution.ts`.
2. Reuse the existing document templates (`incident`, `suspects`, `discovery`, `accessLog`,
   `cctvMail`, `maintenance`, `timeline`, `inspection`) or add a new template under
   `components/docs/` and register it in `DocViewer.tsx`.
3. Register the answer key in `engine/reportService.ts` (`solutions` map) — or on the server.
4. Pass the new case to `<GameProvider caseDef={...}>` in `main.tsx`.
