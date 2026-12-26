/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// A hot little band of about 1933, four in a bar, heard through the small horn of a picture palace. At a stop only some of them
// play, and the rest tap their feet; when the street sets off, everybody is in. What people do in the film lands on notes of the
// same scale.
import { song } from './sound/score.js';
import { hz } from './sound/theory.js';

const [NAME, JOB, TALKS, CLOCK, PALACE, NEWS, END] = [0, 1, 2, 3, 4, 5, 6];
const GOING = [0.5, 1.5, 2.5, 3.5, 4.5, 5.5, 6.5]; // the street is on its way
const at = (...stops) => [...GOING, ...stops];

// everything after this node goes through it too
const through = (band, node) => {
  node.connect(band.bus);
  const b = Object.create(band);
  b.bus = node;
  return b;
};
// the horn: no real bass in it, and no air
const horns = new WeakMap();
const horn = (band) => {
  if (!horns.has(band.bus)) {
    const { ctx } = band,
      low = new BiquadFilterNode(ctx, { type: 'highpass', frequency: 135, Q: 0.6 }),
      high = new BiquadFilterNode(ctx, { type: 'lowpass', frequency: 4600, Q: 0.7 }),
      box = new BiquadFilterNode(ctx, { type: 'peaking', frequency: 1150, Q: 0.8, gain: 4 });
    low.connect(box).connect(high).connect(band.bus);
    const b = Object.create(band);
    b.bus = low;
    horns.set(band.bus, b);
  }
  return horns.get(band.bus);
};
const heard = (play) => (band, when, n) => play(horn(band), when, n);

/* ---- the players ---- */
// a trumpet with a hand over it: wah
function trumpet(band, when, { note, len, loud = 1, from = 0.94, open = 1 }) {
  const f = new BiquadFilterNode(band.ctx, { type: 'bandpass', frequency: 520, Q: 1.5 });
  f.frequency.setValueAtTime(520, when);
  f.frequency.exponentialRampToValueAtTime(700 + 1300 * open, when + Math.min(0.13, len * 0.6));
  f.frequency.exponentialRampToValueAtTime(760, when + len + 0.05);
  through(band, f).blown(when, {
    hz: note,
    from: note * from,
    len: Math.max(0.06, len * 0.82),
    attack: 0.014,
    release: 0.05,
    gain: 0.52 * loud,
    shape: 'sawtooth',
    cut: 5200,
    breath: 0.03,
    vibrato: len > 0.3 ? 34 : 0,
  });
}
const clarinet = (band, when, { note, len, loud = 1, from = 0 }) =>
  band.blown(when, {
    hz: note,
    from,
    len: Math.max(0.05, len * 0.86),
    attack: 0.012,
    release: 0.05,
    gain: 0.15 * loud,
    shape: 'square',
    cut: 2300,
    breath: 0.07,
    vibrato: len > 0.3 ? 26 : 0,
  });
// a trombone never quite knows where a note begins
function trombone(band, when, { note, len, loud = 1, from = 0.72, to = 1 }) {
  const { ctx } = band,
    g = ctx.createGain(),
    f = new BiquadFilterNode(ctx, { type: 'lowpass', frequency: 1050, Q: 0.8 }),
    o = new OscillatorNode(ctx, { type: 'sawtooth', frequency: note * from }),
    end = when + len;
  o.frequency.setValueAtTime(note * from, when);
  o.frequency.exponentialRampToValueAtTime(note, when + Math.min(0.2, len * 0.55));
  if (to !== 1) o.frequency.exponentialRampToValueAtTime(note * to, end);
  g.gain.setValueAtTime(0.0001, when);
  g.gain.linearRampToValueAtTime(0.2 * loud, when + 0.04);
  g.gain.setValueAtTime(0.2 * loud, end - 0.06);
  g.gain.linearRampToValueAtTime(0.0001, end + 0.05);
  o.connect(f).connect(g).connect(band.bus);
  o.start(when);
  o.stop(end + 0.08);
}
const PIANO = [
  [1, 1, 1],
  [2, 0.5, 0.7],
  [3, 0.24, 0.5],
  [4.02, 0.14, 0.35],
  [5.04, 0.08, 0.25],
];
const piano = (band, when, { note, len = 0.4, loud = 1 }) =>
  band.struck(when, { hz: note, kind: PIANO, len: 0.25 + len, gain: 0.3 * loud, attack: 0.002 });
function slap(band, when, { note, len, loud = 1, click = 0.12 }) {
  band.pluck(when, { hz: note, len: len + 0.12, gain: 0.62 * loud, bright: 0.45 });
  if (click) band.tap(when + 0.006, { what: 'wood', size: 1.5, gain: click * loud });
}
const wash = (band, when, loud) => {
  band.brush(when, { gain: 0.15 * loud, len: 0.05, hz: 2700 });
  if (loud > 0.6) band.tap(when, { what: 'metal', size: 0.8, gain: 0.04 * loud });
};

// the microphone, once he has forgotten that he was nervous: no words, only doo and wah
function voice(band, when, n) {
  const f = new BiquadFilterNode(band.ctx, { type: 'bandpass', frequency: 420, Q: 2.2 }),
    doo = n.step % 4;
  f.frequency.setValueAtTime(doo ? 420 : 900, when);
  f.frequency.exponentialRampToValueAtTime(doo ? 1050 : 480, when + Math.min(0.16, n.len));
  through(band, f).blown(when, {
    hz: n.hz,
    from: n.hz * 0.9,
    len: n.len * 0.85,
    attack: 0.02,
    release: 0.06,
    gain: 0.46 * n.loud,
    shape: 'sawtooth',
    cut: 3000,
    breath: 0.05,
    vibrato: 44,
  });
}
const wah = (band, when, n) =>
  trumpet(band, when, { note: n.hz, len: n.len, loud: n.loud, open: n.step % 3 ? 1 : 0.6 });
const tiptoe = (band, when, n) =>
  band.pluck(when, { hz: n.hz, len: 0.28, gain: 0.38 * n.loud, bright: 0.35 });
const LEADS = {
  [JOB]: tiptoe,
  [TALKS]: voice,
  // the pianist of the palace has both hands free
  [PALACE]: (band, when, n) =>
    [2, 1].forEach((up, i) => piano(band, when, { note: n.hz * up, len: n.len, loud: i ? 0.55 : 0.9 })),
  [END](band, when, n) {
    tiptoe(band, when, n);
    piano(band, when, { note: n.hz * 2, len: 0.2, loud: 0.26 });
  },
};

/* ---- the tune: a riff that is asked twice, a middle that belongs to the clarinet, and home again ---- */
const REST = '. . . . . . . . | ';
const CHORDS = `0 0 5+ 5+ | 1+ 4 0 4 | 0 0 5+ 5+ | 1+ 4 0 0 |
                2+ 2+ 5+ 5+ | 1+ 1+ 4 4 | 0 0 3 3- | 0 5+ 1+ 4 | 0 5+ 1+ 4`;
const LEAD = `. . 4 5 . 4 2 . | 0 - . 2 . 0 . . | . . 4 5 . 4 2 . | 0# - . 2 . 4 . . |
              5 - 5 . 3# - 5 . | 4 - 3 . 1 - -1 . | 0 - - - - - . . | . . . . . . . . |
              . . 4 5 . 4 2 . | 0 - . 2 . 4 . . | . . 4 5 . 7# 5 . | 4 - . 2 . 0# . . |
              1 - 3# . 5 - 7 . | 6 - 4 . 3 - 1 . | 0 - - - - - . . | . . . . . . . . |
              ${REST.repeat(8)}
              . . 4 5 . 4 2 . | 0 - . 2 . 4 . 7 | 7 - 5 . 3 - 5 . | 7 - 5b . 3 - 5b . |
              4 - 2 . 4 - 7 . | 7# - 5 . 4 - 2 . | 1 - 3# . 5 - 4 . | 3 - 1 . 4 - 2 . |
              0 . . . 4 . 5 . | 5 - 3# . 0# . . . | 1 . . . 5 . 3# . | 4 - 6 . 8 . . .`;
const ANSWER = `${REST.repeat(6)} . . . . . 2 4 5 | 6 4 3 1 . -1 . . |
                ${REST.repeat(6)} . . . . 0 2 4 7 | 9 7 4 2 0 - . . |
                2 4# 6 . 8 - 6 . | 4# - 2 . . . 4# . | 5 7# 9 . 11 - 9 . | 7# - 5 . . . 7# . |
                8 . 5 . 3# . 1 . | 3# 5 7 8 . 7 . 5 | 4 6 8 . 10 - 8 . | 10 8 6 4 3 1 -1 . |
                ${REST.repeat(8)} . . 0 2 . . . . | . . . . . 0# 2 3# | . . 1 3# . . . . | . . . . . 6 4 1`;
const SLIDE = `. . . . . . . . | . . . . . . 0 - | ${REST.repeat(5)} . . 4 - - - 3 - |
               ${REST.repeat(7)} . . 0 - 2 - 4 - |
               ${REST.repeat(6)} 4 - - - 3 - - - | 1 - - - -1 - - - |
               0 - - - - - . . | 2 - - - - - . . | 3 - - - - - . . | 5b - - - - - . . |
               ${REST.repeat(3)} 4 - 3 - 1 - . . |
               ${REST.repeat(3)} . . . . 4 - 1 -`;
const STRIDE =
  'x . . . 4 . . . | '.repeat(16) +
  'x . 2 . 4 . 5 . | '.repeat(8) +
  'x . . . 4 . . . | '.repeat(8) +
  'x . . . . . . . | '.repeat(3) +
  'x . 2 . 4 . 2 .';

const parts = [
  // the tune, and whoever has it here
  {
    tune: LEAD,
    root: 'F4',
    pan: 0.12,
    loose: 0.012,
    play: (band, when, n) => (LEADS[n.mood] ?? wah)(band, when, n),
  },
  {
    tune: ANSWER,
    root: 'F4',
    in: at(NAME, JOB, TALKS, PALACE, END),
    pan: -0.32,
    loose: 0.014,
    play: (band, when, n) =>
      clarinet(band, when, {
        note: n.hz,
        len: n.len,
        loud: n.loud * (n.mood === END ? 0.6 : 1),
        from: n.step % 5 ? 0 : n.hz * 0.9,
      }),
  },
  {
    tune: SLIDE,
    root: 'F3',
    in: at(CLOCK, NEWS),
    pan: 0.36,
    play: (band, when, n) => trombone(band, when, { note: n.hz, len: n.len, loud: 0.62 * n.loud }),
  },
  // the piano: the left hand strides, the right one falls in between
  {
    hold: '. . x . . . x . | . . x . . . x o',
    near: 'Bb3',
    size: 4,
    in: at(NAME, JOB, TALKS, PALACE, NEWS, END),
    loose: 0.01,
    pan: -0.14,
    loud: (m) => ({ [JOB]: 0.55, [END]: 0.6 })[m] ?? 1,
    play: (band, when, n) =>
      n.notes.forEach((h) => piano(band, when, { note: h, len: 0.06, loud: 0.34 * n.loud })),
  },
  {
    bass: STRIDE,
    root: 'F2',
    loose: 0.008,
    loud: (m) => ({ [JOB]: 0.8, [END]: 0.7 })[m] ?? 1,
    play: (band, when, n) =>
      slap(band, when, {
        note: n.hz < 98 ? n.hz * 2 : n.hz,
        len: 0.2,
        loud: n.loud,
        click: n.mood === JOB || n.mood === END ? 0 : 0.12,
      }),
  },
  {
    hits: 'x . x o x . x o | x . x o x o X o',
    in: at(NAME, TALKS, NEWS),
    pan: 0.24,
    loose: 0.006,
    play: (band, when, n) => wash(band, when, n.loud),
  },
  // on tiptoe through the post office
  {
    hits: 'x . . . x . . . | x . . . x . o o',
    in: [JOB],
    pan: 0.3,
    play: (band, when, n) =>
      band.tap(when, { what: 'wood', size: 0.7 + 0.12 * (n.step % 3), gain: 0.2 * n.loud }),
  },
  // in the square everything runs like clockwork
  {
    hits: 'X . x . X . x . | X . x . X o x o',
    in: [CLOCK],
    pan: -0.2,
    play: (band, when, n) =>
      band.tap(when, { what: 'wood', size: n.step % 4 ? 0.75 : 1.05, gain: 0.32 * n.loud }),
  },
  // the reel of the projector
  {
    hits: 'o o x o',
    in: [PALACE],
    pan: -0.35,
    play: (band, when, n) => band.tap(when, { what: 'plastic', size: 0.6, gain: 0.07 * n.loud }),
  },
  // old film: dust in the light, dust in the groove
  {
    hits: 'x x x x',
    play(band, when, n) {
      if (band.dice() < 0.34)
        band.tap(when + band.dice() * n.len, {
          what: 'paper',
          size: 0.4 + band.dice(),
          gain: 0.02 + 0.03 * band.dice(),
        });
    },
  },
];

/* ---- what they do ---- */
// the nearest note of the scale of five tones on F, so that nobody ever hits a wrong one
const tuned = (note, pitch = 1) => {
  const k = Math.round(12 * Math.log2((hz(note) * pitch) / hz('F2'))),
    on = [0, 0, 2, 2, 4, 4, 7, 7, 7, 9, 9, 12][((k % 12) + 12) % 12];
  return hz('F2') * 2 ** (Math.floor(k / 12) + on / 12);
};
const block = (band, when, o, size) =>
  band.tap(when, { what: 'wood', size: size / o.pitch, gain: 0.3 * o.gain });
const laugh = (band, when, o, from, n = 6) => {
  for (let i = 0; i < n; i++)
    clarinet(band, when + i * 0.095, {
      note: tuned(from, o.pitch * 2 ** (-i / 8)),
      len: 0.07,
      loud: 1.4 * o.gain,
      from: tuned(from, o.pitch) * 1.12,
    });
};
const effects = {
  foot: (band, when, o) => block(band, when, o, 1.3),
  paw: (band, when, o) => block(band, when, { ...o, gain: o.gain * 0.6 }, 0.62),
  // an eye opens
  blink: (band, when, o) =>
    band.pluck(when, { hz: tuned('C5', o.pitch), len: 0.35, gain: 0.5 * o.gain, bright: 0.7 }),
  hop: (band, when, o) =>
    clarinet(band, when, {
      note: tuned('F5', o.pitch),
      from: tuned('F4', o.pitch),
      len: 0.16,
      loud: 1.5 * o.gain,
    }),
  land(band, when, o) {
    band.tap(when, { what: 'skin', size: 1.7 / o.pitch, gain: 0.5 * o.gain });
    slap(band, when, { note: tuned('F3', o.pitch), len: 0.16, loud: 0.8 * o.gain });
  },
  kick(band, when, o) {
    for (let i = 0; i < 7; i++) wash(band, when + i * 0.055, 0.7 * o.gain * (0.5 + i / 9));
    trumpet(band, when + 0.4, { note: hz('F5'), len: 0.4, loud: 0.9 * o.gain, from: 0.8 });
  },
  // the magnifying glass has it
  found: (band, when, o) =>
    ['A4', 'C5', 'F5'].forEach((n, i) =>
      trumpet(band, when + i * 0.085, {
        note: hz(n),
        len: i === 2 ? 0.34 : 0.07,
        loud: 0.8 * o.gain,
        from: 0.97,
      }),
    ),
  catch(band, when, o) {
    band.tap(when, { what: 'paper', size: 1.3, gain: 0.35 * o.gain });
    slap(band, when, { note: hz('F3'), len: 0.2, loud: 0.8 * o.gain });
  },
  gulp(band, when, o) {
    band.drip(when, { hz: 300, gain: 0.3 * o.gain, len: 0.14 });
    trombone(band, when + 0.1, { note: hz('F3'), from: 1.5, to: 0.8, len: 0.34, loud: 0.8 * o.gain });
  },
  blind(band, when, o) {
    for (let i = 0; i < 11; i++)
      band.tap(when + 0.028 * i, { what: 'wood', size: 1 - 0.04 * i, gain: 0.13 * o.gain });
    band.tap(when + 0.34, { what: 'cloth', size: 1.5, gain: 0.45 * o.gain });
  },
  throw: (band, when, o) =>
    trombone(band, when, { note: hz('F4'), from: 0.6, to: 0.42, len: 0.55, loud: 0.8 * o.gain }),
  squirt(band, when, o) {
    band.whoosh(when, { len: 0.6, gain: 0.55 * o.gain, from: 900, to: 2900, q: 0.7 });
    clarinet(band, when, { note: hz('C6'), from: hz('C5'), len: 0.12, loud: 0.8 * o.gain });
  },
  laugh: (band, when, o) => laugh(band, when, { ...o, pitch: o.pitch * 0.5 }, 'A5', 7),
  sneeze(band, when, o) {
    clarinet(band, when, { note: hz('F5'), from: hz('A4'), len: 0.34, loud: 1.1 * o.gain });
    band.whoosh(when + 0.42, { len: 0.2, gain: 0.7 * o.gain, from: 3400, to: 900, q: 0.6 });
    trombone(band, when + 0.44, { note: hz('C3'), from: 1.6, len: 0.3, loud: o.gain });
  },
  head: (band, when, o) =>
    band.struck(when, { hz: tuned('F4', o.pitch), kind: 'marimba', len: 0.3, gain: 0.55 * o.gain }),
  stick(band, when, o) {
    band.tap(when, { what: 'plastic', size: 0.9, gain: 0.24 * o.gain });
    band.struck(when, { hz: tuned('F5', o.pitch), kind: 'musicbox', len: 0.5, gain: 0.34 * o.gain });
  },
  pop: (band, when, o) => band.drip(when, { hz: 520 * o.pitch, gain: 0.42 * o.gain, len: 0.08 }),
  ring: (band, when, o) => band.struck(when, { hz: hz('F5'), kind: 'glass', len: 0.22, gain: 0.3 * o.gain }),
  tick: (band, when, o) => band.tap(when, { what: 'wood', size: 1 / o.pitch, gain: 0.34 * o.gain }),
  iris(band, when, o) {
    trombone(band, when, { note: hz('F4'), from: 1.3, to: 0.5, len: 0.46, loud: 0.8 * o.gain });
    band.brush(when, { gain: 0.14 * o.gain, len: 0.4, hz: 1900 });
  },
  reel(band, when, o) {
    for (let i = 0; i < 22; i++)
      band.tap(when + 0.9 * (i / 22) ** 0.7, { what: 'plastic', size: 0.7, gain: 0.14 * o.gain });
    clarinet(band, when, { note: hz('F6'), from: hz('F4'), len: 0.7, loud: 0.5 * o.gain });
  },
  // a newspaper on its way
  whirl(band, when, o) {
    for (let i = 0; i < 6; i++)
      band.whoosh(when + i * 0.155, {
        len: 0.13,
        gain: (0.2 + 0.1 * i) * o.gain,
        from: 500 + 160 * i,
        to: 1100 + 260 * i,
        q: 1.6,
      });
  },
  slap(band, when, o) {
    band.tap(when, { what: 'paper', size: 2, gain: 0.75 * o.gain });
    band.tap(when, { what: 'skin', size: 1.5, gain: 0.5 * o.gain });
    trumpet(band, when + 0.02, { note: hz('F4'), len: 0.22, loud: 0.7 * o.gain });
  },
  slam(band, when, o) {
    trombone(band, when, { note: hz('F3'), from: 2, to: 0.7, len: 0.5, loud: o.gain });
    band.tap(when + 0.24, { what: 'metal', size: 2.2, gain: 0.3 * o.gain });
  },
  // rubber that doesn't want to, in the key of the band
  stretch: (band, when, o) =>
    ['C5', 'D5', 'F5'].forEach((n, i) =>
      band.blown(when + i * 0.13, {
        hz: hz(n),
        from: hz(n) * 0.8,
        len: 0.1,
        attack: 0.02,
        release: 0.04,
        gain: 0.12 * o.gain,
        shape: 'sawtooth',
        cut: 2400,
        breath: 0.3,
        vibrato: 60,
      }),
    ),
  // Botch: a horn that has water in it. Fetch: a rubber toy
  hello: (band, when, o) =>
    ['F4', 'A4'].forEach((n, i) =>
      trumpet(band, when + i * 0.15, {
        note: tuned(n, o.pitch),
        len: i ? 0.24 : 0.1,
        loud: o.gain,
        from: 0.82,
      }),
    ),
  bark: (band, when, o) =>
    [0, 0.14].forEach((d) =>
      band.blown(when + d, {
        hz: tuned('C5', o.pitch),
        from: tuned('F4', o.pitch),
        len: 0.055,
        attack: 0.006,
        release: 0.04,
        gain: 0.34 * o.gain,
        shape: 'square',
        cut: 2000,
        breath: 0.3,
        vibrato: 0,
      }),
    ),
};

export const plan = {
  room: { size: 0.5, wet: 0.1, dull: 0.7 },
  bright: -3,
  music: song({
    bpm: 180,
    steps: 8,
    swing: 0.3,
    bar: 8,
    root: 'F4',
    mode: 'major',
    chords: CHORDS,
    parts: parts.map((p) => ({ ...p, play: heard(p.play) })),
  }),
  effects: Object.fromEntries(Object.entries(effects).map(([k, play]) => [k, heard(play)])),
};
