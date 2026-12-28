/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// “Escapement in D”. Six-eight bell canon, harp, keys and a pair of uneven ticks.

import { song } from './sound/score.js';

const bells = [
  '0 . 2 4 - 5 | 4 - 2 1 - . | 3 - 6 5 - 3 | 2 - - . -1 0',
  '1 3 5 6 - 4 | 7 . 4 2 - 1 | 0 - . 1 2 4 | 3 - 2 1 - .',
  '0 . 2 4 - . | 6 - 5 4 - 2 | 3 . 2 1 - 4 | 1 - - 0 -1 0',
  '5 . 4 3 4 5 | 6 - 5 4 - 2 | 1 - - 4 . 3 | 2 - 1 0 - .',
  '2 . 4 7 - 6 | 5 . 3 2 1 2 | 4 - 5 7 - 4 | 6 - . 3 - 1',
  '5 . 3 1 - 0 | 2 . 1 0 - - | 1 - 2 4 . -1 | 0 - - - . .',
].join(' | ');
const escapement = (b, t, n, quiet = 0.09) => {
  for (let i = 0; i < n; i++)
    b.tap(t + 0.049 * i + i * i * 0.0026, {
      what: 'metal',
      size: i % 2 ? 1.23 : 0.86,
      hard: 0.42,
      gain: quiet * (1 - (0.42 * i) / n),
    });
};
const arpeggio = (b, t, tones, step = 0.22) =>
  tones.forEach((hz, j) => {
    b.struck(t + step * j, { kind: 'glass', hz, len: 1.82, gain: 0.116 / (1 + 0.098 * j) });
  });
export const plan = {
  room: { size: 3.34, wet: 0.225 },
  music: song({
    bpm: 74,
    bar: 6,
    steps: 8,
    root: 'D3',
    mode: 'dorian',
    chords: '0 4 3 2 | 1 2 0 4 | 0 -1 1 4 | 3 -1 4 0 | 2 3 0 -1 | 3 2 4 0',
    parts: [
      {
        tune: bells,
        root: 'D4',
        pan: -0.18,
        loose: 0.012,
        play: (b, t, n) =>
          b.struck(t, { kind: 'bell', hz: n.hz, len: 0.55 + n.len * 1.12, gain: 0.099 * n.loud }),
      },
      {
        hand: '0 2 1 . 2 1 | 0 . 1 2 3 2 | 0 . 2 . 3 1 | 0 2 . 3 2 1',
        near: 'G3',
        pan: 0.38,
        loose: 0.013,
        play: (b, t, n) => b.pluck(t, { hz: n.hz, len: 0.95, bright: 0.31, gain: 0.115 * n.loud }),
      },
      {
        bass: 'x - - 4 - . | x - . . 2 4 | x - - 4 - . | x - 4 2 . .',
        root: 'D2',
        play: (b, t, n) => b.bass(t, { hz: n.hz, len: 0.93 * n.len, gain: 0.176 * n.loud, cut: 510 }),
      },
      {
        hold: '. . . x - . | x - - . . .',
        near: 'G3',
        in: [0, 1, 4],
        play: (b, t, n) =>
          n.notes.forEach((hz, j) =>
            b.keys(t + 0.034 * j, { hz, len: n.len + 0.73, bite: 0.2, gain: 0.049 * n.loud }),
          ),
      },
      {
        tune: '. . . 0 - . | 2 . 4 7 - 5 | . . . 3 - . | 2 - - . . .',
        root: 'D4',
        in: [2, 3],
        pan: 0.17,
        play: (b, t, n) => b.struck(t, { kind: 'glass', hz: n.hz, len: n.len + 0.8, gain: 0.062 * n.loud }),
      },
      {
        hits: 'x . o x . . | x o . x . o',
        pan: -0.24,
        play: (b, t, n) =>
          b.tap(t, { what: 'metal', hard: 0.44, size: 1.11 + 0.36 * n.loud, gain: 0.049 * n.loud }),
      },
    ],
  }),
  effects: {
    moon: (b, t) => {
      escapement(b, t, 6);
      b.whoosh(t + 0.16, { from: 1420, to: 150, len: 1.21, gain: 0.126 });
      arpeggio(b, t + 0.74, [220, 293.66, 440, 659.26], 0.125);
    },
    meridian: (b, t) => {
      escapement(b, t, 12);
      arpeggio(b, t + 0.21, [587.33, 440, 329.63, 220], 0.31);
    },
    key: (b, t) => {
      escapement(b, t, 11, 0.154);
      b.tap(t + 0.96, { what: 'wood', size: 1.3, gain: 0.18 });
      arpeggio(b, t + 0.98, [880, 987.77], 0.16);
    },
    stars: (b, t) => arpeggio(b, t, [369.99, 440, 659.26, 880, 738.99, 587.33, 440, 880], 0.23),
    bars: (b, t) => {
      escapement(b, t, 14);
      b.whoosh(t + 0.14, { from: 180, to: 970, len: 1.1, gain: 0.152 });
      b.struck(t + 1.18, { kind: 'bell', hz: 146.83, len: 3.41, gain: 0.137 });
    },
    // Each set of counterweights has its own timbre and timing.
    catch: (b, t) => {
      escapement(b, t, 2, 0.129);
      b.tap(t + 0.097, { what: 'metal', size: 2.33, hard: 0.78, gain: 0.128 });
    },
    orbits: (b, t) => {
      b.struck(t, { kind: 'glass', hz: 587.33, len: 0.424, gain: 0.104 });
      b.struck(t + 0.064, { kind: 'glass', hz: 880, len: 0.38, gain: 0.084 });
      b.struck(t + 0.128, { kind: 'glass', hz: 1174.66, len: 0.344, gain: 0.071 });
    },
    hourglass: (b, t) => {
      b.tap(t, { what: 'glass', size: 1.5, gain: 0.096 });
      b.whoosh(t + 0.027, { from: 3070, to: 1175, len: 0.29, q: 0.67, gain: 0.074 });
      b.tap(t + 0.216, { what: 'glass', size: 1.96, gain: 0.059 });
    },
    change: (b, t) => {
      escapement(b, t, 3, 0.15);
      b.struck(t + 0.145, { kind: 'glass', hz: 880, len: 0.51, gain: 0.075 });
    },
    tick: (b, t) => escapement(b, t, 2, 0.066),
  },
  on: { stop: 'tick' },
};
