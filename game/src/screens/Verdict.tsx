import { useEffect, useState } from 'react';
import type { CaseData } from '../engine/types';
import { go } from '../engine/router';
import { useStore } from '../engine/store';
import { sfx } from '../engine/sound';
import { score } from '../engine/scoring';
import { useSolution } from '../engine/solution';
import type { Solution } from '../engine/types';
import { CASES } from '../cases';
import { Icon, LangSwitch, Stars } from '../ui/Controls';
import { PicView } from '../ui/Pic';
import Dust from '../ui/Dust';
import Truth from './Truth';

export default function Verdict({ c }: { c: CaseData }) {
  // A case with no culprit ends with its final challenge.
  return c.finale ? <Truth c={c} /> : <AccuseVerdict c={c} />;
}

function AccuseVerdict({ c }: { c: CaseData }) {
  const { L, t, progress } = useStore();
  const p = progress(c.id);
  const last = p.last;
  const [phase, setPhase] = useState(0);
  const sol = useSolution(c, !!last);

  useEffect(() => {
    if (!last) {
      go({ name: 'case', caseId: c.id, tab: 'suspects' }, true);
      return;
    }
    const ts = [
      setTimeout(() => (setPhase(1), sfx.heartbeat()), 1400),
      setTimeout(() => sfx.heartbeat(), 2400),
      setTimeout(() => (setPhase(2), sfx.stamp(), last.correct ? sfx.success() : sfx.fail()), 3600),
      setTimeout(() => setPhase(3), 5200),
    ];
    return () => ts.forEach(clearTimeout);
  }, [last, c.id]);

  if (!last) return null;
  if (!sol) return <div className="loading-screen"><span className="loader" /></div>;
  const accused = c.suspects.find((s) => s.id === last.accused)!;
  const killer = c.suspects.find((s) => s.id === sol.killer)!;
  const report = last.evidence ? { evidence: last.evidence, text: last.text ?? '' } : undefined;
  const s = score(c, p, last.correct, last.attempt, sol, report);
  const fill = (x: { en: string; ar: string }) => ({ en: x.en.replace('{name}', accused.name.en), ar: x.ar.replace('{name}', accused.name.ar) });
  const next = CASES[CASES.findIndex((x) => x.id === c.id) + 1];
  const docNo = (id: string) => c.documents.find((d) => d.id === id)?.number ?? '';

  return (
    <div className={`verdict ${last.correct ? 'win' : 'lose'} ph${phase}`}>
      <Dust className="verdict-dust" count={40} />
      <header className="verdict-top">
        <button className="icon-btn" onClick={() => go({ name: 'home' })} aria-label={L('Back to the cases', 'العودة للقضايا')}><Icon name="back" /></button>
        <span className="muted small">{L('CASE', 'القضية')} {c.number} · {t(c.title)}</span>
        <LangSwitch />
      </header>

      <section className="verdict-reveal" onClick={() => setPhase(3)}>
        <p className="verdict-kicker">{L('The verdict', 'الحكم')}</p>
        <div className="verdict-photo">
          <PicView pic={accused.portrait} fit="cover" focus={accused.focus} />
          <span className={`stamp verdict-stamp ${last.correct ? 'ok' : ''}`}>
            {last.correct ? L('GUILTY', 'مُدان') : L('INNOCENT', 'بريء')}
          </span>
        </div>
        <h1 className="verdict-title">
          {last.correct ? L('Congratulations, Detective', 'تهانينا أيها المحقق') : L('The accusation is wrong', 'الاتهام غير صحيح')}
        </h1>
        <p className="verdict-line">
          {t(fill(last.correct ? c.accuse.right : c.accuse.wrong))}
        </p>
      </section>

      <div className="verdict-body">
        {last.correct && sol.reveal && <Reveal sol={sol} />}

        {!last.correct && (
          <section className="v-card killer-reveal">
            <div className="kr-photo"><PicView pic={killer.portrait} fit="cover" focus={killer.focus} /></div>
            <div>
              <p className="eyebrow">{c.report ? L('The real culprit', 'الجاني الحقيقي') : L('The real killer', 'القاتل الحقيقي')}</p>
              <h2>{t(killer.name)}</h2>
              <p className="muted">{t(killer.role)}</p>
            </div>
          </section>
        )}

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
        </section>

        {report && <ReportReview c={c} sol={sol} picked={report.evidence} text={report.text} correct={last.correct} />}

        <section className="v-card">
          <h2>{L('How the crime was committed', 'كيف ارتُكبت الجريمة')}</h2>
          <ol className="how-list">
            {sol.how.map((x, i) => <li key={i}>{t(x)}</li>)}
          </ol>
        </section>

        <section className="v-card">
          <h2>{last.correct ? L('The evidence that proved it', 'الأدلة التي أثبتت ذلك') : c.report ? L('The evidence that pointed to the culprit', 'الأدلة التي كانت تشير إلى الجاني') : L('The evidence that pointed to the killer', 'الأدلة التي كانت تشير إلى القاتل')}</h2>
          <ul className="proof-list">
            {sol.proof.map((x, i) => (
              <li key={i}><span className="doc-ref">{L('Doc', 'مستند')} {docNo(x.doc)}</span>{t(x.text)}</li>
            ))}
          </ul>
        </section>

        <section className="v-card">
          <h2>{L('How the pieces connect', 'كيف ترتبط الأدلة ببعضها')}</h2>
          <div className="chain">
            {sol.chain.map((x, i) => (
              <div key={i} className="chain-link">
                <b>{t(x.label)}</b>
                <p>{t(x.text)}</p>
              </div>
            ))}
          </div>
        </section>

        {!last.correct && (
          <section className="v-card">
            <h2>{c.report ? L(`Why ${accused.name.en} is innocent`, `لماذا ${accused.name.ar} بريء`) : L(`Why ${accused.name.en} is not the killer`, `لماذا ${accused.name.ar} ليس القاتل`)}</h2>
            <p>{t(sol.innocence[accused.id])}</p>
          </section>
        )}

        <section className="v-card">
          <h2>{last.correct ? L('Why the others are innocent', 'لماذا الآخرون أبرياء') : L('The rest of the suspects', 'بقية المشتبه فيهم')}</h2>
          <div className="innocents">
            {c.suspects
              .filter((x) => x.id !== sol.killer && (last.correct || x.id !== accused.id))
              .map((x) => (
                <div key={x.id} className="innocent">
                  <PicView pic={x.portrait} fit="cover" focus={x.focus} className="inn-photo" />
                  <div>
                    <b>{t(x.name)}</b>
                    <p>{t(sol.innocence[x.id])}</p>
                  </div>
                </div>
              ))}
          </div>
        </section>

        <section className="v-card">
          <h2>{last.correct ? L('The contradictions you saw through', 'التناقضات التي كشفتها') : L('Contradictions you should have noticed', 'تناقضات كان يجب أن تلاحظها')}</h2>
          <ul className="contra">
            {sol.contradictions.map((x, i) => <li key={i}>{t(x)}</li>)}
          </ul>
        </section>

        <div className="verdict-actions">
          {!last.correct && (
            <button className="btn gold big" onClick={() => go({ name: 'case', caseId: c.id, tab: 'file' })}>
              <Icon name="replay" /> {L('Reopen the investigation', 'أعد فتح التحقيق')}
            </button>
          )}
          <button className={`btn ${last.correct ? 'gold' : 'ghost'} big`} onClick={() => go({ name: 'home' })}>
            {L('Back to the case files', 'العودة إلى ملفات القضايا')}
          </button>
          {last.correct && (
            <button className="btn ghost big" onClick={() => go({ name: 'case', caseId: c.id, tab: 'board' })}>
              <Icon name="board" /> {L('Look at my board', 'شاهد سبورتي')}
            </button>
          )}
        </div>
      </div>
    </div>
  );
}

/** The closing scene: the truth, line by line, and the case stamped closed. */
function Reveal({ sol }: { sol: Solution }) {
  const { L, t } = useStore();
  const lines = sol.reveal!;
  const [n, setN] = useState(0);
  useEffect(() => {
    if (n >= lines.length) {
      sfx.stamp();
      return;
    }
    const id = setTimeout(() => setN((x) => x + 1), n === 0 ? 900 : 2600);
    return () => clearTimeout(id);
  }, [n, lines.length]);
  return (
    <section className="v-card reveal-scene" onClick={() => setN(lines.length)}>
      <p className="eyebrow">{L('The truth', 'الحقيقة')}</p>
      {lines.map((x, i) => (
        <p key={i} className={`reveal-line ${i < n ? 'on' : ''}`}>{t(x)}</p>
      ))}
      <span className={`stamp case-closed ${n >= lines.length ? 'on' : ''}`}>CASE CLOSED · {L('Case closed', 'أُغلقت القضية')}</span>
    </section>
  );
}

/** What the player cited in the final report, checked against the key evidence. */
function ReportReview({ c, sol, picked, text, correct }: { c: CaseData; sol: Solution; picked: string[]; text: string; correct: boolean }) {
  const { L, t } = useStore();
  const key = sol.keyEvidence ?? [];
  const label = (id: string) => t(c.report?.evidence.find((e) => e.id === id)?.label);
  const missed = key.filter((k) => !picked.includes(k));
  return (
    <section className="v-card">
      <h2>{L('Your final report', 'تقريرك النهائي')}</h2>
      <ul className="report-check">
        {picked.map((id) => (
          <li key={id} className={key.includes(id) ? 'ok' : 'bad'}>
            <Icon name={key.includes(id) ? 'check' : 'close'} size={16} /> {label(id)}
          </li>
        ))}
      </ul>
      {missed.length > 0 && (
        <>
          <p className="muted small">{L('Evidence you could also have cited:', 'أدلة كان يمكنك ذكرها أيضًا:')}</p>
          <ul className="report-check missed">
            {missed.map((id) => <li key={id}><Icon name="pin" size={16} /> {label(id)}</li>)}
          </ul>
        </>
      )}
      {text && <blockquote className="report-text">{text}</blockquote>}
      {!correct && <p className="muted small">{L('Evidence and explanation only count when the accused is the right person.', 'الأدلة والتفسير لا تُحتسب إلا إذا كان المتهم هو الشخص الصحيح.')}</p>}
    </section>
  );
}
