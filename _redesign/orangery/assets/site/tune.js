/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// “Beneath the lime trees”. A wind melody over the turning figures of a fingerpicked waltz.

import { song } from './sound/score.js';
const theme = [
  '2 - 4 6 7 4 | 5 - - 0 2 3 | 4 - 3 2 1 0 | -1 - - . 0 1',
  '2 - 4 6 8 7 | 5 - 3 4 2 0 | 1 3 5 7 6 4 | 2 - 1 0 - .',
  '4 7 - 6 5 4 | 3 - 1 . 0 1 | 2 5 - 4 3 2 | 1 - - . 0 1',
  '2 5 - 8 7 5 | 7 - 4 . 3 2 | 1 - 3 5 4 3 | 2 - 0 . 2 4',
  '6 - 8 9 8 6 | 7 - - 5 4 3 | 4 2 0 2 4 2 | 1 - - . 0 1',
  '2 - 4 6 7 4 | 5 - 3 1 3 5 | 6 - 4 1 0 -1 | 0 - - - . .',
].join(' | ');
function leaves(b, t) {
  b.whoosh(t, { from: 330, to: 2080, gain: 0.071, q: 0.71, len: 0.62 });
  b.whoosh(t + 0.33, { from: 2230, to: 338, gain: 0.11, q: 0.63, len: 0.91 });
  b.tap(t + 0.102, { what: 'paper', size: 1.53, gain: 0.16 });
}
function spray(b, t) {
  b.whoosh(t, { from: 6321, to: 2532, len: 1.31, gain: 0.079, q: 0.94 });
  for (let i = 0; i < 13; i++)
    b.drip(t + 0.2 + i * 0.117 + b.dice() * 0.04, {
      hz: 592 + b.dice() * 1662,
      len: 0.065 + b.dice() * 0.094,
      gain: 0.034 + b.dice() * 0.066,
    });
}
export const plan = {
  room: { size: 2.76, wet: 0.211 },
  music: song({
    root: 'D3',
    mode: 'major',
    bpm: 87,
    bar: 6,
    steps: 8,
    chords: '0 -2 0 -3 | 0 -2 -3 0 | -3 1 -2 -3 | -2 0 -3 0 | 2 -2 0 4 | 0 3 4 0',
    parts: [
      {
        tune: theme,
        root: 'D4',
        pan: 0.14,
        loose: 0.015,
        play: (b, t, n) =>
          b.blown(t, {
            hz: n.hz,
            len: n.len + 0.075,
            breath: 0.24,
            gain: n.loud * 0.131,
            cut: 1940,
            vibrato: 9,
          }),
      },
      {
        hand: '. 0 2 1 2 0 | . 1 3 2 1 0 | . 0 1 2 0 1 | . 1 2 1 3 2',
        near: 'D3',
        loose: 0.018,
        pan: -0.41,
        play: (b, t, n) => b.pluck(t, { hz: n.hz, len: 1.36, gain: n.loud * 0.126, bright: 0.33 }),
      },
      {
        bass: 'x - - 4 - 2 | x - - 4 - -',
        root: 'D2',
        play: (b, t, n) => b.bass(t, { hz: n.hz, len: n.len + 0.04, cut: 390, gain: n.loud * 0.153 }),
      },
      {
        hold: '. . x - x . | . . x - - .',
        near: 'A3',
        in: [0, 2, 4],
        loose: 0.021,
        pan: 0.28,
        play: (b, t, n) =>
          n.notes.forEach((hz, j) =>
            b.keys(t + j * 0.031, { hz, len: 1.45, bite: 0.52, ratio: 3.004, gain: 0.061 * n.loud }),
          ),
      },
      {
        hand: '1 3 2 4 2 1 | . 3 2 3 1 . | 2 1 3 2 1 0 | 1 - 2 - 1 .',
        near: 'D4',
        pan: 0.47,
        in: [1, 3],
        loose: 0.029,
        play: (b, t, n) => b.struck(t, { kind: 'glass', hz: n.hz, len: 1.13, gain: n.loud * 0.053 }),
      },
    ],
  }),
  effects: {
    buzz: (b, t) => {
      leaves(b, t);
      for (const d of [-1, 1])
        b.pan(0.48 * d).blown(t + (d + 1) * 0.13, {
          hz: 243 + d * 23,
          len: 0.73,
          cut: 1090,
          breath: 0.075,
          vibrato: 116,
          gain: 0.093,
        });
      b.drip(t + 0.863, { hz: 1652, gain: 0.104, len: 0.173 });
    },
    snip: (b, t) => {
      b.whoosh(t, { from: 434, to: 2180, len: 0.22, gain: 0.124 });
      b.tap(t + 0.297, { what: 'metal', size: 1.18, gain: 0.267 });
      b.tap(t + 0.359, { what: 'wood', size: 0.65, gain: 0.127 });
      leaves(b, t + 0.412);
    },
    pour: (b, t) => {
      b.tap(t, { what: 'metal', size: 1.31, gain: 0.118 });
      spray(b, t + 0.14);
    },
    roll: (b, t) => {
      b.whoosh(t, { from: 331, to: 134, len: 1.14, q: 2.31, gain: 0.17 });
      [0.04, 0.48, 0.752, 1.137].forEach((when, j) => {
        b.tap(t + when, { what: 'wood', size: 2.17 - 0.103 * j, gain: 0.153 - 0.013 * j });
      });
      b.drip(t + 1.22, { hz: 309, gain: 0.137, len: 0.191 });
    },
    clear: (b, t) => {
      b.whoosh(t, { from: 102, to: 2892, len: 0.76, q: 0.76, gain: 0.137 });
      b.struck(t + 0.37, { kind: 'glass', hz: 879.8, len: 1.81, gain: 0.147 });
      spray(b, t + 0.31);
    },
    // The two shells meet on a dry click. The paper wings follow with
    // the same rhythm, then the bell flowers answer a fourth apart.
    beetles: (b, t) => {
      b.tap(t, { what: 'wood', size: 0.61, gain: 0.123 });
      b.tap(t + 0.103, { what: 'wood', size: 0.97, gain: 0.147 });
    },
    flutter: (b, t) => {
      b.tap(t, { what: 'paper', size: 1.39, gain: 0.115 });
      b.whoosh(t + 0.073, { from: 1042, to: 3210, len: 0.192, gain: 0.052, q: 0.93 });
    },
    bells: (b, t) => {
      b.drip(t, { hz: 659.25, gain: 0.083, len: 0.088 });
      b.drip(t + 0.11, { hz: 880, gain: 0.092, len: 0.196 });
    },
    change: (b, t) => {
      b.tap(t, { what: 'paper', size: 1.44, gain: 0.138 });
      b.drip(t + 0.08, { hz: 958, gain: 0.097, len: 0.149 });
    },
    leaves,
  },
  on: { stop: 'leaves' },
};
