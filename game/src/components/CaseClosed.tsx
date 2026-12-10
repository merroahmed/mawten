import { useEffect, useMemo, useState } from 'react';
import { useGame } from '../engine/store';
import { sfx } from '../engine/sound';
import { evaluate } from '../engine/reportService';
import type { EvaluationResult } from '../engine/types';
import Modal from './Modal';
import { companions } from './Companion';

/** The stored result, re-expressed in the current language if needed. */
function useResult(): EvaluationResult {
  const { c, s, lang, hintsTotal } = useGame();
  const stored = s.result!;
  return useMemo(() => {
    if (stored.lang === lang) return stored;
    return { ...evaluate(c.id, s.report, hintsTotal, lang), submittedAt: stored.submittedAt };
  }, [stored, lang, c.id, s.report, hintsTotal]);
}

export default function CaseClosed({ onClose }: { onClose: () => void }) {
  const { c, s, set, L } = useGame();
  const res = useResult();
  const [count, setCount] = useState(0);
  const [cert, setCert] = useState(false);
  const [tab, setTab] = useState<'score' | 'solution'>('score');

  useEffect(() => {
    sfx.stamp();
    const t1 = setTimeout(() => (res.total >= 60 ? sfx.success() : sfx.unlock()), 700);
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduce) {
      setCount(res.total);
      return () => clearTimeout(t1);
    }
    let v = 0;
    const iv = setInterval(() => {
      v = Math.min(res.total, v + Math.max(1, Math.ceil(res.total / 40)));
      setCount(v);
      if (v >= res.total) clearInterval(iv);
    }, 30);
    return () => {
      clearTimeout(t1);
      clearInterval(iv);
    };
  }, [res.total]);

  const discovered = c.evidence.filter((e) => s.opened.includes(e.docId)).length;

  return (
    <div className="closed" role="dialog" aria-modal="true" aria-label={L('Case closed', 'القضية مغلقة')}>
      <div className="closed-inner">
        <div className="cc-stamp">{L('CASE CLOSED', 'أُغلقت القضية')}</div>
        <h1 className="cc-title">{L(c.title.toUpperCase(), c.title)}</h1>
        <p className="cc-sub">{L('You successfully completed your first investigation.', 'أكملت تحقيقك الأول بنجاح.')}</p>

        <div className="cc-score">
          <div className="cc-ring" style={{ ['--p' as string]: `${(count / res.max) * 100}%` }}>
            <b>{count}</b>
            <span>/ {res.max} XP</span>
          </div>
          <div className="cc-stars" aria-label={L(`${res.stars} of 3 stars`, `${res.stars} من 3 نجوم`)}>
            {[0, 1, 2].map((i) => (
              <span key={i} className={i < res.stars ? 'on' : ''} style={{ animationDelay: `${0.6 + i * 0.25}s` }}>★</span>
            ))}
          </div>
          <div className="cc-badge">
            <span className="badge-medal">◆</span>
            <div>
              <b>{res.badge}</b>
              <small>
                {L('Insight bonus', 'مكافأة البصيرة')}: +{res.bonus} / {res.bonusMax}{' '}
                {L('(hints reduce only this bonus)', '(التلميحات تقلل هذه المكافأة فقط)')}
              </small>
            </div>
          </div>
        </div>

        <div className="cc-tabs" role="tablist">
          <button role="tab" aria-selected={tab === 'score'} className={tab === 'score' ? 'on' : ''} onClick={() => setTab('score')}>
            {L('Investigation summary', 'ملخص التحقيق')}
          </button>
          <button role="tab" aria-selected={tab === 'solution'} className={tab === 'solution' ? 'on' : ''} onClick={() => setTab('solution')}>
            {L('Correct solution', 'الحل الصحيح')}
          </button>
        </div>

        {tab === 'score' ? (
          <div className="cc-grid">
            <section className="cc-card">
              <h3>{L('Score breakdown', 'تفاصيل الدرجة')}</h3>
              {res.lines.map((l) => (
                <div className="sl" key={l.key}>
                  <div className="sl-top">
                    <span>{l.label}</span>
                    <b>{l.earned}/{l.max}</b>
                  </div>
                  <div className="sl-bar"><div style={{ width: `${(l.earned / l.max) * 100}%` }} /></div>
                  <small>{l.feedback}</small>
                </div>
              ))}
            </section>
            <section className="cc-card">
              <h3>{L('Skills practiced', 'المهارات التي مارستها')}</h3>
              <ul className="chips">
                {c.skills.map((k) => <li key={k}>{k}</li>)}
              </ul>
              <h3>{L('Evidence discovered', 'الأدلة المكتشفة')}</h3>
              <p className="big-num">{discovered}<small> / {c.evidence.length} {L('items', 'دليل')}</small></p>
              <p className="muted">
                {s.marked.length} {L('highlighted', 'مميَّز')} · {s.board.cards.length} {L('pinned', 'مثبّت')} · {s.board.links.length} {L('connections drawn', 'روابط مرسومة')}
              </p>
              <h3>{L('Next level', 'المستوى التالي')}</h3>
              <p className={`next ${res.nextLevelUnlocked ? 'open' : ''}`}>
                {res.nextLevelUnlocked
                  ? L('🔓 Level 02 unlocked — coming soon to MAWTEN', '🔓 تم فتح المستوى 02 — قريبًا في موطن')
                  : L('🔒 Level 02 locked — score 60 XP or more to unlock. Revise your report to try again.', '🔒 المستوى 02 مقفل — احصل على 60 XP أو أكثر لفتحه. عدّل تقريرك وحاول مرة أخرى.')}
              </p>
            </section>
          </div>
        ) : (
          <div className="cc-grid">
            <section className="cc-card">
              <h3>{L('What really happened', 'ما الذي حدث فعلًا')}</h3>
              {res.solutionSummary.map((p) => <p key={p}>{p}</p>)}
            </section>
            <section className="cc-card">
              <h3>{L('Evidence chain', 'سلسلة الأدلة')}</h3>
              <ol className="chain">
                {res.evidenceChain.map((p) => <li key={p}>{p}</li>)}
              </ol>
            </section>
          </div>
        )}

        <div className="cc-actions">
          <button className="btn-gold" onClick={() => setCert(true)}>{L('View certificate', 'عرض الشهادة')}</button>
          <button className="btn-ghost" onClick={onClose}>{L('Back to the case room', 'العودة لغرفة القضية')}</button>
          <button
            className="btn-ghost"
            onClick={() => {
              set((p) => ({ ...p, result: undefined }));
              onClose();
            }}
          >
            {L('Revise report', 'عدّل التقرير')}
          </button>
        </div>
      </div>
      {cert && <Certificate res={res} onClose={() => setCert(false)} />}
    </div>
  );
}

function Certificate({ res, onClose }: { res: EvaluationResult; onClose: () => void }) {
  const { c, s, set, L } = useGame();
  const comp = companions.find((x) => x.id === s.companionId) ?? companions[0];
  const mentor = L(comp.name, comp.nameAr);
  const date = new Date(res.submittedAt).toLocaleDateString(L('en-GB', 'ar-EG-u-nu-latn'), { day: 'numeric', month: 'long', year: 'numeric' });
  return (
    <Modal title={L('Level completion certificate', 'شهادة إتمام المستوى')} onClose={onClose} wide className="cert-modal">
      <label className="field no-print">
        <span>{L('Name on certificate', 'الاسم على الشهادة')}</span>
        <input value={s.playerName} maxLength={40} onChange={(e) => set((p) => ({ ...p, playerName: e.target.value }))} placeholder={L('Your name', 'اسمك')} />
      </label>
      <div className="certificate" id="certificate">
        <div className="cert-border">
          <div className="cert-kicker">{L('MAWTEN · Detective Academy', 'موطن · أكاديمية المحققين')}</div>
          <h2>{L('Certificate of Completion', 'شهادة إتمام')}</h2>
          <p>{L('This certifies that', 'تشهد هذه الوثيقة بأن')}</p>
          <div className="cert-name">{s.playerName || L('Junior Investigator', 'المحقق المبتدئ')}</div>
          <p>{L('has successfully investigated and closed', 'قد حقّق بنجاح وأغلق')}</p>
          <div className="cert-case">
            {L('CASE', 'القضية')} {c.caseNumber} — {L(c.title.toUpperCase(), c.title)}
          </div>
          <p className="cert-meta">
            {c.difficulty} · {res.total} / {res.max} XP · {'★'.repeat(res.stars)}{'☆'.repeat(3 - res.stars)}
          </p>
          <div className="cert-foot">
            <div><span className="hand">{date}</span><small>{L('Date', 'التاريخ')}</small></div>
            <div className="cert-seal">◆<small>{L('MAWTEN', 'موطن')}</small></div>
            <div><span className="hand">{mentor}</span><small>{L('Investigation Mentor', 'مرشد التحقيق')}</small></div>
          </div>
        </div>
      </div>
      <div className="cert-actions no-print">
        <button className="btn-gold" onClick={() => window.print()}>{L('Print / Save as PDF', 'طباعة / حفظ PDF')}</button>
      </div>
    </Modal>
  );
}
