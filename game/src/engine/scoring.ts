import type { CaseData, CaseProgress, RubricPart, Solution, T } from './types';

// Two ways to score a case:
//
// classic (no rubric) — out of 1000:
//   correct accusation — 600 on the first attempt, 450 on the second, 300 after
//   documents read     — up to 250
//   board work         — up to 150 (strings and own notes)
//
// rubric (CaseData.rubric) — each line earns its parts in proportion:
//   documents read, cards read, guided questions (full on the first try, half after),
//   timeline order, the right suspect, the evidence cited and the written explanation.
//
// A wrong accusation never earns stars and never closes the case.

export interface Score {
  total: number;
  max: number;
  stars: number;
  lines: { label: T; earned: number; max: number }[];
  rank: T;
}

export interface Report {
  evidence: string[];
  text: string;
  /** Final challenge answers (a case with CaseData.finale). */
  finale?: Record<string, string[]>;
}

export function score(c: CaseData, p: CaseProgress, correct: boolean, attempt: number, sol?: Solution, report?: Report): Score {
  if (c.rubric) return rubricScore(c, p, correct, sol, report);
  const solve = correct ? (attempt === 1 ? 600 : attempt === 2 ? 450 : 300) : 0;
  const docs = Math.round((p.opened.length / c.documents.length) * 250);
  const links = Math.min(8, p.board.links.length) * 12.5;
  const notes = Math.min(2, p.board.items.filter((i) => !i.ref && (i.note ?? '').trim()).length) * 25;
  const board = Math.round(links + notes);
  const total = solve + docs + board;
  const stars = !correct ? 0 : total >= 850 ? 3 : total >= 650 ? 2 : 1;
  return {
    total,
    max: 1000,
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

// ── Rubric ───────────────────────────────────────────────────

function rubricScore(c: CaseData, p: CaseProgress, correct: boolean, sol?: Solution, report?: Report): Score {
  const r = c.rubric!;
  const part = (x: RubricPart): number => {
    switch (x.kind) {
      case 'docs':
        return (x.ids.filter((id) => p.opened.includes(id)).length / x.ids.length) * x.pts;
      case 'cards':
        return (p.cardsRead.length / Math.max(1, c.infoCards.length)) * x.pts;
      case 'question': {
        const a = p.answers?.[x.id];
        return !a?.ok ? 0 : a.tries <= 1 ? x.pts : x.pts / 2;
      }
      case 'timeline':
        return timelineRatio(c, p) * x.pts;
      case 'accused':
        return correct ? x.pts : 0;
      case 'evidence': {
        if (!correct || !sol?.keyEvidence || !report) return 0;
        const hits = report.evidence.filter((e) => sol.keyEvidence!.includes(e)).length;
        const misses = report.evidence.length - hits;
        return clamp01((hits - misses) / Math.min(4, sol.keyEvidence.length)) * x.pts;
      }
      case 'puzzle': {
        const z = p.puzzles?.[x.id];
        if (!z?.done) return 0;
        const k = z.tries <= 2 ? 1 : z.tries <= 5 ? 0.75 : 0.5;
        return Math.max(0.5, k - 0.1 * (z.hints ?? 0)) * x.pts;
      }
      case 'finale': {
        const want = sol?.finale?.[x.id];
        const got = report?.finale?.[x.id] ?? [];
        if (!want?.length || !got.length) return 0;
        const hits = got.filter((g) => want.includes(g)).length;
        const misses = got.length - hits;
        return clamp01((hits - misses) / Math.min(4, want.length)) * x.pts;
      }
      case 'explanation': {
        if (!correct || !sol?.keywords?.length || !report) return 0;
        const text = norm(report.text);
        const found = sol.keywords.filter((group) => group.some((k) => text.includes(norm(k)))).length;
        return (found / sol.keywords.length) * x.pts;
      }
    }
  };
  const lines = r.lines.map((l) => {
    const max = l.parts.reduce((s, x) => s + x.pts, 0);
    const earned = Math.round(l.parts.reduce((s, x) => s + part(x), 0));
    return { label: l.label, earned: Math.min(earned, max), max };
  });
  const max = lines.reduce((s, l) => s + l.max, 0);
  const total = lines.reduce((s, l) => s + l.earned, 0);
  const pct = (total / max) * 100;
  let rank = r.ranks.find((x) => pct >= x.min) ?? r.ranks[r.ranks.length - 1];
  // The right suspect always closes the case, whatever the score.
  if (correct && rank.stars === 0) rank = [...r.ranks].reverse().find((x) => x.stars > 0) ?? rank;
  if (!correct) rank = r.ranks[r.ranks.length - 1];
  return { total, max, stars: correct ? rank.stars : 0, lines, rank: rank.label };
}

/** How much of the player's timeline is in the right order: pairs of neighbours that are correct. */
export function timelineRatio(c: CaseData, p: CaseProgress): number {
  const ev = c.timeline;
  if (!ev?.length || !p.timeline?.length) return 0;
  const pos = new Map(ev.map((e, i) => [e.id, i]));
  const order = p.timeline.filter((id) => pos.has(id));
  let ok = 0;
  for (let i = 1; i < order.length; i++) if (pos.get(order[i - 1])! < pos.get(order[i])!) ok++;
  return order.length > 1 ? ok / (ev.length - 1) : 0;
}

const clamp01 = (x: number) => Math.max(0, Math.min(1, x));

/** Lower case, no Arabic diacritics, one form of alef / ya / ta marbuta. */
export function norm(s: string): string {
  return s
    .toLowerCase()
    .replace(/[ً-ْـ]/g, '')
    .replace(/[أإآ]/g, 'ا')
    .replace(/ى/g, 'ي')
    .replace(/ة/g, 'ه');
}
