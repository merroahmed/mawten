/** Small synthesized UI sounds (no audio files to download). */
let ctx: AudioContext | null = null;
let enabled = true;
export const setSoundEnabled = (v: boolean) => {
  enabled = v;
};

function tone(freq: number, dur: number, type: OscillatorType = 'sine', gain = 0.05, delay = 0) {
  if (!enabled) return;
  try {
    ctx ??= new AudioContext();
    const t = ctx.currentTime + delay;
    const o = ctx.createOscillator();
    const g = ctx.createGain();
    o.type = type;
    o.frequency.setValueAtTime(freq, t);
    g.gain.setValueAtTime(0, t);
    g.gain.linearRampToValueAtTime(gain, t + 0.01);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(g).connect(ctx.destination);
    o.start(t);
    o.stop(t + dur + 0.02);
  } catch {
    /* audio unavailable */
  }
}

export const sfx = {
  click: () => tone(660, 0.07, 'triangle', 0.035),
  pop: () => { tone(520, 0.08, 'sine', 0.05); tone(780, 0.1, 'sine', 0.04, 0.05); },
  open: () => { tone(392, 0.12, 'sine', 0.04); tone(587, 0.14, 'sine', 0.035, 0.06); },
  success: () => [523, 659, 784, 1046].forEach((f, i) => tone(f, 0.18, 'triangle', 0.045, i * 0.09)),
  grow: () => [392, 494, 587].forEach((f, i) => tone(f, 0.22, 'sine', 0.04, i * 0.12)),
  error: () => tone(196, 0.2, 'sawtooth', 0.025),
};
