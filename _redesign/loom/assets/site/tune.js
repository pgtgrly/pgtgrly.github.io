// The loom keeps time and the strings go over and under it: one hand on the odd threads, the other on the even.
import { song } from './sound/score.js';
import { hz } from './sound/theory.js';

export const plan = {
  room: { size: 1.2, wet: 0.18, dull: 0.6 },
  music: song({
    bpm: 92,
    steps: 16,
    bar: 16,
    root: 'C4',
    mode: 'mixolydian',
    chords: '0 0 6 0 | 3 0 6 4 | 0 5 3 0 | 3 6 0 0',
    parts: [
      {
        hand: '0 . 2 . 1 . 2 . 0 . 3 . 1 . 2 .',
        size: 4,
        near: 'E4',
        pan: -0.5,
        play: (band, when, n) => band.pluck(when, { hz: n.hz, len: 1.4, gain: 0.2 * n.loud, bright: 0.6 }),
      },
      {
        hand: '. 3 . 1 . 3 . 2 . 3 . 0 . 3 . 1',
        size: 4,
        near: 'E4',
        pan: 0.5,
        in: [1, 2, 3, 4, 5, 6, 7],
        play: (band, when, n) => band.pluck(when, { hz: n.hz, len: 1.2, gain: 0.16 * n.loud, bright: 0.75 }),
      },
      {
        tune: `4 - - - 5 - 4 - 2 - - - . . . . | 4 - - - 7 - 5 - 4 - - - . . . . |
               6 - - - 5 - 3 - 1 - - - 3 - - - | 2 - - - - - . . . . . . . . . . |
               5 - - - 7 - 5 - 3 - - - 5 - - - | 4 - - - 2 - - - 0 - 1 - 2 - - - |
               1 - - - 3 - 1 - -1 - - - 1 - - - | 4 - - - - - 3 - 1 - - - . . . . |
               2 - - - 4 - 2 - 7 - - - . . . . | 7 - - - 5 - 4 - 2 - - - 0 - - - |
               3 - - - 5 - 3 - 5 - 7 - 5 - - - | 4 - - - - - . . 2 - 1 - 0 - - - |
               5 - 3 - 5 - 7 - 8 - - - 7 - 5 - | 6 - - - 5 - 3 - 3 - 1 - -1 - - - |
               0 - - - 2 - 1 - 0 - - - . . . . | . . . . . . . . . . . . . . . .`,
        round: (r) => r % 2 === 0,
        play: (band, when, n) =>
          band.blown(when, {
            hz: n.hz,
            len: n.len * 0.95,
            gain: 0.14 * n.loud,
            shape: 'triangle',
            breath: 0.3,
            vibrato: 12,
          }),
      },
      {
        bass: 'x - - - - - . . x - . . 4 - - -',
        play: (band, when, n) => band.bass(when, { hz: n.hz, len: 0.5, gain: 0.3 }),
      },
      {
        hits: 'X . . . o . x . . . x . o . . .',
        play: (band, when, n) =>
          band.tap(when, { what: 'wood', size: n.loud > 0.8 ? 2.4 : 1.1, gain: 0.3 * n.loud }),
      },
      {
        hits: '. . . . x . . . . . . . x . . .',
        loud: (stop) => (stop ? 1 : 0),
        play: (band, when) => band.brush(when, { gain: 0.09, len: 0.2, hz: 2600 }),
      },
    ],
  }),
  effects: {
    hello: (band, when, o) =>
      [0, 0.09, 0.18].forEach((d, i) =>
        band.pluck(when + d, { hz: hz(['C5', 'E5', 'G5'][i]), len: 0.6, gain: 0.3 * o.gain, bright: 0.7 }),
      ),
    bark: (band, when, o) =>
      [0, 0.15].forEach((d) => band.pluck(when + d, { hz: 233, len: 0.12, gain: 0.6 * o.gain, bright: 0.9 })),
  },
};
