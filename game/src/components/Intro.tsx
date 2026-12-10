import { useEffect, useState } from 'react';
import { sfx } from '../engine/sound';
import { useGame } from '../engine/store';
import LangToggle from './LangToggle';

/** Cinematic case-file intro. ~5s, skippable, respects reduced motion. */
export default function Intro({ onBegin }: { onBegin: () => void }) {
  const { s, set, L } = useGame();
  const [phase, setPhase] = useState(0); // 0 dark · 1 folder · 2 open · 3 ready · 4 leaving
  const [started, setStarted] = useState(false);

  useEffect(() => {
    if (!started) return;
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const steps: [number, () => void][] = reduce
      ? [[0, () => setPhase(3)]]
      : [
          [100, () => { setPhase(1); sfx.whoosh(); }],
          [1300, () => { setPhase(2); sfx.paper(); }],
          [2300, () => sfx.stamp()],
          [3100, () => setPhase(3)],
        ];
    const timers = steps.map(([t, f]) => setTimeout(f, t));
    return () => timers.forEach(clearTimeout);
  }, [started]);

  const begin = () => {
    sfx.whoosh();
    setPhase(4);
    setTimeout(onBegin, 650);
  };

  return (
    <div className={`intro phase-${phase}`}>
      <div className="intro-vignette" />
      <div className="intro-grain" />
      {!started ? (
        <div className="intro-gate">
          <p className="intro-kicker">{L('MAWTEN · Detective Academy', 'موطن · أكاديمية المحققين')}</p>
          <h1 className="intro-gate-title">{L('Level 01', 'المستوى 01')}</h1>
          <p className="intro-gate-sub">{L('A confidential case file has been assigned to you.', 'تم تكليفك بملف قضية سري.')}</p>
          <button className="btn-gold" onClick={() => setStarted(true)} autoFocus>
            {L('Open the case file', 'افتح ملف القضية')}
          </button>
          <div className="intro-opts">
            <LangToggle />
            <label className="intro-sound">
              <input type="checkbox" checked={!s.muted} onChange={(e) => set((p) => ({ ...p, muted: !e.target.checked }))} /> {L('Sound effects', 'المؤثرات الصوتية')}
            </label>
          </div>
        </div>
      ) : (
        <>
          <div className="intro-stage" aria-live="polite">
            <div className="folder">
              <div className="folder-back" />
              <div className="folder-paper">
                <div className="fp-line">{L('NOVA TECH CORPORATION · INTERNAL SECURITY', 'شركة نوفا تك · الأمن الداخلي')}</div>
                <div className="fp-title">{L('CASE FILE', 'ملف قضية')}</div>
                <div className="fp-rows">
                  <span>{L('Classification', 'التصنيف')}</span><b>{L('CONFIDENTIAL', 'سري')}</b>
                  <span>{L('Assigned to', 'مُسند إلى')}</span><b>{L('Junior Investigator', 'محقق مبتدئ')}</b>
                  <span>{L('Difficulty', 'الصعوبة')}</span><b>{L('Beginner — Level 01', 'مبتدئ — المستوى 01')}</b>
                </div>
              </div>
              <div className="folder-front">
                <span className="folder-tab">NT-001</span>
                <span className="folder-label">{L('CONFIDENTIAL', 'سري للغاية')}</span>
              </div>
            </div>
            <div className="intro-text">
              <div className="it-case">{L('CASE 001', 'القضية 001')}</div>
              <h1 className="it-title">{L('THE MISSING PROTOTYPE', 'النموذج الأولي المفقود')}</h1>
              <div className="it-company">{L('NOVA TECH CORPORATION', 'شركة نوفا تك')}</div>
              <button className="btn-gold it-begin" onClick={begin} disabled={phase < 3}>
                {L('BEGIN INVESTIGATION', 'ابدأ التحقيق')}
              </button>
            </div>
          </div>
          {phase < 3 && (
            <button className="intro-skip" onClick={() => setPhase(3)}>
              {L('Skip ›', '‹ تخطَّ')}
            </button>
          )}
        </>
      )}
    </div>
  );
}
