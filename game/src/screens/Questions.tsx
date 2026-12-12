import { useState } from 'react';
import type { CaseData } from '../engine/types';
import { useStore } from '../engine/store';
import { sfx } from '../engine/sound';
import { Icon } from '../ui/Controls';

/**
 * Guided questions, one after another: the next opens when the current one is
 * answered. Each has an optional hint. A first-try answer earns full points.
 */
export default function Questions({ c, onOpenDoc }: { c: CaseData; onOpenDoc: (id: string) => void }) {
  const { L, t, progress, update } = useStore();
  const p = progress(c.id);
  const qs = c.questions!;
  const answers = p.answers ?? {};
  const firstOpen = qs.findIndex((q) => !answers[q.id]?.ok);
  const visible = firstOpen === -1 ? qs.length : firstOpen + 1;
  const [shake, setShake] = useState<string | null>(null);
  void onOpenDoc;

  const pick = (qid: string, i: number) => {
    const q = qs.find((x) => x.id === qid)!;
    const ok = i === q.answer;
    if (ok) sfx.unlock();
    else {
      sfx.wrong();
      setShake(qid);
      setTimeout(() => setShake(null), 500);
    }
    update(c.id, (x) => {
      const prev = x.answers?.[qid];
      return { ...x, answers: { ...x.answers, [qid]: { pick: i, tries: (prev?.tries ?? 0) + 1, ok, hint: prev?.hint } } };
    });
  };
  const hint = (qid: string) => {
    sfx.paper();
    update(c.id, (x) => {
      const prev = x.answers?.[qid] ?? { pick: -1, tries: 0, ok: false };
      return { ...x, answers: { ...x.answers, [qid]: { ...prev, hint: true } } };
    });
  };

  return (
    <div className="questions-page">
      <header className="section-head">
        <p className="eyebrow">{L('Think like a detective', 'فكّر كمحقق')}</p>
        <h2>{L('Investigation questions', 'أسئلة التحقيق')}</h2>
        <p className="muted">
          {L(
            'Answer each question from what the file shows. The next question opens when you answer. A right answer on the first try earns full marks; hints are free.',
            'أجب عن كل سؤال مما يظهر في الملف. يُفتح السؤال التالي عندما تجيب. الإجابة الصحيحة من أول محاولة تمنحك الدرجة كاملة، والتلميحات مجانية.',
          )}
        </p>
      </header>

      <ol className="q-list">
        {qs.slice(0, visible).map((q, qi) => {
          const a = answers[q.id];
          return (
            <li key={q.id} className={`q-card ${a?.ok ? 'done' : ''} ${shake === q.id ? 'shake' : ''}`}>
              <div className="q-head">
                <span className="q-no">{qi + 1}</span>
                <h3>{t(q.text)}</h3>
                {a?.ok && <span className="q-ok"><Icon name="check" size={18} /></span>}
              </div>
              <div className="q-options">
                {q.options.map((o, i) => {
                  const chosenWrong = !a?.ok && a?.pick === i;
                  const right = a?.ok && i === q.answer;
                  return (
                    <button key={i} className={`${right ? 'right' : ''} ${chosenWrong ? 'wrong' : ''}`} disabled={a?.ok} onClick={() => pick(q.id, i)}>
                      <span className="q-letter">{String.fromCharCode(65 + i)}</span> {t(o)}
                    </button>
                  );
                })}
              </div>
              {!a?.ok && a && a.tries > 0 && <p className="q-wrong">{L('Not quite. Look again at the file.', 'ليس تمامًا. ارجع إلى الملف مرة أخرى.')}</p>}
              {a?.ok && <p className="q-note">{a.tries <= 1 ? L('Right on the first try.', 'صحيح من أول محاولة.') : L(`Right after ${a.tries} tries.`, `صحيح بعد ${a.tries} محاولات.`)}</p>}
              {!a?.ok && (
                a?.hint ? (
                  <p className="q-hint"><Icon name="search" size={16} /> {t(q.hint)}</p>
                ) : (
                  <button className="btn link xs" onClick={() => hint(q.id)}>{L('Show a hint', 'اعرض تلميحًا')}</button>
                )
              )}
            </li>
          );
        })}
      </ol>
      {visible < qs.length && (
        <p className="muted small center"><Icon name="lock" size={14} /> {L(`${qs.length - visible} more question(s) open as you answer.`, `${qs.length - visible} سؤال آخر يُفتح كلما أجبت.`)}</p>
      )}
      {firstOpen === -1 && <p className="tl-result ok center">{L('All questions answered. You are ready to write the final report.', 'أجبت عن كل الأسئلة. أنت جاهز لكتابة التقرير النهائي.')}</p>}
    </div>
  );
}
