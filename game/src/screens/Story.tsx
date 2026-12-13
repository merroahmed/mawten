import { useEffect, useMemo, useState } from 'react';
import type { CaseData } from '../engine/types';
import { go } from '../engine/router';
import { useStore } from '../engine/store';
import { useNarration } from '../engine/narrator';
import { sfx, startRain, stopRain } from '../engine/sound';
import { Icon, LangSwitch } from '../ui/Controls';
import { PicView } from '../ui/Pic';
import { FORMS, PAPER } from '../assets';

export default function Story({ c }: { c: CaseData }) {
  const { L, t, lang, update, data } = useStore();
  const [started, setStarted] = useState(false);
  const [vol, setVol] = useState(1);
  const [flash, setFlash] = useState(0);
  const [outro, setOutro] = useState(false);
  const n = useNarration(c.story.lines, lang, `${import.meta.env.BASE_URL}${c.story.audioBase}`.replace('//', '/'), vol);
  const line = c.story.lines[n.index];
  const words = useMemo(() => t(line).split(/\s+/), [line, t]);

  const storm = (c.ambience ?? 'storm') === 'storm';
  // Palace (case 003): silent rain on the windows, a lamp that flickers, distant lightning.
  const palace = c.ambience === 'palace';

  // Museum (case 002): no sound under the narration, only a silent sweep of light now and then.
  useEffect(() => {
    if (!started || storm) return;
    let id = 0;
    const ring = () => {
      id = window.setTimeout(() => {
        setFlash((f) => f + 1);
        ring();
      }, 11000 + Math.random() * 9000);
    };
    ring();
    return () => clearTimeout(id);
  }, [started, storm]);

  // Storm (case 001): rain and thunder while the story plays.
  useEffect(() => {
    if (!started || !storm) return;
    startRain(0.1);
    let id = 0;
    const strike = () => {
      id = window.setTimeout(() => {
        setFlash((f) => f + 1);
        window.setTimeout(() => sfx.thunder(), 500 + Math.random() * 900);
        strike();
      }, 9000 + Math.random() * 11000);
    };
    strike();
    return () => {
      clearTimeout(id);
      stopRain();
    };
  }, [started, storm]);

  // Language changed mid-story: restart the current line in the new voice.
  useEffect(() => {
    if (started && n.ready) n.replay();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [lang, n.ready]);

  useEffect(() => {
    if (n.done && started) {
      update(c.id, (p) => ({ ...p, storySeen: true }));
      setOutro(true);
    }
  }, [n.done, started, c.id, update]);

  // Keyboard: space pause/play, arrows move between lines.
  useEffect(() => {
    if (!started || outro) return;
    const key = (e: KeyboardEvent) => {
      if (e.key === ' ') {
        e.preventDefault();
        n.playing ? n.pause() : n.play();
      } else if (e.key === 'ArrowRight') (lang === 'ar' ? n.prev : n.next)();
      else if (e.key === 'ArrowLeft') (lang === 'ar' ? n.next : n.prev)();
      else if (e.key === 'Escape') n.skip();
    };
    window.addEventListener('keydown', key);
    return () => window.removeEventListener('keydown', key);
  }, [started, outro, n, lang]);

  const begin = () => {
    sfx.whoosh();
    setStarted(true);
    n.start();
  };

  const shown = Math.ceil(n.progress * words.length * 1.08);
  const total = c.story.lines.length;

  return (
    <div className={`story amb-${storm ? 'storm' : palace ? 'palace' : 'museum'} ${started ? 'on' : ''} ${outro ? 'leaving' : ''}`}>
      <div className="story-scene">
        <PicView pic={c.story.scene} fit="cover" focus="50% 50%" className="story-img" />
      </div>
      {storm ? (
        <>
          <div className="rain rain-a" aria-hidden />
          <div className="rain rain-b" aria-hidden />
          <div key={flash} className={`lightning ${flash ? 'go' : ''}`} aria-hidden />
        </>
      ) : palace ? (
        <>
          <div className="rain rain-a soft" aria-hidden />
          <div className="flicker" aria-hidden />
          <div key={flash} className={`lightning far ${flash ? 'go' : ''}`} aria-hidden />
        </>
      ) : (
        <>
          <div className="beams" aria-hidden />
          <div key={flash} className={`glint ${flash ? 'go' : ''}`} aria-hidden />
        </>
      )}
      <div className="story-vignette" aria-hidden />
      <div className="letterbox top" aria-hidden />
      <div className="letterbox bottom" aria-hidden />
      <div className="grain" aria-hidden />

      <header className="story-top">
        <button className="icon-btn" onClick={() => { n.stop(); go({ name: 'home' }); }} aria-label={L('Back to the cases', 'العودة للقضايا')}>
          <Icon name="back" />
        </button>
        <div className="story-case">
          <span>{L('CASE', 'القضية')} {c.number}</span>
          <b>{t(c.title)}</b>
        </div>
        <LangSwitch />
      </header>

      {!started && (
        <div className="story-gate">
          <p className="eyebrow">{L('Case', 'القضية')} {c.number}</p>
          <h1>{t(c.title)}</h1>
          <p className="story-sub">{t(c.subtitle)}</p>
          <button className="btn gold big" onClick={begin} disabled={!n.ready}>
            <Icon name="play" /> {L('Begin the story', 'ابدأ القصة')}
          </button>
          <p className="muted small">{L('Best with sound on · headphones recommended', 'الأفضل مع الصوت · يُنصح بالسماعات')}</p>
          {data.cases[c.id]?.storySeen && (
            <button className="btn link" onClick={() => go({ name: 'case', caseId: c.id, tab: 'file' }, true)}>
              {L('Skip to the case file', 'انتقل مباشرة إلى ملف القضية')}
            </button>
          )}
        </div>
      )}

      {started && !outro && (
        <>
          <div className="subtitle" aria-live="polite" key={`${n.index}-${lang}`}>
            <p>
              {words.map((w, i) => (
                <span key={i} className={i < shown ? 'w on' : 'w'} style={{ transitionDelay: `${(i % 3) * 30}ms` }}>
                  {w}{' '}
                </span>
              ))}
            </p>
          </div>

          <div className="story-controls">
            <div className="story-progress" aria-label={L('Story progress', 'تقدم القصة')}>
              {c.story.lines.map((_, i) => (
                <span key={i} className={i < n.index ? 'seg done' : i === n.index ? 'seg now' : 'seg'}>
                  {i === n.index && <i style={{ width: `${n.progress * 100}%` }} />}
                </span>
              ))}
            </div>
            <div className="story-buttons">
              <span className="story-count" dir="ltr">{n.index + 1} / {total}</span>
              <button className="icon-btn" onClick={n.prev} aria-label={L('Previous line', 'الجملة السابقة')}><Icon name="prev" /></button>
              <button className="icon-btn" onClick={n.replay} aria-label={L('Replay this line', 'أعد هذه الجملة')}><Icon name="replay" /></button>
              <button className="icon-btn big" onClick={n.playing ? n.pause : n.play} aria-label={n.playing ? L('Pause', 'إيقاف مؤقت') : L('Play', 'تشغيل')}>
                <Icon name={n.playing ? 'pause' : 'play'} size={24} />
              </button>
              <button className="icon-btn" onClick={n.next} aria-label={L('Next line', 'الجملة التالية')}><Icon name="next" /></button>
              <button className="icon-btn" onClick={() => { n.stop(); n.start(); }} aria-label={L('Restart the story', 'ابدأ القصة من جديد')}><Icon name="restart" /></button>
              <label className="vol">
                <Icon name={vol === 0 ? 'mute' : 'sound'} size={18} />
                <input type="range" min={0} max={1} step={0.05} value={vol} onChange={(e) => setVol(+e.target.value)} aria-label={L('Narrator volume', 'مستوى صوت الراوي')} />
              </label>
              <button className="btn ghost sm skip" onClick={n.skip}>
                {L('Skip', 'تخطَّ')} <Icon name="skip" size={16} />
              </button>
            </div>
            {n.mode === 'text' && <p className="muted small center">{L('No narrator voice available on this device — reading mode.', 'لا يوجد صوت راوٍ على هذا الجهاز — وضع القراءة.')}</p>}
          </div>
        </>
      )}

      {outro && <ToFile c={c} />}
    </div>
  );
}

/**
 * The story's words settle onto a sheet of paper, the paper goes into
 * the case envelope, and a document from the file comes out of it.
 */
function ToFile({ c }: { c: CaseData }) {
  const { L, t } = useStore();
  const [phase, setPhase] = useState(0);
  useEffect(() => {
    const ts = [
      setTimeout(() => (setPhase(1), sfx.paper()), 1700),
      setTimeout(() => (setPhase(2), sfx.whoosh()), 3000),
      setTimeout(() => (setPhase(3), sfx.page()), 4300),
      setTimeout(() => sfx.stamp(), 5200),
      setTimeout(() => setPhase(4), 6400),
      setTimeout(() => go({ name: 'case', caseId: c.id, tab: 'file' }, true), 7100),
    ];
    return () => ts.forEach(clearTimeout);
  }, [c.id]);
  const finish = () => go({ name: 'case', caseId: c.id, tab: 'file' }, true);

  return (
    <div className={`tofile p${phase}`} onClick={finish} role="button" tabIndex={0} aria-label={L('Open the case file', 'افتح ملف القضية')}>
      <div className="tofile-sheet">
        <PicView pic={PAPER.blankSilhouette} fit="cover" className="tofile-paper" />
        <div className="tofile-text">
          <b>{L('Statement of events', 'بيان الأحداث')}</b>
          {c.story.lines.slice(0, 9).map((l, i) => (
            <p key={i} style={{ animationDelay: `${i * 70}ms` }}>{t(l)}</p>
          ))}
        </div>
      </div>
      <PicView pic={FORMS.caseFiles} className="tofile-envelope" />
      <div className="tofile-doc">
        <PicView pic={PAPER.sealForm} className="tofile-doc-img" />
        <span className="tofile-doc-title">{L('CASE', 'القضية')} {c.number}<br />{t(c.title)}</span>
        <span className="stamp tofile-stamp">{L('FILE OPENED', 'فُتح الملف')}</span>
      </div>
      <span className="tofile-hint">{L('Click to continue', 'انقر للمتابعة')}</span>
    </div>
  );
}
