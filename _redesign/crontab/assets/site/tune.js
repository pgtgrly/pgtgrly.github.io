// Exactly sixty beats a minute, since a clock is playing. A barrel organ inside it does the rest.
import { song } from './sound/score.js';
import { hz } from './sound/theory.js';

export const plan = {
  room: { size: 0.9, wet: 0.14, dull: 0.4 },
  music: song({
    bpm: 60,
    steps: 16,
    bar: 12,
    root: 'F4',
    mode: 'major',
    chords: '0 4 5 3 | 0 1 4 0 | 3 0 1 5 | 1 4 0 0',
    parts: [
      {
        tune: `4 - 2 4 - 7 - - 5 4 - - | 6 - 4 6 - 8 - - 6 4 - - | 7 - 5 4 - 2 - - 4 5 - - | 5 - 3 5 - 7 - - . . . . |
               4 - 2 4 - 7 - - 9 7 - - | 8 - 5 3 - 5 - - 3 1 - - | 4 - 3 1 - 3 - - 1 -1 - - | 0 - - - - - . . . . . . |
               5 - 7 5 - 3 - - 5 7 - - | 4 - 7 4 - 2 - - 4 7 - - | 3 - 5 3 - 1 - - 3 5 - - | 4 - 5 7 - 9 - - . . . . |
               8 - 7 5 - 3 - - 5 3 - - | 6 - 4 3 - 1 - - 3 1 - - | 0 - 2 4 - 2 - - 4 7 - - | 7 - - - - - . . . . . .`,
        round: (r) => r % 3 !== 2,
        play: (band, when, n) => {
          for (const [k, g] of [
            [1, 1],
            [2, 0.4],
          ])
            band.blown(when, {
              hz: n.hz * k,
              len: n.len * 0.8,
              attack: 0.015,
              release: 0.05,
              gain: 0.1 * g * n.loud,
              shape: 'square',
              cut: 2300,
              breath: 0.2,
              vibrato: 6,
            });
        },
      },
      {
        hand: '. 1 2 . 1 2 . 1 2 . 1 2',
        near: 'A4',
        pan: 0.3,
        play: (band, when, n) =>
          band.blown(when, {
            hz: n.hz,
            len: 0.09,
            attack: 0.01,
            release: 0.04,
            gain: 0.05,
            shape: 'square',
            cut: 1700,
            breath: 0.15,
            vibrato: 0,
          }),
      },
      {
        bass: 'x - - - - - 4 - - - - -',
        play: (band, when, n) =>
          band.blown(when, {
            hz: n.hz,
            len: 0.4,
            attack: 0.02,
            gain: 0.16,
            shape: 'square',
            cut: 420,
            breath: 0.1,
            vibrato: 0,
          }),
      },
      // tick, tock: not a drummer
      {
        hits: 'x . . . o . . .',
        pan: -0.2,
        play: (band, when, n) =>
          band.tap(when, { what: 'wood', size: n.loud > 0.6 ? 0.55 : 0.75, gain: 0.3 }),
      },
      {
        hits: 'x . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . .',
        in: [1, 2, 3, 4, 5, 6],
        play: (band, when) => band.struck(when, { hz: hz('F5'), len: 2.6, gain: 0.12 }),
      },
    ],
  }),
  effects: {
    hello: (band, when, o) =>
      [0, 0.2].forEach((d, i) =>
        band.blown(when + d, {
          hz: hz(i ? 'D5' : 'F5'),
          len: 0.14,
          gain: 0.2 * o.gain,
          shape: 'triangle',
          breath: 0.5,
        }),
      ),
    bark: (band, when, o) =>
      [0, 0.14].forEach((d) => band.tap(when + d, { what: 'wood', size: 1.5, gain: 0.6 * o.gain })),
  },
};
