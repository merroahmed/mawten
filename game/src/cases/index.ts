// ─────────────────────────────────────────────────────────────
// The case list. Cases open one after another: a case unlocks when
// the one before it is solved.
//
// To add a case:
//   1. Put its pictures in "game background/".
//   2. Copy src/cases/party-murder/ to src/cases/<new-id>/ and edit
//      assets.ts, story.ts, documents.ts, people.ts, solution.ts, index.ts.
//   3. Replace (or add) an entry below with `load: () => import('./<new-id>')…`
//      and remove `comingSoon`.
//   4. Record the narration: node scripts/narrate.mjs <new-id>
// ─────────────────────────────────────────────────────────────
import type { CaseEntry } from '../engine/types';
import { FORMS } from '../assets';
import { COVER } from './party-murder/assets';

export const CASES: CaseEntry[] = [
  {
    id: 'party-murder',
    number: '001',
    title: { en: 'The Party Murder', ar: 'قتيل الحفل' },
    subtitle: { en: 'A crime on the night of the great celebration', ar: 'جريمة في ليلة الاحتفال الكبرى' },
    cover: COVER,
    difficulty: { en: 'Inspector', ar: 'مفتش' },
    load: () => import('./party-murder').then((m) => m.default),
  },
  {
    id: 'case-002',
    number: '002',
    title: { en: 'Classified', ar: 'سرّي' },
    subtitle: { en: 'Solve case 001 to open this file', ar: 'حُلّ القضية 001 لفتح هذا الملف' },
    cover: FORMS.caseFiles,
    difficulty: { en: 'Chief Inspector', ar: 'كبير المفتشين' },
    comingSoon: true,
  },
  {
    id: 'case-003',
    number: '003',
    title: { en: 'Classified', ar: 'سرّي' },
    subtitle: { en: 'Solve case 002 to open this file', ar: 'حُلّ القضية 002 لفتح هذا الملف' },
    cover: FORMS.caseFiles,
    difficulty: { en: 'Master Detective', ar: 'محقق بارع' },
    comingSoon: true,
  },
];
