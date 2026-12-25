// Built the way the page is: one brick of music at the first stop, one more on top at every stop after it.
import { song } from './sound/score.js';
import { hz } from './sound/theory.js';

const from = (n) => [0, 1, 2, 3, 4, 5, 6, 7].filter((i) => i >= n);
export const plan = {
  room: { size: 0.6, wet: 0.1, dull: 0.4 },
  music: song({
    bpm: 112,
    steps: 16,
    bar: 16,
    root: 'C5',
    mode: 'major',
    chords: '0 0 3 4 | 0 5 3 4 | 5 5 3 3 | 1 4 0 0',
    parts: [
      {
        hits: 'x . . x . . x . . . x . x . . .',
        play: (band, when, n) => band.tap(when, { what: 'plastic', size: 1.1, gain: 0.36 * n.loud }),
      },
      {
        tune: `4 - - - 2 - 4 - 7 - - - . . . . | 4 - - - 2 - 0 - 2 - - - . . . . | 5 - - - 3 - 5 - 7 - - - . . . . | 6 - - - 4 - 1 - 4 - - - . . . . |
               2 - - - 4 - 7 - 9 - - - . . . . | 7 - - - 5 - 2 - 5 - - - . . . . | 3 - - - 5 - 7 - 5 - - - . . . . | 4 - 6 - 8 - 6 - 4 - - - . . . . |
               7 - 5 - 7 - 5 - 9 - - - . . . . | 7 - 5 - 7 - 5 - 2 - - - . . . . | 5 - 3 - 5 - 7 - 10 - - - . . . . | 7 - 5 - 3 - 5 - 0 - - - . . . . |
               3 - - - 1 - 3 - 5 - - - . . . . | 6 - - - 4 - 1 - -1 - - - . . . . | 0 - - - 4 - 7 - 7 - - - . . . . | 0 - - - . . . . . . . . . . . .`,
        round: (r) => r % 3 !== 2,
        play: (band, when, n) =>
          band.struck(when, {
            hz: n.hz,
            kind: [
              [1, 1, 1],
              [2.76, 0.3, 0.3],
              [5.4, 0.12, 0.1],
            ],
            len: 0.7,
            gain: 0.3 * n.loud,
          }),
      },
      {
        bass: 'x - - . x . . . 4 - - . 4 . . .',
        root: 'C3',
        in: from(1),
        play: (band, when, n) => band.pluck(when, { hz: n.hz, len: 0.5, gain: 0.42, bright: 0.2 }),
      },
      {
        hand: '. . 1 . . . 2 . . . 1 . . . 3 .',
        near: 'G4',
        in: from(2),
        pan: 0.4,
        play: (band, when, n) =>
          band.struck(when, { hz: n.hz, kind: 'marimba', len: 0.35, gain: 0.24 * n.loud }),
      },
      {
        hits: '. . . . x . . . . . . . x . . o',
        in: from(3),
        pan: -0.3,
        play: (band, when, n) => {
          for (let i = 0; i < 4; i++)
            band.tap(when + i * 0.013, { what: 'plastic', size: 0.7, gain: 0.13 * n.loud });
        },
      },
      {
        hold: 'x - - - . . . . x - - - . . . .',
        near: 'E4',
        in: from(4),
        pan: -0.4,
        play: (band, when, n) =>
          n.notes.forEach((h) =>
            band.blown(when, {
              hz: h,
              len: n.len * 0.8,
              attack: 0.02,
              gain: 0.035,
              shape: 'square',
              cut: 1700,
              breath: 0.2,
              vibrato: 0,
            }),
          ),
      },
    ],
  }),
  effects: {
    hello: (band, when, o) =>
      ['G5', 'C6'].forEach((n, i) =>
        band.struck(when + i * 0.1, { hz: hz(n), kind: 'marimba', len: 0.4, gain: 0.4 * o.gain }),
      ),
    bark: (band, when, o) =>
      [0, 0.13].forEach((d) => {
        for (let i = 0; i < 3; i++)
          band.tap(when + d + i * 0.012, { what: 'plastic', size: 1.3, gain: 0.4 * o.gain });
      }),
  },
};
