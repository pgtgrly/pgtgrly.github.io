/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// A guitar in a village square at noon, with a bell for the hour. In the shade it is nearly a different instrument.
import { song } from './sound/score.js';
import { hz } from './sound/theory.js';

export const plan = {
  room: { size: 1.7, wet: 0.2, dull: 0.4 },
  places: {
    insects: { what: { kind: 'white', type: 'bandpass', hz: 6200, q: 6, sway: [3.1, 260] }, gain: 0.014 },
  },
  music: song({
    bpm: 96,
    steps: 16,
    bar: 12,
    root: 'E4',
    mode: 'phrygian',
    chords: '0 1 2 1 | 0 6 5 0+ | 3 2 1 0+ | 5 1 0+ 0+',
    parts: [
      {
        hand: '0 2 3 2 1 2 0 2 3 2 1 2',
        near: 'G3',
        loose: 0.008,
        play: (band, when, n) =>
          band.pluck(when, { hz: n.hz, len: 0.9, gain: 0.18 * n.loud, bright: n.mood % 2 ? 0.7 : 0.35 }),
      },
      {
        bass: 'x - - - - - - - 4 - - -',
        play: (band, when, n) => band.pluck(when, { hz: n.hz, len: 1.6, gain: 0.32, bright: 0.25 }),
      },
      {
        tune: `4 - - - - - 3 - 2 - - - | 3 - - - - - 1 - . . . . | 4 - - - - - 6 - 4 - - - | 5 - - - - - 3 - . . . . |
               7 - - - - - 9 - 7 - 4 - | 6 - - - 8 - 6 - . . . . | 7 - - - - - 5 - 9 - 7 - | 4 - - - - - 2# - . . . . |
               7 - - - - - 9 - 7 - 5 - | 8 - - - - - 6 - 4 - - - | 7 - - - 5 - 3 - 5 - - - | 4 - - - - - 2# - . . . . |
               5 - - - - - 7 - 9 - 7 - | 5 - - - 3 - 1 - 3 - - - | 2# - - - - - - - - - - - | . . . . . . . . . . . .`,
        round: (r) => r % 2 === 1,
        pan: 0.2,
        // a long note is many short ones
        play: (band, when, n) => {
          const count = Math.max(1, Math.round(n.len / 0.115));
          for (let i = 0; i < count; i++)
            band.pluck(when + i * 0.115, {
              hz: n.hz,
              len: 0.5,
              gain: (i ? 0.15 : 0.26) * n.loud,
              bright: 0.55,
            });
        },
      },
      {
        hits: 'x . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . .',
        pan: -0.6,
        play: (band, when) => band.struck(when, { hz: hz('E4') * 1.01, kind: 'bell', len: 5, gain: 0.11 }),
      },
    ],
  }),
  effects: {
    hello: (band, when, o) =>
      ['B4', 'E5'].forEach((n, i) =>
        band.pluck(when + i * 0.1, { hz: hz(n), len: 0.6, gain: 0.36 * o.gain, bright: 0.6 }),
      ),
    bark: (band, when, o) =>
      [0, 0.15].forEach((d) => band.tap(when + d, { what: 'wood', size: 1.4, gain: 0.6 * o.gain })),
  },
};
