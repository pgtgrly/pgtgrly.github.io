/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
/* “Three bearings”. A five-beat march on a dry lakebed. Three steps climb,
   two slow steps listen for the return. A glass voice joins on the ridge. */
import { song } from './sound/score.js';

const melody = [
  '0 - 2 3 . 2 0 - - . | . 4 - 5 4 - 2 3 - . | 1 - - . 2 0 - - 4 2 | -1 - 0 - - - . . . .',
  '0 2 3 - 2 . 4 - 2 0 | 4 - . 5 - 6 4 - 5 . | 2 . 2 3 4 . 5 - 2 1 | 0 - - 2 0 - . . . .',
  '. 4 - 5 7 . 9 7 - . | 6 - - 5 4 . 2 - 4 5 | 7 - 6 4 . 5 2 - 3 . | 1 - - - . 2 0 - - .',
  '0 - 2 3 . 2 0 - 4 2 | 5 4 . 5 - - 2 - 1 0 | -1 . 0 2 4 . 3 2 - 1 | 0 - - - - - . . . .',
].join(' | ');
const call = (b, t, hz) => b.chip(t, { hz, len: 0.078, duty: 0.16, slide: 0.971, gain: 0.039 });
export const plan = {
  room: { size: 2.37, wet: 0.27 },
  music: song({
    root: 'F3',
    mode: 'dorian',
    bpm: 94,
    bar: 10,
    steps: 8,
    swing: 0.028,
    chords: '0 3 5 -1 | 0 4 1 0 | 5 3 2 4 | 0 3 -1 0',
    parts: [
      {
        tune: melody,
        root: 'F4',
        pan: 0.23,
        loose: 0.023,
        play: (b, t, n) =>
          b.blown(t, {
            hz: n.hz,
            len: n.len * 0.88,
            breath: 0.36,
            cut: 1630,
            vibrato: 4,
            gain: 0.142 * n.loud,
          }),
      },
      {
        bass: 'x - . . 4 x . 2 . 4 | x - 2 . 4 . x - - .',
        root: 'F2',
        play: (b, t, n) => b.bass(t, { hz: n.hz, len: 0.72 * n.len, cut: 450, gain: 0.193 * n.loud }),
      },
      {
        hand: '0 1 3 . 2 . 1 2 . . | 2 0 . 1 . 3 . 1 . 3 | 0 1 3 . 2 0 . 4 3 . | 1 2 4 1 . 0 . . 2 .',
        near: 'Ab3',
        loose: 0.017,
        pan: -0.36,
        play: (b, t, n) => b.keys(t, { hz: n.hz, len: 0.49, bite: 1.87, ratio: 1.5, gain: 0.111 * n.loud }),
      },
      {
        hits: 'X . . x . . X o . x | X o . x . o x . x .',
        play: (b, t, n) => b.kick(t, { hz: 53, len: 0.184, snap: 2.47, gain: 0.185 * n.loud }),
      },
      {
        hits: '. o . o . x . . o . | . . x o . x . o . o',
        pan: 0.35,
        play: (b, t, n) => b.tap(t, { what: 'stone', hard: 0.23, size: 0.85, gain: 0.123 * n.loud }),
      },
      {
        hand: '. . . 3 4 . . . 2 . | . . . 5 . 3 . . 2 0',
        near: 'C5',
        pan: -0.37,
        in: [1, 3, 4],
        play: (b, t, n) => b.struck(t, { kind: 'glass', hz: n.hz, len: 1.47, gain: 0.036 * n.loud }),
      },
      {
        hold: 'x - - - . . . . . . | . . . . . x - - . .',
        near: 'C4',
        in: [3, 4],
        play: (b, t, n) =>
          n.notes.forEach((hz, i) =>
            b.pluck(t + 0.014 * i, { hz, len: 1.54, bright: 0.72, gain: 0.065 * n.loud }),
          ),
      },
    ],
  }),
  effects: {
    flight(b, t) {
      b.tap(t, { what: 'metal', size: 1.52, gain: 0.13 });
      for (let j = 0; j < 10; j++) {
        b.kick(t + 0.093 + j * (0.119 - 0.004 * j), {
          snap: 1.21,
          hz: 70 + 5 * j,
          len: 0.083,
          gain: 0.16 - j * 0.007,
        });
      }
      b.whoosh(t + 0.04, { from: 177, to: 1520, q: 1.79, len: 1.3, gain: 0.203 });
    },
    drill(b, t) {
      b.whoosh(t, { from: 2410, to: 368, len: 0.53, q: 3.57, gain: 0.113 });
      for (let i = 0; i < 6; i++)
        b.tap(t + 0.27 + i * 0.054, { what: 'stone', size: 1.73 - i * 0.119, gain: 0.124 });
      for (let i = 0; i < 3; i++)
        b.struck(t + 0.68 + i * 0.091, {
          kind: 'glass',
          hz: [698.46, 1046.5, 1396.91][i],
          len: 1.33,
          gain: 0.078,
        });
    },
    flash(b, t) {
      b.whoosh(t, { from: 623, to: 4100, q: 7.2, len: 0.261, gain: 0.084 });
      call(b, t + 0.225, 698);
      call(b, t + 0.33, 1046);
    },
    track(b, t) {
      b.tap(t, { what: 'paper', size: 2.39, gain: 0.21 });
      b.whoosh(t + 0.136, { from: 1843, to: 491, len: 0.54, q: 1.7, gain: 0.106 });
      call(b, t + 0.625, 784);
    },
    link(b, t) {
      [523, 698, 784, 1046].forEach((hz, i) => call(b, t + i * 0.129, hz));
      b.struck(t + 0.87, { kind: 'glass', hz: 1046.5, len: 1.68, gain: 0.14 });
    },
    field(b, t) {
      b.tap(t, { what: 'metal', size: 2.17, gain: 0.19 });
      b.tap(t + 0.096, { what: 'metal', size: 0.74, gain: 0.082 });
    },
    orbit(b, t) {
      call(b, t, 466.16);
      call(b, t + 0.094, 698.46);
    },
    sample(b, t) {
      b.drip(t, { hz: 349.22, len: 0.24, gain: 0.112 });
      b.drip(t + 0.11, { hz: 698.46, len: 0.19, gain: 0.071 });
    },
    chip(b, t) {
      b.tap(t, { what: 'stone', size: 1.08, gain: 0.13 });
      call(b, t + 0.09, 523.25);
    },
    pass(b, t) {
      b.whoosh(t, { from: 621, to: 1272, len: 0.58, gain: 0.071 });
    },
  },
  on: { stop: 'pass' },
};
