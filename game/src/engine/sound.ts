// Synthesized sound kit (Web Audio): effects and a rain ambience.
// No audio files are needed except the narration.

let ctx: AudioContext | null = null;
let master: GainNode | null = null;
let muted = false;
let volume = 0.9;

export function setMuted(m: boolean) {
  muted = m;
  if (master) master.gain.value = m ? 0 : volume;
}
export function setVolume(v: number) {
  volume = v;
  if (master && !muted) master.gain.value = v;
}
export const isMuted = () => muted;
export const getVolume = () => volume;

function ac(): AudioContext | null {
  try {
    if (!ctx) {
      ctx = new (window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext)();
      master = ctx.createGain();
      master.gain.value = muted ? 0 : volume;
      master.connect(ctx.destination);
    }
    if (ctx.state === 'suspended') void ctx.resume();
    return ctx;
  } catch {
    return null;
  }
}

function noiseBuffer(c: AudioContext, dur: number, decay = true) {
  const len = Math.floor(c.sampleRate * dur);
  const buf = c.createBuffer(1, len, c.sampleRate);
  const d = buf.getChannelData(0);
  for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * (decay ? 1 - i / len : 1);
  return buf;
}

function noise(dur: number, freq: number, q: number, gain: number, type: BiquadFilterType = 'bandpass', delay = 0) {
  const c = ac();
  if (!c || !master || muted) return;
  const src = c.createBufferSource();
  src.buffer = noiseBuffer(c, dur);
  const f = c.createBiquadFilter();
  f.type = type;
  f.frequency.value = freq;
  f.Q.value = q;
  const g = c.createGain();
  g.gain.value = gain;
  src.connect(f).connect(g).connect(master);
  src.start(c.currentTime + delay);
}

function tone(freq: number, dur: number, gain: number, type: OscillatorType = 'sine', delay = 0, slideTo?: number) {
  const c = ac();
  if (!c || !master || muted) return;
  const o = c.createOscillator();
  const g = c.createGain();
  const t = c.currentTime + delay;
  o.type = type;
  o.frequency.setValueAtTime(freq, t);
  if (slideTo) o.frequency.exponentialRampToValueAtTime(slideTo, t + dur);
  g.gain.setValueAtTime(0, t);
  g.gain.linearRampToValueAtTime(gain, t + 0.01);
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  o.connect(g).connect(master);
  o.start(t);
  o.stop(t + dur + 0.05);
}

export const sfx = {
  click: () => tone(1300, 0.04, 0.04, 'square'),
  paper: () => noise(0.3, 2600, 0.7, 0.16),
  page: () => {
    noise(0.18, 3200, 0.8, 0.12);
    noise(0.22, 1800, 0.6, 0.08, 'bandpass', 0.08);
  },
  stamp: () => {
    tone(110, 0.28, 0.35, 'sine', 0, 45);
    noise(0.12, 380, 1, 0.3, 'lowpass');
  },
  whoosh: () => noise(0.7, 700, 0.4, 0.16, 'lowpass'),
  pin: () => tone(950, 0.08, 0.07, 'triangle', 0, 520),
  string: () => tone(220, 0.35, 0.05, 'triangle', 0, 330),
  unlock: () => {
    tone(523, 0.2, 0.08, 'triangle');
    tone(784, 0.35, 0.08, 'triangle', 0.13);
  },
  success: () => [392, 523, 659, 784].forEach((f, i) => tone(f, 0.9, 0.06, 'triangle', i * 0.16)),
  fail: () => {
    tone(196, 0.9, 0.07, 'sawtooth', 0, 98);
    tone(147, 1.2, 0.06, 'sine', 0.25, 90);
  },
  heartbeat: () => {
    tone(60, 0.18, 0.4, 'sine', 0, 40);
    tone(55, 0.2, 0.3, 'sine', 0.22, 38);
  },
  /** A soft museum chime (glass bell). */
  chime: () => [1568, 2093, 2637].forEach((f, i) => tone(f, 1.6, 0.025, 'sine', i * 0.11)),
  /** Wrong answer: a short dull knock. */
  wrong: () => tone(150, 0.18, 0.12, 'square', 0, 110),
  thunder: () => {
    const c = ac();
    if (!c || !master || muted) return;
    const src = c.createBufferSource();
    src.buffer = noiseBuffer(c, 3.2);
    const f = c.createBiquadFilter();
    f.type = 'lowpass';
    f.frequency.value = 180;
    const g = c.createGain();
    const t = c.currentTime;
    g.gain.setValueAtTime(0, t);
    g.gain.linearRampToValueAtTime(0.55, t + 0.15);
    g.gain.exponentialRampToValueAtTime(0.001, t + 3.1);
    src.connect(f).connect(g).connect(master);
    src.start();
  },
};

// ── Rain ambience ────────────────────────────────────────────

let rain: { src: AudioBufferSourceNode; gain: GainNode } | null = null;

export function startRain(level = 0.12) {
  const c = ac();
  if (!c || !master) return;
  if (rain) {
    rain.gain.gain.linearRampToValueAtTime(level, c.currentTime + 1.5);
    return;
  }
  const src = c.createBufferSource();
  src.buffer = noiseBuffer(c, 4, false);
  src.loop = true;
  const hp = c.createBiquadFilter();
  hp.type = 'highpass';
  hp.frequency.value = 600;
  const lp = c.createBiquadFilter();
  lp.type = 'lowpass';
  lp.frequency.value = 5200;
  const gain = c.createGain();
  gain.gain.value = 0;
  gain.gain.linearRampToValueAtTime(level, c.currentTime + 2.5);
  src.connect(hp).connect(lp).connect(gain).connect(master);
  src.start();
  rain = { src, gain };
}

export function stopRain() {
  if (!rain || !ctx) return;
  const r = rain;
  rain = null;
  r.gain.gain.cancelScheduledValues(ctx.currentTime);
  r.gain.gain.setValueAtTime(r.gain.gain.value, ctx.currentTime);
  r.gain.gain.linearRampToValueAtTime(0, ctx.currentTime + 1.2);
  setTimeout(() => r.src.stop(), 1400);
}

// ── Museum ambience: a low hall hum with a slow breathing filter ──

let hum: { nodes: AudioScheduledSourceNode[]; gain: GainNode } | null = null;

export function startHum(level = 0.05) {
  const c = ac();
  if (!c || !master || hum) return;
  const gain = c.createGain();
  gain.gain.value = 0;
  gain.gain.linearRampToValueAtTime(level, c.currentTime + 3);
  const lp = c.createBiquadFilter();
  lp.type = 'lowpass';
  lp.frequency.value = 420;
  lp.Q.value = 3;
  const lfo = c.createOscillator();
  lfo.frequency.value = 0.07;
  const depth = c.createGain();
  depth.gain.value = 160;
  lfo.connect(depth).connect(lp.frequency);
  const nodes: AudioScheduledSourceNode[] = [lfo];
  for (const [f, type] of [[55, 'sawtooth'], [82.4, 'triangle'], [110.3, 'sine']] as [number, OscillatorType][]) {
    const o = c.createOscillator();
    o.type = type;
    o.frequency.value = f;
    o.connect(lp);
    nodes.push(o);
  }
  const air = c.createBufferSource();
  air.buffer = noiseBuffer(c, 4, false);
  air.loop = true;
  const airF = c.createBiquadFilter();
  airF.type = 'bandpass';
  airF.frequency.value = 900;
  airF.Q.value = 0.4;
  const airG = c.createGain();
  airG.gain.value = 0.25;
  air.connect(airF).connect(airG).connect(lp);
  nodes.push(air);
  lp.connect(gain).connect(master);
  nodes.forEach((n) => n.start());
  hum = { nodes, gain };
}

export function stopHum() {
  if (!hum || !ctx) return;
  const h = hum;
  hum = null;
  h.gain.gain.cancelScheduledValues(ctx.currentTime);
  h.gain.gain.setValueAtTime(h.gain.gain.value, ctx.currentTime);
  h.gain.gain.linearRampToValueAtTime(0, ctx.currentTime + 1.2);
  setTimeout(() => h.nodes.forEach((n) => n.stop()), 1400);
}
