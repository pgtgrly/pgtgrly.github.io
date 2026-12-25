// Instruments and noises made from nothing: no recordings. Every one is `voice(ctx, out, when, { hz, len, gain, … })`
// and cleans up after itself. `out` is the bus to play into; `when` is a time on the context's clock.
import { dice } from './theory.js';

const quiet = 0.0001;
const once = new WeakMap(); // things worth making only once per context
const keep = (ctx, key, make) => {
  if (!once.has(ctx)) once.set(ctx, new Map());
  const m = once.get(ctx);
  if (!m.has(key)) m.set(key, make());
  return m.get(key);
};

/* ---- parts ---- */
export const hiss = (ctx, kind = 'white', seconds = 2) =>
  keep(ctx, kind + seconds, () => {
    const b = ctx.createBuffer(1, ctx.sampleRate * seconds, ctx.sampleRate);
    const d = b.getChannelData(0);
    const r = dice(kind.length * 97 + 5);
    let [p, q, s] = [0, 0, 0];
    for (let i = 0; i < d.length; i++) {
      const w = r() * 2 - 1;
      if (kind === 'white') d[i] = w;
      else if (kind === 'brown') d[i] = p = (p + 0.02 * w) / 1.02;
      else {
        p = 0.99765 * p + w * 0.099;
        q = 0.963 * q + w * 0.2965;
        s = 0.57 * s + w * 1.0527;
        d[i] = (p + q + s + w * 0.1848) * 0.18;
      }
    }
    if (kind === 'brown') for (let i = 0; i < d.length; i++) d[i] *= 3.5;
    // hide the join where it loops
    const f = Math.floor(ctx.sampleRate * 0.05);
    for (let i = 0; i < f; i++) d[i] = d[i] * (i / f) + d[d.length - f + i] * (1 - i / f);
    return b;
  });
export const env = (ctx, out, when, { attack = 0.005, hold = 0, decay = 0.3, gain = 0.5, curve = 'exp' }) => {
  const g = ctx.createGain();
  g.gain.setValueAtTime(quiet, when);
  g.gain.linearRampToValueAtTime(gain, when + attack);
  g.gain.setValueAtTime(gain, when + attack + hold);
  if (curve === 'exp') g.gain.exponentialRampToValueAtTime(quiet, when + attack + hold + decay);
  else g.gain.linearRampToValueAtTime(quiet, when + attack + hold + decay);
  g.connect(out);
  return g;
};
const filter = (ctx, out, type, hz, q = 0.7) => {
  const f = ctx.createBiquadFilter();
  f.type = type;
  f.frequency.value = Math.min(hz, ctx.sampleRate * 0.45);
  f.Q.value = q;
  f.connect(out);
  return f;
};
const wave = (ctx, out, when, end, type, hz, cents = 0) => {
  const o = ctx.createOscillator();
  o.type = type;
  o.frequency.setValueAtTime(hz, when);
  o.detune.value = cents;
  o.connect(out);
  o.start(when);
  o.stop(end);
  return o;
};
const noise = (ctx, out, when, end, kind = 'white', rate = 1) => {
  const s = ctx.createBufferSource();
  s.buffer = hiss(ctx, kind);
  s.loop = true;
  s.playbackRate.value = rate;
  s.connect(out);
  s.start(when, (when * 0.37) % 1.8);
  s.stop(end);
  return s;
};

/* ---- instruments ---- */
// a plucked string: a burst of noise going round a loop as long as the note. bright 0..1, body = how hollow
export function pluck(ctx, out, when, { hz = 220, len = 2, gain = 0.5, bright = 0.5 } = {}) {
  const key = `pluck${hz.toFixed(1)}/${bright}/${len}`;
  const b = keep(ctx, key, () => {
    const rate = ctx.sampleRate;
    const b = ctx.createBuffer(1, Math.ceil(rate * len), rate);
    const d = b.getChannelData(0);
    const size = rate / hz;
    const n = Math.floor(size - 0.5);
    const lag = size - 0.5 - n;
    const pass = (1 - lag) / (1 + lag); // keeps the note in tune between whole samples
    const line = new Float32Array(n);
    const r = dice(Math.round(hz * 10));
    let soft = 0;
    for (let i = 0; i < n; i++) line[i] = soft += (r() * 2 - 1 - soft) * (0.15 + bright * 0.85);
    const loss = 10 ** (-3 / (hz * len * 0.9));
    let [last, x1, y1] = [0, 0, 0];
    for (let i = 0; i < d.length; i++) {
      const k = i % n;
      const v = line[k];
      d[i] = v;
      const low = (v + last) * 0.5 * loss;
      last = v;
      y1 = pass * low + x1 - pass * y1;
      x1 = low;
      line[k] = y1;
    }
    const f = Math.floor(rate * 0.04);
    for (let i = 0; i < f; i++) d[d.length - 1 - i] *= i / f;
    // a dull string is quieter than a bright one: bring every string to the same height
    const top = d.reduce((a, v) => Math.max(a, Math.abs(v)), 0.01);
    for (let i = 0; i < d.length; i++) d[i] /= top;
    return b;
  });
  const s = ctx.createBufferSource();
  const g = ctx.createGain();
  g.gain.value = gain * 1.5;
  s.buffer = b;
  s.connect(g).connect(out);
  s.start(when);
}
// struck bars and bells: a stack of partials that die at different speeds
export const PARTIALS = {
  bell: [
    [0.5, 0.35, 1],
    [1, 1, 0.9],
    [1.19, 0.6, 0.7],
    [1.5, 0.35, 0.5],
    [2, 0.5, 0.45],
    [2.74, 0.3, 0.3],
    [4.07, 0.16, 0.18],
  ],
  glass: [
    [1, 1, 1],
    [2.32, 0.4, 0.6],
    [4.25, 0.24, 0.35],
    [6.63, 0.12, 0.2],
  ],
  marimba: [
    [1, 1, 1],
    [3.93, 0.22, 0.25],
    [9.6, 0.08, 0.08],
  ],
  kalimba: [
    [1, 1, 1],
    [5.42, 0.12, 0.16],
    [2, 0.12, 0.5],
  ],
  musicbox: [
    [1, 1, 1],
    [2.99, 0.18, 0.45],
    [6.2, 0.1, 0.18],
  ],
  gong: [
    [1, 1, 1],
    [1.41, 0.7, 0.9],
    [1.83, 0.6, 0.8],
    [2.37, 0.5, 0.65],
    [3.11, 0.36, 0.5],
    [4.6, 0.2, 0.3],
  ],
};
export function struck(
  ctx,
  out,
  when,
  { hz = 440, len = 1.6, gain = 0.4, kind = 'bell', attack = 0.002 } = {},
) {
  const all = PARTIALS[kind] ?? kind;
  const sum = all.reduce((a, [, g]) => a + g, 0);
  for (const [ratio, loud, last] of all) {
    if (hz * ratio > ctx.sampleRate * 0.4) continue;
    const e = env(ctx, out, when, { attack, decay: len * last, gain: (gain * loud) / sum });
    wave(ctx, e, when, when + attack + len * last + 0.02, 'sine', hz * ratio);
  }
  // the stick or the thumb arriving: over in a moment, and it is what makes a note clear on a small speaker
  if (attack < 0.03) {
    const tip = env(ctx, out, when, { attack: 0.0008, decay: 0.022, gain: gain * 0.3 });
    noise(ctx, filter(ctx, tip, 'bandpass', Math.min(2400 + hz * 2, 6500), 0.7), when, when + 0.03);
  }
}
// an electric piano: one wave bending another
export function keys(ctx, out, when, { hz = 220, len = 1.6, gain = 0.35, bite = 1.6, ratio = 1 } = {}) {
  const e = env(ctx, out, when, { attack: 0.004, decay: len, gain });
  const o = wave(ctx, e, when, when + len + 0.05, 'sine', hz);
  const m = ctx.createGain();
  m.gain.setValueAtTime(hz * bite, when);
  m.gain.exponentialRampToValueAtTime(hz * 0.05 + 0.01, when + len * 0.5);
  m.connect(o.frequency);
  wave(ctx, m, when, when + len + 0.05, 'sine', hz * ratio);
}
// slow and wide: strings, organs, warm air. shape: 'sawtooth' strings, 'triangle' soft, 'square' reedy
export function pad(
  ctx,
  out,
  when,
  {
    hz = 220,
    len = 4,
    gain = 0.14,
    attack = 1,
    release = 1.5,
    shape = 'sawtooth',
    cut = 900,
    open = 1.6,
    spread = 9,
  } = {},
) {
  const end = when + len + release;
  const g = ctx.createGain();
  g.gain.setValueAtTime(quiet, when);
  g.gain.linearRampToValueAtTime(gain, when + attack);
  g.gain.setValueAtTime(gain, Math.max(when + attack, when + len));
  g.gain.linearRampToValueAtTime(quiet, Math.max(when + attack, when + len) + release);
  g.connect(out);
  const f = filter(ctx, g, 'lowpass', cut, 0.6);
  f.frequency.setValueAtTime(cut, when);
  f.frequency.linearRampToValueAtTime(cut * open, when + attack + len * 0.4);
  f.frequency.linearRampToValueAtTime(cut, end);
  for (const c of [-spread, 0.5, spread]) wave(ctx, f, when, end + 0.05, shape, hz, c);
}
// a held, bowed or blown line. breath 0..1 adds air; vibrato in cents
export function blown(
  ctx,
  out,
  when,
  {
    hz = 440,
    len = 0.8,
    gain = 0.22,
    attack = 0.06,
    release = 0.12,
    shape = 'triangle',
    breath = 0.15,
    vibrato = 14,
    from = 0,
    cut = 2600,
  } = {},
) {
  const end = when + len + release;
  const g = env(ctx, out, when, {
    attack,
    hold: Math.max(0, len - attack),
    decay: release,
    gain,
    curve: 'line',
  });
  const f = filter(ctx, g, 'lowpass', cut, 0.5);
  const o = wave(ctx, f, when, end, shape, from || hz);
  if (from) o.frequency.exponentialRampToValueAtTime(hz, when + Math.min(0.12, len * 0.4));
  const v = ctx.createGain();
  v.gain.setValueAtTime(0, when);
  v.gain.linearRampToValueAtTime(vibrato, when + Math.min(0.5, len));
  v.connect(o.detune);
  wave(ctx, v, when, end, 'sine', 5.2);
  if (breath) {
    const b = ctx.createGain();
    b.gain.value = breath;
    b.connect(g);
    noise(ctx, filter(ctx, b, 'bandpass', hz * 2, 3), when, end, 'pink');
    noise(ctx, filter(ctx, b, 'bandpass', 3400, 0.8), when, end, 'pink'); // the air that misses the pipe
  }
}
export function bass(ctx, out, when, { hz = 55, len = 0.5, gain = 0.5, cut = 420, shape = 'triangle' } = {}) {
  const e = env(ctx, out, when, { attack: 0.006, hold: len * 0.4, decay: len * 0.6, gain: gain * 0.42 });
  const f = filter(ctx, e, 'lowpass', cut * 2.2, 1);
  f.frequency.exponentialRampToValueAtTime(cut, when + 0.12);
  wave(ctx, f, when, when + len + 0.05, shape, hz);
  wave(ctx, f, when, when + len + 0.05, 'sine', hz);
  // the octave and the fifth above it: small speakers can't play the note itself, but the ear fills it in from these
  const over = env(ctx, out, when, { attack: 0.006, hold: len * 0.2, decay: len * 0.6, gain: gain * 0.16 });
  wave(ctx, over, when, when + len + 0.05, 'triangle', hz * 2);
  wave(ctx, over, when, when + len + 0.05, 'sine', hz * 3);
}
// the sound of an old game machine. duty 0.125, 0.25 or 0.5; slide = where the pitch ends, as a ratio
export function chip(ctx, out, when, { hz = 440, len = 0.12, gain = 0.16, duty = 0.25, slide = 1 } = {}) {
  const w = keep(ctx, 'duty' + duty, () => {
    const n = 48;
    const [re, im] = [new Float32Array(n), new Float32Array(n)];
    for (let i = 1; i < n; i++) re[i] = (2 / (i * Math.PI)) * Math.sin(i * Math.PI * duty);
    return ctx.createPeriodicWave(re, im);
  });
  const e = env(ctx, out, when, { attack: 0.002, hold: len * 0.7, decay: len * 0.3, gain, curve: 'line' });
  const o = wave(ctx, e, when, when + len + 0.02, 'sine', hz);
  o.setPeriodicWave(w);
  if (slide !== 1) o.frequency.exponentialRampToValueAtTime(hz * slide, when + len);
}

/* ---- drums ---- */
export function kick(ctx, out, when, { hz = 48, gain = 0.7, len = 0.32, snap = 3.2 } = {}) {
  const e = env(ctx, out, when, { attack: 0.002, decay: len, gain });
  const o = wave(ctx, e, when, when + len + 0.02, 'sine', hz * snap);
  o.frequency.exponentialRampToValueAtTime(hz, when + 0.07);
  // the beater touching the skin, which is the part a phone can play
  const tip = env(ctx, out, when, { attack: 0.001, decay: 0.05, gain: gain * 0.4 });
  const t = wave(ctx, tip, when, when + 0.08, 'triangle', hz * snap * 3);
  t.frequency.exponentialRampToValueAtTime(hz * 3, when + 0.05);
}
export function snare(ctx, out, when, { gain = 0.3, len = 0.16, hz = 190, cut = 1800 } = {}) {
  noise(
    ctx,
    filter(ctx, env(ctx, out, when, { attack: 0.001, decay: len, gain }), 'highpass', cut),
    when,
    when + len + 0.02,
  );
  wave(
    ctx,
    env(ctx, out, when, { attack: 0.001, decay: len * 0.6, gain: gain * 0.7 }),
    when,
    when + len,
    'triangle',
    hz,
  );
}
export function hat(ctx, out, when, { gain = 0.1, len = 0.045, cut = 7500 } = {}) {
  noise(
    ctx,
    filter(ctx, env(ctx, out, when, { attack: 0.001, decay: len, gain }), 'highpass', cut),
    when,
    when + len + 0.02,
  );
}
export function brush(ctx, out, when, { gain = 0.12, len = 0.22, hz = 3200 } = {}) {
  noise(
    ctx,
    filter(
      ctx,
      env(ctx, out, when, { attack: len * 0.35, decay: len * 0.65, gain: gain * 2 }),
      'bandpass',
      hz,
      0.6,
    ),
    when,
    when + len + 0.05,
    'pink',
  );
}

/* ---- things touching things ---- */
// one tap of something. what: wood, metal, glass, stone, plastic, paper, cloth, or skin (a hand drum: size 0.7 is a finger drum, 2.4 a big frame drum)
const STUFF = {
  wood: { at: [310, 720, 1450], last: 0.09, air: 0.35, cut: 2200, lift: 2 },
  metal: { at: [820, 1930, 3570, 5210], last: 0.7, air: 0.15, cut: 6000 },
  glass: { at: [1760, 3890, 6330], last: 0.4, air: 0.1, cut: 8000 },
  stone: { at: [210, 540, 980], last: 0.05, air: 0.8, cut: 1500, lift: 2 },
  plastic: { at: [640, 1340], last: 0.045, air: 0.3, cut: 3400, lift: 2.4 },
  paper: { at: [], last: 0.05, air: 1, cut: 3800, lift: 2 },
  cloth: { at: [], last: 0.08, air: 0.9, cut: 700, lift: 5 },
  skin: { at: [190, 303, 407, 437], last: 0.26, air: 0.7, cut: 1300, lift: 1.7 },
};
export function tap(ctx, out, when, { what = 'wood', gain: asked = 0.4, size = 1, hard = 0.5 } = {}) {
  const s = STUFF[what];
  const gain = asked * (s.lift ?? 1); // so that 0.4 of cloth is as loud as 0.4 of glass
  s.at.forEach((hz, i) => {
    const last = s.last * size ** 0.5 * (1 - i * 0.18);
    wave(
      ctx,
      env(ctx, out, when, { attack: 0.0008, decay: last, gain: (gain * (0.4 + hard * 0.6)) / (i + 1.4) }),
      when,
      when + last + 0.02,
      'sine',
      hz / size,
    );
  });
  const last = 0.012 + s.last * 0.4;
  noise(
    ctx,
    filter(
      ctx,
      env(ctx, out, when, { attack: 0.0008, decay: last, gain: gain * s.air }),
      'bandpass',
      s.cut / size ** 0.5,
      0.8,
    ),
    when,
    when + last + 0.02,
  );
}
// air moving past: a page, a swing, a jump
export function whoosh(ctx, out, when, { len = 0.4, gain = 0.25, from = 500, to = 2200, q = 1.2 } = {}) {
  const g = ctx.createGain();
  g.gain.setValueAtTime(quiet, when);
  g.gain.linearRampToValueAtTime(gain, when + len * 0.4);
  g.gain.linearRampToValueAtTime(quiet, when + len);
  g.connect(out);
  const f = filter(ctx, g, 'bandpass', from, q);
  f.frequency.setValueAtTime(from, when);
  f.frequency.exponentialRampToValueAtTime(to, when + len);
  noise(ctx, f, when, when + len + 0.02, 'pink');
}
// a drop landing in water: a bubble whose note rises as it closes
export function drip(ctx, out, when, { hz = 620, gain = 0.25, len = 0.12 } = {}) {
  const o = wave(
    ctx,
    env(ctx, out, when, { attack: 0.003, decay: len, gain }),
    when,
    when + len + 0.03,
    'sine',
    hz,
  );
  o.frequency.exponentialRampToValueAtTime(hz * 2.1, when + len);
}
export function boom(ctx, out, when, { gain = 0.8, len = 1.4, hz = 42 } = {}) {
  const f = filter(ctx, env(ctx, out, when, { attack: 0.004, decay: len, gain }), 'lowpass', 2400, 0.4);
  f.frequency.exponentialRampToValueAtTime(90, when + len * 0.8);
  noise(ctx, f, when, when + len + 0.05, 'brown');
  kick(ctx, out, when, { hz, gain: gain * 0.8, len: len * 0.6, snap: 4 });
}

/* ---- places: a sound that goes on until told to stop. returns { level(0..1), tone(hz), stop() } ---- */
const PLACES = {
  wind: { kind: 'pink', type: 'bandpass', hz: 420, q: 0.7, sway: [0.09, 260] },
  rain: { kind: 'white', type: 'highpass', hz: 2600, q: 0.3, sway: [0.05, 500] },
  sea: { kind: 'brown', type: 'lowpass', hz: 620, q: 0.3, sway: [0.11, 380] },
  room: { kind: 'brown', type: 'lowpass', hz: 190, q: 0.3, sway: [0.03, 30] },
  fire: { kind: 'brown', type: 'bandpass', hz: 320, q: 0.5, sway: [0.6, 140] },
  fizz: { kind: 'white', type: 'highpass', hz: 6200, q: 0.4, sway: [0.4, 900] },
  underwater: { kind: 'brown', type: 'lowpass', hz: 240, q: 1.4, sway: [0.07, 90] },
};
export function place(ctx, out, when, { what = 'wind', gain = 0.1 } = {}) {
  const p = PLACES[what] ?? what;
  const g = ctx.createGain();
  g.gain.setValueAtTime(quiet, when);
  g.gain.linearRampToValueAtTime(gain, when + 1.5);
  g.connect(out);
  const f = filter(ctx, g, p.type, p.hz, p.q);
  const s = ctx.createBufferSource();
  s.buffer = hiss(ctx, p.kind, 5);
  s.loop = true;
  s.connect(f);
  s.start(when);
  const sway = ctx.createOscillator();
  const deep = ctx.createGain();
  sway.frequency.value = p.sway[0];
  deep.gain.value = p.sway[1];
  sway.connect(deep).connect(f.frequency);
  sway.start(when);
  return {
    level: (v, t = ctx.currentTime, over = 0.8) => g.gain.setTargetAtTime(gain * v, t, over / 3),
    tone: (hz, t = ctx.currentTime, over = 0.5) => f.frequency.setTargetAtTime(hz, t, over / 3),
    stop: (t = ctx.currentTime) => {
      g.gain.setTargetAtTime(0, t, 0.2);
      s.stop(t + 1.2);
      sway.stop(t + 1.2);
    },
  };
}
