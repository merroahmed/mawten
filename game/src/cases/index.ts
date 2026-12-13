// ─────────────────────────────────────────────────────────────
// The case list. Every case is open: the player picks any one.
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
import { SHOTS as ROOM_SHOTS } from './locked-room/assets';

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
    id: 'locked-room',
    number: '003',
    title: { en: 'The Secret of the Locked Room', ar: 'سر الغرفة المغلقة' },
    subtitle: { en: 'A mysterious disappearance · Palm Palace, Alexandria', ar: 'اختفاء غامض · قصر النخيل، الإسكندرية' },
    cover: ROOM_SHOTS.cover,
    difficulty: { en: 'Hard', ar: 'عالية' },
    load: () => import('./locked-room').then((m) => m.default),
  },
  {
    id: 'case-004',
    number: '004',
    title: { en: 'Classified', ar: 'سرّي' },
    subtitle: { en: 'A new file is on its way', ar: 'ملف جديد في الطريق' },
    cover: FORMS.caseFiles,
    difficulty: { en: 'Master Detective', ar: 'محقق بارع' },
    comingSoon: true,
  },
];
