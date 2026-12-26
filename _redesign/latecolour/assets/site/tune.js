/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Black ink on the beat, colour off it: the bass walks and the organ is always half a step behind.
import { song } from './sound/score.js';
import { hz } from './sound/theory.js';

export const plan = {
  room: { size: 0.8, wet: 0.14, dull: 0.4 },
  music: song({
    bpm: 132,
    steps: 8,
    bar: 8,
    root: 'F4',
    mode: 'major',
    chords: '0 5 3 4 | 0 5 1 4 | 3 0 1 5 | 1 4 0 0',
    parts: [
      {
        bass: 'x - 2 - 4 - 5 - | 7 - 5 - 4 - 2 -',
        play: (band, when, n) => band.pluck(when, { hz: n.hz, len: 0.5, gain: 0.5, bright: 0.18 }),
      },
      {
        hold: '. x . x . x . x',
        near: 'C5',
        pan: -0.3,
        play: (band, when, n) =>
          n.notes.forEach((h) => {
            band.blown(when, {
              hz: h,
              len: 0.05,
              attack: 0.008,
              release: 0.04,
              gain: 0.05,
              shape: 'square',
              cut: 2600,
              breath: 0.05,
              vibrato: 0,
            });
            band.pluck(when, { hz: h, len: 0.12, gain: 0.07, bright: 0.8 });
          }),
      },
      {
        tune: `4 - - 4 5 - 4 - | 2 - . . . . . . | 5 - - 5 7 - 5 - | 6 - 4 - . . . . |
               7 - - 7 9 - 7 - | 5 - . . . . . . | 8 - - 5 3 - 5 - | 4 - 6 - . . . . |
               10 - - 10 9 - 7 - | 9 - 7 - . . . . | 8 - - 8 7 - 5 - | 7 - 5 - . . . . |
               5 - - 3 1 - 3 - | 6 - 4 - 1 - . . | 0 - - 0 2 - 4 - | 7 - . . . . . .`,
        round: (r) => r % 3 !== 1,
        pan: 0.25,
        play: (band, when, n) =>
          [1, 1.5].forEach((k, i) =>
            band.blown(when, {
              hz: (n.hz * k) / (i ? 2 : 1),
              from: n.hz * k * (i ? 0.47 : 0.95),
              len: n.len * 0.75,
              attack: 0.02,
              release: 0.05,
              gain: (i ? 0.05 : 0.12) * n.loud,
              shape: 'sawtooth',
              cut: 2100,
              breath: 0.06,
              vibrato: 14,
            }),
          ),
      },
      {
        hits: '. . X . . . X . | . . X . . . X o',
        play: (band, when, n) => {
          band.kick(when, { gain: 0.34 * n.loud, len: 0.16 });
          band.tap(when, { what: 'wood', size: 0.55, gain: 0.2 * n.loud });
        },
      },
      {
        hits: 'x x x x x x x x',
        pan: 0.35,
        play: (band, when, n) => band.hat(when, { gain: (n.step % 2 ? 0.07 : 0.03) * n.loud }),
      },
    ],
  }),
  effects: {
    hello: (band, when, o) =>
      ['C5', 'F5'].forEach((n, i) =>
        band.blown(when + i * 0.1, {
          hz: hz(n),
          len: 0.07,
          gain: 0.2 * o.gain,
          shape: 'sawtooth',
          cut: 2100,
        }),
      ),
    bark: (band, when, o) =>
      [0, 0.13].forEach((d) =>
        band.blown(when + d, {
          hz: 392,
          from: 230,
          len: 0.05,
          gain: 0.34 * o.gain,
          shape: 'square',
          cut: 1800,
          breath: 0.3,
          vibrato: 0,
        }),
      ),
  },
};
