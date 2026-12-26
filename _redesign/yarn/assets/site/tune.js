/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Knit two, purl two, on a guitar by the stove. A recorder comes in when it has finished its tea.
import { song } from './sound/score.js';
import { hz } from './sound/theory.js';

export const plan = {
  room: { size: 0.7, wet: 0.12, dull: 0.7 },
  places: { stove: { what: 'fire', gain: 0.05 } },
  music: song({
    bpm: 94,
    steps: 16,
    bar: 16,
    root: 'A4',
    mode: 'major',
    chords: '0 0 3 0 | 5 1 4 4 | 0 2 3 0 | 1 4 0 0',
    parts: [
      {
        bass: 'x - - - 4 - - - x - - - 4 - - -',
        play: (band, when, n) => band.pluck(when, { hz: n.hz, len: 1.2, gain: 0.34, bright: 0.25 }),
      },
      {
        hand: '. . 1 . . 2 . 1 . . 2 . . 1 . 2',
        near: 'C#5',
        loose: 0.01,
        play: (band, when, n) => band.pluck(when, { hz: n.hz, len: 1.1, gain: 0.21 * n.loud, bright: 0.35 }),
      },
      {
        tune: `4 - - - 4 - 5 - 4 - 2 - 0 - - - | 2 - - - 2 - 4 - 7 - - - . . . . | 5 - - - 5 - 7 - 5 - 3 - 5 - - - | 4 - - - - - - - . . . . . . . . |
               7 - - - 7 - 9 - 7 - 5 - 2 - - - | 3 - - - 3 - 5 - 8 - - - . . . . | 6 - - - 6 - 8 - 6 - 4 - 1 - - - | 4 - - - - - - - . . . . . . . . |
               9 - - - 7 - 4 - 7 - 9 - 11 - - - | 8 - - - 6 - 4 - 6 - - - . . . . | 7 - - - 5 - 3 - 5 - 7 - 10 - - - | 9 - - - 7 - - - . . . . . . . . |
               8 - - - 5 - 3 - 5 - 3 - 1 - - - | 1 - - - 3 - 4 - 6 - - - . . . . | 4 - - - 2 - - - 0 - - - - - - - | . . . . . . . . . . . . . . . .`,
        round: (r) => r % 2 === 1,
        pan: 0.25,
        play: (band, when, n) =>
          band.blown(when, {
            hz: n.hz,
            len: n.len * 0.88,
            attack: 0.03,
            release: 0.08,
            gain: 0.12 * n.loud,
            shape: 'triangle',
            cut: 3400,
            breath: 0.35,
            vibrato: 9,
          }),
      },
      // the needles
      {
        hits: 'x . x . . . . . x . x . . . . .',
        pan: -0.4,
        play: (band, when) => band.tap(when, { what: 'metal', size: 0.55, gain: 0.05, hard: 0.2 }),
      },
    ],
  }),
  effects: {
    hello: (band, when, o) =>
      ['E5', 'A5'].forEach((n, i) =>
        band.blown(when + i * 0.13, { hz: hz(n), len: 0.1, gain: 0.2 * o.gain, breath: 0.4 }),
      ),
    bark: (band, when, o) =>
      [0, 0.16].forEach((d) => band.tap(when + d, { what: 'cloth', size: 0.7, gain: 0.95 * o.gain })),
  },
};
