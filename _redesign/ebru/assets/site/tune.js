/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Nine drops. A flute and a bright double course trade a Hijaz phrase
// over a low D. The comb falls in groups of two, two, two and three.
import { song } from './sound/score.js';

const air = [
  '0 - 1 2 3 - 2 1 0 | 1 - 3 2 1 - - . . | 0 - 2 3 4 - 3 2 0 | -1 - 1 0 - - . . .',
  '4 3 2 1 0 - 1 2 3 | 5 - - 4 - 3 4 - . | 3 2 1 - 3 - 2 - 1 | 0 - - - - . . . .',
  '. 4 5 6 7 - 5 6 7 | 6 - 4 5 6 - 5 4 3 | 4 - 6 5 4 - - - 3 | 2 - 1 2 3 4 2 - .',
  '5 - 4 - 3 - - 4 3 | 2 1 0 - 1 - 2 - 3 | 1 - - - 2 1 0 - -1 | 0 - - - - - . . .',
].join(' | ');
const strings = (b, t, hz, gain) => {
  b.pluck(t, { hz, bright: 0.48, len: 1.02, gain });
  b.pluck(t + 0.013, { hz: hz * 1.0039, bright: 0.59, len: 0.78, gain: gain * 0.52 });
};
export const plan = {
  room: { size: 1.27, wet: 0.174 },
  music: song({
    root: 'D4',
    mode: 'hijaz',
    bpm: 84,
    steps: 8,
    bar: 9,
    chords: '0 1 0 -1 | 0 3 1 0 | 3 -1 4 0 | 3 0 1 0',
    parts: [
      {
        tune: air,
        pan: 0.133,
        loose: 0.009,
        play: (b, t, n) =>
          b.flute(t, {
            hz: n.hz,
            len: n.len * 0.918,
            sway: 12,
            breath: 0.29,
            slide: 0.072,
            gain: n.loud * (n.step % 9 === 0 ? 0.193 : 0.164),
          }),
      },
      {
        hand: '0 . 1 . 2 3 2 . 1 | 0 1 . 3 2 1 2 . . | 0 . 2 . 1 . 2 1 0 | 0 . . 1 2 3 2 1 .',
        pan: -0.34,
        near: 'C4',
        size: 3,
        loose: 0.012,
        play: (b, t, n) => strings(b, t, n.hz, n.loud * 0.103),
      },
      {
        tune: '0 - - - . . 4 - . | 0 - - . . . 0 - 4 | 0 - - 4 - . 0 - . | 4 - - 4 . . 0 - -',
        root: 'D2',
        play: (b, t, n) => b.bass(t, { hz: n.hz, len: n.len * 0.94, cut: 542, gain: 0.218 * n.loud }),
      },
      {
        hits: 'X . . . o . x . . | X . o . x . . o .',
        pan: -0.042,
        loose: 0.006,
        loud: (i) => (i === 4 ? 0.42 : 0.85),
        play: (b, t, n) => b.drum(t, { hz: n.step % 9 ? 237 : 112, kind: 'ring', gain: n.loud * 0.209 }),
      },
      {
        hits: '. . x . . o . x o | . o x . . . x . .',
        in: [1, 2, 3],
        pan: 0.369,
        play: (b, t, n) => b.brush(t, { len: 0.12, hz: 3674, gain: n.loud * 0.104 }),
      },
      {
        tune: '. . . . . . 4 3 2 | 3 - . . . . 2 1 - | . . 2 4 3 - 2 . . | . . . 1 2 1 0 - .',
        root: 'D4',
        pan: 0.424,
        in: [0, 2, 4],
        play: (b, t, n) =>
          b.keys(t, { hz: n.hz, len: n.len + 0.64, gain: n.loud * 0.092, bite: 0.31, ratio: 2.001 }),
      },
    ],
  }),
  effects: {
    drop: (b, t) => {
      b.drip(t, { hz: 438, len: 0.176, gain: 0.23 });
      b.drip(t + 0.096, { hz: 641, len: 0.233, gain: 0.09 });
    },
    bloom: (b, t) => {
      for (const [i, hz] of [293.665, 311.127, 369.994, 391.995, 440].entries())
        strings(b, t + 0.089 * i, hz, 0.134 - 0.009 * i);
    },
    comb: (b, t) => {
      for (let i = 0; i < 7; i++)
        b.tap(t + 0.043 * i, { what: 'wood', size: 1.56 - i * 0.142, gain: 0.125 - i * 0.011 });
    },
    feather: (b, t) => {
      b.brush(t, { len: 0.52, hz: 2244, gain: 0.161 });
      b.whoosh(t + 0.09, { from: 809, to: 3231, len: 0.51, gain: 0.131 });
      strings(b, t + 0.21, 587.33, 0.095);
    },
    wings: (b, t) => {
      for (let i = 0; i < 3; i++)
        b.brush(t + i * 0.117, { len: 0.14, hz: 1511 + 422 * i, gain: 0.175 - i * 0.031 });
      b.drip(t + 0.26, { hz: 878, len: 0.208, gain: 0.13 });
    },
    turn: (b, t) => b.tap(t, { what: 'wood', hard: 0.4, size: 0.81, gain: 0.158 }),
  },
  on: { app: 'turn' },
};
