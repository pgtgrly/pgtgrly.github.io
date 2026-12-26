/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Two guitars chopping and a clarinet with its sleeves rolled up. Lunch will be ready at the end of the tune.
import { song } from './sound/score.js';
import { hz } from './sound/theory.js';

export const plan = {
  room: { size: 0.8, wet: 0.12, dull: 0.4 },
  places: {
    hob: { what: { kind: 'white', type: 'bandpass', hz: 4200, q: 0.5, sway: [0.9, 900] }, gain: 0.012 },
  },
  music: song({
    bpm: 164,
    steps: 8,
    swing: 0.24,
    bar: 8,
    root: 'D4',
    mode: 'harmonic',
    chords: '0 0 4 4 | 4 4 0 0 | 3 3 0 0 | 5 4 0 0',
    parts: [
      {
        hold: 'x . X . x . X .',
        near: 'F4',
        pan: -0.35,
        play: (band, when, n) =>
          n.notes.forEach((h, i) =>
            band.pluck(when + i * 0.006, {
              hz: h,
              len: n.loud > 0.8 ? 0.14 : 0.3,
              gain: 0.11 * n.loud,
              bright: 0.75,
            }),
          ),
      },
      {
        bass: 'x - . . 4 - . .',
        play: (band, when, n) => band.pluck(when, { hz: n.hz, len: 0.6, gain: 0.5, bright: 0.12 }),
      },
      {
        tune: `4 - 3 2 0 - 2 - | 4 - 7 - - - . . | 6 - 5 4 1 - 4 - | 6 - 8 - - - . . |
               8 - 6 4 6 - 8 - | 10 - 8 6 4 - . . | 9 - 7 4 2 - 4 - | 7 - - - - - . . |
               10 - 9 7 5 - 7 - | 10 - 12 - - - . . | 11 - 9 7 4 - 7 - | 9 - 7 - - - . . |
               7 - 5 2 5 - 7 - | 8 - 6 4 1 - 3 - | 0 - 2 4 7 - 4 - | 7 - . . . . . .`,
        round: (r) => r % 3 !== 1,
        pan: 0.25,
        play: (band, when, n) =>
          band.blown(when, {
            hz: n.hz,
            from: n.hz * 0.96,
            len: n.len * 0.85,
            attack: 0.018,
            release: 0.05,
            gain: 0.14 * n.loud,
            shape: 'square',
            cut: 2000,
            breath: 0.1,
            vibrato: 18,
          }),
      },
      {
        hits: '. . x . . . x .',
        pan: 0.5,
        play: (band, when) => band.tap(when, { what: 'metal', size: 1.6, gain: 0.05 }),
      },
    ],
  }),
  effects: {
    hello: (band, when, o) =>
      ['A4', 'D5', 'F5'].forEach((n, i) =>
        band.blown(when + i * 0.07, { hz: hz(n), len: 0.06, gain: 0.2 * o.gain, shape: 'square', cut: 2000 }),
      ),
    bark: (band, when, o) =>
      [0, 0.13].forEach((d) => band.tap(when + d, { what: 'metal', size: 2.2, gain: 0.4 * o.gain })),
  },
};
