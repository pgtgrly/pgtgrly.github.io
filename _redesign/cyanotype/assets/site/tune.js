/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// "Ferric blue". Bell harmonics answer a slow keyboard across a 24-bar progression.
import { song } from './sound/score.js';
const sketch = [
  '2 - - . . 4 3 - | 2 - 0 - - - . . | 4 - 3 . 1 - 0 - | -1 - . . 1 2 3 -',
  '4 - 6 - 7 - 6 - | 4 - - 2 . 0 1 . | 2 - . 3 . 1 - . | 0 - - - - - . .',
  '4 - 2 - 1 . 0 - | 3 - - . 2 - . . | 1 - - 3 2 - 4 - | 6 - - - 5 - 4 .',
  '7 - 6 - 4 - - . | 5 4 3 - - 1 . . | 2 - 4 - 1 - 0 - | -1 - - - - - . .',
  '2 - - 3 . 6 4 - | 2 - 1 - - 3 2 . | 0 - 4 - - . -1 - | 1 - 2 4 2 - . .',
  '5 - - . 3 . 2 - | 0 - - . -1 . 1 - | 2 - . 3 . 1 2 1 | 0 - - - - - . .',
].join(' | ');
export const plan = {
  room: { size: 2.8, wet: 0.28 },
  music: song({
    bpm: 78,
    steps: 8,
    bar: 8,
    root: 'F3',
    mode: 'lydian',
    chords: '0 -2 1 4 | 3 2 -1 0 | 2 1 -1 4 | 0 -2 1 -1 | 0 4 -2 1 | 3 0 4 0',
    parts: [
      {
        tune: sketch,
        root: 'F4',
        pan: 0.16,
        loose: 0.013,
        play: (b, t, n) =>
          b.struck(t, {
            hz: n.hz,
            kind: 'glass',
            len: n.len * 1.2 + 0.9,
            gain: n.step % 8 === 0 ? 0.105 : 0.072,
          }),
      },
      {
        bass: 'x - - - . . 2 . | x - - - - - . .',
        root: 'F2',
        play: (b, t, n) => b.bass(t, { hz: n.hz, len: n.len * 0.86, gain: 0.16, cut: 480 }),
      },
      {
        hand: '0 1 . 2 1 . 2 3 | 0 . 1 2 . 1 . . | 0 2 1 . 2 . 3 1 | 0 . . 1 0 . 2 .',
        near: 'A3',
        pan: -0.26,
        loose: 0.018,
        play: (b, t, n) => b.keys(t, { hz: n.hz, len: n.len + 0.79, gain: n.step % 8 ? 0.065 : 0.125 }),
      },
      {
        hold: 'x - - - - - . .',
        near: 'A3',
        in: [0, 2, 3],
        play: (b, t, n) =>
          n.notes.forEach((hz, i) =>
            b.pad(t + 0.05 * i, { hz, gain: 0.039, len: n.len, attack: 0.63, release: 1.5, cut: 1600 }),
          ),
      },
      {
        hand: '. . . 1 2 . 4 . | . . 3 . . 4 . .',
        near: 'F4',
        pan: 0.39,
        in: [1, 4],
        play: (b, t, n) => b.pluck(t, { hz: n.hz, len: 1.95, gain: 0.062, bright: 0.58 }),
      },
    ],
  }),
  effects: {
    water: (b, t) => {
      b.whoosh(t, { from: 860, to: 1920, len: 1.49, gain: 0.098 });
      for (let i = 0; i < 12; i++)
        b.drip(t + 0.041 * i, { hz: 488 + 87 * i + 95 * Math.cos(4 * i), gain: 0.088, len: 0.12 });
    },
    grain: (b, t) => {
      for (let i = 0; i < 8; i++)
        b.tap(t + 0.046 * i, { what: 'wood', size: 0.36 + 0.12 * Math.sin(i), gain: 0.11 / (i * 0.23 + 1) });
    },
    snap: (b, t) => {
      b.tap(t, { what: 'wood', size: 1.04, hard: 0.87, gain: 0.26 });
      b.tap(t + 0.069, { what: 'metal', size: 0.55, gain: 0.102 });
      b.whoosh(t + 0.07, { from: 2080, to: 940, len: 0.62, gain: 0.13 });
    },
    open: (b, t) =>
      [349, 440, 523, 659, 698].forEach((hz, i) =>
        b.struck(t + i * 0.081, { kind: 'glass', hz, gain: 0.096, len: 1.4 }),
      ),
    puff: (b, t) => b.whoosh(t, { from: 3680, to: 850, len: 1.26, gain: 0.16 }),
    dip: (b, t) => {
      b.drip(t, { hz: 659, gain: 0.19 });
      b.drip(t + 0.09, { hz: 988, gain: 0.17 });
    },
  },
  on: { app: 'dip', stop: 'puff' },
};
