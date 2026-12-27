/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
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
  o.frequency.setValueAtTime(Math.min(hz, ctx.sampleRate * 0.45), when); // no higher than there is room for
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

/* ---- instruments that play long lines ---- */
// a string over a wide, curved bridge. It keeps touching the bone, so its overtones come out one after another, the highest first,
// and the note opens like a door while it rings. buzz 0..1; bright 0..1; from: the note it is pulled up (or down) from, in `slide` seconds;
// shake: cents the finger rocks it; ring: notes of other strings (hz) that nobody touches and that answer by themselves
export function string(
  ctx,
  out,
  when,
  {
    hz = 147,
    len = 5,
    gain = 0.3,
    buzz = 0.7,
    bright = 0.5,
    from = 0,
    slide = 0.14,
    shake = 0,
    ring = null,
    ringing = 0.5,
  } = {},
) {
  const near = 440 * 2 ** (Math.round(4 * Math.log2(hz / 440)) / 4); // one recording serves three notes
  const b = keep(ctx, `string${near.toFixed(1)}/${len}/${buzz}/${bright}`, () =>
    bowed(ctx, near, len, buzz, bright),
  );
  const s = ctx.createBufferSource();
  const g = ctx.createGain();
  const rate = hz / near;
  s.buffer = b;
  g.gain.value = gain;
  s.playbackRate.setValueAtTime(from ? (rate * from) / hz : rate, when);
  if (from) s.playbackRate.setTargetAtTime(rate, when + slide * 0.35, slide * 0.3);
  if (shake) {
    const deep = ctx.createGain();
    deep.gain.setValueAtTime(0, when);
    deep.gain.linearRampToValueAtTime(rate * (2 ** (shake / 1200) - 1), when + 0.5);
    deep.connect(s.playbackRate);
    wave(ctx, deep, when, when + len, 'sine', 4.4);
  }
  s.connect(g).connect(out);
  if (ring) {
    const send = ctx.createGain();
    send.gain.value = ringing;
    g.connect(send).connect(halo(ctx, out, ring));
  }
  s.start(when);
  s.stop(when + len);
}
// the sound of one such string, worked out overtone by overtone
function bowed(ctx, hz, len, buzz, bright) {
  const rate = 24000;
  const b = ctx.createBuffer(1, Math.ceil(rate * len), rate);
  const d = b.getChannelData(0);
  const count = Math.min(44, Math.floor(9800 / hz));
  const r = dice(Math.round(hz * 7));
  const block = 96;
  for (let n = 1; n <= count; n++) {
    const turn = (2 * Math.PI * hz * n * Math.sqrt(1 + 0.00002 * n * n)) / rate;
    const [c, s] = [Math.cos(turn), Math.sin(turn)];
    const start = r() * 6.283;
    let [x, y] = [Math.cos(start), Math.sin(start)];
    const plain = (Math.abs(Math.sin(n * 0.37)) + 0.12) / n ** (1.5 - bright * 0.8);
    const fade = (1.6 + (0.22 - bright * 0.1) * n) / (len * 0.42);
    const at = (t) => {
      const open = 3 + 19 * Math.exp(-t / (len * 0.17)); // which overtone is touching the bone now
      const touch = Math.exp(-(Math.log(n / open) ** 2) / 0.32) / n ** 0.3;
      const edge = Math.min(1, t / 0.0025);
      return edge * (plain * Math.exp(-t * fade) + buzz * 0.55 * touch * Math.exp((-t * 1.7) / (len * 0.42)));
    };
    let a = at(0);
    for (let i = 0; i < d.length; i += block) {
      const to = at((i + block) / rate);
      const step = (to - a) / block;
      for (let k = i, z = Math.min(d.length, i + block); k < z; k++) {
        d[k] += y * a;
        a += step;
        const nx = x * c - y * s;
        y = x * s + y * c;
        x = nx;
      }
      a = to;
    }
  }
  const top = d.reduce((m, v) => Math.max(m, Math.abs(v)), 0.01);
  const tail = Math.floor(rate * 0.25);
  for (let i = 0; i < d.length; i++) d[i] *= Math.min(1, (d.length - i) / tail) / top;
  return b;
}
// strings nobody touches: they ring when something near them plays one of their notes
function halo(ctx, out, notes) {
  if (!halos.has(out)) halos.set(out, new Map());
  const mine = halos.get(out);
  const key = notes.map((h) => h.toFixed(0)).join();
  if (mine.has(key)) return mine.get(key);
  const c = ctx.createConvolver();
  const rate = ctx.sampleRate;
  const n = Math.ceil(rate * 3.4);
  const b = ctx.createBuffer(2, n, rate);
  for (const side of [0, 1]) {
    const d = b.getChannelData(side);
    const r = dice(31 + side * 17);
    for (const hz of notes)
      for (let k = 1; k <= 5; k++) {
        const turn = (2 * Math.PI * hz * k * (1 + (r() - 0.5) * 0.0012)) / rate;
        const [cs, sn] = [Math.cos(turn), Math.sin(turn)];
        const [loud, fade] = [(0.4 + r()) / k ** 1.1, Math.exp(-(1.5 + k * 0.7) / rate)];
        let [x, y, a] = [1, 0, loud];
        for (let i = 0; i < n; i++) {
          d[i] += y * a * Math.min(1, i / 900);
          a *= fade;
          const nx = x * cs - y * sn;
          y = x * sn + y * cs;
          x = nx;
        }
      }
  }
  c.buffer = b;
  c.connect(out);
  mine.set(key, c);
  return c;
}
const halos = new WeakMap();

// a bamboo flute: one breath that goes from note to note without letting go. A note that follows close on another slides there.
// from: a note it leans on first; sway: how far it trembles once it has settled, in cents; breath 0..1
export function flute(
  ctx,
  out,
  when,
  { hz = 587, len = 1, gain = 0.2, slide = 0.09, from = 0, sway = 16, breath = 0.35 } = {},
) {
  if (!flutes.has(out)) flutes.set(out, reed(ctx, out, when));
  const f = flutes.get(out);
  const bound = when - f.end < 0.06;
  for (const p of [f.level.gain, f.air.gain, f.sway.gain, f.note.frequency, f.near.frequency])
    p.cancelScheduledValues(when - 0.002);
  const to = (p, v, at, soon) => p.setTargetAtTime(v, at, soon);
  if (bound) {
    to(f.note.frequency, hz, when - 0.001, slide / 2.6);
    to(f.level.gain, gain * 0.8, when - 0.001, 0.03);
  } else {
    f.note.frequency.setValueAtTime(from || hz * 0.972, when);
    to(f.note.frequency, hz, when + (from ? 0.075 : 0), from ? 0.028 : 0.03);
    to(f.level.gain, gain * 0.86, when, 0.045);
  }
  to(f.near.frequency, hz, when, 0.03);
  // the breath leads, swells into the note and leaves it
  to(f.air.gain, breath * gain * (bound ? 1.3 : 2.6), when, 0.02);
  to(f.air.gain, breath * gain, when + 0.09, 0.08);
  if (len > 0.5) {
    to(f.level.gain, gain, when + len * 0.22, len * 0.14);
    to(f.level.gain, gain * 0.66, when + len * 0.62, len * 0.2);
  }
  to(f.sway.gain, 2, when, 0.04);
  if (len > 0.7) to(f.sway.gain, sway, when + 0.45, 0.35);
  to(f.level.gain, 0, when + len, 0.07);
  to(f.air.gain, 0, when + len, 0.09);
  f.end = when + len;
}
const flutes = new WeakMap();
function reed(ctx, out, when) {
  const level = ctx.createGain();
  const air = ctx.createGain();
  const sway = ctx.createGain();
  const note = ctx.createOscillator();
  level.gain.value = air.gain.value = sway.gain.value = 0;
  note.setPeriodicWave(
    ctx.createPeriodicWave(
      new Float32Array(9),
      new Float32Array([0, 1, 0.46, 0.3, 0.1, 0.075, 0.03, 0.022, 0.01]),
    ),
  );
  note.connect(filter(ctx, level, 'lowpass', 3400, 0.4));
  level.connect(out);
  const hush = (type, hz, q, loud) => {
    const g = ctx.createGain();
    g.gain.value = loud;
    g.connect(out);
    const f = filter(ctx, g, type, hz, q);
    air.connect(f);
    return f;
  };
  const near = hush('bandpass', 587, 9, 2.4); // the part of the breath the pipe catches
  hush('bandpass', 2900, 0.6, 0.34); // and the part that misses it
  const s = ctx.createBufferSource();
  s.buffer = hiss(ctx, 'pink');
  s.loop = true;
  s.connect(air);
  s.start(when);
  const lfo = ctx.createOscillator();
  lfo.frequency.value = 4.7;
  lfo.connect(sway).connect(note.detune);
  lfo.start(when);
  note.start(when);
  return { level, air, sway, note, near, end: -9 };
}
// lean on every flute that is playing: cents up or down, reached in about `slide` seconds
export function bend(ctx, out, when, { cents = 0, slide = 0.2 } = {}) {
  flutes.get(out)?.note.detune.setTargetAtTime(cents, when, slide / 3);
}

// low horns: the harder they blow the brighter they are
export function horn(
  ctx,
  out,
  when,
  { hz = 110, len = 2, gain = 0.16, attack = 0.22, release = 0.4, bright = 5 } = {},
) {
  const end = when + len + release;
  const g = env(ctx, out, when, {
    attack,
    hold: Math.max(0, len - attack),
    decay: release,
    gain,
    curve: 'line',
  });
  const f = filter(ctx, g, 'lowpass', hz * 1.4, 0.8);
  f.frequency.setValueAtTime(hz * 1.4, when);
  f.frequency.linearRampToValueAtTime(hz * bright, when + attack * 1.4);
  f.frequency.linearRampToValueAtTime(hz * bright * 0.6, when + len);
  f.frequency.linearRampToValueAtTime(hz, end);
  for (const c of [-7, 1, 6]) {
    const o = wave(ctx, f, when, end + 0.02, 'sawtooth', hz, c - 30);
    o.detune.setTargetAtTime(c, when, 0.05); // lips finding the note
  }
}

// a pair of hand drums. kind: 'ring' the small one struck and let go, a clear note; 'dry' the same one held down; 'deep' the big one, whose note rises as the heel of the hand presses
export function drum(ctx, out, when, { hz = 294, kind = 'ring', gain = 0.4 } = {}) {
  const tip = (cut, last, loud) =>
    noise(
      ctx,
      filter(
        ctx,
        env(ctx, out, when, { attack: 0.0008, decay: last, gain: gain * loud }),
        'bandpass',
        cut,
        0.8,
      ),
      when,
      when + last + 0.02,
    );
  if (kind === 'deep') {
    for (const [ratio, loud, last] of [
      [1, 1, 0.62],
      [1.92, 0.3, 0.24],
      [2.9, 0.14, 0.12],
    ]) {
      const o = wave(
        ctx,
        env(ctx, out, when, { attack: 0.002, decay: last, gain: gain * loud }),
        when,
        when + last + 0.02,
        'sine',
        hz * ratio * 1.5,
      );
      o.frequency.exponentialRampToValueAtTime(hz * ratio, when + 0.045);
      o.frequency.linearRampToValueAtTime(hz * ratio * 1.3, when + 0.34);
    }
    return tip(620, 0.04, 0.8);
  }
  const dry = kind === 'dry';
  const all = dry
    ? [
        [1.5, 0.5, 0.05],
        [2.44, 0.6, 0.045],
        [3.3, 0.4, 0.035],
      ]
    : [
        [1, 0.45, 0.6],
        [2, 0.75, 0.5],
        [3.01, 0.42, 0.34],
        [4.02, 0.18, 0.2],
        [5.05, 0.1, 0.12],
      ];
  for (const [ratio, loud, last] of all)
    wave(
      ctx,
      env(ctx, out, when, { attack: 0.001, decay: last, gain: gain * loud * 0.6 }),
      when,
      when + last + 0.02,
      'sine',
      hz * ratio,
    );
  tip(dry ? 1900 : 2900, dry ? 0.03 : 0.014, dry ? 1.1 : 0.7);
}

// people clapping: `hands` of them, nobody quite together, standing in a half circle
export function clap(ctx, out, when, { gain = 0.3, hands = 6, loose = 0.026 } = {}) {
  const r = dice(Math.round(when * 997));
  for (let i = 0; i < hands; i++) {
    const at = when + r() * loose;
    const last = 0.05 + r() * 0.07;
    const side = ctx.createStereoPanner();
    side.pan.value = (i / Math.max(1, hands - 1) - 0.5) * 1.5;
    side.connect(out);
    const e = env(ctx, side, at, {
      attack: 0.001,
      decay: last,
      gain: (gain * (0.6 + r() * 0.6)) / hands ** 0.55,
    });
    noise(ctx, filter(ctx, e, 'bandpass', 850 + r() * 1500, 1.5), at, at + last + 0.02);
  }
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
