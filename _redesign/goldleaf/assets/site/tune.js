/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// A feast day in the margin: a drone you wind with a handle, a loud pipe and a small drum with a snare on it.
import { song } from './sound/score.js';
import { hz } from './sound/theory.js';

export const plan = {
  room: { size: 2.0, wet: 0.2, dull: 0.4 },
  bright: 3,
  music: song({
    bpm: 134,
    steps: 12,
    bar: 12,
    root: 'G4',
    mode: 'dorian',
    chords: '0 0 6 0 | 0 3 6 6 | 2 6 0 4- | 6 3 0 0',
    parts: [
      {
        tune: '0 - - - - - - - - - - - - - - - - - - - - - - -',
        root: 'G3',
        free: true,
        play: (band, when, n) =>
          [1, 1.5, 2.002].forEach((k) =>
            band.blown(when, {
              hz: n.hz * k,
              len: n.len,
              attack: 0.12,
              release: 0.16,
              gain: 0.05,
              shape: 'sawtooth',
              cut: 1300,
              breath: 0.1,
              vibrato: 5,
            }),
          ),
      },
      {
        tune: `4 - 2 0 - 2 4 - 5 4 - - | 7 - 4 2 - 4 2 - 1 0 - - | 3 - 1 -1 - 1 3 - 5 6 - - | 4 - 2 4 - 5 4 - - . . . |
               7 - 8 9 - 7 4 - 7 9 - - | 10 - 9 7 - 5 7 - 5 3 - - | 6 - 5 3 - 1 3 - 5 6 - - | 8 - 6 3 - 6 8 - - . . . |
               9 - 8 6 - 8 9 - 8 6 - - | 8 - 6 3 - 6 8 - 6 3 - - | 7 - 5 4 - 2 4 - 5 7 - - | 8 - 6 4 - 6 4 - - . . . |
               6 - 8 10 - 8 6 - 3 6 - - | 5 - 7 5 - 3 1 - 3 5 - - | 4 - 2 0 - -1 0 - - . . . | 0 - - - - - . . . . . .`,
        round: (r) => r % 3 !== 2,
        play: (band, when, n) =>
          band.blown(when, {
            hz: n.hz,
            from: n.hz * 0.97,
            len: n.len * 0.82,
            attack: 0.012,
            release: 0.03,
            gain: 0.11 * n.loud,
            shape: 'sawtooth',
            cut: 3200,
            breath: 0.06,
            vibrato: 0,
          }),
      },
      {
        hits: 'X . x X . . X . x X x x',
        pan: 0.25,
        play: (band, when, n) => {
          band.tap(when, { what: 'skin', size: 1.4, gain: 0.5 * n.loud });
          band.snare(when, { gain: 0.05 * n.loud, len: 0.08, cut: 2600, hz: 150 });
        },
      },
      {
        hits: 'x . . . . . x . . . . .',
        pan: -0.5,
        in: [1, 2, 3, 4, 5],
        play: (band, when) => band.struck(when, { hz: 1960, kind: 'bell', len: 0.5, gain: 0.05 }),
      },
    ],
  }),
  effects: {
    hello: (band, when, o) =>
      ['D5', 'G5'].forEach((n, i) =>
        band.blown(when + i * 0.12, {
          hz: hz(n),
          len: 0.09,
          gain: 0.18 * o.gain,
          shape: 'sawtooth',
          cut: 3000,
        }),
      ),
    bark: (band, when, o) =>
      [0, 0.14].forEach((d) => band.tap(when + d, { what: 'metal', size: 1.7, gain: 0.34 * o.gain })),
  },
};
