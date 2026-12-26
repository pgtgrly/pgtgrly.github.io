/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// What the clock sounds like. There is a barrel organ inside it that plays exactly sixty beats a minute, in step with the
// red hand, and every room has its own pipes: hammers in the workshop, a march for the bomb, a musical box for the writer.
import { degree, hz } from './sound/theory.js';
import { song } from './sound/score.js';

const ROOT = 'F4';
const MODE = 'major';
const [CLOCK, JOB, STUDIO, TALKS, WRITING, HELLO] = [0, 1, 2, 3, 4, 5];

const TUNE = `4 - 2 4 - 7 - - 5 4 - - | 6 - 4 6 - 8 - - 6 4 - - | 7 - 5 4 - 2 - - 4 5 - - | 5 - 3 5 - 7 - - . . . . |
  4 - 2 4 - 7 - - 9 7 - - | 8 - 5 3 - 5 - - 3 1 - - | 4 - 3 1 - 3 - - 1 -1 - - | 0 - - - - - . . . . . . |
  5 - 7 5 - 3 - - 5 7 - - | 4 - 7 4 - 2 - - 4 7 - - | 3 - 5 3 - 1 - - 3 5 - - | 4 - 5 7 - 9 - - . . . . |
  8 - 7 5 - 3 - - 5 3 - - | 6 - 4 3 - 1 - - 3 1 - - | 0 - 2 4 - 2 - - 4 7 - - | 7 - - - - - . . . . . .`;
// quick feet, for whoever has to push a lit bomb
const MARCH = `4 . 2 4 . 7 4 . 2 0 . . | 4 . 6 8 . 6 4 . 1 4 . . | 5 . 7 9 . 7 5 . 2 5 . . | 3 . 5 7 . 5 3 . 0 3 4 5 |
  4 . 2 4 . 7 9 . 7 4 . . | 8 . 5 3 . 5 8 . 5 1 . . | 8 . 6 4 . 1 4 . 5 6 . . | 7 . 4 2 . 4 0 . . . . . |
  3 . 5 7 . 10 7 . 5 3 . . | 2 . 4 7 . 9 7 . 4 2 . . | 1 . 3 5 . 8 5 . 3 1 . . | 2 . 5 7 . 9 7 . 5 2 . . |
  8 . 10 8 . 5 3 . 5 8 . . | 6 . 8 6 . 4 1 . 4 6 . . | 7 . 4 7 . 4 2 . 4 7 . . | 7 . . 0 . . . . . . . .`;
// one hand, thinking between the notes
const ALONE = `4 - - - 2 - 4 - - - - - | 8 - - - 6 - 4 - - - - - | 7 - - - 5 - 2 - - - - - | 5 - - - 3 - 0 - - - - - |
  2 - - - 4 - 7 - - - - - | 8 - - - 5 - 3 - - - - - | 4 - - - 6 - 8 - - - - - | 7 - - - - - . . 4 - 2 - |
  3 - - - 5 - 7 - - - - - | 9 - - - 7 - 4 - - - - - | 5 - - - 3 - 1 - - - - - | 2 - - - 5 - 7 - - - - - |
  10 - - - 8 - 5 - - - - - | 8 - - - 6 - 4 - - - - - | 7 - - - 4 - 2 - - - - - | 0 - - - - - - - . . . .`;

// one organ pipe, and its octave
const pipe = (band, when, n, gain, more) => {
  for (const [k, g] of [
    [1, 1],
    [2, 0.4],
  ])
    band.blown(when, {
      hz: n.hz * k,
      len: n.len * 0.8,
      attack: 0.015,
      release: 0.05,
      gain: gain * g * n.loud,
      shape: 'square',
      cut: 2300,
      breath: 0.2,
      vibrato: 6,
      ...more,
    });
};
const comb = (band, when, n, gain, len = 2) =>
  band.struck(when, { hz: n.hz, kind: 'musicbox', len, gain: gain * n.loud });

const organ = song({
  bpm: 60,
  steps: 16,
  bar: 12,
  root: ROOT,
  mode: MODE,
  chords: '0 4 5 3 | 0 1 4 0 | 3 0 1 5 | 1 4 0 0',
  parts: [
    // in the workshop somebody hums it, on strings
    {
      tune: TUNE,
      in: [CLOCK, JOB, TALKS],
      play(band, when, n) {
        if (n.mood === JOB) band.pluck(when, { hz: n.hz, len: 0.9, gain: 0.2 * n.loud, bright: 0.6 });
        else pipe(band, when, n, 0.1);
      },
    },
    {
      tune: MARCH,
      in: [STUDIO],
      play: (band, when, n) => pipe(band, when, { ...n, len: 0.16 }, 0.11, { cut: 3000 }),
    },
    {
      tune: ALONE,
      in: [WRITING, HELLO],
      play: (band, when, n) => comb(band, when, n, n.mood === HELLO ? 0.2 : 0.3),
    },
    // birds, over the last room
    {
      hand: '. . . . . . . . 5 4 5 . . . . . . . . . . . . .',
      near: 'F5',
      size: 4,
      in: [HELLO],
      pan: 0.35,
      play: (band, when, n) => pipe(band, when, { ...n, len: 0.12 }, 0.05, { from: n.hz * 1.2, breath: 0.5 }),
    },
    {
      hand: '. 1 2 . 1 2 . 1 2 . 1 2',
      near: 'A4',
      pan: 0.3,
      in: [CLOCK, STUDIO, TALKS, HELLO],
      loud: (stop) => (stop === CLOCK ? 1 : 0.8),
      play: (band, when, n) => pipe(band, when, { ...n, len: 0.09 }, 0.045, { cut: 1700, vibrato: 0 }),
    },
    {
      bass: 'x - - - - - 4 - - - - -',
      in: [CLOCK, TALKS, JOB, HELLO],
      play: (band, when, n) =>
        pipe(band, when, { ...n, len: 0.5 }, 0.15, { cut: 420, vibrato: 0, breath: 0.1 }),
    },
    {
      bass: 'x . . 4 . . x . . 4 . 2',
      in: [STUDIO],
      play: (band, when, n) =>
        pipe(band, when, { ...n, len: 0.2 }, 0.2, { cut: 520, vibrato: 0, breath: 0.15 }),
    },
    {
      hold: 'x - - - - - - - - - - -',
      near: 'A3',
      size: 3,
      in: [WRITING],
      play(band, when, n) {
        for (const f of n.notes)
          band.pad(when, {
            hz: f,
            len: n.len,
            gain: 0.03 * n.loud,
            attack: 0.7,
            release: 1.2,
            shape: 'triangle',
            cut: 1200,
          });
      },
    },
    // two hammers in the workshop, the small one twice as busy
    {
      hits: 'X . . . x . . . x . . .',
      in: [JOB],
      pan: -0.25,
      play: (band, when, n) => band.tap(when, { what: 'metal', size: 1.6, gain: 0.13 * n.loud }),
    },
    {
      hits: '. . o . . o . . o . o o',
      in: [JOB],
      pan: 0.3,
      play: (band, when, n) => band.tap(when, { what: 'metal', size: 0.8, gain: 0.1 * n.loud }),
    },
    // a tin drum
    {
      hits: 'x . o o . o x . o x o o',
      in: [STUDIO],
      pan: -0.2,
      play: (band, when, n) => band.snare(when, { gain: 0.07 * n.loud, len: 0.07, hz: 260, cut: 2600 }),
    },
    // the audience waits for the end of a line
    {
      hits: '. . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . x . x . x .',
      in: [TALKS],
      play: (band, when) => band.clap(when, { gain: 0.16, hands: 8, loose: 0.05 }),
    },
    {
      hits: 'x . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . .',
      in: [CLOCK, TALKS, WRITING, HELLO],
      play: (band, when) => band.struck(when, { hz: hz('F5'), len: 2.6, gain: 0.1 }),
    },
  ],
});

// The red hand jumps at every full second of the visitor's own clock, so the beat waits for it: up to a second at first,
// and after that no more than the two clocks drift apart.
let lag = 0;
const music = {
  ...organ,
  play(step, when, band) {
    if (step % 4 === 0 && !(band.ctx instanceof OfflineAudioContext)) {
      const wall = Date.now() / 1000 + when - band.ctx.currentTime;
      const off = Math.ceil(wall) - wall - lag;
      lag += off - Math.round(off);
      if (lag < 0) lag += 1;
    }
    organ.play(step, when + lag, band);
  },
};

/* ---- effects ---- */
const note = (n) => hz(degree(ROOT, MODE, n));
const some = (band, low, high) => low + band.dice() * (high - low);
const metal = (band, when, size, gain) => band.tap(when, { what: 'metal', size, gain });
const wood = (band, when, size, gain) => band.tap(when, { what: 'wood', size, gain });
const clicks = (band, when, n, every, gain) => {
  for (let i = 0; i < n; i++) wood(band, when + i * every, some(band, 0.42, 0.5), gain * some(band, 0.7, 1));
};

export const plan = {
  room: { size: 0.9, wet: 0.14, dull: 0.4 },
  music,
  effects: {
    tick: (band, when, o) => wood(band, when, 0.55, 0.2 * o.gain),
    tock: (band, when, o) => wood(band, when, 0.72, 0.17 * o.gain),
    tap(band, when, o) {
      wood(band, when, some(band, 0.6, 0.8), 0.22 * o.gain);
      metal(band, when, 0.7, 0.16 * o.gain);
    },
    clink: (band, when, o) => metal(band, when, some(band, 1.6, 2.1), 0.35 * o.gain),
    latch(band, when, o) {
      wood(band, when, 1.3, 0.28 * o.gain);
      metal(band, when + 0.07, 1.1, 0.14 * o.gain);
    },
    bell: (band, when, o) => band.struck(when, { hz: note(-3), len: 4.4, gain: 0.5 * o.gain }),
    rope(band, when, o) {
      band.brush(when, { len: 0.2, hz: 1300, gain: 0.14 * o.gain });
      metal(band, when + 0.16, 1.4, 0.2 * o.gain);
    },
    // the clock plays for whoever winds it
    wind: (band, when, o) =>
      [0, 2, 4, 7, 6, 4, 5, 3, 2, 4, 7, 9, 8, 6, 7].forEach((n, i) =>
        comb(band, when + 0.1 + i * 0.25, { hz: note(n + 7), loud: 1 }, 0.24 * o.gain, 1.5),
      ),
    ratchet: (band, when, o) => clicks(band, when, 6, 0.045, 0.24 * o.gain),
    crank(band, when, o) {
      clicks(band, when, 11, 0.062, 0.2 * o.gain);
      metal(band, when + 0.72, 1.9, 0.26 * o.gain);
    },
    cloth: (band, when, o) =>
      band.whoosh(when, { len: 0.7, gain: 0.2 * o.gain, from: 380, to: 1100, q: 0.6 }),
    creak(band, when, o) {
      for (const [t, f] of [
        [0, 330],
        [0.42, 290],
      ])
        band.blown(when + t, {
          hz: f,
          from: f * 1.25,
          len: 0.24,
          gain: 0.07 * o.gain,
          shape: 'sawtooth',
          breath: 0.4,
          vibrato: 0,
          cut: 1500,
        });
    },
    boing(band, when, o) {
      for (let i = 0; i < 5; i++)
        band.pluck(when + i * 0.085, {
          hz: note(i % 2 ? 2 : -1) * 1.02 ** i,
          len: 0.3,
          gain: (0.3 - i * 0.045) * o.gain,
          bright: 0.85,
        });
    },
    bang(band, when, o) {
      band.duck(when, 0.15, 1.4);
      band.boom(when, { gain: 0.8 * o.gain, len: 1.3, hz: 52 });
      for (let i = 0; i < 9; i++)
        metal(band, when + 0.12 + band.dice() * 0.9, some(band, 0.6, 2.2), 0.16 * o.gain);
      [7, 9, 11, 14].forEach((n, i) =>
        comb(band, when + 0.2 + i * 0.09, { hz: note(n), loud: 1 }, 0.22 * o.gain, 1.2),
      );
    },
    // Botch has two pipes and a spring
    hello(band, when, o) {
      pipe(band, when, { hz: note(4), len: 0.16, loud: 1 }, 0.24 * o.gain);
      pipe(band, when + 0.2, { hz: note(7), len: 0.26, loud: 1 }, 0.24 * o.gain, { from: note(5) });
      band.pluck(when + 0.44, { hz: note(2), len: 0.4, gain: 0.26 * o.gain, bright: 0.9 });
    },
    // Fetch has a small bellows
    bark(band, when, o) {
      for (const [t, f] of [
        [0, 520],
        [0.18, 590],
      ]) {
        band.blown(when + t, {
          hz: f,
          from: f * 1.7,
          len: 0.08,
          gain: 0.34 * o.gain,
          shape: 'square',
          breath: 0.7,
          vibrato: 0,
          cut: 2100,
          attack: 0.006,
          release: 0.04,
        });
        metal(band, when + t + 0.05, 0.9, 0.06 * o.gain);
      }
    },
  },
};
