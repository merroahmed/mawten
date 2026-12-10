import { useEffect, useState } from 'react';
import { useGame } from '../engine/store';
import { sfx } from '../engine/sound';
import { localReportService } from '../engine/reportService';
import type { ReportDraft } from '../engine/types';
import SortableList from './Sortable';

export default function FinalReport({ onSubmitted }: { onSubmitted: () => void }) {
  const { c, s, set, stage, hintsTotal, toast, L, lang } = useGame();
  const r = s.report;
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [tried, setTried] = useState(false);

  // Seed report timeline from the player's own filed timeline.
  useEffect(() => {
    if (r.timeline.length === 0) {
      const base = new Set(c.timelineEvents.map((e) => e.id));
      const order = s.timeline.cards.filter((x) => base.has(x.id)).map((x) => x.id);
      set((p) => ({ ...p, report: { ...p.report, timeline: order } }));
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const patch = (pt: Partial<ReportDraft>) => set((p) => ({ ...p, report: { ...p.report, ...pt } }));
  const locked = stage < 4;
  const submitted = !!s.result;

  const missing: string[] = [];
  if (!r.suspect) missing.push(L('a responsible person', 'الشخص المسؤول'));
  c.questions.forEach((q) => !r[q.id] && missing.push(`“${q.label}”`));
  if (r.evidence.length === 0) missing.push(L('supporting evidence', 'الأدلة الداعمة'));
  if (r.explanation.trim().length < 40) missing.push(L('a written explanation (at least 40 characters)', 'شرح مكتوب (40 حرفًا على الأقل)'));

  const submit = async () => {
    setTried(true);
    if (missing.length) {
      sfx.error();
      return;
    }
    setBusy(true);
    setError('');
    try {
      const result = await localReportService.submitReport(c.id, r, hintsTotal, lang);
      sfx.stamp();
      set((p) => ({ ...p, result }));
      toast(L('Report filed. Case closed.', 'تم تقديم التقرير. أُغلقت القضية.'), 'gold');
      setTimeout(onSubmitted, 300);
    } catch (e) {
      setError(e instanceof Error ? e.message : L('The report could not be filed. Try again.', 'تعذّر تقديم التقرير. حاول مرة أخرى.'));
    } finally {
      setBusy(false);
    }
  };

  if (locked) {
    return (
      <div className="locked-panel">
        <div className="lock-icon">🔒</div>
        <h2>{L('Final Report locked', 'التقرير النهائي مقفل')}</h2>
        <p>{L('Complete the investigation stages first: examine the evidence, file your timeline, and review the released inspection report.', 'أكمل مراحل التحقيق أولًا: افحص الأدلة، وقدّم خطك الزمني، وراجع تقرير الفحص الذي سيُفرج عنه.')}</p>
      </div>
    );
  }

  const evByDoc = c.documents
    .map((d) => ({ d, items: c.evidence.filter((e) => e.docId === d.id) }))
    .filter((x) => x.items.length);
  const tlItems = r.timeline.map((id) => c.timelineEvents.find((e) => e.id === id)!).filter(Boolean);

  return (
    <div className="report scroll-y">
      <article className="paper paper-official report-form">
        <header className="of-head">
          <div className="of-kicker">{L('NOVA TECH CORPORATION · Case', 'شركة نوفا تك · القضية')} {c.caseNumber}</div>
          <h1>{L('FINAL INVESTIGATION REPORT', 'تقرير التحقيق النهائي')}</h1>
          <div className="of-meta">
            <span>{L('INVESTIGATOR', 'المحقق')} <b>{s.playerName || L('Junior Investigator', 'محقق مبتدئ')}</b></span>
            <span>{L('STATUS', 'الحالة')} <b>{submitted ? L('FILED', 'مُقدَّم') : L('DRAFT — saved automatically', 'مسودة — تُحفظ تلقائيًا')}</b></span>
          </div>
        </header>
        {submitted && (
          <div className="filed-banner">
            {L('This report has been filed.', 'تم تقديم هذا التقرير.')} <button className="link" onClick={onSubmitted}>{L('View results', 'عرض النتيجة')}</button> ·{' '}
            <button className="link" onClick={() => set((p) => ({ ...p, result: undefined }))}>{L('Revise and re-submit', 'عدّل وأعد التقديم')}</button>
          </div>
        )}
        <fieldset disabled={submitted || busy}>
          <section className="rq">
            <h3><span>1</span> {L('Who was responsible for moving the prototype?', 'من المسؤول عن نقل النموذج الأولي؟')}</h3>
            <div className="suspect-pick" role="radiogroup">
              {c.reportCandidates.map((p) => (
                <label key={p.id} className={`sp-opt ${r.suspect === p.id ? 'on' : ''}`}>
                  <input type="radio" name="suspect" checked={r.suspect === p.id} onChange={() => { sfx.click(); patch({ suspect: p.id }); }} />
                  <b>{p.name}</b>
                  <small>{p.role}</small>
                </label>
              ))}
            </div>
          </section>

          {c.questions.map((q, n) => (
            <section className="rq" key={q.id}>
              <h3><span>{n + 2}</span> {q.label}</h3>
              <div className="opts" role="radiogroup">
                {q.options.map((o) => (
                  <label key={o.id} className={`opt ${r[q.id] === o.id ? 'on' : ''}`}>
                    <input type="radio" name={q.id} checked={r[q.id] === o.id} onChange={() => { sfx.click(); patch({ [q.id]: o.id } as Partial<ReportDraft>); }} />
                    {o.text}
                  </label>
                ))}
              </div>
            </section>
          ))}

          <section className="rq">
            <h3><span>6</span> {L('Which documents and evidence support your conclusion?', 'ما المستندات والأدلة التي تدعم استنتاجك؟')}</h3>
            <p className="muted">{L('Select only what proves your conclusion. Irrelevant or misleading selections reduce your evidence score.', 'اختر فقط ما يثبت استنتاجك. الاختيارات غير المرتبطة أو المضللة تقلل درجة الأدلة.')}</p>
            <div className="ev-groups">
              {evByDoc.map(({ d, items }) => (
                <div className="ev-group" key={d.id}>
                  <div className="eg-title">{d.number} · {d.title}</div>
                  {items.map((e) => (
                    <label key={e.id} className={`ev-check ${r.evidence.includes(e.id) ? 'on' : ''}`}>
                      <input
                        type="checkbox"
                        checked={r.evidence.includes(e.id)}
                        onChange={() => patch({ evidence: r.evidence.includes(e.id) ? r.evidence.filter((x) => x !== e.id) : [...r.evidence, e.id] })}
                      />
                      <span>
                        <b>{e.title}</b>
                        <small>{e.detail}</small>
                      </span>
                    </label>
                  ))}
                </div>
              ))}
            </div>
          </section>

          <section className="rq">
            <h3><span>7</span> {L('Arrange the final timeline', 'رتّب الخط الزمني النهائي')}</h3>
            <p className="muted">{L('Pre-filled from your filed timeline. Drag to adjust.', 'مملوء مسبقًا من خطك الزمني المقدَّم. اسحب للتعديل.')}</p>
            <SortableList
              label={L('Final timeline', 'الخط الزمني النهائي')}
              className="report-tl"
              items={tlItems}
              onChange={(next) => patch({ timeline: next.map((x) => x.id) })}
              render={(e, i, handle) => (
                <div className="rtl-item">
                  <span className="tl-handle" {...handle}>
                    <span className="tl-pos">{i + 1}</span>⠿
                  </span>
                  <span className="rtl-time">{e.time}</span>
                  <span>{e.text}</span>
                </div>
              )}
            />
          </section>

          <section className="rq">
            <h3><span>8</span> {L('Explain your conclusion', 'اشرح استنتاجك')}</h3>
            <p className="muted">{L('Describe what happened and cite the sources that prove each step.', 'صف ما حدث واذكر المصادر التي تثبت كل خطوة.')}</p>
            <textarea className="explain" rows={7} value={r.explanation} onChange={(e) => patch({ explanation: e.target.value })} placeholder={L('Based on the evidence, …', 'بناءً على الأدلة، …')} aria-label={L('Written explanation', 'الشرح المكتوب')} />
            <small className="muted">{r.explanation.trim().length} {L('characters', 'حرفًا')}</small>
          </section>
        </fieldset>

        {!submitted && (
          <div className="submit-row">
            {tried && missing.length > 0 && (
              <p className="form-error" role="alert">{L('Still missing:', 'ما زال ناقصًا:')} {missing.join(L(', ', '، '))}.</p>
            )}
            {error && <p className="form-error" role="alert">{error}</p>}
            <button className="btn-gold big" onClick={submit} disabled={busy}>
              {busy ? L('Filing report…', 'جارٍ تقديم التقرير…') : L('Submit final report', 'قدّم التقرير النهائي')}
            </button>
            <small className="muted">{L('Once submitted, your report is evaluated and the case is closed.', 'بمجرد التقديم، يتم تقييم تقريرك وإغلاق القضية.')}</small>
          </div>
        )}
      </article>
    </div>
  );
}
