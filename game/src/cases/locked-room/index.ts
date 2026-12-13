import type { CaseData, T } from '../../engine/types';
import { LIBRARY, OFFICE, SHOTS, STUDY } from './assets';
import { STORY_LINES } from './story';
import { DOCUMENTS, DOC_GROUPS } from './documents';
import { BOARD_SOURCES, FINALE, INFO_CARDS, PUZZLES, QUESTIONS, SUSPECTS, TIMELINE } from './people';

const t = (en: string, ar: string): T => ({ en, ar });

// Case 003 has no culprit: the player ends with a final challenge (FINALE) instead of an accusation.
// Its answers, the ending and the board links that matter are in solution.ts, a chunk of its own.
const lockedRoom: CaseData = {
  id: 'locked-room',
  number: '003',
  title: t('The Secret of the Locked Room', 'سر الغرفة المغلقة'),
  subtitle: t('A mysterious disappearance · Palm Palace, Alexandria', 'اختفاء غامض · قصر النخيل، الإسكندرية'),
  cover: LIBRARY,
  story: { scene: STUDY, lines: STORY_LINES, audioBase: 'narration/locked-room' },
  desk: OFFICE,
  ambience: 'palace',
  docGroups: DOC_GROUPS,
  documents: DOCUMENTS,
  infoCards: INFO_CARDS,
  suspects: SUSPECTS,
  board: BOARD_SOURCES,
  timeline: TIMELINE,
  questions: QUESTIONS,
  puzzles: PUZZLES,
  finale: FINALE,
  loadSolution: () => import('./solution').then((m) => m.SOLUTION),
  agency: { name: t('Alexandria Security Directorate', 'مديرية أمن الإسكندرية'), unit: t('Missing Persons Investigations', 'مباحث المفقودين'), ref: 'M-003' },
  cardsPage: {
    tab: t('Evidence cards', 'كروت الأدلة'),
    eyebrow: t('Extra evidence', 'أدلة إضافية'),
    title: t('Evidence cards E-01 – E-06', 'كروت الأدلة E-01 – E-06'),
    intro: t('What was found in the library, the security room and the palace papers. Some of it points the way — some of it only looks as if it does.', 'ما عُثر عليه في المكتبة وغرفة الأمن وأوراق القصر. بعضه يدلّ على الطريق — وبعضه يبدو كذلك فقط.'),
  },
  brief: {
    pic: SHOTS.cover,
    caption: t('Palm Palace', 'قصر النخيل'),
    question: t('How did Dr Yasin vanish from a room locked from the inside?', 'كيف اختفى الدكتور ياسين من غرفة مغلقة من الداخل؟'),
    steps: [
      { text: t('Read the report and examine the library.', 'اقرأ التقرير وعاين المكتبة.'), docs: ['d01', 'sc'] },
      { text: t('Study the five people, their statements and the gardener.', 'ادرس الأشخاص الخمسة وأقوالهم وشهادة عامل الحديقة.'), docs: ['s1', 's2', 's3', 's4', 's5', 'd02', 'w01'] },
      { text: t('Check the log and the cameras.', 'راجع السجل والكاميرات.'), docs: ['d03', 'd04'] },
      { text: t('Put the torn note back together.', 'أعد تجميع الورقة الممزقة.'), puzzle: 'scraps' },
      { text: t('Study the letter and the manuscript; unlock the recording.', 'ادرس الرسالة والمخطوطة، وافتح التسجيل.'), docs: ['d05', 'd07', 'd08'] },
      { text: t('Request the forensic examination.', 'اطلب الفحص الفني.'), docs: ['lab'] },
      { text: t('Solve the riddle of the third shelf.', 'حُلّ لغز الرف الثالث.'), puzzle: 'library' },
      { text: t('Face the final challenge.', 'واجه التحدي النهائي.'), done: 'accused' },
    ],
  },
  accuse: {
    question: t('What happened to Dr Yasin Murad?', 'ماذا حدث للدكتور ياسين مراد؟'),
    right: t('You found the way Dr Yasin left. Case M-003 is closed.', 'وجدت الطريق الذي خرج منه الدكتور ياسين. أُغلقت القضية \u2066M-003\u2069.'),
    wrong: t('The library still keeps its secret.', 'ما زالت المكتبة تحتفظ بسرها.'),
  },
  rubric: {
    lines: [
      { label: t('Suspect statements', 'تحليل أقوال المشتبه بهم'), parts: [{ kind: 'docs', ids: ['s1', 's2', 's3', 's4', 's5', 'd02', 'w01'], pts: 7 }, { kind: 'question', id: 'q1', pts: 8 }] },
      { label: t('Contradictions found', 'اكتشاف التناقضات'), parts: [{ kind: 'question', id: 'q2', pts: 5 }, { kind: 'question', id: 'q3', pts: 5 }, { kind: 'finale', id: 'who', pts: 5 }] },
      { label: t('Camera analysis', 'تحليل كاميرات المراقبة'), parts: [{ kind: 'docs', ids: ['d03', 'd04'], pts: 5 }, { kind: 'question', id: 'q4', pts: 5 }, { kind: 'question', id: 'q5', pts: 5 }] },
      { label: t('The paper & manuscript riddle', 'حل لغز الورق والمخطوطة'), parts: [{ kind: 'puzzle', id: 'scraps', pts: 10 }, { kind: 'docs', ids: ['d05', 'd06', 'd07'], pts: 4 }, { kind: 'question', id: 'q6', pts: 6 }] },
      { label: t('The secret passage', 'اكتشاف الممر السري'), parts: [{ kind: 'puzzle', id: 'library', pts: 12 }, { kind: 'finale', id: 'where', pts: 8 }] },
      { label: t('The right evidence at the end', 'اختيار الأدلة الصحيحة في النهاية'), parts: [{ kind: 'finale', id: 'proof', pts: 15 }] },
    ],
    ranks: [
      { min: 90, label: t('Master Detective', 'محقق خبير'), stars: 3 },
      { min: 75, label: t('Expert Investigator', 'محقق متمرّس'), stars: 2 },
      { min: 50, label: t('Junior Detective', 'محقق مبتدئ'), stars: 1 },
      { min: 0, label: t('Case Unsolved', 'القضية لم تُحل'), stars: 0 },
    ],
  },
};

export default lockedRoom;
