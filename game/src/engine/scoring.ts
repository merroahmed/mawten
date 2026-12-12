import type { CaseData, CaseProgress, T } from './types';

// Score out of 1000:
//   correct accusation — 600 on the first attempt, 450 on the second, 300 after
//   documents read     — up to 250
//   board work         — up to 150 (strings and own notes)
// A wrong accusation scores only the investigation work, and earns no stars.

export interface Score {
  total: number;
  stars: number;
  lines: { label: T; earned: number; max: number }[];
  rank: T;
}

export function score(c: CaseData, p: CaseProgress, correct: boolean, attempt: number): Score {
  const solve = correct ? (attempt === 1 ? 600 : attempt === 2 ? 450 : 300) : 0;
  const docs = Math.round((p.opened.length / c.documents.length) * 250);
  const links = Math.min(8, p.board.links.length) * 12.5;
  const notes = Math.min(2, p.board.items.filter((i) => !i.ref && (i.note ?? '').trim()).length) * 25;
  const board = Math.round(links + notes);
  const total = solve + docs + board;
  const stars = !correct ? 0 : total >= 850 ? 3 : total >= 650 ? 2 : 1;
  return {
    total,
    stars,
    lines: [
      { label: { en: 'Accusation', ar: 'الاتهام' }, earned: solve, max: 600 },
      { label: { en: 'Documents examined', ar: 'المستندات المفحوصة' }, earned: docs, max: 250 },
      { label: { en: 'Investigation board', ar: 'سبورة التحقيق' }, earned: board, max: 150 },
    ],
    rank: rankOf(stars),
  };
}

export function rankOf(stars: number): T {
  return [
    { en: 'Case not closed', ar: 'القضية لم تُغلق' },
    { en: 'Junior Detective', ar: 'محقق مبتدئ' },
    { en: 'Inspector', ar: 'مفتش' },
    { en: 'Master Detective', ar: 'محقق بارع' },
  ][stars];
}
