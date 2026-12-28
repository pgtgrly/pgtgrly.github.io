/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// "A rim of light". Five beats to a bar, in groups of three and
// two. The top line answers the pitch of the porcelain as it cools.
import { song } from './sound/score.js';

const porcelain = [
  [1, 1, 1],
  [1.006, 0.41, 0.87],
  [2.693, 0.32, 0.56],
  [4.279, 0.13, 0.23],
  [5.91, 0.087, 0.2],
];
const air = [
  '3 - . 5 - 4 2 - 1 . | 0 - - - . . 0 2 3 . | 4 . 3 - 2 . 3 - 5 - | 4 - - - . 1 0 - - .',
  '. 2 3 - 5 . 6 - 5 3 | 5 - 2 - - . 3 2 . . | 1 - 2 3 4 - 5 . 3 - | 2 - - 0 - . . . 0 1',
  '2 - 4 - - 3 2 . 3 4 | 6 - 5 - 4 - 3 . 1 . | 2 3 5 - - 7 6 . 5 . | 5 - - . . 3 2 - . .',
  '4 - . 3 2 1 0 . 1 2 | 3 - - - 2 . 5 - 4 1 | 2 - 3 - 2 . 1 . 2 - | 0 - - - - . . . . .',
].join(' | ');
export const plan = {
  room: { size: 1.71, wet: 0.22 },
  music: song({
    root: 'A3',
    mode: 'minorPentatonic',
    bar: 10,
    steps: 8,
    bpm: 78,
    chords: '0 -2 1 -1 | 2 0 3 -2 | 1 -1 -2 0 | 2 3 -1 0',
    parts: [
      {
        tune: air,
        root: 'A3',
        pan: 0.18,
        loose: 0.011,
        play: (b, t, n) =>
          b.keys(t, { hz: n.hz, len: n.len * 0.91 + 1.04, bite: 0.625, ratio: 2.01, gain: 0.157 * n.loud }),
      },
      {
        hand: '0 . 2 1 . . 2 . 3 . | 1 2 . . 0 . 1 2 . . | 0 . 1 . 3 . 1 . 2 . | 1 . . 0 . . 3 2 1 .',
        near: 'D4',
        size: 3,
        pan: -0.265,
        loose: 0.017,
        play: (b, t, n) =>
          b.pluck(t, { hz: n.hz, bright: 0.22, len: 1.548, gain: (n.step % 10 ? 0.086 : 0.122) * n.loud }),
      },
      {
        bass: 'x - - - . . 2 - - . | x - - - - - - . . . | x - - 2 - - 0 - - . | x - - - - . . 2 - .',
        root: 'A2',
        play: (b, t, n) => b.bass(t, { hz: n.hz, cut: 451, len: n.len * 0.86, gain: 0.226 * n.loud }),
      },
      {
        hold: 'x - - - - - - - . .',
        near: 'C4',
        size: 3,
        pan: -0.074,
        loud: (i) => (i === 0 ? 0.62 : 1),
        play: (b, t, n) =>
          n.notes.forEach((hz, j) =>
            b.pad(t + 0.083 * j, {
              hz,
              len: n.len * 0.802,
              attack: 0.71,
              release: 1.4,
              cut: 711,
              gain: 0.039 * n.loud,
            }),
          ),
      },
      {
        hits: '. . o . . . x . o . | . . . . . . x . . o',
        in: [1, 2],
        pan: -0.42,
        play: (b, t, n) => b.tap(t, { what: 'wood', size: 1.16, hard: 0.44, gain: 0.084 * n.loud }),
      },
      {
        tune: '. . . . . . 3 - . . | 1 . 0 - . . . . . . | . 4 - . . . 5 . 3 . | . . 2 - - . . . . .',
        root: 'A4',
        in: [0, 3, 4],
        pan: 0.327,
        play: (b, t, n) =>
          b.struck(t, { hz: n.hz, kind: porcelain, gain: 0.076 * n.loud, len: 2.75, attack: 0.025 }),
      },
    ],
  }),
  effects: {
    repair: (b, t) => {
      b.tap(t, { what: 'stone', gain: 0.193, size: 1.15 });
      b.brush(t + 0.026, { len: 0.476, gain: 0.147, hz: 4720 });
      for (const [i, hz] of [440, 659.26, 880, 1318.5].entries()) {
        b.struck(t + 0.08 + i * 0.118, { hz, kind: porcelain, len: 1.966, gain: 0.172 - i * 0.021 });
      }
    },
    tea: (b, t) => {
      b.drip(t, { hz: 478, len: 0.249, gain: 0.192 });
      b.drip(t + 0.081, { hz: 703, len: 0.183, gain: 0.131 });
      b.struck(t + 0.163, { hz: 329.63, kind: porcelain, len: 1.73, gain: 0.064 });
    },
    jar: (b, t) => {
      b.tap(t, { what: 'wood', size: 0.758, gain: 0.21 });
      b.struck(t + 0.036, { hz: 587.33, kind: porcelain, gain: 0.18, len: 0.99 });
    },
    turn: (b, t) => b.tap(t, { what: 'glass', size: 1.73, hard: 0.38, gain: 0.108 }),
    blossoms: (b, t) => {
      b.whoosh(t, { len: 0.94, gain: 0.131, from: 2311, to: 712 });
      for (let i = 0; i < 4; i++)
        b.brush(t + i * 0.132, { len: 0.15 + i * 0.092, gain: 0.085, hz: 5640 - 611 * i });
    },
    bell: (b, t) => {
      for (const [i, delay] of [0, 0.318, 0.641, 1.284].entries()) {
        b.struck(t + delay, {
          hz: 1050.72 - i * 0.783,
          kind: porcelain,
          len: 3.72,
          attack: 0.003,
          gain: 0.246 / (1 + i * 0.84),
        });
      }
      b.tap(t, { what: 'metal', size: 0.674, hard: 0.23, gain: 0.055 });
    },
  },
  on: { app: 'turn' },
};
