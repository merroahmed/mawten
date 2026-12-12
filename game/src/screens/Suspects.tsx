import { useState } from 'react';
import type { CaseData, Suspect } from '../engine/types';
import { go } from '../engine/router';
import { useStore } from '../engine/store';
import { sfx } from '../engine/sound';
import { Icon, Modal } from '../ui/Controls';
import { PicView } from '../ui/Pic';
import { score } from '../engine/scoring';

export default function Suspects({ c, onOpenDoc }: { c: CaseData; onOpenDoc: (id: string) => void }) {
  const { L, t, progress, update } = useStore();
  const p = progress(c.id);
  const [chosen, setChosen] = useState<Suspect | null>(null);
  const [confirm, setConfirm] = useState(false);
  const unread = c.documents.length - p.opened.length;

  const accuse = () => {
    if (!chosen) return;
    sfx.stamp();
    const attempt = p.attempts + 1;
    const correct = chosen.id === c.solution.killer;
    const s = score(c, p, correct, attempt);
    update(c.id, (x) => ({
      ...x,
      attempts: attempt,
      solved: x.solved || correct,
      best: correct ? Math.max(x.best ?? 0, s.total) : x.best,
      last: { accused: chosen.id, correct, score: s.total, stars: s.stars, attempt, at: Date.now() },
    }));
    // Tell the MAWTEN site, when the game runs inside it.
    if (window.parent !== window && c.siteGameId) {
      window.parent.postMessage({ type: 'mawten:game-result', gameId: c.siteGameId, score: Math.round(s.total / 10), stars: s.stars, correct }, location.origin);
    }
    go({ name: 'verdict', caseId: c.id });
  };

  return (
    <div className="lineup-page">
      <header className="section-head">
        <p className="eyebrow">{L('The accusation', 'الاتهام')}</p>
        <h2>{L('Who killed Alexander Black?', 'من قتل ألكسندر بلاك؟')}</h2>
        <p className="muted">{L('Review each file, then choose the person the evidence points to. You have one accusation per attempt.', 'راجع كل ملف، ثم اختر الشخص الذي تشير إليه الأدلة. لك اتهام واحد في كل محاولة.')}</p>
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
                <button className="btn gold sm" onClick={() => { sfx.click(); setChosen(s); setConfirm(true); }}>
                  {L('Accuse', 'اتهِم')}
                </button>
              </div>
            </div>
          </article>
        ))}
      </div>

      {confirm && chosen && (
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
            <button className="btn danger" onClick={accuse}>{L('I accuse', 'أوجّه الاتهام')}</button>
          </div>
        </Modal>
      )}
    </div>
  );
}
