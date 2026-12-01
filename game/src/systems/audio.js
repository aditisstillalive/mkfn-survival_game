// Sound, synthesized live with WebAudio: no sound files, every chop, howl and crackle is made here.

let ctx = null;
let master = null;
let muted = false;

export function unlockAudio() {
  if (ctx) return;
  const AC = globalThis.AudioContext || globalThis.webkitAudioContext;
  if (!AC) return;
  ctx = new AC();
  master = ctx.createGain();
  master.gain.value = 0.35;
  master.connect(ctx.destination);
}

export function toggleMute() {
  muted = !muted;
  if (master) master.gain.value = muted ? 0 : 0.35;
  return muted;
}

function tone(freq, dur, type = 'square', vol = 0.3, slide = 0) {
  if (!ctx || muted) return;
  const t = ctx.currentTime;
  const o = ctx.createOscillator(), g = ctx.createGain();
  o.type = type;
  o.frequency.setValueAtTime(freq, t);
  if (slide) o.frequency.exponentialRampToValueAtTime(Math.max(30, freq + slide), t + dur);
  g.gain.setValueAtTime(vol, t);
  g.gain.exponentialRampToValueAtTime(0.001, t + dur);
  o.connect(g).connect(master);
  o.start(t);
  o.stop(t + dur + 0.02);
}

function noise(dur, vol = 0.3, freq = 1200, q = 1) {
  if (!ctx || muted) return;
  const t = ctx.currentTime;
  const len = Math.floor(ctx.sampleRate * dur);
  const buf = ctx.createBuffer(1, len, ctx.sampleRate);
  const data = buf.getChannelData(0);
  for (let i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / len);
  const src = ctx.createBufferSource();
  src.buffer = buf;
  const f = ctx.createBiquadFilter();
  f.type = 'bandpass';
  f.frequency.value = freq;
  f.Q.value = q;
  const g = ctx.createGain();
  g.gain.value = vol;
  src.connect(f).connect(g).connect(master);
  src.start(t);
}

export const SFX = {
  chop: () => { noise(0.09, 0.5, 900, 2); tone(140, 0.08, 'triangle', 0.25, -40); },
  mine: () => { noise(0.07, 0.4, 2600, 4); tone(520, 0.06, 'square', 0.1, -200); },
  swing: () => noise(0.08, 0.15, 3000, 0.7),
  hit: () => { noise(0.06, 0.4, 700, 1.5); tone(180, 0.1, 'sawtooth', 0.15, -90); },
  hurt: () => { tone(240, 0.18, 'sawtooth', 0.22, -150); noise(0.1, 0.3, 500, 1); },
  pickup: () => { tone(660, 0.06, 'square', 0.1); setTimeout(() => tone(990, 0.07, 'square', 0.09), 50); },
  craft: () => { tone(392, 0.08, 'triangle', 0.2); setTimeout(() => tone(523, 0.08, 'triangle', 0.2), 70); setTimeout(() => tone(784, 0.14, 'triangle', 0.2), 140); },
  build: () => { noise(0.12, 0.5, 400, 1); tone(110, 0.15, 'triangle', 0.3, -30); },
  eat: () => { noise(0.05, 0.3, 1500, 3); setTimeout(() => noise(0.05, 0.3, 1300, 3), 90); },
  drink: () => { tone(300, 0.12, 'sine', 0.2, 200); },
  fire: () => { noise(0.25, 0.25, 600, 0.6); },
  howl: () => tone(420, 0.9, 'sine', 0.12, 260),
  gloam: () => { tone(90, 0.7, 'sawtooth', 0.12, -30); tone(97, 0.7, 'sawtooth', 0.1, -35); },
  thunder: () => noise(1.4, 0.7, 120, 0.4),
  bell: () => { tone(220, 1.2, 'sine', 0.25); tone(330, 1.2, 'sine', 0.12); },
  bow: () => { tone(500, 0.08, 'triangle', 0.2, -300); noise(0.05, 0.2, 4000, 2); },
  death: () => { tone(200, 1.0, 'sawtooth', 0.25, -170); },
};

export function play(name) {
  if (SFX[name]) SFX[name]();
}
