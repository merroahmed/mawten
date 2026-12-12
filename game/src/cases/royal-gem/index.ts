import type { CaseData, T } from '../../engine/types';
import { COVER, DESK, SCENE, SHOTS } from './assets';
import { STORY_LINES } from './story';
import { DOCUMENTS, DOC_GROUPS } from './documents';
import { BOARD_SOURCES, INFO_CARDS, QUESTIONS, REPORT, SUSPECTS, TIMELINE } from './people';

const t = (en: string, ar: string): T => ({ en, ar });

const royalGem: CaseData = {
  id: 'royal-gem',
  number: '002',
  title: t('The Missing Royal Gem', 'جوهرة الملك المفقودة'),
  subtitle: t('A mysterious antiquities theft · Royal Museum, Cairo', 'سرقة أثرية غامضة · المتحف الملكي، القاهرة'),
  cover: COVER,
  story: { scene: SCENE, lines: STORY_LINES, audioBase: 'narration/royal-gem' },
  desk: DESK,
  ambience: 'museum',
  docGroups: DOC_GROUPS,
  documents: DOCUMENTS,
  infoCards: INFO_CARDS,
  suspects: SUSPECTS,
  board: BOARD_SOURCES,
  timeline: TIMELINE,
  questions: QUESTIONS,
  report: REPORT,
  // The secret solution is its own chunk, downloaded only when the final report is submitted.
  loadSolution: () => import('./solution').then((m) => m.SOLUTION),
  agency: { name: t('Tourism & Antiquities Police — Cairo', 'شرطة السياحة والآثار — القاهرة'), unit: t('Antiquities Theft Unit', 'وحدة جرائم سرقة الآثار'), ref: 'M-002' },
  cardsPage: {
    tab: t('Evidence cards', 'كروت الأدلة'),
    eyebrow: t('Extra evidence', 'أدلة إضافية'),
    title: t('Evidence cards E-01 – E-06', 'كروت الأدلة E-01 – E-06'),
    intro: t('Traces found in the hall and the restoration room. Each one is a piece — none of them alone names the thief.', 'آثار عُثر عليها في القاعة وغرفة الترميم. كل كارت قطعة من الصورة — ولا يكشف أيٌّ منها السارق وحده.'),
  },
  brief: {
    pic: SHOTS.gem,
    caption: t('The King\'s Eye', 'عين الملك'),
    question: t('Who stole the King\'s Eye — and how?', 'من سرق «عين الملك» — وكيف؟'),
    steps: [
      { text: t('Read the discovery report and examine the scene.', 'اقرأ تقرير الاكتشاف وعاين مكان الحادث.'), docs: ['d01', 'sc'] },
      { text: t('Study the five suspects, their statements and the witness.', 'ادرس المشتبه بهم الخمسة وأقوالهم والشاهد.'), docs: ['s1', 's2', 's3', 's4', 's5', 'd02', 'w01'] },
      { text: t('Check the logs, the cameras and the protection system.', 'راجع السجلات والكاميرات ونظام الحماية.'), docs: ['d03', 'd04', 'd05', 'd06', 'd07'] },
      { text: t('Request the forensic examination.', 'اطلب الفحص الفني.'), docs: ['lab'] },
      { text: t('Put the evening\'s events in order.', 'رتّب أحداث المساء.'), done: 'timeline' },
      { text: t('Answer the investigation questions.', 'أجب عن أسئلة التحقيق.'), done: 'questions' },
      { text: t('Write the final report.', 'اكتب التقرير النهائي.'), done: 'accused' },
    ],
  },
  accuse: {
    question: t('Who is responsible for stealing the King\'s Eye?', 'من المسؤول عن سرقة جوهرة عين الملك؟'),
    right: t('{name} stole the King\'s Eye. Case M-002 is closed.', '{name} هو من سرق «عين الملك». أُغلقت القضية M-002.'),
    wrong: t('{name} did not steal the King\'s Eye. The thief is still free.', '{name} لم يسرق «عين الملك». السارق ما زال طليقًا.'),
  },
  rubric: {
    lines: [
      { label: t('Suspect statements', 'تحليل أقوال المشتبه بهم'), parts: [{ kind: 'docs', ids: ['d02', 'w01', 's1', 's2', 's3', 's4', 's5'], pts: 7 }, { kind: 'question', id: 'q4', pts: 8 }] },
      { label: t('Entry records', 'مراجعة سجلات الدخول'), parts: [{ kind: 'docs', ids: ['d03', 'd05', 'd06'], pts: 7 }, { kind: 'question', id: 'q3', pts: 8 }] },
      { label: t('Camera analysis', 'تحليل كاميرات المراقبة'), parts: [{ kind: 'docs', ids: ['d04'], pts: 7 }, { kind: 'question', id: 'q8', pts: 8 }] },
      { label: t('Contradictions found', 'اكتشاف التناقضات'), parts: [{ kind: 'docs', ids: ['d07', 'd01'], pts: 5 }, { kind: 'question', id: 'q1', pts: 5 }, { kind: 'question', id: 'q2', pts: 5 }] },
      { label: t('Physical evidence', 'ربط الأدلة المادية'), parts: [{ kind: 'docs', ids: ['lab', 'sc'], pts: 5 }, { kind: 'cards', pts: 3 }, { kind: 'question', id: 'q5', pts: 4 }, { kind: 'question', id: 'q6', pts: 4 }, { kind: 'question', id: 'q7', pts: 4 }] },
      { label: t('Timeline', 'ترتيب خط الأحداث'), parts: [{ kind: 'timeline', pts: 10 }] },
      { label: t('Accusation & reasoning', 'الاتهام النهائي وتبريره'), parts: [{ kind: 'accused', pts: 4 }, { kind: 'evidence', pts: 3 }, { kind: 'explanation', pts: 3 }] },
    ],
    ranks: [
      { min: 90, label: t('Master Detective', 'محقق خبير'), stars: 3 },
      { min: 75, label: t('Expert Investigator', 'محقق متمرّس'), stars: 2 },
      { min: 50, label: t('Junior Detective', 'محقق مبتدئ'), stars: 1 },
      { min: 0, label: t('Case Unsolved', 'القضية لم تُحل'), stars: 0 },
    ],
  },
};

export default royalGem;
