import { useCallback, useEffect, useRef, useState } from 'react';
import type { CaseData } from '../engine/types';
import { useStore } from '../engine/store';
import { pickVoice } from '../engine/narrator';
import { Icon } from './Controls';

// A voice recording with its words shown as it plays.
// It plays the recorded clip (public/<audio>-<lang>.mp3) when there is one; otherwise
// it keeps the same 38-second clock and reads each line with the device's voice.
// Nothing plays until the player presses Play.
export default function Recorder({ c }: { c: CaseData }) {
  const { L, t, lang, data, update } = useStore();
  const spec = c.puzzles!.recorder!;
  const [mode, setMode] = useState<'probe' | 'audio' | 'clock'>('probe');
  const [pos, setPos] = useState(0);
  const [playing, setPlaying] = useState(false);
  const audio = useRef<HTMLAudioElement | null>(null);
  const timer = useRef(0);
  const last = useRef(0);
  const spoken = useRef(-1);
  const [len, setLen] = useState(0);
  const dur = mode === 'audio' && len > 0 ? len : spec.seconds;

  // Is there a recorded clip?
  useEffect(() => {
    setMode('probe');
    const a = new Audio();
    a.preload = 'metadata';
    a.oncanplaythrough = a.onloadedmetadata = () => {
      if (Number.isFinite(a.duration)) setLen(a.duration);
      setMode('audio');
    };
    a.onerror = () => setMode('clock');
    a.src = `${spec.audio}-${lang}.mp3`;
    audio.current = a;
    return () => {
      a.pause();
      a.src = '';
    };
  }, [spec.audio, lang]);

  const stop = useCallback(() => {
    setPlaying(false);
    audio.current?.pause();
    cancelAnimationFrame(timer.current);
    if ('speechSynthesis' in window) speechSynthesis.cancel();
  }, []);
  useEffect(() => stop, [stop]);
  useEffect(() => {
    stop();
    setPos(0);
  }, [lang, stop]);

  const finish = useCallback(() => {
    stop();
    setPos(dur);
    update(c.id, (x) => (x.heard?.includes('recorder') ? x : { ...x, heard: [...(x.heard ?? []), 'recorder'] }));
  }, [c.id, dur, stop, update]);

  const lineAt = (s: number) => {
    let i = 0;
    spec.lines.forEach((l, j) => {
      if (s >= l.at) i = j;
    });
    return i;
  };

  const say = (i: number) => {
    if (data.muted || !('speechSynthesis' in window)) return;
    speechSynthesis.cancel();
    const u = new SpeechSynthesisUtterance(t(spec.lines[i].text));
    u.lang = lang === 'ar' ? 'ar-EG' : 'en-GB';
    const v = pickVoice(lang);
    if (v) u.voice = v;
    u.rate = 0.9;
    u.pitch = 0.8;
    u.volume = data.volume;
    speechSynthesis.speak(u);
  };

  const tick = useCallback(() => {
    const now = performance.now();
    if (mode === 'audio' && audio.current) {
      setPos(audio.current.currentTime);
    } else {
      setPos((p) => {
        const n = p + (now - last.current) / 1000;
        const i = lineAt(n);
        if (i !== spoken.current) {
          spoken.current = i;
          say(i);
        }
        if (n >= dur) {
          setTimeout(finish, 0);
          return dur;
        }
        return n;
      });
    }
    last.current = now;
    timer.current = requestAnimationFrame(tick);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [mode, dur, finish, lang]);

  const play = () => {
    if (mode === 'probe') return;
    const from = pos >= dur ? 0 : pos;
    setPos(from);
    spoken.current = -1;
    last.current = performance.now();
    setPlaying(true);
    if (mode === 'audio' && audio.current) {
      const a = audio.current;
      a.currentTime = from;
      a.volume = data.muted ? 0 : data.volume;
      a.onended = finish;
      void a.play().catch(() => setMode('clock'));
    }
    timer.current = requestAnimationFrame(tick);
  };

  const seek = (s: number) => {
    const was = playing;
    stop();
    setPos(s);
    spoken.current = -1;
    if (audio.current && mode === 'audio') audio.current.currentTime = s;
    if (was) setTimeout(play, 0);
  };

  const now = lineAt(pos);
  const fmt = (s: number) => `0:${String(Math.floor(s)).padStart(2, '0')}`;

  return (
    <div className={`recorder ${playing ? 'playing' : ''}`}>
      <div className="rec-head">
        <span className="rec-dot" aria-hidden />
        <b>{t(spec.speaker)}</b>
        <span className="muted small" dir="ltr">{fmt(pos)} / {fmt(dur)}</span>
      </div>
      <div className="rec-wave" aria-hidden>
        {Array.from({ length: 48 }, (_, i) => (
          <i key={i} className={i / 48 < pos / dur ? 'past' : ''} style={{ height: `${20 + ((i * 37) % 60)}%` }} />
        ))}
      </div>
      <input
        className="rec-seek"
        type="range"
        min={0}
        max={dur}
        step={0.5}
        value={pos}
        onChange={(e) => seek(Number(e.target.value))}
        aria-label={L('Position in the recording', 'الموضع في التسجيل')}
      />
      <div className="row">
        {playing ? (
          <button className="btn gold sm" onClick={stop}><Icon name="pause" size={16} /> {L('Pause', 'إيقاف مؤقت')}</button>
        ) : (
          <button className="btn gold sm" onClick={play} disabled={mode === 'probe'}>
            {mode === 'probe' ? <span className="loader sm" /> : <Icon name="play" size={16} />} {pos > 0 && pos < dur ? L('Resume', 'استئناف') : L('Play', 'تشغيل')}
          </button>
        )}
        <button className="btn ghost sm" onClick={() => { stop(); setPos(0); setTimeout(play, 0); }} disabled={mode === 'probe'}>
          <Icon name="replay" size={16} /> {L('Play again', 'أعد التسجيل')}
        </button>
        {mode === 'clock' && <span className="muted small">{L('Played with the device voice.', 'يُشغَّل بصوت الجهاز.')}</span>}
      </div>
      <div className="rec-lines" aria-live="polite">
        {spec.lines.map((l, i) => (
          <p key={i} className={`${i === now && pos > 0 ? 'now' : ''} ${i < now || pos >= dur ? 'past' : ''}`}>
            <span dir="ltr">{fmt(l.at)}</span> {(pos > 0 && pos >= l.at) || pos >= dur ? t(l.text) : '……'}
          </p>
        ))}
      </div>
    </div>
  );
}
