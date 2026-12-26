/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// A drum that turns in thirteens and a clay flute that turns in twenties. They meet again after 260 steps, as the days do.
import { song } from './sound/score.js';
import { hz } from './sound/theory.js';

export const plan = {
  room: { size: 2.8, wet: 0.3, dull: 0.5 },
  places: {
    forest: { what: { kind: 'pink', type: 'bandpass', hz: 3100, q: 1.4, sway: [0.21, 700] }, gain: 0.014 },
  },
  music: song({
    bpm: 68,
    steps: 16,
    bar: 20,
    root: 'A4',
    mode: 'minorPentatonic',
    chords: '0 0 2 0 | 3 3 2 0 | 0 2 3 2 | 0',
    parts: [
      {
        hits: 'X . . o . x . . x . o . .',
        play: (band, when, n) => {
          band.kick(when, { hz: n.loud > 0.8 ? 56 : 84, gain: 0.55 * n.loud, len: 0.34, snap: 1.5 });
          band.tap(when, { what: 'stone', size: 1.5, gain: 0.2 * n.loud });
        },
      },
      {
        hits: '. . x . . . . . x . . . . . . x . . . .',
        pan: 0.5,
        play: (band, when) => band.tap(when, { what: 'wood', size: 0.9, gain: 0.26 }),
      },
      {
        tune: `4 - - - 5 - 4 - 2 - - - - - . . . . . . | 0 - - - 1 - 2 - 4 - - - - - . . . . . . | 6 - - - 4 - 2 - 4 - - - 6 - - - . . . . | 5 - - - - - 4 - 2 - 0 - - - . . . . . . |
               3 - - - 5 - 7 - 8 - - - - - . . . . . . | 7 - - - 5 - 3 - 5 - - - - - . . . . . . | 6 - - - 7 - 6 - 4 - - - 2 - - - . . . . | 2 - - - 1 - 0 - - - - - . . . . . . . . |
               5 - - - 7 - 5 - 4 - - - - - . . . . . . | 9 - - - 7 - 6 - 4 - - - - - . . . . . . | 8 - - - 7 - 5 - 3 - - - 5 - - - . . . . | 4 - - - 6 - 4 - 2 - - - - - . . . . . . | 0 - - - - - - - - - . . . . . . . . . .`,
        free: true,
        round: (r) => r % 2 === 0,
        pan: -0.25,
        play: (band, when, n) =>
          band.blown(when, {
            hz: n.hz,
            from: n.hz * 0.95,
            len: n.len * 0.9,
            attack: 0.06,
            release: 0.14,
            gain: 0.16 * n.loud,
            shape: 'sine',
            breath: 0.6,
            vibrato: 14,
          }),
      },
      {
        bass: 'x - - - - - - - - - 4 - - - - - - - - -',
        in: [1, 2, 3, 4, 5, 6],
        play: (band, when, n) =>
          band.blown(when, {
            hz: n.hz,
            len: n.len * 0.7,
            attack: 0.25,
            release: 0.6,
            gain: 0.18,
            shape: 'triangle',
            cut: 600,
            breath: 0.4,
            vibrato: 6,
          }),
      },
      {
        hits: 'o . x . o . x . o . x . o',
        in: [3, 4, 5, 6],
        pan: 0.3,
        play: (band, when, n) => band.hat(when, { gain: 0.06 * n.loud, len: 0.06, cut: 4800 }),
      },
    ],
  }),
  effects: {
    hello: (band, when, o) =>
      ['E5', 'A5'].forEach((n, i) =>
        band.blown(when + i * 0.15, {
          hz: hz(n),
          len: 0.12,
          gain: 0.24 * o.gain,
          shape: 'sine',
          breath: 0.6,
        }),
      ),
    bark: (band, when, o) =>
      [0, 0.18].forEach((d) => band.tap(when + d, { what: 'stone', size: 1.1, gain: 0.8 * o.gain })),
  },
};
