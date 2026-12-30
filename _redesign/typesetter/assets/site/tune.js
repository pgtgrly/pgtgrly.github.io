/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// "Flying sorts". A two-step in twenty-eight bars, with brushed paper and the low clack of the bed.
import { song } from './sound/score.js';
const line = [
  '2 - 4 . 5 4 . 2 | 3 - . 1 3 2 1 . | 0 . 2 3 4 . 1 . | 2 - - . 0 - . .',
  '2 - 3 . 4 6b 5 . | 3 - 1 . 3 . 2 3 | 4 - . 6 5 4 . 1 | 0 - - . . 2 3 .',
  '4 3 . 2 4 . 7 . | 6 - 4 . . 2 4 5 | 3 . 1 2 3 - 2 . | 1 . -1 0 1 - . .',
  '0 2 4 . 7 - 5 . | 6 . 4 6 . 4 3 . | 2 . 1 0 2 . 1 . | 0 - - . 4 . . 3',
  '4 - 5 . 6 7 . 5 | 4 2 . 4 . 1 2 . | 3 . 2 1 3 . 2 0 | 1 - - . -1 . 0 .',
  '4 . 5 . 6 4 . 5 | 4 - 3 . 2 - . 0 | 1 . 3 5 4 . 1 . | 2 - - . 0 - . .',
  '7 . 5 4 2 . 0 . | 3 . 2 1 4 . 3 . | 2 . 3 4 5 . 1 . | 0 - . 4 0 - . .',
].join(' | ');
const clack = (b, t, gain = 0.18) => {
  b.tap(t, { what: 'wood', size: 1.24, gain, hard: 0.86 });
  b.tap(t + 0.014, { what: 'metal', size: 1.82, gain: gain * 0.54 });
};
export const plan = {
  room: { size: 1.35, wet: 0.17 },
  music: song({
    root: 'Bb3',
    mode: 'major',
    steps: 8,
    bar: 8,
    bpm: 108,
    swing: 0.14,
    chords: '0 4 1 0 | 0 1 4 0 | 0 2 3 4 | 0 5 4 0 | 3 2 1 4 | 3 5 4 0 | 0 1 4 0',
    parts: [
      {
        tune: line,
        root: 'Bb3',
        pan: 0.13,
        play: (b, t, n) =>
          b.keys(t, { hz: n.hz, len: n.len * 0.77 + 0.36, bite: 2.3, ratio: 2, gain: 0.128 }),
      },
      {
        bass: 'x - . 2 4 - 5 . | x - . . -3 - . .',
        root: 'Bb1',
        play: (b, t, n) => b.bass(t, { hz: n.hz, len: n.len * 0.94, gain: 0.22, cut: 730 }),
      },
      {
        hold: '. . x . . . x . | . . x . . x . .',
        near: 'D4',
        pan: -0.37,
        loose: 0.016,
        play: (b, t, n) =>
          n.notes.forEach((hz, i) => b.keys(t + i * 0.016, { hz, gain: 0.044, len: 0.22, bite: 2.0 })),
      },
      {
        hand: '0 . 1 . 2 . 1 . | 0 - . 2 . . 1 .',
        pan: 0.39,
        near: 'F3',
        in: [1, 3],
        play: (b, t, n) =>
          b.horn(t, { hz: n.hz, gain: 0.075, attack: 0.043, len: n.len * 0.79, release: 0.11, bright: 5.1 }),
      },
      {
        hits: 'X . . o x . o . | X . x . o . x .',
        pan: -0.17,
        play: (b, t, n) => b.brush(t, { hz: 2920, len: 0.16, gain: 0.052 * n.loud }),
      },
      {
        hits: '. . o . . . x .',
        pan: 0.21,
        in: [0, 2, 4],
        play: (b, t, n) => b.tap(t, { what: 'wood', size: 0.96, gain: 0.094 * n.loud }),
      },
    ],
  }),
  effects: {
    // the iron falls on the bed, and the whole frame hums a little
    thump: (b, t) => {
      b.whoosh(t, { from: 240, to: 1500, len: 0.19, gain: 0.13 });
      b.tap(t + 0.2, { what: 'skin', size: 2.4, gain: 0.62, hard: 0.7 });
      b.tap(t + 0.206, { what: 'metal', size: 2.5, gain: 0.2 });
      b.tap(t + 0.215, { what: 'wood', size: 2.1, gain: 0.3, hard: 0.9 });
      for (let i = 0; i < 5; i++)
        b.tap(t + 0.29 + 0.041 * i, { what: 'metal', size: 1.2 + 0.21 * i, gain: 0.045 - 0.007 * i });
      // ink lets go of iron
      for (let i = 0; i < 9; i++)
        b.tap(t + 0.52 + 0.05 * i + 0.011 * ((i * 7) % 3), {
          what: 'cloth',
          size: 0.7 + 0.1 * (i % 4),
          gain: 0.13,
        });
      b.whoosh(t + 0.45, { from: 900, to: 260, len: 0.6, gain: 0.08, q: 0.6 });
    },
    // a roller full of ink: it hisses
    roll: (b, t) => {
      b.whoosh(t, { from: 520, to: 1300, len: 0.55, gain: 0.12, q: 0.5 });
      b.brush(t + 0.05, { hz: 1900, len: 0.8, gain: 0.1 });
      b.whoosh(t + 0.42, { from: 1300, to: 480, len: 0.5, gain: 0.1, q: 0.5 });
    },
    ink: (b, t) => {
      clack(b, t);
      b.whoosh(t + 0.04, { from: 730, to: 1800, gain: 0.17, len: 0.61, q: 0.42 });
      b.whoosh(t + 0.69, { from: 1650, to: 430, gain: 0.12, len: 0.56, q: 0.54 });
      clack(b, t + 0.68, 0.26);
      clack(b, t + 1.32, 0.14);
    },
    tighten: (b, t) => {
      for (let i = 0; i < 4; i++) b.tap(t + 0.073 * i, { what: 'metal', size: 1.13 + 0.18 * i, gain: 0.092 });
      clack(b, t + 0.31, 0.24);
    },
    sort: (b, t) => {
      clack(b, t, 0.24);
      for (let i = 0; i < 12; i++)
        b.tap(t + 0.54 + 0.032 * i, {
          what: i % 3 ? 'wood' : 'metal',
          size: 0.7 + 0.47 * Math.cos(2 * i),
          gain: 0.145 - 0.005 * i,
        });
    },
    wind: (b, t) => {
      for (let i = 0; i < 7; i++)
        b.tap(t + 0.042 * i + 0.019 * i * i, { what: 'wood', gain: 0.13, size: 0.61 + 0.052 * i });
      b.tap(t + 1.12, { what: 'metal', size: 1.7, gain: 0.097 });
    },
    post: (b, t) => {
      b.whoosh(t, { from: 1300, to: 430, len: 0.3, gain: 0.16 });
      clack(b, t + 0.31, 0.36);
      b.brush(t + 0.51, { hz: 2900, len: 0.52, gain: 0.13 });
    },
    feed: (b, t) => {
      clack(b, t, 0.14);
      b.brush(t + 0.07, { hz: 3300, len: 0.3, gain: 0.08 });
    },
  },
  on: { app: 'feed', stop: 'feed' },
};
