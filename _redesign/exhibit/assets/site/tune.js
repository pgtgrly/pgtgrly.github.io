/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// A small polite string group in the next gallery. You hear it the way you would from inside a glass case.
import { song } from './sound/score.js';
import { hz } from './sound/theory.js';

export const plan = {
  room: { size: 3.4, wet: 0.4, dull: 0.72 },
  bright: 7,
  places: { hall: { what: 'room', gain: 0.3 } },
  music: song({
    bpm: 102,
    steps: 8,
    bar: 6,
    root: 'F4',
    mode: 'major',
    chords: '0 4 0 5 | 3 0 1 4 | 0 2 5 1 | 4 4 0 0',
    parts: [
      {
        tune: `4 - - 5 4 - | 6 - 4 - 1 - | 2 - - 4 7 - | 5 - - - . . |
               7 - - 9 7 5 | 4 - 7 - 4 - | 5 - - 3 1 - | 4 - - - . . |
               9 - - 7 9 - | 8 - 6 - 4 - | 7 - - 5 7 9 | 8 - 5 - . . |
               6 - - 8 6 4 | 3 - 1 - 4 - | 2 - - 0 - - | 0 - - - . .`,
        round: (r) => r % 3 !== 2,
        play: (band, when, n) =>
          band.blown(when, {
            hz: n.hz,
            len: n.len * 0.93,
            attack: 0.05,
            release: 0.15,
            gain: 0.13 * n.loud,
            shape: 'sawtooth',
            cut: 1500,
            breath: 0.05,
            vibrato: 16,
          }),
      },
      {
        hand: '. . 1 - 2 -',
        near: 'A3',
        pan: -0.4,
        play: (band, when, n) =>
          band.blown(when, {
            hz: n.hz,
            len: 0.2,
            attack: 0.03,
            release: 0.12,
            gain: 0.08,
            shape: 'sawtooth',
            cut: 1000,
            breath: 0.03,
            vibrato: 0,
          }),
      },
      {
        hand: '. . 2 - 3 -',
        near: 'A3',
        pan: 0.4,
        play: (band, when, n) =>
          band.blown(when, {
            hz: n.hz,
            len: 0.2,
            attack: 0.03,
            release: 0.12,
            gain: 0.08,
            shape: 'sawtooth',
            cut: 1000,
            breath: 0.03,
            vibrato: 0,
          }),
      },
      {
        bass: 'x - - - - -',
        play: (band, when, n) => band.pluck(when, { hz: n.hz, len: 1.5, gain: 0.4, bright: 0.15 }),
      },
      // feet on marble, in no time but their own
      {
        hits: '. . . o . . . . . o . . . . . . . . . . . . . . . . . . . . . o . . . . . o . . . . .',
        pan: 0.7,
        play: (band, when) => band.tap(when, { what: 'stone', size: 0.8, gain: 0.16 }),
      },
    ],
  }),
  effects: {
    hello: (band, when, o) =>
      ['C5', 'F5'].forEach((n, i) =>
        band.struck(when + i * 0.16, { hz: hz(n), kind: 'musicbox', len: 0.8, gain: 0.26 * o.gain }),
      ),
    bark: (band, when, o) =>
      [0, 0.18].forEach((d) => band.tap(when + d, { what: 'glass', size: 2.6, gain: 0.34 * o.gain })),
  },
};
