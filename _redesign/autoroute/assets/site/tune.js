/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Signals going round a board: three short loops on three clocks, and now and then one of them finds a new way home.
import { song } from './sound/score.js';
import { hz } from './sound/theory.js';

export const plan = {
  room: { size: 0.6, wet: 0.14, dull: 0.2 },
  music: song({
    bpm: 128,
    steps: 16,
    bar: 16,
    root: 'E4',
    mode: 'dorian',
    chords: '0 0 3 3 | 0 0 6 4- | 2 2 3 3 | 6 6 0 0',
    parts: [
      {
        hand: '0 . 2 1 . 3 . 2 0 . 4 . 1 . 3 .',
        near: 'B3',
        pan: -0.4,
        play: (band, when, n) => band.chip(when, { hz: n.hz, len: 0.07, gain: 0.05 * n.loud, duty: 0.25 }),
      },
      {
        hand: '4 . . 5 . . 3 . . 5 . .',
        near: 'E5',
        in: [1, 2, 3, 4, 5],
        pan: 0.5,
        play: (band, when, n) => band.keys(when, { hz: n.hz, len: 0.18, gain: 0.07 * n.loud, bite: 2.4 }),
      },
      {
        bass: 'x . . x . . x . . x . . 4 . 6 .',
        play: (band, when, n) =>
          band.bass(when, { hz: n.hz, len: 0.14, gain: 0.2, shape: 'square', cut: 380 }),
      },
      {
        tune: `. . . . 7 - - - 8 - - - 9 - - - | 11 - - - - - - - 9 - 8 - 7 - - - | . . . . 7 - - - 5 - - - 3 - - - | 7 - - - - - - - . . . . . . . . |
               . . . . 9 - - - 8 - - - 7 - - - | 4 - - - - - - - 7 - 8 - 9 - - - | . . . . 10 - - - 8 - - - 6 - - - | 8 - - - - - - - . . . . . . . . |
               . . . . 11 - - - 9 - - - 6 - - - | 9 - - - - - - - 8 - 6 - 4 - - - | . . . . 7 - - - 9 - - - 10 - - - | 12 - - - 10 - - - . . . . . . . . |
               . . . . 8 - - - 6 - - - 3 - - - | 6 - - - - - - - 5 - 3 - 1 - - - | . . . . 2 - - - 4 - - - 7 - - - | 7 - - - - - - - . . . . . . . .`,
        round: (r) => r % 2 === 1,
        play: (band, when, n) =>
          band.blown(when, {
            hz: n.hz,
            len: n.len * 0.8,
            attack: 0.02,
            release: 0.12,
            gain: 0.1 * n.loud,
            shape: 'triangle',
            cut: 3400,
            breath: 0,
            vibrato: 8,
          }),
      },
      {
        hits: 'X . . . . . o . X . . . . . . .',
        play: (band, when, n) => band.kick(when, { gain: 0.294 * n.loud, len: 0.18 }),
      },
      {
        hits: '. . o . x . o . . . o . x . . o',
        pan: 0.2,
        play: (band, when, n) => band.tap(when, { what: 'plastic', size: 0.6, gain: 0.16 * n.loud }),
      },
    ],
  }),
  effects: {
    hello: (band, when, o) =>
      ['E5', 'B5', 'E6'].forEach((n, i) =>
        band.chip(when + i * 0.06, { hz: hz(n), len: 0.05, gain: 0.1 * o.gain }),
      ),
    bark: (band, when, o) =>
      [0, 0.11].forEach((d) =>
        band.chip(when + d, { hz: 330, slide: 0.5, len: 0.06, gain: 0.15 * o.gain, duty: 0.5 }),
      ),
  },
};
