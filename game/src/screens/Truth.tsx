import { useEffect, useState } from 'react';
import type { CaseData, Solution } from '../engine/types';
import { go } from '../engine/router';
import { solved, useStore } from '../engine/store';
import { sfx } from '../engine/sound';
import { score } from '../engine/scoring';
import { useSolution } from '../engine/solution';
import { CASES } from '../cases';
import { Icon, LangSwitch, Stars } from '../ui/Controls';
import { PicView } from '../ui/Pic';
import Dust from '../ui/Dust';

/** The end of a case with no culprit: the truth (when it was found), the letter, the score. */
export default function Truth({ c }: { c: CaseData }) {
  const { L, t, progress } = useStore();
  const p = progress(c.id);
  const last = p.last;
  const sol = useSolution(c, !!last);
  const [shown, setShown] = useState(false);

  useEffect(() => {
    if (!last) go({ name: 'case', caseId: c.id, tab: 'finale' }, true);
    else setTimeout(() => (last.correct ? sfx.success() : sfx.fail()), 900);
  }, [last, c.id]);

  if (!last) return null;
  if (!sol) return <div className="loading-screen"><span className="loader" /></div>;
  const report = { evidence: last.evidence ?? [], text: '', finale: last.finale ?? {} };
  const s = score(c, p, last.correct, last.attempt, sol, report);
  const truth = last.correct || shown;
  const next = CASES[CASES.findIndex((x) => x.id === c.id) + 1];

  // Board links that matter.
  const refOf = (id: string) => p.board.items.find((i) => i.id === id)?.ref;
  const pairs = p.board.links.map((l) => [refOf(l.a), refOf(l.b)]);
  const good = (sol.goodLinks ?? []).filter(([a, b]) => pairs.some(([x, y]) => (x === a && y === b) || (x === b && y === a)));
  const puzzles = [
    { label: L('The torn note', 'الورقة الممزقة'), ok: solved(p, 'scraps') },
    { label: L('The third shelf', 'الرف الثالث'), ok: solved(p, 'library') },
    { label: L('The recording, heard to the end', 'التسجيل حتى نهايته'), ok: !!p.heard?.includes('recorder') },
  ];

  return (
    <div className={`verdict truth ${last.correct ? 'win' : 'lose'} ph3`}>
      <Dust className="verdict-dust" count={40} />
      <header className="verdict-top">
        <button className="icon-btn" onClick={() => go({ name: 'home' })} aria-label={L('Back to the cases', 'العودة للقضايا')}><Icon name="back" /></button>
        <span className="muted small">{L('CASE', 'القضية')} {c.number} · {t(c.title)}</span>
        <LangSwitch />
      </header>

      <section className="verdict-reveal">
        <p className="verdict-kicker">{L('The final challenge', 'التحدي النهائي')}</p>
        <h1 className="verdict-title">{last.correct ? L('You found the way out', 'وجدت طريق الخروج') : L('Not yet, Detective', 'ليس بعد أيها المحقق')}</h1>
        <p className="verdict-line">{t(last.correct ? c.accuse.right : c.accuse.wrong)}</p>
      </section>

      <div className="verdict-body">
        {truth && <TruthScene sol={sol} />}

        <section className="v-card score-card">
          <div className="score-main">
            <span className="score-num">{s.total}</span>
            <span className="muted">/ {s.max}</span>
          </div>
          <div>
            <Stars n={s.stars} />
            <p className="rank">{t(s.rank)}</p>
            {last.correct && sol.badge && <p className="badge"><Icon name="star" size={16} /> {t(sol.badge)}</p>}
            <p className="muted small">{L('Attempt', 'المحاولة')} {last.attempt}</p>
          </div>
          <ul className="score-lines">
            {s.lines.map((l, i) => (
              <li key={i}>
                <span>{t(l.label)}</span>
                <span className="bar"><i style={{ width: `${(l.earned / l.max) * 100}%` }} /></span>
                <b>{l.earned}/{l.max}</b>
              </li>
            ))}
          </ul>
          {last.correct && next && !next.comingSoon && (
            <button className="btn link unlock" onClick={() => go({ name: 'story', caseId: next.id })}>
              {L('Next case', 'القضية التالية')}: {L('Case', 'القضية')} {next.number} — {t(next.title)} <Icon name="next" size={16} />
            </button>
          )}
          {last.correct && next?.comingSoon && <p className="muted small unlock">{L(`Case ${next.number} is on its way.`, `القضية ${next.number} في الطريق.`)}</p>}
        </section>

        <section className="v-card">
          <h2>{L('Your investigation', 'تحقيقك')}</h2>
          <ul className="truth-stats">
            <li><b>{p.cardsRead.length}/{c.infoCards.length}</b> {L('evidence cards examined', 'كروت أدلة فحصتها')}</li>
            <li><b>{p.opened.length}/{c.documents.length}</b> {L('documents opened', 'مستندات فتحتها')}</li>
            <li><b>{puzzles.filter((x) => x.ok).length}/{puzzles.length}</b> {L('riddles solved', 'ألغاز حللتها')}</li>
            <li><b>{good.length}/{sol.goodLinks?.length ?? 0}</b> {L('key connections on your board', 'روابط أساسية على سبورتك')}</li>
          </ul>
          <ul className="report-check">
            {puzzles.map((x, i) => <li key={i} className={x.ok ? 'ok' : 'bad'}><Icon name={x.ok ? 'check' : 'close'} size={16} /> {x.label}</li>)}
          </ul>
        </section>

        <Answers c={c} sol={sol} picks={last.finale ?? {}} reveal={truth} />

        {truth ? (
          <>
            <section className="v-card">
              <h2>{L('What really happened', 'ما الذي حدث فعلًا')}</h2>
              <ol className="how-list">{sol.how.map((x, i) => <li key={i}>{t(x)}</li>)}</ol>
            </section>
            <section className="v-card">
              <h2>{L('The evidence that proved it', 'الأدلة التي أثبتت ذلك')}</h2>
              <ul className="proof-list">
                {sol.proof.map((x, i) => (
                  <li key={i}><span className="doc-ref">{L('Doc', 'مستند')} {c.documents.find((d) => d.id === x.doc)?.number}</span>{t(x.text)}</li>
                ))}
              </ul>
            </section>
            <section className="v-card">
              <h2>{L('How the pieces connect', 'كيف ترتبط الأدلة ببعضها')}</h2>
              <div className="chain">{sol.chain.map((x, i) => <div key={i} className="chain-link"><b>{t(x.label)}</b><p>{t(x.text)}</p></div>)}</div>
            </section>
            <section className="v-card">
              <h2>{L('The five people', 'الأشخاص الخمسة')}</h2>
              <div className="innocents">
                {c.suspects.map((x) => (
                  <div key={x.id} className="innocent">
                    <PicView pic={x.portrait} fit="cover" focus={x.focus} className="inn-photo" />
                    <div><b>{t(x.name)}</b><p>{t(sol.innocence[x.id])}</p></div>
                  </div>
                ))}
              </div>
            </section>
            <section className="v-card">
              <h2>{L('The contradictions', 'التناقضات')}</h2>
              <ul className="contra">{sol.contradictions.map((x, i) => <li key={i}>{t(x)}</li>)}</ul>
            </section>
          </>
        ) : (
          <section className="v-card">
            <h2>{L('The truth is still hidden', 'الحقيقة ما زالت مخفية')}</h2>
            <p>{L('You can reopen the investigation and try again — or give up and see the truth.', 'يمكنك إعادة فتح التحقيق والمحاولة من جديد — أو الاستسلام ورؤية الحقيقة.')}</p>
            <button className="btn ghost" onClick={() => { sfx.page(); setShown(true); }}>{L('Show me the truth', 'اكشف لي الحقيقة')}</button>
          </section>
        )}

        <div className="verdict-actions">
          {!last.correct && (
            <button className="btn gold big" onClick={() => go({ name: 'case', caseId: c.id, tab: 'file' })}>
              <Icon name="replay" /> {L('Reopen the investigation', 'أعد فتح التحقيق')}
            </button>
          )}
          <button className={`btn ${last.correct ? 'gold' : 'ghost'} big`} onClick={() => go({ name: 'home' })}>
            {L('Back to the case files', 'العودة إلى ملفات القضايا')}
          </button>
          <button className="btn ghost big" onClick={() => go({ name: 'case', caseId: c.id, tab: 'board' })}>
            <Icon name="board" /> {L('Look at my board', 'شاهد سبورتي')}
          </button>
        </div>
      </div>
    </div>
  );
}

/** The ending: the pictures, the truth line by line, the letter, and the case stamped closed. */
function TruthScene({ sol }: { sol: Solution }) {
  const { L, t } = useStore();
  const lines = sol.reveal ?? [];
  const [n, setN] = useState(0);
  const total = lines.length + 1;
  useEffect(() => {
    if (n >= total) {
      sfx.stamp();
      return;
    }
    const id = setTimeout(() => setN((x) => x + 1), n === 0 ? 900 : 2600);
    return () => clearTimeout(id);
  }, [n, total]);
  return (
    <section className="v-card reveal-scene truth-scene" onClick={() => setN(total)}>
      <p className="eyebrow">{L('The truth', 'الحقيقة')}</p>
      <div className="truth-pics">
        {(sol.scenes ?? []).map((x, i) => (
          <figure key={i} className={i * 3 < n ? 'on' : ''}>
            <PicView pic={x.pic} fit="cover" />
            <figcaption>{t(x.caption)}</figcaption>
          </figure>
        ))}
      </div>
      {lines.map((x, i) => <p key={i} className={`reveal-line ${i < n ? 'on' : ''}`}>{t(x)}</p>)}
      {sol.letter && (
        <div className={`truth-letter ${n >= total ? 'on' : ''}`}>
          {sol.letter.map((x, i) => <p key={i}>{t(x)}</p>)}
          <span className="sig">— {L('Y. Murad', 'ي. مراد')}</span>
        </div>
      )}
      <span className={`stamp case-closed ${n >= total ? 'on' : ''}`}>CASE CLOSED · {L('Case closed', 'أُغلقت القضية')}</span>
    </section>
  );
}

/** Each final question with the player's choice marked, and — once the truth is out — the right answers. */
function Answers({ c, sol, picks, reveal }: { c: CaseData; sol: Solution; picks: Record<string, string[]>; reveal: boolean }) {
  const { L, t } = useStore();
  return (
    <section className="v-card">
      <h2>{L('Your answers', 'إجاباتك')}</h2>
      {c.finale!.questions.map((q, i) => {
        const want = sol.finale?.[q.id] ?? [];
        const mine = picks[q.id] ?? [];
        const missed = want.filter((w) => !mine.includes(w));
        const lab = (id: string) => t(q.options.find((o) => o.id === id)?.label);
        return (
          <div key={q.id} className="answer-block">
            <h3>{i + 1}. {t(q.text)}</h3>
            <ul className="report-check">
              {mine.map((id) => (
                <li key={id} className={want.includes(id) ? 'ok' : 'bad'}><Icon name={want.includes(id) ? 'check' : 'close'} size={16} /> {lab(id)}</li>
              ))}
            </ul>
            {reveal && missed.length > 0 && (
              <ul className="report-check missed">{missed.map((id) => <li key={id}><Icon name="pin" size={16} /> {lab(id)}</li>)}</ul>
            )}
          </div>
        );
      })}
    </section>
  );
}
