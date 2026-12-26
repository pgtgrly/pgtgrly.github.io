/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The back row of a classroom: a paper-and-comb, a recorder that was not practised, and pens on the desk.
import { song } from './sound/score.js';
import { hz } from './sound/theory.js';

export const plan = {
  room: { size: 0.9, wet: 0.14, dull: 0.3 },
  music: song({
    bpm: 109,
    steps: 8,
    swing: 0.2,
    bar: 8,
    root: 'F4',
    mode: 'major',
    chords: '0 3 0 4 | 0 3 4 0 | 5 1 4 0 | 3 0 4 0',
    parts: [
      {
        tune: `4 4 4 2 4 - . . | 5 5 5 3 5 - . . | 4 - 7 - 4 2 0 - | 1 - - - . . . . |
               2 2 2 0 2 - . . | 3 3 3 5 7 - . . | 6 - 8 - 6 4 1 - | 4 - - - . . . . |
               7 7 7 5 7 - . . | 8 8 5 3 5 - . . | 6 - 4 - 3 1 -1 - | 0 - - - . . . . |
               5 - 7 5 3 - 5 - | 4 - 7 4 2 - 4 - | 3 - 1 - -1 - 1 - | 0 - - - . . . .`,
        round: (r) => r % 3 !== 2,
        loose: 0.02,
        play: (band, when, n) =>
          band.blown(when, {
            hz: n.hz,
            len: n.len * 0.8,
            attack: 0.015,
            release: 0.04,
            gain: 0.1 * n.loud,
            shape: 'sawtooth',
            cut: 3400,
            breath: 0.4,
            vibrato: 30,
          }),
      },
      {
        hand: '. 2 . 1 . 2 . 3',
        near: 'C5',
        in: [1, 2, 3, 4, 5],
        pan: 0.4,
        loose: 0.03,
        play: (band, when, n) =>
          band.blown(when, {
            hz: n.hz * 1.006,
            len: 0.12,
            attack: 0.02,
            gain: 0.07,
            shape: 'triangle',
            breath: 0.6,
            vibrato: 0,
          }),
      },
      {
        hold: 'x . x . x . x .',
        near: 'A3',
        pan: -0.35,
        play: (band, when, n) =>
          n.notes.forEach((h, i) =>
            band.pluck(when + i * 0.01, { hz: h, len: 0.35, gain: 0.12 * n.loud, bright: 0.6 }),
          ),
      },
      {
        bass: 'x - . . 4 - . .',
        play: (band, when, n) => band.pluck(when, { hz: n.hz, len: 0.8, gain: 0.34, bright: 0.15 }),
      },
      {
        hits: 'X o x . X o x o',
        pan: 0.2,
        loose: 0.01,
        play: (band, when, n) => band.tap(when, { what: 'plastic', size: 1.4, gain: 0.26 * n.loud }),
      },
    ],
  }),
  effects: {
    hello: (band, when, o) =>
      ['C5', 'F5'].forEach((n, i) =>
        band.blown(when + i * 0.13, {
          hz: hz(n),
          len: 0.1,
          gain: 0.18 * o.gain,
          shape: 'sawtooth',
          cut: 3000,
          breath: 0.4,
        }),
      ),
    bark: (band, when, o) =>
      [0, 0.14].forEach((d) => band.brush(when + d, { gain: 0.9 * o.gain, len: 0.08, hz: 2200 })),
  },
};
