import { useEffect, useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useApp } from '../lib/app';
import { CHARACTERS, CHARACTER_ORDER } from '../lib/characters';
import type { CharacterId } from '../lib/api';
import { sfx } from '../lib/sound';
import { asset } from '../lib/asset';
import LangSwitch from '../components/LangSwitch';
import Logo from '../components/Logo';
import SectionGuide, { SECTIONS, SECTION_ORDER, type SectionKey } from '../components/SectionGuide';

// Scrub-friendly copies of the intro video (keyframe every 4 frames, index at the start).
const VIDEO_URL = () => (window.innerWidth < 900 || (navigator as any).connection?.saveData ? asset('/media/intro-720.mp4') : asset('/media/intro.mp4'));
const POSTER = asset('/media/intro-poster.jpg');
const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));

/** Scroll progress (0..1) of an element taller than the viewport. */
function useSectionProgress(ref: React.RefObject<HTMLElement>) {
  const [p, setP] = useState(0);
  useEffect(() => {
    let raf = 0;
    const tick = () => {
      const el = ref.current;
      if (el) {
        const r = el.getBoundingClientRect();
        const span = r.height - window.innerHeight;
        setP(span > 0 ? clamp(-r.top / span) : 0);
      }
    };
    const on = () => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(tick);
    };
    tick();
    window.addEventListener('scroll', on, { passive: true });
    window.addEventListener('resize', on);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('scroll', on);
      window.removeEventListener('resize', on);
    };
  }, [ref]);
  return p;
}

export default function Welcome() {
  const { L, prefs } = useApp();
  const charsRef = useRef<HTMLDivElement>(null);
  const homeRef = useRef<HTMLDivElement>(null);
  const [guide, setGuide] = useState<SectionKey | null>(null);

  useEffect(() => {
    window.scrollTo(0, 0);
  }, []);

  return (
    <div className="welcome">
      <div className="w-top">
        <Logo />
        <div className="w-top-actions">
          <LangSwitch />
          <Link className="btn ghost sm" to="/login">{L('Log in', 'تسجيل الدخول')}</Link>
        </div>
      </div>

      <ScrollVideo onSkip={() => homeRef.current?.scrollIntoView({ behavior: prefs.motion ? 'smooth' : 'auto' })} />

      <section className="w-home" ref={homeRef} style={{ backgroundImage: `url(${asset('/backgrounds/world.png')})` }}>
        <div className="w-home-inner">
          <div className="w-hero glass">
            <Logo big />
            <h1>{L('Your own world to learn, play and grow', 'عالمك الخاص عشان تتعلم وتلعب وتكبر')}</h1>
            <p className="lead">
              {L(
                'MAWTEN is an interactive learning world for teens: real skills the job market needs, through adventures, challenges and a smart companion by your side.',
                'موطن عالم تعليمي تفاعلي للمراهقين: مهارات حقيقية مطلوبة في سوق العمل، من خلال مغامرات وتحديات ورفيق ذكي جنبك.',
              )}
            </p>
            <div className="w-cta">
              <button className="btn gold lg" onClick={() => { sfx.click(); charsRef.current?.scrollIntoView({ behavior: prefs.motion ? 'smooth' : 'auto' }); }}>
                {L('Start the experience', 'ابدأ التجربة')} ↓
              </button>
              <Link className="btn ghost lg" to="/register">{L('Create an account', 'إنشاء حساب')}</Link>
              <Link className="btn link" to="/login">{L('I have an account', 'عندي حساب')}</Link>
            </div>
          </div>

          <div className="w-pillars">
            {[
              ['🧭', L('Learn real fields', 'اتعلم مجالات حقيقية'), L('Design, programming, marketing, game dev, business and AI tools.', 'تصميم، برمجة، تسويق، تطوير ألعاب، بيزنس، وأدوات ذكاء اصطناعي.')],
              ['🛠️', L('Practical challenges', 'تحديات عملية'), L('Every level ends with a task you actually build.', 'كل مستوى بيخلص بتحدي تنفذه بإيدك.')],
              ['🦉', L('A smart companion', 'رفيق ذكي'), L('Talk to your companion by voice or text, any time.', 'اتكلم مع رفيقك بالصوت أو الكتابة في أي وقت.')],
            ].map(([icon, title, text]) => (
              <div className="pillar glass" key={title}>
                <span className="pillar-icon">{icon}</span>
                <b>{title}</b>
                <span>{text}</span>
              </div>
            ))}
          </div>

          <div className="w-sections glass">
            <h2>{L('Inside MAWTEN', 'جوه موطن')}</h2>
            <p className="muted">{L('Tap a section to open a live preview and see what each part does.', 'اضغط على أي قسم تفتح معاينة حية وتشوف كل جزء فيه بيعمل إيه.')}</p>
            <div className="w-sec-grid">
              {SECTION_ORDER.map((k, i) => {
                const sec = SECTIONS[k];
                return (
                  <button className="w-sec" key={k} style={{ ['--i' as string]: i }} onClick={() => { sfx.open(); setGuide(k); }}>
                    <span aria-hidden>{sec.icon}</span>
                    <b>{L(...sec.title)}</b>
                    <small>{L(...sec.tagline)}</small>
                    <em aria-hidden>{L('Explore ›', '‹ استكشف')}</em>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </section>

      <CharacterScenes refEl={charsRef} />
      <ChooseCompanion />
      {guide && <SectionGuide section={guide} onClose={() => setGuide(null)} onStart={() => document.getElementById('choose')?.scrollIntoView({ behavior: prefs.motion ? 'smooth' : 'auto' })} />}
    </div>
  );
}

/* ---------------- scroll-scrubbed intro video ---------------- */
function ScrollVideo({ onSkip }: { onSkip: () => void }) {
  const { L, prefs } = useApp();
  const secRef = useRef<HTMLElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const [state, setState] = useState<'checking' | 'loading' | 'video' | 'fallback'>('checking');
  const [loaded, setLoaded] = useState(0);
  const p = useSectionProgress(secRef);
  const pRef = useRef(0);
  pRef.current = p;

  // Load the whole file into memory so seeking is instant and smooth.
  useEffect(() => {
    let url = '';
    let cancelled = false;
    (async () => {
      try {
        const res = await fetch(VIDEO_URL());
        const type = res.headers.get('content-type') || '';
        if (!res.ok || !type.startsWith('video/')) throw new Error('no video');
        setState('loading');
        const total = Number(res.headers.get('content-length')) || 0;
        const reader = res.body!.getReader();
        const parts: BlobPart[] = [];
        let got = 0;
        for (;;) {
          const { value, done } = await reader.read();
          if (done) break;
          parts.push(value);
          got += value.length;
          if (total) setLoaded(got / total);
        }
        if (cancelled) return;
        url = URL.createObjectURL(new Blob(parts, { type }));
        const v = videoRef.current!;
        v.src = url;
        v.load();
        setState('video');
      } catch {
        if (!cancelled) setState('fallback');
      }
    })();
    return () => {
      cancelled = true;
      if (url) URL.revokeObjectURL(url);
    };
  }, []);

  // Ease the playhead toward the scroll position every frame.
  useEffect(() => {
    if (state !== 'video') return;
    const v = videoRef.current!;
    let raf = 0;
    let cur = 0;
    const unlock = () => v.play().then(() => v.pause()).catch(() => {}); // iOS renders frames only after a play()
    window.addEventListener('touchstart', unlock, { once: true, passive: true });
    const loop = () => {
      const dur = v.duration || 0;
      if (dur) {
        const target = pRef.current * dur * 0.999;
        cur += (target - cur) * (prefs.motion ? 0.12 : 1);
        if (Math.abs(v.currentTime - cur) > 0.008 && !v.seeking) v.currentTime = cur;
      }
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('touchstart', unlock);
    };
  }, [state, prefs.motion]);

  const fade = clamp((p - 0.86) / 0.14); // dissolve into the home page at the very end
  const height = state === 'fallback' ? 220 : 600;

  return (
    <section className="w-video" ref={secRef} style={{ height: `${height}vh` }} aria-label={L('Opening film', 'فيلم الافتتاح')}>
      <div className="w-video-stage" style={{ opacity: 1 - fade }}>
        <video ref={videoRef} muted playsInline preload="auto" className={state === 'video' ? 'on' : ''} aria-hidden />
        {state !== 'video' && (
          <div
            className="w-still"
            style={{ backgroundImage: `url(${POSTER})`, transform: `scale(${1 + p * 0.25})` }}
          />
        )}
        <div className="w-video-shade" />
        <div className="w-video-title" style={{ opacity: clamp(1 - p * 4), transform: `translateY(${p * -60}px)` }}>
          <Logo big />
          <p>{L('Scroll down to enter the world', 'انزل لتحت عشان تدخل العالم')}</p>
          <span className="scroll-cue" aria-hidden />
        </div>
        {state === 'loading' && <div className="w-loading"><span style={{ width: `${Math.round(loaded * 100)}%` }} /></div>}
        <button className="btn ghost sm w-skip" onClick={onSkip}>{L('Skip intro', 'تخطَّ المقدمة')} »</button>
      </div>
    </section>
  );
}

/* ---------------- the four companions, one scene each ---------------- */
function CharacterScenes({ refEl }: { refEl: React.RefObject<HTMLDivElement> }) {
  const { L, t } = useApp();
  const p = useSectionProgress(refEl as React.RefObject<HTMLElement>);
  const x = p * CHARACTER_ORDER.length; // 0..4
  return (
    <section className="w-chars" ref={refEl} style={{ height: `${CHARACTER_ORDER.length * 110 + 40}vh` }}>
      <div className="w-chars-stage">
        {CHARACTER_ORDER.map((id, i) => {
          const c = CHARACTERS[id];
          const d = x - (i + 0.5);
          const vis = clamp((0.62 - Math.abs(d)) / 0.24); // crossfade around scene boundaries
          const side = i % 2 === 0 ? 1 : -1;
          return (
            <div className="scene" key={id} style={{ opacity: vis, visibility: vis > 0 ? 'visible' : 'hidden' }} aria-hidden={vis < 0.5}>
              <div className="scene-bg" style={{ backgroundImage: `url(${c.bg})`, transform: `scale(${1.12 - vis * 0.08}) translateX(${d * -2}%)` }} />
              <div className="scene-shade" />
              <div className={`scene-body ${side > 0 ? 'char-start' : 'char-end'}`}>
                <img
                  className="scene-char"
                  src={c.img}
                  alt={t(c.name)}
                  loading={i === 0 ? 'eager' : 'lazy'}
                  style={{ transform: `translateX(${d * side * 18}vw) translateY(${(1 - vis) * 6}vh)` }}
                />
                <div className="scene-text glass" style={{ transform: `translateY(${d * 40}px)` }}>
                  <span className="scene-role">{t(c.role)}</span>
                  <h2>{t(c.name)}</h2>
                  <p>{t(c.intro)}</p>
                  <small>{L('I can help you along your journey in MAWTEN.', 'أقدر أساعدك في رحلتك جوه موطن.')}</small>
                </div>
              </div>
            </div>
          );
        })}
        <div className="scene-dots" aria-hidden>
          {CHARACTER_ORDER.map((id, i) => <span key={id} className={Math.floor(Math.min(x, 3.99)) === i ? 'on' : ''} />)}
        </div>
      </div>
    </section>
  );
}

/* ---------------- choose your companion ---------------- */
function ChooseCompanion() {
  const { L, t, prefs, setPrefs, user } = useApp();
  const nav = useNavigate();
  const [busy, setBusy] = useState<CharacterId | null>(null);
  const choose = async (id: CharacterId) => {
    sfx.success();
    setBusy(id);
    await setPrefs({ companion: id, onboarded: true, lang: prefs.lang, sound: prefs.sound, motion: prefs.motion });
    nav(user?.tourDone || prefs.tourDone ? '/app' : '/app?tour=1');
  };
  return (
    <section className="w-choose" id="choose" style={{ backgroundImage: `url(${asset('/backgrounds/choose.png')})` }}>
      <div className="w-choose-shade" />
      <div className="w-choose-inner">
        <h2>{L('Each of us helps you in a different way…', 'كل واحد فينا عنده طريقة مختلفة يساعدك بيها...')}</h2>
        <p className="lead">{L('Choose who you want by your side on your journey!', 'اختار مين تحب يرافقك في رحلتك!')}</p>
        <div className="choose-grid">
          {CHARACTER_ORDER.map((id) => {
            const c = CHARACTERS[id];
            return (
              <button
                key={id}
                className={`choose-card ${prefs.companion === id ? 'current' : ''}`}
                style={{ ['--accent' as string]: c.accent }}
                onClick={() => choose(id)}
                disabled={!!busy}
                aria-label={`${L('Choose', 'اختار')} ${t(c.name)}`}
              >
                <img src={c.img} alt="" loading="lazy" />
                <b>{t(c.name)}</b>
                <small>{t(c.role)}</small>
                <span className="choose-btn">{busy === id ? '…' : L('Choose me', 'اخترني')}</span>
              </button>
            );
          })}
        </div>
      </div>
    </section>
  );
}
