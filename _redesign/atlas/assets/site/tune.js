/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// A boat song for a map: harp for the water, a reed for the far coast, and a cello that has been there before.
import { song } from './sound/score.js';
import { hz } from './sound/theory.js';

export const plan = {
  room: { size: 1.8, wet: 0.24, dull: 0.5 },
  music: song({
    bpm: 64,
    steps: 12,
    bar: 12,
    root: 'G4',
    mode: 'major',
    chords: '0 5 3 4 | 0 2 3 4 | 5 2 3 0 | 1 4 0 0',
    parts: [
      {
        hand: '0 1 2 3 2 1 0 1 2 3 2 1',
        near: 'D4',
        pan: -0.3,
        loose: 0.015,
        play: (band, when, n) => band.pluck(when, { hz: n.hz, len: 1.8, gain: 0.17 * n.loud, bright: 0.45 }),
      },
      {
        tune: `4 - - - 5 4 2 - - 4 - - | 7 - - - - 5 4 - - . . . | 3 - - - 4 5 7 - - 5 - - | 6 - - - - - 4 - - . . . |
               9 - - - 8 7 4 - - 7 - - | 6 - - - - 4 8 - - . . . | 7 - - - 5 3 5 - - 7 - - | 8 - - - - - 6 - - . . . |
               9 - - - 7 5 7 - - 9 - - | 8 - - - 6 4 6 - - . . . | 5 - - - 7 5 3 - - 5 - - | 4 - - - - - 2 - - . . . |
               3 - - - 5 3 1 - - 3 - - | 4 - - - 3 1 -1 - - 1 - - | 0 - - - - - - - - . . . | . . . . . . . . . . . .`,
        round: (r) => r % 2 === 0,
        pan: 0.25,
        play: (band, when, n) =>
          band.blown(when, {
            hz: n.hz,
            len: n.len * 0.96,
            attack: 0.05,
            release: 0.12,
            gain: 0.1 * n.loud,
            shape: 'square',
            cut: 1900,
            breath: 0.1,
            vibrato: 20,
          }),
      },
      {
        bass: 'x - - - - - 4 - - - - -',
        play: (band, when, n) =>
          band.blown(when, {
            hz: n.hz,
            len: n.len * 0.9,
            attack: 0.12,
            release: 0.25,
            gain: 0.16,
            shape: 'sawtooth',
            cut: 420,
            breath: 0.03,
            vibrato: 14,
          }),
      },
      {
        hits: '. . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . x . . . . . . . .',
        pan: 0.6,
        play: (band, when) => band.struck(when, { hz: hz('D6'), kind: 'bell', len: 2, gain: 0.06 }),
      },
    ],
  }),
  effects: {
    hello: (band, when, o) =>
      ['D5', 'G5'].forEach((n, i) =>
        band.blown(when + i * 0.14, {
          hz: hz(n),
          len: 0.12,
          gain: 0.16 * o.gain,
          shape: 'square',
          cut: 1900,
        }),
      ),
    bark: (band, when, o) =>
      [0, 0.16].forEach((d) => band.tap(when + d, { what: 'paper', size: 1.6, gain: 0.8 * o.gain })),
  },
};
