/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Nine beats. A flute and a bright double course trade a Hijaz phrase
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
    // a drop falls on the water and opens
    drop: (b, t) => {
      b.drip(t, { hz: 438, len: 0.176, gain: 0.23 });
      b.drip(t + 0.096, { hz: 641, len: 0.233, gain: 0.09 });
      strings(b, t + 0.12, [293.665, 311.127, 369.994, 440][Math.floor(t * 7) % 4], 0.07);
    },
    // the teeth of the comb go into the ink
    comb: (b, t) => {
      for (let i = 0; i < 7; i++)
        b.tap(t + 0.043 * i, { what: 'wood', size: 1.56 - i * 0.142, gain: 0.125 - i * 0.011 });
      b.brush(t + 0.2, { len: 0.7, hz: 1650, gain: 0.09 });
    },
    // the sheet comes off the water
    sheet: (b, t) => {
      b.brush(t, { len: 0.52, hz: 2244, gain: 0.161 });
      b.whoosh(t + 0.09, { from: 809, to: 3231, len: 0.51, gain: 0.131 });
      for (let i = 0; i < 6; i++)
        b.drip(t + 0.4 + i * 0.13, { hz: 700 + 160 * (i % 3), len: 0.15, gain: 0.07 });
      for (const [i, hz] of [293.665, 369.994, 440, 587.33].entries())
        strings(b, t + 0.3 + 0.089 * i, hz, 0.12);
    },
    // the ink of one app is stirred until another one is there
    turn: (b, t) => {
      b.whoosh(t, { from: 380, to: 1100, len: 0.42, gain: 0.1 });
      b.tap(t + 0.3, { what: 'wood', hard: 0.4, size: 0.81, gain: 0.13 });
    },
    'fall-land': (b, t) => b.drip(t, { hz: 392, len: 0.14, gain: 0.13 }),
    'fall-pop': (b, t) => {
      for (const [i, hz] of [293.665, 369.994, 440, 587.33, 739.99].entries())
        strings(b, t + 0.06 * i, hz, 0.1);
    },
    'crowd-gate': (b, t) => strings(b, t, 440, 0.1),
    'crowd-pull': (b, t) => b.whoosh(t, { from: 900, to: 300, len: 0.4, gain: 0.08 }),
    'crowd-fling': (b, t) => b.whoosh(t, { from: 400, to: 1900, len: 0.35, gain: 0.1 }),
    'rim-bounce': (b, t) => b.tap(t, { what: 'wood', size: 0.6, gain: 0.12 }),
    'rim-shatter': (b, t) => {
      b.drip(t, { hz: 880, len: 0.12, gain: 0.12 });
      b.drip(t + 0.05, { hz: 1320, len: 0.12, gain: 0.08 });
    },
    'rim-pop': (b, t) => {
      for (const [i, hz] of [440, 587.33, 739.99].entries()) strings(b, t + 0.07 * i, hz, 0.1);
    },
    'grains-slide': (b, t) => b.brush(t, { len: 0.6, hz: 3100, gain: 0.08 }),
  },
  on: { app: 'turn' },
};
