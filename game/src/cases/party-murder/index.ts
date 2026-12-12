import type { CaseData } from '../../engine/types';
import { COVER, DESK, SCENE, VICTIM } from './assets';
import { STORY_LINES } from './story';
import { DOCUMENTS, DOC_GROUPS } from './documents';
import { BOARD_SOURCES, INFO_CARDS, SUSPECTS } from './people';

const partyMurder: CaseData = {
  id: 'party-murder',
  number: '001',
  title: { en: 'The Party Murder', ar: 'قتيل الحفل' },
  subtitle: { en: 'A crime on the night of the great celebration', ar: 'جريمة في ليلة الاحتفال الكبرى' },
  cover: COVER,
  story: { scene: SCENE, lines: STORY_LINES, audioBase: 'narration/party-murder' },
  desk: DESK,
  docGroups: DOC_GROUPS,
  documents: DOCUMENTS,
  infoCards: INFO_CARDS,
  suspects: SUSPECTS,
  board: BOARD_SOURCES,
  // The solution is a separate chunk: it is not downloaded until the player accuses.
  loadSolution: () => import('./solution').then((m) => m.SOLUTION),
  agency: { name: { en: 'Ravensmoor Constabulary', ar: 'شرطة رافنزمور' }, unit: { en: 'Criminal Investigation Department', ar: 'إدارة المباحث الجنائية' }, ref: 'RCID-1213' },
  ambience: 'storm',
  brief: {
    pic: VICTIM,
    caption: { en: 'Alexander Black · 58', ar: 'ألكسندر بلاك · 58' },
    question: { en: 'Who killed Alexander Black — and how?', ar: 'من قتل ألكسندر بلاك — وكيف؟' },
    steps: [
      { text: { en: "Read the incident report and the victim's profile.", ar: 'اقرأ تقرير البلاغ وملف الضحية.' }, docs: ['d01'] },
      { text: { en: 'Study the scene, the body and the evidence.', ar: 'افحص مسرح الجريمة والجثة والأدلة.' }, docs: ['d03', 'd04', 'd05', 'd06'] },
      { text: { en: 'Question the five suspects and the staff.', ar: 'استجوب المشتبه فيهم الخمسة والطاقم.' }, docs: ['d07', 'd08', 'd09', 'd10', 'd11', 'd12'] },
      { text: { en: 'Check every story against the records.', ar: 'طابق كل رواية مع السجلات.' }, docs: ['d13', 'd14', 'd15', 'd16'] },
      { text: { en: 'Connect the clues on the board.', ar: 'اربط الخيوط على السبورة.' }, links: 3 },
      { text: { en: 'Name the killer.', ar: 'سمِّ القاتل.' }, done: 'accused' },
    ],
  },
  accuse: {
    question: { en: 'Who killed Alexander Black?', ar: 'من قتل ألكسندر بلاك؟' },
    right: { en: '{name} killed Alexander Black. You have solved the case.', ar: '{name} هو من قتل ألكسندر بلاك. لقد نجحت في حل القضية.' },
    wrong: { en: '{name} did not kill Alexander Black. The killer is still free.', ar: '{name} لم يقتل ألكسندر بلاك. القاتل ما زال طليقًا.' },
  },
  siteGameId: 'case-001',
};

export default partyMurder;
