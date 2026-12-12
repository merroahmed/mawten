// ─────────────────────────────────────────────────────────────
// The case list. Cases open one after another: a case unlocks when
// the one before it is solved.
//
// To add a case:
//   1. Put its pictures in "game background/" (case 002 uses "game background/LEVEL 02/").
//   2. Copy a case folder to src/cases/<new-id>/ and edit its files.
//      party-murder/ is the simple form; royal-gem/ adds a timeline, guided
//      questions, a sealed lab file, a final report and a 100-point rubric.
//      solution.ts must only be reached through loadSolution (its own chunk).
//   3. Replace (or add) an entry below with `load: () => import('./<new-id>')…`
//      and remove `comingSoon`.
//   4. Record the narration: node scripts/narrate.mjs <new-id>
// ─────────────────────────────────────────────────────────────
import type { CaseEntry } from '../engine/types';
import { FORMS } from '../assets';
import { COVER } from './party-murder/assets';
import { COVER as GEM_COVER } from './royal-gem/assets';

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
    id: 'royal-gem',
    number: '002',
    title: { en: 'The Missing Royal Gem', ar: 'جوهرة الملك المفقودة' },
    subtitle: { en: 'A mysterious antiquities theft · Royal Museum, Cairo', ar: 'سرقة أثرية غامضة · المتحف الملكي، القاهرة' },
    cover: GEM_COVER,
    difficulty: { en: 'Medium to hard', ar: 'متوسطة إلى عالية' },
    load: () => import('./royal-gem').then((m) => m.default),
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
