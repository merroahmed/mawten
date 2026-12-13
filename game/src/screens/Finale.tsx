import { useState } from 'react';
import { flushSync } from 'react-dom';
import type { CaseData } from '../engine/types';
import { go } from '../engine/router';
import { solved, useStore } from '../engine/store';
import { sfx } from '../engine/sound';
import { score } from '../engine/scoring';
import { getSolution } from '../engine/solution';
import { Icon, Modal } from '../ui/Controls';

/** The closing challenge of a case with no culprit: three questions before the truth. */
export default function Finale({ c }: { c: CaseData }) {
  const { L, t, progress, update } = useStore();
  const spec = c.finale!;
  const p = progress(c.id);
  const [picks, setPicks] = useState<Record<string, string[]>>(() => p.last?.finale ?? {});
  const [confirm, setConfirm] = useState(false);
  const [busy, setBusy] = useState(false);

  const toggle = (q: (typeof spec.questions)[number], id: string) => {
    sfx.pin();
    setPicks((x) => {
      const cur = x[q.id] ?? [];
      if (!q.many) return { ...x, [q.id]: [id] };
      return { ...x, [q.id]: cur.includes(id) ? cur.filter((y) => y !== id) : [...cur, id] };
    });
  };
  const ready = spec.questions.every((q) => (picks[q.id]?.length ?? 0) >= (q.many ? q.min ?? 1 : 1));
  const unread = c.documents.length - p.opened.length;
  const notFound = c.puzzles?.library && !solved(p, 'library');

  const submit = async () => {
    if (busy) return;
    setBusy(true);
    sfx.stamp();
    const sol = await getSolution(c);
    const attempt = p.attempts + 1;
    const where = sol.finale?.where ?? [];
    const correct = (picks.where ?? []).every((x) => where.includes(x)) && (picks.where ?? []).length > 0;
    const report = { evidence: picks.proof ?? [], text: '', finale: picks };
    const s = score(c, p, correct, attempt, sol, report);
    flushSync(() =>
      update(c.id, (x) => ({
        ...x,
        attempts: attempt,
        solved: x.solved || correct,
        best: correct ? Math.max(x.best ?? 0, s.total) : x.best,
        last: { accused: 'finale', correct, score: s.total, max: s.max, stars: s.stars, attempt, at: Date.now(), evidence: report.evidence, finale: picks },
      })),
    );
    if (window.parent !== window && c.siteGameId) {
      window.parent.postMessage({ type: 'mawten:game-result', gameId: c.siteGameId, score: Math.round((s.total / s.max) * 100), stars: s.stars, correct }, location.origin);
    }
    go({ name: 'verdict', caseId: c.id });
  };

  return (
    <div className="finale-page">
      <header className="section-head">
        <p className="eyebrow">{L('The final challenge', 'التحدي النهائي')}</p>
        <h2>{t(c.accuse.question)}</h2>
        <p className="muted">{t(spec.intro)}</p>
      </header>

      {(notFound || unread > 0) && (
        <p className="warn small finale-warn">
          {notFound ? L('You have not opened the third shelf yet. ', 'لم تفتح الرف الثالث بعد. ') : ''}
          {unread > 0 ? L(`${unread} document(s) still unread.`, `ما زال ${unread} من المستندات غير مقروء.`) : ''}
        </p>
      )}

      <ol className="finale-qs">
        {spec.questions.map((q, i) => {
          const mine = picks[q.id] ?? [];
          return (
            <li key={q.id} className="finale-q">
              <h3><span className="q-no">{i + 1}</span> {t(q.text)}</h3>
              {q.help && <p className="muted small">{t(q.help)}</p>}
              <div className={`finale-opts ${q.many ? 'many' : 'one'}`}>
                {q.options.map((o) => (
                  <button key={o.id} className={mine.includes(o.id) ? 'on' : ''} aria-pressed={mine.includes(o.id)} onClick={() => toggle(q, o.id)}>
                    <Icon name={mine.includes(o.id) ? 'check' : q.many ? 'pin' : 'eye'} size={16} /> {t(o.label)}
                  </button>
                ))}
              </div>
              {q.many && (
                <p className="muted small">
                  {L('Chosen', 'المختار')}: {mine.length}
                  {q.min ? ` · ${L(`at least ${q.min}`, `${q.min} على الأقل`)}` : ''}
                </p>
              )}
            </li>
          );
        })}
      </ol>

      <div className="row end">
        <button className="btn danger big" disabled={!ready} onClick={() => { sfx.page(); setConfirm(true); }}>
          {L('Submit my answers', 'سلّم إجاباتك')}
        </button>
      </div>

      {confirm && (
        <Modal onClose={() => setConfirm(false)} className="confirm" label={L('Submit the answers', 'تسليم الإجابات')}>
          <h3>{L('Are you sure? Once you submit, the truth will be revealed.', 'هل أنت متأكد؟ بعد التسليم ستُكشف الحقيقة.')}</h3>
          <div className="row end">
            <button className="btn ghost" onClick={() => setConfirm(false)}>{L('Review the evidence', 'راجع الأدلة')}</button>
            <button className="btn danger" disabled={busy} onClick={submit}>
              {busy ? <span className="loader sm" /> : null} {L('Reveal the truth', 'اكشف الحقيقة')}
            </button>
          </div>
        </Modal>
      )}
    </div>
  );
}
