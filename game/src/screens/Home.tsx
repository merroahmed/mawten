import { useEffect, useRef, useState, type CSSProperties } from 'react';
import { CASES } from '../cases';
import { HOME } from '../assets';
import { go } from '../engine/router';
import { caseStatus, useStore, type CaseStatus } from '../engine/store';
import { sfx } from '../engine/sound';
import type { CaseEntry } from '../engine/types';
import { Icon, LangSwitch, SoundButton, Stars } from '../ui/Controls';
import { PicView } from '../ui/Pic';
import Dust from '../ui/Dust';

function useReveal() {
  useEffect(() => {
    const els = document.querySelectorAll('.reveal');
    const io = new IntersectionObserver(
      (es) => es.forEach((e) => e.isIntersecting && (e.target.classList.add('in'), io.unobserve(e.target))),
      { threshold: 0.15 },
    );
    els.forEach((el) => io.observe(el));
    return () => io.disconnect();
  });
}

export default function Home() {
  const { L, t, data } = useStore();
  const casesRef = useRef<HTMLElement>(null);
  const [tilt, setTilt] = useState({ x: 0, y: 0 });
  useReveal();

  const current = CASES.find((c) => caseStatus(data, c.id) === 'progress');

  const explore = () => {
    sfx.whoosh();
    casesRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  return (
    <div className="home">
      <header className="home-top">
        <div className="brand">
          <span className="brand-mark"><i>M</i></span>
          <span>{L('MAWTEN', 'موطن')}</span>
        </div>
        <div className="home-top-actions">
          <SoundButton />
          <LangSwitch />
        </div>
      </header>

      <section
        className="hero"
        onPointerMove={(e) => {
          if (e.pointerType !== 'mouse') return;
          const r = e.currentTarget.getBoundingClientRect();
          setTilt({ x: (e.clientX - r.left) / r.width - 0.5, y: (e.clientY - r.top) / r.height - 0.5 });
        }}
      >
        <div className="hero-img" style={{ '--tx': `${tilt.x * -14}px`, '--ty': `${tilt.y * -10}px` } as CSSProperties}>
          <img src={HOME.src} alt="" draggable={false} />
        </div>
        <div className="lamp-glow" aria-hidden />
        <div className="fog fog-1" aria-hidden />
        <div className="fog fog-2" aria-hidden />
        <Dust className="hero-dust" />
        <div className="hero-shade" aria-hidden />
        <div className="grain" aria-hidden />

        <div className="hero-copy">
          <p className="eyebrow">{L('An interactive investigation', 'تجربة تحقيق تفاعلية')}</p>
          <h1 className="hero-title">
            {L('Detective', 'ملفات')}
            <span>{L('Files', 'المحقق')}</span>
          </h1>
          <p className="hero-tag">{L('Every case hides a truth. Every truth leaves a trace.', 'كل قضية تُخفي حقيقة… وكل حقيقة تترك أثرًا.')}</p>
          <div className="hero-cta">
            <button className="btn gold big" onClick={explore}>
              <Icon name="search" /> {L('Explore the cases', 'استكشف القضايا')}
            </button>
            {current && (
              <button className="btn ghost big" onClick={() => { sfx.paper(); go({ name: 'case', caseId: current.id, tab: 'file' }); }}>
                {L('Continue', 'تابع التحقيق')}: {t(current.title)}
              </button>
            )}
          </div>
        </div>
        <button className="scroll-cue" onClick={explore} aria-label={L('Scroll to the cases', 'انزل إلى القضايا')}>
          <span />
        </button>
      </section>

      <section className="cases" ref={casesRef} id="cases">
        <div className="cases-head reveal">
          <p className="eyebrow">{L('Archive · Ravensmoor CID', 'الأرشيف · مباحث رافنزمور')}</p>
          <h2>{L('The Case Files', 'ملفات القضايا')}</h2>
          <p className="muted">{L('Cases open one at a time. Solve a case to unseal the next file.', 'القضايا تُفتح واحدة تلو الأخرى. حُلّ القضية ليُفتح الملف التالي.')}</p>
        </div>

        <div className="case-grid">
          {CASES.map((c, i) => (
            <CaseCard key={c.id} c={c} status={caseStatus(data, c.id)} delay={i} />
          ))}
        </div>

        <ol className="how reveal">
          {[
            ['play', L('Live the story', 'عِش القصة'), L('Hear the night it happened.', 'استمع لليلة وقوع الجريمة.')],
            ['file', L('Read the file', 'اقرأ الملف'), L('Reports, logs, messages, statements.', 'تقارير وسجلات ورسائل وأقوال.')],
            ['board', L('Connect the clues', 'اربط الخيوط'), L('Pin, link and annotate on the board.', 'ثبّت واربط ودوّن على السبورة.')],
            ['suspects', L('Name the killer', 'سمِّ القاتل'), L('One accusation. Make it count.', 'اتهام واحد. اجعله صائبًا.')],
          ].map(([icon, h, p], i) => (
            <li key={i}>
              <span className="how-n">{i + 1}</span>
              <Icon name={icon as 'play'} size={26} />
              <b>{h}</b>
              <span>{p}</span>
            </li>
          ))}
        </ol>
        <footer className="home-foot">{L('MAWTEN · Detective Files', 'موطن · ملفات المحقق')}</footer>
      </section>
    </div>
  );
}

function CaseCard({ c, status, delay }: { c: CaseEntry; status: CaseStatus; delay: number }) {
  const { L, t, progress } = useStore();
  const p = progress(c.id);
  const closed = status === 'locked' || status === 'soon';

  const open = () => {
    if (closed) {
      sfx.click();
      const el = document.getElementById(`case-${c.id}`);
      el?.classList.remove('shake');
      void el?.offsetWidth;
      el?.classList.add('shake');
      return;
    }
    sfx.paper();
    go(p.storySeen ? { name: 'case', caseId: c.id, tab: 'file' } : { name: 'story', caseId: c.id });
  };

  return (
    <article
      id={`case-${c.id}`}
      className={`case-card reveal st-${status}`}
      style={{ transitionDelay: `${delay * 120}ms` }}
    >
      <button className="case-cover" onClick={open} aria-label={`${t(c.title)} — ${statusLabel(status, L)}`} aria-disabled={closed}>
        {c.cover && <PicView pic={c.cover} fit="cover" className="case-cover-img" />}
        <span className="case-num">{L('CASE', 'القضية')} {c.number}</span>
        {closed && (
          <span className="case-lock">
            <Icon name="lock" size={34} />
            <b>{status === 'soon' ? L('Coming soon', 'قريبًا') : L('Classified', 'سرّي')}</b>
          </span>
        )}
        {status === 'solved' && <span className="stamp case-stamp">{L('SOLVED', 'تم الحل')}</span>}
        <span className="case-shine" aria-hidden />
      </button>
      <div className="case-info">
        <span className={`pill pill-${status}`}>{statusLabel(status, L)}</span>
        <h3>{t(c.title)}</h3>
        <p>{t(c.subtitle)}</p>
        <div className="case-meta">
          <span>{L('Difficulty', 'الصعوبة')}: <b>{t(c.difficulty)}</b></span>
          {status === 'solved' && p.last && (
            <span><Stars n={p.last.correct ? p.last.stars : 0} /> {p.best ?? p.last.score}</span>
          )}
          {status === 'progress' && <span>{p.opened.length} {L('documents read', 'مستند مقروء')}</span>}
        </div>
        {!closed && (
          <div className="case-actions">
            <button className="btn gold" onClick={open}>
              {status === 'solved' ? L('Open the file', 'افتح الملف') : status === 'progress' ? L('Continue', 'تابع') : L('Take the case', 'استلم القضية')}
            </button>
            {p.storySeen && (
              <button className="btn link" onClick={() => { sfx.click(); go({ name: 'story', caseId: c.id }); }}>
                <Icon name="replay" size={16} /> {L('Replay the story', 'أعد سماع القصة')}
              </button>
            )}
          </div>
        )}
      </div>
    </article>
  );
}

function statusLabel(s: CaseStatus, L: (en: string, ar: string) => string) {
  return {
    open: L('Open', 'مفتوحة'),
    progress: L('In progress', 'قيد التحقيق'),
    solved: L('Solved', 'محلولة'),
    locked: L('Locked', 'مقفلة'),
    soon: L('Coming soon', 'قريبًا'),
  }[s];
}
