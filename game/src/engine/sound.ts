// Small synthesized sound kit (Web Audio) — no audio files needed.

let ctx: AudioContext | null = null;
let muted = false;

export function setMuted(m: boolean) {
  muted = m;
}

function ac(): AudioContext | null {
  if (muted) return null;
  try {
    if (!ctx) ctx = new (window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext)();
    if (ctx.state === 'suspended') void ctx.resume();
    return ctx;
  } catch {
    return null;
  }
}

function noise(c: AudioContext, dur: number, freq: number, q: number, gain: number, type: BiquadFilterType = 'bandpass') {
  const len = Math.floor(c.sampleRate * dur);
  const buf = c.createBuffer(1, len, c.sampleRate);
  const data = buf.getChannelData(0);
  for (let i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / len);
  const src = c.createBufferSource();
  src.buffer = buf;
  const f = c.createBiquadFilter();
  f.type = type;
  f.frequency.value = freq;
  f.Q.value = q;
  const g = c.createGain();
  g.gain.value = gain;
  src.connect(f).connect(g).connect(c.destination);
  src.start();
}

function tone(c: AudioContext, freq: number, dur: number, gain: number, type: OscillatorType = 'sine', delay = 0, slideTo?: number) {
  const o = c.createOscillator();
  const g = c.createGain();
  const t = c.currentTime + delay;
  o.type = type;
  o.frequency.setValueAtTime(freq, t);
  if (slideTo) o.frequency.exponentialRampToValueAtTime(slideTo, t + dur);
  g.gain.setValueAtTime(0, t);
  g.gain.linearRampToValueAtTime(gain, t + 0.01);
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  o.connect(g).connect(c.destination);
  o.start(t);
  o.stop(t + dur + 0.02);
}

export const sfx = {
  paper() {
    const c = ac();
    if (c) noise(c, 0.28, 2400, 0.6, 0.18);
  },
  click() {
    const c = ac();
    if (c) tone(c, 1400, 0.04, 0.05, 'square');
  },
  stamp() {
    const c = ac();
    if (!c) return;
    tone(c, 120, 0.25, 0.35, 'sine', 0, 50);
    noise(c, 0.12, 400, 1, 0.3, 'lowpass');
  },
  whoosh() {
    const c = ac();
    if (c) noise(c, 0.6, 800, 0.4, 0.14, 'lowpass');
  },
  pin() {
    const c = ac();
    if (c) tone(c, 900, 0.08, 0.08, 'triangle', 0, 500);
  },
  type() {
    const c = ac();
    if (c) noise(c, 0.03, 3000, 2, 0.12);
  },
  unlock() {
    const c = ac();
    if (!c) return;
    tone(c, 523, 0.18, 0.08, 'triangle');
    tone(c, 784, 0.3, 0.08, 'triangle', 0.12);
  },
  success() {
    const c = ac();
    if (!c) return;
    [523, 659, 784, 1046].forEach((f, i) => tone(c, f, 0.5, 0.07, 'triangle', i * 0.12));
  },
  error() {
    const c = ac();
    if (c) tone(c, 220, 0.2, 0.06, 'sawtooth', 0, 160);
  },
};
