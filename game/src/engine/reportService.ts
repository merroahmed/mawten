import type { EvaluationResult, Lang, ReportDraft, ScoreLine } from './types';
import { solution001 } from '../cases/case001/solution';

/**
 * Report evaluation boundary. The UI only ever calls `submitReport`.
 * Today it runs locally; a server implementation would POST the draft
 * to e.g. /api/cases/:caseId/report and return the same shape.
 */
export interface ReportService {
  submitReport(caseId: string, draft: ReportDraft, hintsUsed: number, lang: Lang): Promise<EvaluationResult>;
}

const solutions: Record<string, typeof solution001> = { 'case-001': solution001 };

/** Fraction of pairs that are in the correct relative order (Kendall). */
function orderAccuracy(order: string[], correct: string[]): number {
  const pos = new Map(order.map((id, i) => [id, i]));
  let good = 0;
  let total = 0;
  for (let i = 0; i < correct.length; i++) {
    for (let j = i + 1; j < correct.length; j++) {
      const a = pos.get(correct[i]);
      const b = pos.get(correct[j]);
      total++;
      if (a !== undefined && b !== undefined && a < b) good++;
    }
  }
  return total ? good / total : 0;
}

export function evaluate(caseId: string, d: ReportDraft, hintsUsed: number, lang: Lang = 'ar'): EvaluationResult {
  const s = solutions[caseId];
  if (!s) throw new Error(`No answer key for ${caseId}`);
  const L = (en: string, ar: string) => (lang === 'ar' ? ar : en);
  const sep = L(', ', '، ');
  const lines: ScoreLine[] = [];

  // 1 · Suspect — 25
  const suspectOk = d.suspect === s.suspect;
  lines.push({
    key: 'suspect',
    label: L('Correct suspect', 'المسؤول الصحيح'),
    earned: suspectOk ? 25 : 0,
    max: 25,
    feedback: suspectOk
      ? L('You identified the person responsible for moving the prototype.', 'حددت الشخص المسؤول عن نقل النموذج الأولي.')
      : L('The person you named is not supported by the access records and emails.', 'الشخص الذي اخترته لا تدعمه سجلات الدخول والرسائل.'),
  });

  // 2 · Explanation — what / when / why / where, 5 each
  const parts: [keyof ReportDraft, string, string][] = [
    ['what', 'what happened', 'ماذا حدث'],
    ['when', 'when', 'متى'],
    ['why', 'why', 'لماذا'],
    ['where', 'where', 'أين'],
  ];
  let expl = 0;
  const wrong: string[] = [];
  for (const [k, en, ar] of parts) {
    if (d[k] === (s as Record<string, unknown>)[k]) expl += 5;
    else wrong.push(L(en, ar));
  }
  lines.push({
    key: 'explanation',
    label: L('Correct explanation', 'التفسير الصحيح'),
    earned: expl,
    max: 20,
    feedback: wrong.length
      ? L(`Review your answer on: ${wrong.join(sep)}.`, `راجع إجابتك عن: ${wrong.join(sep)}.`)
      : L('What, when, why and where are all correct.', 'ماذا ومتى ولماذا وأين — كلها صحيحة.'),
  });

  // 3 · Timeline — 20, partial credit by pairwise order
  const acc = orderAccuracy(d.timeline, s.timelineOrder);
  const tl = Math.round(acc * 20);
  const pct = Math.round(acc * 100);
  lines.push({
    key: 'timeline',
    label: L('Correct timeline', 'الخط الزمني الصحيح'),
    earned: tl,
    max: 20,
    feedback:
      acc === 1
        ? L('Every event is in chronological order.', 'كل الأحداث في ترتيبها الزمني الصحيح.')
        : L(`${pct}% of event pairs are in the right order.`, `${pct}% من أزواج الأحداث في الترتيب الصحيح.`),
  });

  // 4 · Evidence — 25
  const chosen = new Set(d.evidence);
  const hits = s.requiredEvidence.filter((e) => chosen.has(e)).length + (s.cctvSupport.some((e) => chosen.has(e)) ? 1 : 0);
  const needed = s.requiredEvidence.length + 1;
  const misleading = s.misleadingEvidence.filter((e) => chosen.has(e)).length;
  const evScore = Math.max(0, Math.round((hits / needed) * 25) - misleading * 3);
  lines.push({
    key: 'evidence',
    label: L('Evidence selection', 'اختيار الأدلة'),
    earned: evScore,
    max: 25,
    feedback:
      L(`${hits} of ${needed} links in the evidence chain selected`, `اخترت ${hits} من ${needed} حلقات في سلسلة الأدلة`) +
      (misleading
        ? L(`; ${misleading} selection${misleading > 1 ? 's' : ''} pointed away from the facts.`, `؛ و${misleading} من اختياراتك تبتعد عن الحقائق.`)
        : '.'),
  });

  // 5 · Reasoning — 10, concepts mentioned in the written explanation (Arabic or English)
  const text = d.explanation.toLowerCase();
  const covered = s.reasoningConcepts.filter((c) => c.words.some((w) => text.includes(w)));
  let reasoning = covered.length * 2;
  if (!suspectOk) reasoning = Math.min(reasoning, 4);
  if (text.trim().length < 40) reasoning = Math.min(reasoning, 2);
  const missing = s.reasoningConcepts.filter((c) => !covered.includes(c)).map((c) => L(c.label, c.labelAr));
  lines.push({
    key: 'reasoning',
    label: L('Reasoning quality', 'جودة الاستدلال'),
    earned: reasoning,
    max: 10,
    feedback: missing.length
      ? L(`Your write-up could also address ${missing.join(sep)}.`, `يمكن أن يتناول شرحك أيضًا: ${missing.join(sep)}.`)
      : L('Your written reasoning connects every key source.', 'استدلالك المكتوب يربط كل المصادر الأساسية.'),
  });

  const total = lines.reduce((a, l) => a + l.earned, 0);
  const stars = total >= 85 ? 3 : total >= 60 ? 2 : total >= 30 ? 1 : 0;
  const bonusMax = 15;
  const bonus = Math.max(0, bonusMax - hintsUsed * 3);

  return {
    lang,
    total,
    max: 100,
    stars,
    bonus,
    bonusMax,
    lines,
    badge: total >= 60 ? L('Junior Investigator · Case 001 Solved', 'محقق مبتدئ · تم حل القضية 001') : L('Case 001 · Reviewed', 'القضية 001 · تمت المراجعة'),
    nextLevelUnlocked: total >= 60,
    solutionSummary: lang === 'ar' ? s.summaryAr : s.summary,
    evidenceChain: lang === 'ar' ? s.chainAr : s.chain,
    submittedAt: Date.now(),
  };
}

export const localReportService: ReportService = {
  async submitReport(caseId, draft, hintsUsed, lang) {
    await new Promise((r) => setTimeout(r, 900)); // feels like filing
    return evaluate(caseId, draft, hintsUsed, lang);
  },
};
