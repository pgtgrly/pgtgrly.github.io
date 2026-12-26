/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// One tune, thirty-two bars, and ten machines to play it. It never stops at a turn: whoever comes in goes on from the bar the last one was in.
// The first machine has no music at all, only a beep for every hit. So there the ball plays the tune, one note a hit.
import { read, song } from './sound/score.js';
import { degree, hz } from './sound/theory.js';

/* ---- the players ---- */
// Instruments that the shared band has not got: the voices of old and less old sound chips. Same shape as sound/voices.js: (band, when, { hz, len, gain }).
const osc = (band, out, when, end, type, hz, cents = 0) => {
  const o = new OscillatorNode(band.ctx, { type, frequency: hz, detune: cents });
  o.connect(out);
  o.start(when);
  o.stop(end);
  return o;
};
const fade = (band, out, when, { attack = 0.003, hold = 0, decay = 0.2, gain = 0.2 }) => {
  const g = new GainNode(band.ctx, { gain: 0 });
  g.gain.setValueAtTime(0, when);
  g.gain.linearRampToValueAtTime(gain, when + attack);
  g.gain.setValueAtTime(gain, when + attack + hold);
  g.gain.setTargetAtTime(0, when + attack + hold, decay / 3.5);
  g.connect(out);
  return g;
};
const low = (band, out, hz, q = 0.7, type = 'lowpass') => {
  const f = new BiquadFilterNode(band.ctx, { type, frequency: hz, Q: q });
  f.connect(out);
  return f;
};

// what has been plugged in once for a loudspeaker stays plugged in
const plugs = new WeakMap();
const kept = (bus, name) => {
  if (!plugs.has(bus)) plugs.set(bus, {});
  return (plugs.get(bus)[name] ??= {});
};

// one tube, one speaker: a bare square wave
const beep = (band, when, { hz, len = 0.09, gain = 0.12 }) =>
  osc(
    band,
    fade(band, band.bus, when, { hold: len, decay: 0.012, gain }),
    when,
    when + len + 0.05,
    'square',
    hz,
  );

// a wave that wobbles on its own: the sound of a board full of loose parts
function warble(band, when, { hz, len = 0.2, gain = 0.12, to = 1 }) {
  const g = fade(band, low(band, band.bus, 3200), when, { hold: len * 0.6, decay: len * 0.5, gain });
  const o = osc(band, g, when, when + len * 1.6, 'triangle', hz);
  if (to !== 1) o.frequency.exponentialRampToValueAtTime(hz * to, when + len);
  osc(band, g, when, when + len * 1.6, 'square', hz * 1.003).detune.setValueAtTime(-6, when);
}

// three notes at once from a chip that has one voice left: it plays them in turn, very fast
function ripple(band, when, { notes, len, gain = 0.06, duty = 0.5, each = 0.028 }) {
  for (let t = 0, i = 0; t < len; t += each, i++)
    band.chip(when + t, { hz: notes[i % notes.length], len: each * 0.95, gain, duty });
}

// a bass string hit with a thumb, by four sine waves bending each other
function slap(band, when, { hz, len = 0.25, gain = 0.3 }) {
  const g = fade(band, band.bus, when, { hold: len * 0.3, decay: len, gain });
  const o = osc(band, g, when, when + len * 2 + 0.1, 'sine', hz);
  for (const [ratio, deep, last] of [
    [1, 3.2, 0.16],
    [3, 2.4, 0.05],
    [7, 1.6, 0.018],
  ]) {
    const m = new GainNode(band.ctx, { gain: 0 });
    m.gain.setValueAtTime(hz * ratio * deep, when);
    m.gain.setTargetAtTime(hz * 0.25, when, last);
    m.connect(o.frequency);
    osc(band, m, when, when + len * 2 + 0.1, 'sine', hz * ratio);
  }
}

// seven saws that disagree a little
function wide(band, when, { hz, len = 0.2, gain = 0.1, cut = 5200, decay = 0.12 }) {
  const f = low(band, fade(band, band.bus, when, { hold: len, decay, gain: gain / 3 }), cut * 0.4, 1.2);
  f.frequency.setValueAtTime(cut, when);
  f.frequency.exponentialRampToValueAtTime(cut * 0.45, when + len + decay);
  for (const c of [-24, -15, -7, 0, 8, 16, 23]) osc(band, f, when, when + len + decay * 2, 'sawtooth', hz, c);
}

// a drum in a very large hall that someone shut the door on
function gated(band, when, { gain = 0.3 }) {
  band.snare(when, { gain, len: 0.12, hz: 200 });
  const g = new GainNode(band.ctx, { gain: 0 });
  g.gain.setValueAtTime(gain * 0.5, when + 0.01);
  g.gain.setValueAtTime(gain * 0.42, when + 0.16);
  g.gain.linearRampToValueAtTime(0, when + 0.19);
  g.connect(band.bus);
  const b = Object.create(band);
  b.bus = g;
  b.brush(when, { gain: 1, len: 0.3, hz: 1500 });
}

// low strings through something that was turned up too far
function heavy(band, when, { hz, len = 0.18, gain = 0.2 }) {
  const mem = kept(band.bus, 'heavy');
  if (!mem.in) {
    const curve = Float32Array.from({ length: 257 }, (_, i) => Math.tanh(((i - 128) / 128) * 6));
    mem.in = new WaveShaperNode(band.ctx, { curve, oversample: '2x' });
    mem.in.connect(low(band, low(band, band.bus, 90, 0.8, 'highpass'), 2300, 0.9));
  }
  const g = fade(band, mem.in, when, { attack: 0.004, hold: len * 0.7, decay: 0.06, gain });
  for (const [r, c] of [
    [1, -5],
    [1, 6],
    [1.5, 0],
  ])
    osc(band, g, when, when + len + 0.12, 'sawtooth', hz * r, c);
}

// the same band, kept in very little memory: few steps from loud to quiet, and nothing high
function small(band) {
  const mem = kept(band.bus, 'small');
  if (!mem.band) {
    const steps = 26;
    const curve = Float32Array.from(
      { length: 2049 },
      (_, i) => Math.round(((i - 1024) / 1024) * steps) / steps,
    );
    const shape = new WaveShaperNode(band.ctx, { curve });
    shape.connect(low(band, band.bus, 4800, 0.5));
    mem.band = Object.create(band);
    mem.band.bus = shape;
    mem.band.memory = {};
  }
  return mem.band;
}

/* ---- the tune ---- */
const ROOT = 'D4';
const MODE = 'mixolydian';
const TUNE = `0 . 4 . 7 - 6 4 | 5 - 4 2 - . 0 2 | 3 - 3 5 - 6 8 - | 7 - 5 - 3 - . 5
  0 . 4 . 7 - 6 4 | 5 - 4 2 - . 4 7 | 8 - 6 8 - 10 8 6 | 8 - - 6# - 4 - .
  7 - 7 5 - 7 10 - | 9 - 7 - 4 - - . | 8 - 8 6 - 8 10 - | 10 - 9 7 5 - - .
  9 - 9 7 - 5 7 9 | 10 - 9 10 12 - 10 - | 11 - 10 8 - 6# 8 - | 4 - 5 - 6# - 8 -
  9 - . 7 9 - 7 5 | 8 - . 6 8 - 10 8 | 7 - 4 - 2 - 4 - | 7 - - - . . 4 5
  9 - . 7 9 - 11 9 | 10 - . 8 10 - 8 6 | 7 - 5 - 3 - 5 7 | 8 - - 6# - 4 - .
  0 . 4 . 7 - 6 4 | 5 - 4 2 - . 0 2 | 3 - 3 5 - 6 8 - | 7 - 5 - 3 - . 5
  7 - 7 8 - 7 5 - | 6# - 6# 8 - 4 6# 8 | 9 - 7 - 4 - 7 - | 7 - - - - . . .`;
const CHORDS = '0 0 6 3 | 0 0 6 4+ | 3 0 6 3 | 5 3 4+ 4+ | 5 6 0 0 | 5 6 3 4+ | 0 0 6 3 | 3 4+ 0 0';
const EIGHTH = 60 / 132 / 2;

// the notes one after another, for the ball
const NOTES = read(TUNE)
  .filter(Boolean)
  .map((n) => hz(degree(ROOT, MODE, Number(n.mark)) + n.bend));

/* ---- who plays, by age: 1 lines … 9 now ---- */
const [LINES, FEW, TILES, LAYERS, CORNERS, GLOSS, BROWN, FIELDS, NOW] = [1, 2, 3, 4, 5, 6, 7, 8, 9];
const ALL = 10; // everybody, a bar each
const plays = (age, play) => (band, when, n) => {
  // when the ten of them stand side by side, the tune goes round from bar to bar
  if (band.mood === ALL && Math.floor(n.step / 8) % 9 !== age - 1) return;
  play(band, when, n);
};
const parts = [];
const part = (age, how, play) => parts.push({ ...how, in: [age, ALL], play: plays(age, play) });
const leads = [];
const tune = (age, play) => (leads[age] = play);
parts.push({
  tune: TUNE,
  in: [1, 2, 3, 4, 5, 6, 7, 8, 9, ALL],
  play: (band, when, n) =>
    leads[band.mood === ALL ? 1 + (Math.floor(n.step / 8) % 9) : band.mood](band, when, n),
});

// a beam: one thin voice, and a heartbeat under it
tune(LINES, (b, t, n) => warble(b, t, { hz: n.hz, len: n.len * 0.8, gain: 0.13 }));
part(LINES, { bass: 'x . . . 4 . . .', root: 'D2' }, (b, t, n) =>
  warble(b, t, { hz: n.hz * 1.6, len: 0.13, gain: 0.3, to: 0.55 }),
);

// three squares, and a click: the chord is one voice running up and down it
tune(FEW, (b, t, n) => b.chip(t, { hz: n.hz, len: n.len * 0.8, gain: 0.145, duty: 0.5 }));
part(FEW, { hold: 'x - - - x - - -', near: 'D4', size: 3 }, (b, t, n) =>
  ripple(b, t, { notes: n.notes, len: n.len * 0.8, gain: 0.07 }),
);
part(FEW, { bass: 'x . x . x . 4 .' }, (b, t, n) =>
  b.chip(t, { hz: n.hz, len: 0.14, gain: 0.19, duty: 0.5 }),
);
part(FEW, { hits: 'x . o . x . o o' }, (b, t, n) => b.hat(t, { gain: 0.07 * n.loud, cut: 3000 }));

// two pulses, a triangle and some hiss
tune(TILES, (b, t, n) => {
  b.chip(t, { hz: n.hz, len: n.len * 0.85, gain: 0.1, duty: 0.25 });
  b.pan(0.5).chip(t + EIGHTH * 0.75, { hz: n.hz, len: n.len * 0.6, gain: 0.028, duty: 0.125 });
});
part(TILES, { hand: '0 1 2 3 2 1 2 1', near: 'A3', pan: -0.4 }, (b, t, n) =>
  b.chip(t, { hz: n.hz, len: n.len * 0.55, gain: 0.05, duty: 0.125 }),
);
part(TILES, { bass: 'x . x x . x 4 .' }, (b, t, n) =>
  b.bass(t, { hz: n.hz, len: n.len * 1.1, gain: 0.42, cut: 900 }),
);
part(TILES, { hits: 'X . . x X . x .' }, (b, t, n) => b.kick(t, { hz: 70, gain: 0.3 * n.loud, len: 0.09 }));
part(TILES, { hits: '. . X . . . X o' }, (b, t, n) =>
  b.snare(t, { gain: 0.17 * n.loud, len: 0.09, hz: 300, cut: 2600 }),
);
part(TILES, { hits: 'o x o x' }, (b, t, n) => b.hat(t, { gain: 0.05 * n.loud, len: 0.03 }));

// bells and a thumbed bass, with an echo that was the pride of the machine
tune(LAYERS, (b, t, n) => {
  b.struck(t, { hz: n.hz * 2, len: 0.7 + n.len, gain: 0.17, kind: 'musicbox' });
  b.keys(t, { hz: n.hz, len: n.len + 0.25, gain: 0.13, bite: 2.4, ratio: 2 });
  for (const [i, side] of [-0.6, 0.6, -0.4].entries())
    b.pan(side).keys(t + EIGHTH * 1.5 * (i + 1), {
      hz: n.hz,
      len: 0.25,
      gain: 0.045 / (i + 1),
      bite: 2,
      ratio: 2,
    });
});
part(LAYERS, { hold: 'x - - - - - - -', near: 'F#4', size: 3 }, (b, t, n) =>
  n.notes.forEach((f) =>
    b.pad(t, { hz: f, len: n.len * 0.8, gain: 0.032, attack: 0.09, release: 0.3, cut: 2200, spread: 6 }),
  ),
);
part(LAYERS, { bass: 'x . x 7 . x 4 6' }, (b, t, n) => slap(b, t, { hz: n.hz, len: 0.16, gain: 0.34 }));
part(LAYERS, { hits: 'X . . x X . . .' }, (b, t, n) => b.kick(t, { gain: 0.5 * n.loud }));
part(LAYERS, { hits: '. . X . . . X .' }, (b, t, n) => gated(b, t, { gain: 0.26 * n.loud }));
part(LAYERS, { hits: 'x o x o x o x x' }, (b, t, n) => b.hat(t, { gain: 0.06 * n.loud }));

// a real band, squeezed until it fits
tune(CORNERS, (b, t, n) => {
  small(b).pluck(t, { hz: n.hz, len: 1.2, gain: 0.34, bright: 0.8 });
  small(b).blown(t, { hz: n.hz * 2, len: n.len * 0.8, gain: 0.1, breath: 0.3 });
});
part(CORNERS, { hand: '0 2 1 2 3 2 1 2', near: 'D4' }, (b, t, n) =>
  small(b).keys(t, { hz: n.hz, len: 0.35, gain: 0.12, bite: 1.2 }),
);
part(CORNERS, { bass: 'x - . x - . 4 -' }, (b, t, n) =>
  small(b).bass(t, { hz: n.hz, len: n.len, gain: 0.43 }),
);
part(CORNERS, { hits: 'X . o x . X . o' }, (b, t, n) => small(b).kick(t, { gain: 0.45 * n.loud }));
part(CORNERS, { hits: '. . X . o . X o' }, (b, t, n) => small(b).snare(t, { gain: 0.3 * n.loud, len: 0.13 }));
part(CORNERS, { hits: 'x x x x' }, (b, t, n) =>
  small(b).brush(t, { gain: 0.09 * n.loud, len: 0.06, hz: 5000 }),
);

// louder than it needs to be
tune(GLOSS, (b, t, n) => wide(b, t, { hz: n.hz, len: n.len * 0.75, gain: 0.17 }));
part(GLOSS, { hand: '0 1 2 3 0 1 2 3', near: 'D5', pan: 0.35 }, (b, t, n) =>
  wide(b, t, { hz: n.hz, len: 0.04, gain: 0.05, cut: 3800, decay: 0.08 }),
);
part(GLOSS, { bass: '. x . x . x . x' }, (b, t, n) =>
  wide(b, t, { hz: n.hz, len: 0.1, gain: 0.26, cut: 700 }),
);
part(GLOSS, { hits: 'X . X . X . X .' }, (b, t, n) => b.kick(t, { gain: 0.62 * n.loud, hz: 50 }));
part(GLOSS, { hits: '. . X . . . X .' }, (b, t, n) => b.clap(t, { gain: 0.2 * n.loud }));
part(GLOSS, { hits: '. x . x' }, (b, t, n) => b.hat(t, { gain: 0.11 * n.loud, len: 0.09 }));

// low, slow and very serious, in half time
tune(BROWN, (b, t, n) => b.horn(t, { hz: n.hz / 2, len: n.len * 1.1, gain: 0.13 }));
part(BROWN, { bass: 'x x . x x . x .', root: 'D2' }, (b, t, n) =>
  heavy(b, t, { hz: n.hz, len: n.len * 0.75, gain: 0.052 }),
);
part(BROWN, { hold: 'x - - - - - - -', near: 'D3', size: 3 }, (b, t, n) =>
  n.notes.forEach((f) =>
    b.pad(t, { hz: f, len: n.len * 0.7, gain: 0.035, attack: 0.2, release: 0.6, cut: 700 }),
  ),
);
part(BROWN, { hits: 'X . . o x . . . | X . . . x . o x' }, (b, t, n) =>
  b.boom(t, { gain: 0.24 * n.loud, len: 0.7, hz: 46 }),
);
part(BROWN, { hits: '. . . . X . . .' }, (b, t, n) =>
  b.snare(t, { gain: 0.27 * n.loud, len: 0.3, hz: 140, cut: 900 }),
);

// hardly anything: a piano a long way off, and the wind
tune(FIELDS, (b, t, n) => b.keys(t, { hz: n.hz * 2, len: 2.4, gain: 0.22 * n.loud, bite: 0.5 }));
part(FIELDS, { hand: '0 . . 2 . . 4 .', near: 'D3', loose: 0.03 }, (b, t, n) =>
  b.keys(t, { hz: n.hz, len: 3, gain: 0.18, bite: 0.4 }),
);
part(FIELDS, { hold: 'x - - - - - - -', near: 'A3', size: 4 }, (b, t, n) =>
  n.notes.forEach((f) => b.pad(t, { hz: f, len: n.len, gain: 0.034, attack: 1.1, release: 1.6, cut: 1100 })),
);

// five people in a room
tune(NOW, (b, t, n) =>
  b.string(t, { hz: n.hz * 2, len: n.len * 1.15, gain: 0.17, buzz: 0.15, bright: 0.45, shake: 14 }),
);
part(NOW, { hand: '0 1 2 1 3 1 2 1', near: 'D4', pan: -0.45, loose: 0.018 }, (b, t, n) =>
  b.pluck(t, { hz: n.hz, len: 1.4, gain: 0.26 * n.loud, bright: 0.55 }),
);
part(NOW, { hold: 'x - - . x - - -', near: 'A3', size: 3, pan: 0.4, loose: 0.014 }, (b, t, n) =>
  n.notes.forEach((f, i) => b.keys(t + i * 0.011, { hz: f, len: 1.1, gain: 0.085, bite: 0.6 })),
);
part(NOW, { bass: 'x - . x 4 - 7 .', loose: 0.01 }, (b, t, n) =>
  b.pluck(t, { hz: n.hz, len: 1.5, gain: 0.6, bright: 0.18 }),
);
part(NOW, { hits: 'X . . o X . o .', loose: 0.01 }, (b, t, n) => b.kick(t, { gain: 0.46 * n.loud, hz: 52 }));
part(NOW, { hits: '. o X o . o X x', loose: 0.012 }, (b, t, n) =>
  b.brush(t, { gain: 0.2 * n.loud, len: 0.2 }),
);
part(NOW, { hits: 'x o x o', loose: 0.008 }, (b, t, n) => b.hat(t, { gain: 0.05 * n.loud, len: 0.06 }));

/* ---- noises: what a ball on a bat sounds like, by age ---- */
let next = 0;
const HIT = [
  (b, t) => beep(b, t, { hz: NOTES[next++ % NOTES.length], len: 0.1, gain: 0.17 }),
  (b, t) => warble(b, t, { hz: 880, len: 0.09, gain: 0.2, to: 0.5 }),
  (b, t) => b.chip(t, { hz: 660, len: 0.05, gain: 0.16, duty: 0.5, slide: 1.5 }),
  (b, t) => b.chip(t, { hz: 520, len: 0.08, gain: 0.17, duty: 0.25, slide: 1.9 }),
  (b, t) => (
    b.keys(t, { hz: 392, len: 0.16, gain: 0.3, bite: 5, ratio: 3.4 }),
    b.tap(t, { what: 'wood', gain: 0.35 })
  ),
  (b, t) => small(b).tap(t, { what: 'wood', gain: 0.8, size: 1.2 }),
  (b, t) => (
    b.tap(t, { what: 'metal', gain: 0.28 }),
    b.whoosh(t, { len: 0.2, gain: 0.12, from: 900, to: 4000 })
  ),
  (b, t) => (b.tap(t, { what: 'metal', gain: 0.36, size: 2 }), b.kick(t, { hz: 60, gain: 0.35, len: 0.12 })),
  (b, t) => b.tap(t, { what: 'wood', gain: 0.5, size: 1.4, hard: 0.35 }),
  (b, t) => (
    b.tap(t, { what: 'wood', gain: 0.5, size: 1.3, hard: 0.4 }),
    b.kick(t, { hz: 95, gain: 0.16, len: 0.07 })
  ),
];
const machine = (b) => (b.mood === ALL ? 9 : b.mood > ALL ? 0 : b.mood);
const old = (b) => machine(b) < 4;
export const plan = {
  room: { size: 1.5, wet: 0.14 },
  bright: 3,
  musicLevel: 0.5,
  places: { wind: { what: 'wind', gain: 0.07 } },
  moved: ({ wind }, at, now) => wind.level(at === FIELDS ? 1 : at === NOW ? 0.25 : 0, now),
  music: song({ bpm: 132, steps: 8, bar: 8, root: ROOT, mode: MODE, chords: CHORDS, parts }),
  effects: {
    hit: (b, t) => HIT[machine(b)](b, t),
    bounce: (b, t) =>
      machine(b) === 0
        ? beep(b, t, { hz: NOTES[next++ % NOTES.length] / 2, len: 0.07, gain: 0.12 })
        : old(b)
          ? b.chip(t, { hz: 262, len: 0.05, gain: 0.1, duty: 0.5 })
          : b.tap(t, { what: 'wood', gain: 0.22, size: 1.8 }),
    miss: (b, t) =>
      machine(b) === 0
        ? beep(b, t, { hz: 98, len: 0.42, gain: 0.16 })
        : old(b)
          ? b.chip(t, { hz: 330, len: 0.45, gain: 0.13, duty: 0.5, slide: 0.25 })
          : b.whoosh(t, { len: 0.5, gain: 0.2, from: 1800, to: 300 }),
    bark: (b, t) =>
      old(b)
        ? [0, 0.11].forEach((w) => b.chip(t + w, { hz: 420, len: 0.07, gain: 0.15, duty: 0.25, slide: 1.7 }))
        : [0, 0.16].forEach((w) =>
            b.blown(t + w, {
              hz: 520,
              from: 300,
              len: 0.05,
              gain: 0.34,
              attack: 0.008,
              release: 0.07,
              shape: 'sawtooth',
              breath: 0.5,
              cut: 1900,
            }),
          ),
    drop: (b, t) =>
      old(b)
        ? b.chip(t, { hz: 784, len: 0.12, gain: 0.12, duty: 0.25, slide: 1.33 })
        : b.tap(t, { what: 'wood', gain: 0.3, size: 1.1 }),
    // the ring: everything the new machine has, swept open
    turn: (b, t) => {
      b.whoosh(t, { len: 1.1, gain: 0.16, from: 180, to: 5200, q: 0.8 });
      [0, 2, 4, 7, 9].forEach((d, i) =>
        b.chip(t + i * 0.07, { hz: hz(degree(ROOT, MODE, d)), len: 0.09, gain: 0.05, duty: 0.25 }),
      );
    },
    fuse: (b, t) => b.brush(t, { gain: 0.16, len: 0.6, hz: 6000 }),
    bang: (b, t) => (
      b.duck(t, 0.15, 1),
      b.boom(t, { gain: 0.9, len: 1.2 }),
      gated(b, t, { gain: 0.3 }),
      b.chip(t, { hz: 200, len: 0.6, gain: 0.14, duty: 0.5, slide: 0.12 })
    ),
    app: (b, t) => (
      b.tap(t, { what: 'plastic', gain: 0.24 }),
      b.tap(t + 0.16, { what: 'plastic', gain: 0.28, size: 1.4 })
    ),
    over: (b, t) => beep(b, t, { hz: 1320, len: 0.03, gain: 0.05 }),
  },
};
