import { useCallback, useEffect, useRef, useState } from 'react';
import type { Lang, T } from './types';
import { getVolume, isMuted } from './sound';

// Plays the story one line at a time and reports how far into the line
// the voice is, so the words on screen follow the voice.
//
// 1. Recorded narration (public/<audioBase>/<lang>/NN.mp3), a male
//    AI narrator made by scripts/narrate.mjs.
// 2. If the files are missing: the browser's speech engine, preferring a
//    male voice in the chosen language.
// 3. If there is no voice at all: the text alone, timed for reading.

type Mode = 'audio' | 'speech' | 'text';

const MALE = /\b(male|david|mark|guy|ryan|george|james|daniel|thomas|christopher|eric|roger|brian|andrew|davis|tony|steffan|hamed|shakir|naayf|tarik|fahed|maged|rami|bassel|zarif|omar|hamdan|moaz|jamal|ali|youssef|hedda?)\b/i;
const FEMALE = /\b(female|zira|hazel|susan|salma|zariyah|hoda|amina|layla|sonia|aria|jenny|samantha|karen|victoria|fiona|moira|tessa|libby|emma|ava|serena|catherine|natasha|clara|hala|mona|rana|nour|fatima|laila|sana|dalia|google)\b/i;

export function pickVoice(lang: Lang): SpeechSynthesisVoice | null {
  const all = speechSynthesis.getVoices().filter((v) => v.lang.toLowerCase().startsWith(lang));
  if (!all.length) return null;
  const score = (v: SpeechSynthesisVoice) =>
    (MALE.test(v.name) ? 10 : 0) - (FEMALE.test(v.name) && !/male/i.test(v.name) ? 10 : 0) + (/natural|online|neural/i.test(v.name) ? 3 : 0) + (lang === 'en' && /GB|UK/i.test(v.lang + v.name) ? 1 : 0);
  return [...all].sort((a, b) => score(b) - score(a))[0];
}

const readTime = (text: string) => Math.max(2600, text.split(/\s+/).length * 430);
const pad = (n: number) => String(n + 1).padStart(2, '0');

export function useNarration(lines: T[], lang: Lang, audioBase: string, volume: number) {
  const [index, setIndex] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [progress, setProgress] = useState(0);
  const [done, setDone] = useState(false);
  const [mode, setMode] = useState<Mode | null>(null);

  const audio = useRef<HTMLAudioElement | null>(null);
  const timer = useRef<number>(0);
  const raf = useRef<number>(0);
  const run = useRef(0); // bumps on every start so stale callbacks stop
  const stateRef = useRef({ index: 0, playing: false });
  stateRef.current = { index, playing };

  // Which mode works here: probe the first recorded line.
  useEffect(() => {
    let live = true;
    setMode(null);
    const probe = new Audio();
    probe.preload = 'metadata';
    probe.onloadedmetadata = () => live && setMode('audio');
    probe.onerror = () => {
      if (!live) return;
      if (!('speechSynthesis' in window)) return setMode('text');
      const ready = () => live && setMode(pickVoice(lang) ? 'speech' : 'text');
      if (speechSynthesis.getVoices().length) ready();
      else {
        speechSynthesis.onvoiceschanged = ready;
        setTimeout(ready, 1200);
      }
    };
    probe.src = `${audioBase}/${lang}/01.mp3`;
    return () => {
      live = false;
      probe.src = '';
    };
  }, [audioBase, lang]);

  const stopAll = useCallback(() => {
    run.current++;
    clearTimeout(timer.current);
    cancelAnimationFrame(raf.current);
    audio.current?.pause();
    if ('speechSynthesis' in window) speechSynthesis.cancel();
  }, []);

  const playLine = useCallback(
    (i: number) => {
      stopAll();
      if (i >= lines.length) {
        setPlaying(false);
        setDone(true);
        return;
      }
      const my = run.current;
      setIndex(i);
      setProgress(0);
      setPlaying(true);
      const next = () => {
        if (run.current !== my) return;
        setProgress(1);
        timer.current = window.setTimeout(() => run.current === my && playLine(i + 1), 750);
      };
      const text = lang === 'ar' ? lines[i].ar : lines[i].en;
      const vol = isMuted() ? 0 : Math.min(1, volume * getVolume() * 1.1);

      // A line shown as timed text (no voice, or its recording is missing).
      const textOnly = () => {
        const start = performance.now();
        const dur = readTime(text);
        const tick = () => {
          if (run.current !== my) return;
          const p = (performance.now() - start) / dur;
          setProgress(Math.min(1, p));
          if (p >= 1) next();
          else raf.current = requestAnimationFrame(tick);
        };
        tick();
      };

      if (mode === 'audio') {
        const a = audio.current ?? (audio.current = new Audio());
        let failed = false;
        a.src = `${audioBase}/${lang}/${pad(i)}.mp3`;
        a.volume = vol;
        a.onended = next;
        a.onerror = () => {
          if (run.current !== my || failed) return;
          failed = true;
          textOnly();
        };
        const tick = () => {
          if (run.current !== my) return;
          if (a.duration) setProgress(Math.min(1, a.currentTime / a.duration));
          raf.current = requestAnimationFrame(tick);
        };
        a.play().then(tick, (err: DOMException) => {
          if (run.current !== my || failed) return;
          // NotAllowedError = autoplay blocked: wait for the play button. Anything else: the file is missing.
          if (err?.name === 'NotAllowedError') setPlaying(false);
          else {
            failed = true;
            textOnly();
          }
        });
        // preload the next line
        if (i + 1 < lines.length) new Audio(`${audioBase}/${lang}/${pad(i + 1)}.mp3`).preload = 'auto';
        return;
      }

      if (mode === 'speech') {
        const u = new SpeechSynthesisUtterance(text);
        const v = pickVoice(lang);
        if (v) u.voice = v;
        u.lang = v?.lang ?? (lang === 'ar' ? 'ar-SA' : 'en-GB');
        u.rate = lang === 'ar' ? 0.88 : 0.9;
        u.pitch = 0.78;
        u.volume = vol;
        const start = performance.now();
        const est = readTime(text) * 1.1;
        u.onboundary = (e) => run.current === my && setProgress(Math.min(0.98, (e.charIndex + (e.charLength || 1)) / text.length));
        const tick = () => {
          if (run.current !== my) return;
          setProgress((p) => Math.max(p, Math.min(0.95, (performance.now() - start) / est)));
          raf.current = requestAnimationFrame(tick);
        };
        u.onend = next;
        u.onerror = next;
        speechSynthesis.speak(u);
        tick();
        return;
      }

      textOnly();
    },
    [audioBase, lang, lines, mode, stopAll, volume],
  );

  // Pause keeps the place in the line for recorded audio; the speech
  // engine and text mode restart the line on resume.
  const pause = useCallback(() => {
    if (mode === 'audio' && audio.current) {
      run.current++;
      cancelAnimationFrame(raf.current);
      clearTimeout(timer.current);
      audio.current.onended = null;
      audio.current.pause();
    } else stopAll();
    setPlaying(false);
  }, [mode, stopAll]);

  const resume = useCallback(() => {
    const i = stateRef.current.index;
    const a = audio.current;
    if (mode === 'audio' && a && a.currentTime > 0 && !a.ended && progress < 1) {
      const my = ++run.current;
      setPlaying(true);
      a.onended = () => {
        if (run.current !== my) return;
        setProgress(1);
        timer.current = window.setTimeout(() => run.current === my && playLine(i + 1), 750);
      };
      const tick = () => {
        if (run.current !== my) return;
        if (a.duration) setProgress(Math.min(1, a.currentTime / a.duration));
        raf.current = requestAnimationFrame(tick);
      };
      a.play().then(tick, () => setPlaying(false));
    } else playLine(progress >= 1 ? i + 1 : i);
  }, [mode, playLine, progress]);

  useEffect(() => {
    if (audio.current) audio.current.volume = isMuted() ? 0 : Math.min(1, volume * getVolume() * 1.1);
  }, [volume]);

  useEffect(() => stopAll, [stopAll]);

  return {
    ready: mode !== null,
    mode,
    index,
    progress,
    playing,
    done,
    start: () => {
      setDone(false);
      playLine(0);
    },
    play: resume,
    pause,
    replay: () => playLine(stateRef.current.index),
    prev: () => playLine(Math.max(0, stateRef.current.index - 1)),
    next: () => playLine(stateRef.current.index + 1),
    skip: () => {
      stopAll();
      setPlaying(false);
      setDone(true);
    },
    stop: stopAll,
  };
}
