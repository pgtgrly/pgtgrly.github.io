/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// After midnight at the far table: a slow bolero for nylon strings, hand drums and somebody humming.
import { song } from './sound/score.js';
import { hz } from './sound/theory.js';

export const plan = {
  room: { size: 1.0, wet: 0.16, dull: 0.6 },
  places: { room: { what: 'room', gain: 0.16 } },
  music: song({
    bpm: 96,
    steps: 16,
    bar: 16,
    root: 'G4',
    mode: 'minor',
    chords: '0 0 3 3 | 6 6 2 4+ | 5 5 1 4+ | 0 4+ 0 0',
    parts: [
      {
        hand: '0 . 2 . 1 . 3 2 0 . 2 . 1 . 2 .',
        near: 'Bb3',
        loose: 0.012,
        pan: -0.25,
        play: (band, when, n) => band.pluck(when, { hz: n.hz, len: 1, gain: 0.22 * n.loud, bright: 0.35 }),
      },
      {
        bass: 'x - - - . . 4 - x - - - 4 - - -',
        play: (band, when, n) => band.bass(when, { hz: n.hz, len: 0.45, gain: 0.4, cut: 300 }),
      },
      {
        hits: 'X . o x . o x . X . o x x . x o',
        pan: 0.3,
        play: (band, when, n) =>
          band.tap(when, { what: 'skin', size: n.loud > 0.8 ? 1.6 : 0.7, gain: 0.5 * n.loud }),
      },
      {
        tune: `4 - - - - - 2 - 4 - 5 - 4 - - - | 2 - - - 0 - - - . . . . . . . . | 5 - - - - - 3 - 5 - 7 - 5 - - - | 3 - - - - - - - . . . . . . . . |
               8 - - - - - 6 - 8 - 10 - 8 - - - | 6 - - - 3 - - - . . . . . . . . | 6 - - - - - 4 - 6 - 8 - 6 - - - | 6# - - - 4 - - - . . . . . . . . |
               9 - - - - - 7 - 9 - 7 - 5 - - - | 7 - - - 5 - - - . . . . . . . . | 5 - - - - - 3 - 5 - 3 - 1 - - - | 4 - - - 6# - - - . . . . . . . . |
               7 - - - - - 4 - 2 - 4 - 7 - - - | 6# - - - 4 - - - 1 - - - 4 - - - | 0 - - - - - - - - - - - . . . . | . . . . . . . . . . . . . . . .`,
        round: (r) => r % 2 === 1,
        loose: 0.03,
        pan: 0.1,
        play: (band, when, n) =>
          band.blown(when, {
            hz: n.hz,
            from: n.hz * 0.95,
            len: n.len * 0.95,
            attack: 0.07,
            release: 0.2,
            gain: 0.13 * n.loud,
            shape: 'triangle',
            cut: 1500,
            breath: 0.2,
            vibrato: 28,
          }),
      },
      {
        hits: '. . . . x . . . . . . . x . . .',
        pan: -0.45,
        play: (band, when) => band.tap(when, { what: 'wood', size: 0.6, gain: 0.14 }),
      },
    ],
  }),
  effects: {
    hello: (band, when, o) =>
      ['D5', 'G5'].forEach((n, i) =>
        band.pluck(when + i * 0.11, { hz: hz(n), len: 0.7, gain: 0.34 * o.gain, bright: 0.4 }),
      ),
    bark: (band, when, o) =>
      [0, 0.14].forEach((d) => {
        band.tap(when + d, { what: 'plastic', size: 1.2, gain: 0.5 * o.gain });
        band.tap(when + d + 0.03, { what: 'plastic', size: 1.3, gain: 0.3 * o.gain });
      }),
  },
};
