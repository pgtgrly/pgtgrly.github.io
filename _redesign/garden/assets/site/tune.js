/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// A long zither, a breath of bamboo and a great deal of nothing. The bamboo spout in the pond keeps its own time.
import { song } from './sound/score.js';
import { hz } from './sound/theory.js';

export const plan = {
  room: { size: 2.4, wet: 0.28, dull: 0.6 },
  places: { leaves: { what: 'wind', gain: 0.05 } },
  music: song({
    bpm: 46,
    steps: 8,
    bar: 8,
    root: 'D4',
    mode: 'hirajoshi',
    chords: '0 0 3 0 | 0 3 3 0 | 0 0 3 0 | 3 0 0 0',
    parts: [
      {
        tune: `3 - - 4 3 2 - - | 0 - - - - - . . | 3 - 5 - - 4 3 - | 2 - - - . . . . |
               5 - - 7 5 4 - - | 3 - - - - - . . | 5 4 3 - 2 - 0 - | -1 - - - . . . . |
               0 - 2 3 - - 2 - | 3 - - - - - . . | 7 - - 5 4 - 3 - | 2 - - - . . . . |
               3 - 2 - 0 - -1 - | -2 - - - 0 - - - | 0 - - - - - - - | . . . . . . . .`,
        free: true,
        loose: 0.08,
        play: (band, when, n) => {
          band.pluck(when, { hz: n.hz, len: 2.8, gain: 0.34 * n.loud, bright: 0.7 });
          if (n.len > 3) band.pan(0.3).pluck(when + 0.09, { hz: n.hz / 2, len: 3, gain: 0.16, bright: 0.5 });
        },
      },
      {
        tune: `. . . . . . . . | . . 5 - - - 4 - | . . . . . . . . | . . 3 - - - - - | . . . . . . . . | . . 7 - - 8 7 - | . . . . . . . . | . . 5 - - - - - |
               . . . . . . . . | . . . . . . . . | . . . . . . . . | . . 4 - - 3 - - | . . . . . . . . | . . . . . . . . | . . 3 - - - - - | - - - - . . . .`,
        free: true,
        round: (r) => r % 2 === 1,
        pan: -0.3,
        play: (band, when, n) =>
          band.blown(when, {
            hz: n.hz,
            from: n.hz * 0.92,
            len: n.len,
            attack: 0.25,
            release: 0.7,
            gain: 0.13,
            shape: 'sine',
            breath: 1.1,
            vibrato: 34,
          }),
      },
      {
        hits: '. . . . . . . . . . . . . . . . . . . . . x . . . . . . . . . . . . . . . . .',
        pan: 0.6,
        play: (band, when) => band.tap(when, { what: 'wood', size: 1.7, gain: 0.32, hard: 1 }),
      },
    ],
  }),
  effects: {
    hello: (band, when, o) =>
      [0, 0.12].forEach((d, i) =>
        band.pluck(when + d, { hz: hz(i ? 'A5' : 'D5'), len: 0.9, gain: 0.3 * o.gain, bright: 0.8 }),
      ),
    bark: (band, when, o) =>
      [0, 0.16].forEach((d) => band.tap(when + d, { what: 'wood', size: 1.2, gain: 0.5 * o.gain, hard: 1 })),
  },
};
