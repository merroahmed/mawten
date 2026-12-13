import { useState } from 'react';
import { flushSync } from 'react-dom';
import type { CaseData, Suspect } from '../engine/types';
import { go } from '../engine/router';
import { useStore } from '../engine/store';
import { sfx } from '../engine/sound';
import { Icon, Modal } from '../ui/Controls';
import { PicView } from '../ui/Pic';
import { score, type Report } from '../engine/scoring';
import { getSolution } from '../engine/solution';

export default function Suspects({ c, onOpenDoc }: { c: CaseData; onOpenDoc: (id: string) => void }) {
  const { L, t, progress, update } = useStore();
  const p = progress(c.id);
  const [chosen, setChosen] = useState<Suspect | null>(null);
  const [confirm, setConfirm] = useState(false);
  const [step, setStep] = useState<'confirm' | 'report'>('confirm');
  const [busy, setBusy] = useState(false);
  const unread = c.documents.length - p.opened.length;

  const accuse = async (report?: Report) => {
    if (!chosen || busy) return;
    setBusy(true);
    sfx.stamp();
    const sol = await getSolution(c);
    const attempt = p.attempts + 1;
    const correct = chosen.id === sol.killer;
    const s = score(c, p, correct, attempt, sol, report);
    // Commit the result before leaving, so the verdict screen finds it.
    flushSync(() => update(c.id, (x) => ({
      ...x,
      attempts: attempt,
      solved: x.solved || correct,
      best: correct ? Math.max(x.best ?? 0, s.total) : x.best,
      last: { accused: chosen.id, correct, score: s.total, max: s.max, stars: s.stars, attempt, at: Date.now(), evidence: report?.evidence, text: report?.text },
    })));
    // Tell the MAWTEN site, when the game runs inside it.
    if (window.parent !== window && c.siteGameId) {
      window.parent.postMessage({ type: 'mawten:game-result', gameId: c.siteGameId, score: Math.round((s.total / s.max) * 100), stars: s.stars, correct }, location.origin);
    }
    go({ name: 'verdict', caseId: c.id });
  };
  const openConfirm = (x: Suspect) => {
    sfx.click();
    setChosen(x);
    setStep('confirm');
    setConfirm(true);
  };

  return (
    <div className="lineup-page">
      <header className="section-head">
        <p className="eyebrow">{c.finale ? L('Palm Palace, that evening', 'قصر النخيل، ذلك المساء') : c.report ? t(c.report.title) : L('The accusation', 'الاتهام')}</p>
        <h2>{c.finale ? L('The five people in the palace', 'الأشخاص الخمسة في القصر') : t(c.accuse.question)}</h2>
        <p className="muted">
          {c.finale
            ? L('No one here is accused yet. Read each file, compare what they said with the records — and decide for yourself what each of them knew.', 'لا أحد هنا متهم بعد. اقرأ كل ملف، وقارن ما قالوه بالسجلات — وقرّر بنفسك ما الذي كان يعرفه كل واحد منهم.')
            : c.report
            ? L(`Choose the person the evidence points to, cite at least ${c.report.min} pieces of evidence and explain how it was done. The name alone does not earn full marks.`, `اختر الشخص الذي تشير إليه الأدلة، واذكر ${c.report.min} أدلة على الأقل، واشرح كيف نُفّذت الجريمة. الاسم وحده لا يمنحك الدرجة الكاملة.`)
            : L('Review each file, then choose the person the evidence points to. You have one accusation per attempt.', 'راجع كل ملف، ثم اختر الشخص الذي تشير إليه الأدلة. لك اتهام واحد في كل محاولة.')}
        </p>
      </header>

      <div className="lineup">
        <div className="lineup-wall" aria-hidden>
          {[200, 190, 180, 170, 160, 150].map((h) => (
            <span key={h} style={{ bottom: `${(h - 140) * 1.4}%` }}>{h}</span>
          ))}
        </div>
        {c.suspects.map((s, i) => (
          <article key={s.id} className={`suspect ${chosen?.id === s.id ? 'chosen' : ''}`} style={{ animationDelay: `${i * 90}ms` }}>
            <button className="suspect-photo" onClick={() => { sfx.click(); setChosen(s); }} aria-pressed={chosen?.id === s.id}>
              <PicView pic={s.portrait} fit="cover" focus={s.focus} />
              <span className="suspect-no">{i + 1}</span>
              {chosen?.id === s.id && <span className="target" aria-hidden />}
            </button>
            <div className="suspect-info">
              <h3>{t(s.name)}</h3>
              <span className="suspect-role">{t(s.role)} · {s.age}</span>
              <p>{t(s.summary)}</p>
              <div className="suspect-actions">
                <button className="btn ghost sm" onClick={() => { sfx.paper(); onOpenDoc(s.docId); }}>
                  <Icon name="file" size={16} /> {L('Open file', 'افتح الملف')}
                </button>
                {!c.finale && (
                  <button className="btn gold sm" onClick={() => openConfirm(s)}>
                    {L('Accuse', 'اتهِم')}
                  </button>
                )}
              </div>
            </div>
          </article>
        ))}
      </div>

      {confirm && chosen && step === 'report' && c.report && (
        <ReportForm c={c} suspect={chosen} busy={busy} onBack={() => setStep('confirm')} onSubmit={accuse} />
      )}

      {confirm && chosen && step === 'confirm' && (
        <Modal onClose={() => setConfirm(false)} className="confirm accuse" label={L('Confirm the accusation', 'تأكيد الاتهام')}>
          <div className="accuse-photo">
            <PicView pic={chosen.portrait} fit="cover" focus={chosen.focus} />
          </div>
          <h3>{L('Are you sure of your accusation? It is time to reveal the truth.', 'هل أنت متأكد من اتهامك؟ لقد حان وقت كشف الحقيقة.')}</h3>
          <p className="accuse-name">{t(chosen.name)} — {t(chosen.role)}</p>
          {unread > 0 && (
            <p className="warn small">
              {L(`You have not read ${unread} document(s) yet.`, `لم تقرأ ${unread} من المستندات بعد.`)}
            </p>
          )}
          <div className="row end">
            <button className="btn ghost" onClick={() => setConfirm(false)}>{L('Review the evidence', 'راجع الأدلة')}</button>
            {c.report ? (
              <button className="btn danger" onClick={() => { sfx.page(); setStep('report'); }}>{L('Write the final report', 'اكتب التقرير النهائي')}</button>
            ) : (
              <button className="btn danger" disabled={busy} onClick={() => accuse()}>{L('I accuse', 'أوجّه الاتهام')}</button>
            )}
          </div>
        </Modal>
      )}
    </div>
  );
}

/** The final report: the evidence that supports the accusation and a short explanation. */
function ReportForm({ c, suspect, busy, onBack, onSubmit }: { c: CaseData; suspect: Suspect; busy: boolean; onBack: () => void; onSubmit: (r: Report) => void }) {
  const { L, t } = useStore();
  const spec = c.report!;
  const [picked, setPicked] = useState<string[]>([]);
  const [text, setText] = useState('');
  const toggle = (id: string) => {
    sfx.pin();
    setPicked((x) => (x.includes(id) ? x.filter((y) => y !== id) : [...x, id]));
  };
  const enough = picked.length >= spec.min;
  const wrote = text.trim().split(/\s+/).filter(Boolean).length >= 8;
  return (
    <Modal onClose={onBack} className="report" label={t(spec.title)}>
      <header className="report-head">
        <div className="report-photo"><PicView pic={suspect.portrait} fit="cover" focus={suspect.focus} /></div>
        <div>
          <p className="eyebrow">{t(spec.title)}</p>
          <h3>{t(c.accuse.question)}</h3>
          <p className="accuse-name">{L('Accused', 'المتهم')}: {t(suspect.name)} — {t(suspect.role)}</p>
        </div>
      </header>
      <section>
        <h4>
          1 · {L(`Cite the evidence (at least ${spec.min})`, `اذكر الأدلة (${spec.min} على الأقل)`)}
          <span className={`count ${enough ? 'ok' : ''}`}>{picked.length}</span>
        </h4>
        <div className="report-evidence">
          {spec.evidence.map((e) => (
            <button key={e.id} className={picked.includes(e.id) ? 'on' : ''} aria-pressed={picked.includes(e.id)} onClick={() => toggle(e.id)}>
              <Icon name={picked.includes(e.id) ? 'check' : 'pin'} size={16} /> {t(e.label)}
            </button>
          ))}
        </div>
        <p className="muted small">{L('Choose only what really supports your accusation: evidence that proves nothing counts against you.', 'اختر فقط ما يدعم اتهامك فعلًا: الدليل الذي لا يثبت شيئًا يُحسب ضدك.')}</p>
      </section>
      <section>
        <h4>2 · {L('How was it done?', 'كيف نُفّذت السرقة؟')}</h4>
        <textarea
          value={text}
          onChange={(e) => setText(e.target.value)}
          rows={5}
          maxLength={1200}
          placeholder={L('In a few sentences: when, how the case was opened, and how the gem left the museum…', 'في بضع جمل: متى حدث ذلك، وكيف فُتح الصندوق، وكيف خرجت الجوهرة من المتحف…')}
        />
        <p className="muted small">{wrote ? L('Ready to submit.', 'جاهز للتسليم.') : L('Write at least a couple of sentences.', 'اكتب جملتين على الأقل.')}</p>
      </section>
      <div className="row end">
        <button className="btn ghost" onClick={onBack}>{L('Back', 'رجوع')}</button>
        <button className="btn danger" disabled={!enough || !wrote || busy} onClick={() => onSubmit({ evidence: picked, text: text.trim() })}>
          {busy ? <span className="loader sm" /> : null} {L('Submit the report and accuse', 'سلّم التقرير ووجّه الاتهام')}
        </button>
      </div>
    </Modal>
  );
}
