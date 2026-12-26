/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Twang, stabs and a snare that will not sit still: chase music for a page that is running out of panels. The noises are the ones
// a comic would letter: CLANG, POP, PFF, BOOM.
import { song } from './sound/score.js';
import { hz } from './sound/theory.js';

const chase = song({
  bpm: 168,
  steps: 8,
  bar: 8,
  root: 'E4',
  mode: 'minor',
  chords: '0 0 0 0 | 3 3 0 0 | 5 5 6 6 | 0 0 4+ 4+',
  parts: [
    {
      bass: 'x . x x 4 . x . | x . x x 6 . 4 .',
      root: 'E2',
      play: (band, when, n) => {
        band.pluck(when, { hz: n.hz, len: 0.4, gain: 0.46, bright: 0.42 });
        band.bass(when, { hz: n.hz, len: 0.18, gain: 0.2 });
      },
    },
    {
      tune: `4 - - 2 - - 0 - | 2 - 4 - - - . . | 4 - - 2 - - 0 - | -1 - 0 - - - . . |
             5 - - 3 - - 5 - | 7 - 5 - 3 - . . | 4 - - 2 - - 4 - | 7 - - - - - . . |
             9 - - 7 - - 5 - | 7 - 5 - 9 - . . | 8 - - 6 - - 8 - | 10 - 8 - 6 - . . |
             7 - - 4 - - 2 - | 0 - 2 - 4 - . . | 6# - - 4 - - 6# - | 8 - - - - - . .`,
      round: (r) => r % 3 !== 2,
      loose: 0.008,
      play: (band, when, n) => {
        band.pluck(when, { hz: n.hz, len: 1.1, gain: 0.34 * n.loud, bright: 0.62 });
        band.pan(0.5).pluck(when + 0.11, { hz: n.hz, len: 0.7, gain: 0.1, bright: 0.45 });
      },
    },
    {
      hold: 'x . . . . . . . . . . . . . . . . . . x . . x . . . . . . . . .',
      near: 'B4',
      in: [1, 2, 3, 4, 5, 6, 7, 8],
      play: (band, when, n) => n.notes.forEach((h) => stab(band, when, h, 0.08)),
    },
    {
      hits: 'X . . . X . x .',
      play: (band, when, n) => band.kick(when, { gain: 0.36 * n.loud, len: 0.16, hz: 55 }),
    },
    {
      hits: '. o X o . o X x',
      pan: 0.15,
      play: (band, when, n) => {
        band.brush(when, { hz: 1900, len: 0.11, gain: 0.34 * n.loud });
        band.tap(when, { what: 'skin', size: 0.8, gain: 0.16 * n.loud });
      },
    },
    { hits: 'x . x . x . x .', pan: -0.4, play: (band, when) => band.hat(when, { gain: 0.026 }) },
  ],
});
const stab = (band, when, note, gain) =>
  band.blown(when, {
    hz: note,
    len: 0.12,
    attack: 0.012,
    release: 0.05,
    gain,
    shape: 'sawtooth',
    cut: 2400,
    breath: 0.05,
    vibrato: 0,
  });

// each of these is called by name in the panels: S.sound('clang')
const effects = {
  clang: (band, when, o) => {
    band.tap(when, { what: 'metal', size: 1.7, hard: 0.9, gain: 0.55 * o.gain });
    band.pluck(when, { hz: hz('C5'), len: 0.7, gain: 0.2 * o.gain, bright: 1 });
  },
  ting: (band, when, o) => {
    band.pluck(when, { hz: hz('E7'), len: 0.9, gain: 0.34 * o.gain, bright: 1 });
    band.pluck(when + 0.07, { hz: hz('B7'), len: 0.7, gain: 0.2 * o.gain, bright: 1 });
  },
  fuse: (band, when, o) => {
    band.tap(when, { what: 'paper', gain: 0.3 * o.gain });
    band.whoosh(when + 0.04, { from: 2600, to: 5200, len: 0.8, gain: 0.2 * o.gain });
  },
  pff: (band, when, o) => {
    band.whoosh(when + 0.38, { from: 2600, to: 320, len: 0.34, gain: 0.42 * o.gain });
    band.blown(when + 0.8, {
      hz: 520,
      from: 880,
      len: 0.16,
      gain: 0.16 * o.gain,
      shape: 'square',
      cut: 1500,
      breath: 0.1,
    });
  },
  tap: (band, when, o) => {
    band.tap(when, { what: 'wood', size: 0.8, gain: 0.34 * o.gain });
    band.pluck(when, { hz: 300 + 260 * band.dice(), len: 0.2, gain: 0.16 * o.gain, bright: 0.6 });
  },
  pop: (band, when, o) => {
    band.drip(when, { hz: 430 + band.dice() * 160, len: 0.1, gain: 0.4 * o.gain });
    band.tap(when, { what: 'wood', size: 1.1, gain: 0.22 * o.gain });
  },
  clap: (band, when, o) => {
    for (let i = 0; i < 9; i++)
      band.clap(when + i * 0.24 + band.dice() * 0.08, { gain: 0.2 * o.gain, hands: 9, loose: 0.09 });
  },
  paper: (band, when, o) =>
    [0, 0.09, 0.2, 0.34].forEach((d) =>
      band.brush(when + d, { hz: 2400 + 900 * band.dice(), len: 0.14, gain: 0.22 * o.gain }),
    ),
  // a pen getting going, and an eraser getting rid of it
  scratch: (band, when, o) =>
    [0, 0.12, 0.21].forEach((d) => band.brush(when + d, { hz: 3000, len: 0.08, gain: 0.07 * o.gain })),
  rub: (band, when, o) =>
    [0, 0.13, 0.25, 0.38].forEach((d, i) =>
      band.brush(when + d, { hz: i % 2 ? 900 : 1300, len: 0.12, gain: 0.34 * o.gain }),
    ),
  boom: (band, when, o) => {
    band.duck(when);
    band.boom(when, { gain: 0.8 * o.gain, len: 1.7, hz: 40 });
    ['E3', 'A#3', 'D4'].forEach((n) => stab(band, when, hz(n), 0.12 * o.gain));
    band.whoosh(when + 0.1, { from: 1700, to: 180, len: 1.4, gain: 0.3 * o.gain });
  },
  hello: (band, when, o) =>
    ['E5', 'G5'].forEach((n, i) =>
      band.pluck(when + i * 0.09, { hz: hz(n), len: 0.4, gain: 0.4 * o.gain, bright: 0.95 }),
    ),
  bark: (band, when, o) =>
    [0, 0.12].forEach((d) =>
      band.blown(when + d, {
        hz: 440,
        from: 220,
        len: 0.05,
        gain: 0.36 * o.gain,
        shape: 'sawtooth',
        cut: 2200,
        breath: 0.4,
        vibrato: 0,
      }),
    ),
};

export const plan = { room: { size: 0.8, wet: 0.18, dull: 0.5 }, bright: 0, music: chase, effects };
