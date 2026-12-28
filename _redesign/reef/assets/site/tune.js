/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// "Blue Window", 24 bars in seven, heard in groups of two, two and three.
// A marimba above a quiet low swell. A second reply comes from the far side of the reef.
import { song } from './sound/score.js';
const theme = [
  '0 - 2 4 6 4 - | 3 - 2 - 0 2 3 | 5 4 3 0 2 - . | 4 - - 2 1 - -',
  '0 2 4 - 6 4 7 | 8 - 7 - 4 - 6 | 5 4 2 - 3 2 1 | 0 - - - . . -2',
  '0 - 4 - 5 6 7 | 5 3 . 2 4 - 2 | 1 - 2 1 0 2 3 | 6 - - - 3 1 -',
  '2 4 5 - 7 6 4 | 3 - 2 - 0 - 1 | -1 0 2 1 4 - - | 1 - - 2 4 - .',
  '0 - 2 4 6 - 4 | 3 - 2 4 7 5 3 | 5 - 4 2 0 2 4 | 6 - - - 5 4 3',
  '2 4 5 6 7 - 6 | 5 - 2 0 3 - . | 1 2 3 - -1 0 1 | 0 - - - - . .',
].join(' | ');
const bubbles = (b, t, hz, gain = 0.19) => {
  for (let i = 0; i < 5; i++) {
    b.pan(i % 2 ? 0.31 : -0.25).drip(t + (i * i + i) * 0.015, {
      hz: hz * (1 + 0.16 * i),
      len: 0.088 + 0.018 * i,
      gain: gain * (1 - 0.13 * i),
    });
  }
};
function sweep(b, t) {
  b.whoosh(t, { from: 380, to: 790, len: 0.58, gain: 0.17, q: 0.72 });
  bubbles(b, t + 0.23, 333, 0.1);
}
export const plan = {
  room: { size: 2.15, wet: 0.33 },
  places: { tide: { what: 'underwater', gain: 0.065 } },
  opens: { play: 'settle', wait: 0.4 },
  music: song({
    root: 'D4',
    mode: 'mixolydian',
    bar: 7,
    steps: 8,
    bpm: 94,
    chords: '0 3 5 4 | 0 4 3 0 | 5 3 1 6 | 2 3 6 4 | 0 3 5 6 | 0 3 6 0',
    parts: [
      {
        tune: theme,
        pan: 0.09,
        play: (b, t, n) => {
          b.struck(t, { kind: 'marimba', hz: n.hz, len: 0.54 + n.len * 0.48, gain: 0.24 * n.loud });
          b.keys(t, { hz: n.hz, len: n.len * 1.8, bite: 0.6, ratio: 2.02, gain: 0.076 * n.loud });
        },
      },
      {
        bass: 'x - . 4 x - - | x - - . 2 . 4 | x . x - 4 - . | x - - -3 x - .',
        play: (b, t, n) => b.bass(t, { hz: n.hz, gain: 0.19 * n.loud, cut: 370, len: n.len * 1.3 }),
      },
      {
        hand: '0 2 . 3 . 1 3 | 2 . 1 0 . 2 . | 0 . 3 . 1 . 2 | 1 2 . 3 0 . .',
        near: 'B3',
        pan: -0.42,
        loose: 0.022,
        play: (b, t, n) => b.pluck(t, { hz: n.hz, bright: 0.38, gain: 0.125 * n.loud, len: 1.27 }),
      },
      {
        hold: 'x - - - x - - | x - - - - . . | . . x - - - - | x - - - - - .',
        near: 'E4',
        size: 4,
        play: (b, t, n) =>
          n.notes.forEach((hz, i) => b.blown(t + i * 0.03, { hz, len: n.len * 1.5, gain: 0.04 * n.loud })),
      },
      {
        hand: '. . 2 4 . 5 3 | . 2 4 . . . . | 1 . 3 4 . . 5 | 4 . . . 3 2 .',
        near: 'C5',
        pan: 0.47,
        in: [1, 2, 3],
        play: (b, t, n) => b.drip(t, { hz: n.hz, gain: 0.058 * n.loud, len: 0.3 }),
      },
      {
        hits: 'X . o . x . o | X . o x . o .',
        pan: -0.22,
        play: (b, t, n) => b.tap(t, { what: 'wood', size: 1.79, hard: 0.34, gain: 0.105 * n.loud }),
      },
      {
        hits: 'x . . . . o . | x . . . o . .',
        in: [1, 2],
        pan: 0.22,
        play: (b, t, n) => b.drum(t, { kind: 'deep', hz: 135, gain: 0.127 * n.loud }),
      },
    ],
  }),
  effects: {
    grow: (b, t) => {
      b.tap(t, { what: 'stone', size: 0.76, gain: 0.17 });
      bubbles(b, t + 0.04, 490);
    },
    open: (b, t) => {
      b.tap(t, { what: 'stone', size: 1.43, gain: 0.2 });
      b.struck(t + 0.14, { kind: 'glass', hz: 884, len: 0.89, gain: 0.2 });
      bubbles(b, t + 0.25, 557, 0.149);
    },
    settle: (b, t) => bubbles(b, t, 285, 0.15),
    dive: (b, t) => {
      b.whoosh(t, { from: 1300, to: 190, len: 0.25, gain: 0.188, q: 0.92 });
      bubbles(b, t + 0.12, 420, 0.095);
    },
    bank: sweep,
  },
  on: { app: 'settle', stop: 'settle' },
};
