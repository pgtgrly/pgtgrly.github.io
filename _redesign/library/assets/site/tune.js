// Two hands at an old keyboard, late, turning one broken chord after another like pages.
import { song } from './sound/score.js';
import { hz } from './sound/theory.js';

export const plan = {
  room: { size: 2.8, wet: 0.26, dull: 0.62 },
  places: { room: { what: 'room', gain: 0.1 } },
  music: song({
    bpm: 76,
    steps: 16,
    bar: 16,
    root: 'C4',
    mode: 'minor',
    chords: '0 3 6 2 | 5 1 4+ 0 | 2 6 3 0 | 5 3 4+ 0',
    parts: [
      {
        hand: '0 1 2 3 2 1 2 1 0 1 2 3 4 3 2 1',
        size: 3,
        near: 'G3',
        loose: 0.012,
        play: (band, when, n) => band.pluck(when, { hz: n.hz, len: 0.9, gain: 0.17 * n.loud, bright: 0.9 }),
      },
      {
        bass: 'x - - - - - - - 4 - - - - - - -',
        play: (band, when, n) => band.pluck(when, { hz: n.hz, len: 1.9, gain: 0.26, bright: 0.7 }),
      },
      {
        tune: `4 - - - - - - - 2 - 1 - 0 - - - | 5 - - - - - 4 - 3 - - - . . . . | 6 - - - - - 5 - 3 - 4 - 6 - - - | 4 - - - 2 - - - . . . . . . . . |
               7 - - - - - 9 - 7 - 5 - 7 - - - | 5 - - - 3 - - - 1 - - - 3 - - - | 4 - - - 1 - - - 6# - - - 4 - - - | 0 - - - - - - - . . . . . . . . |
               4 - - - 6 - 8 - 9 - - - 6 - - - | 8 - - - - - 6 - 3 - - - . . . . | 7 - - - 5 - 7 - 5 - 3 - 5 - - - | 4 - - - - - 2 - 0 - - - . . . . |
               5 - - - 7 - - - 9 - - - 7 - 5 - | 7 - - - 5 - - - 3 - - - 5 - - - | 4 - - - 6# - - - 8 - - - 6# - 4 - | 7 - - - - - - - . . . . . . . .`,
        round: (r) => r % 2 === 1,
        pan: 0.2,
        play: (band, when, n) => band.pluck(when, { hz: n.hz, len: 1.6, gain: 0.26 * n.loud, bright: 0.95 }),
      },
      {
        hits: '. . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . x . . . . . . .',
        pan: -0.6,
        play: (band, when) => band.brush(when, { gain: 0.1, len: 0.5, hz: 2400 }),
      },
    ],
  }),
  effects: {
    hello: (band, when, o) =>
      ['G5', 'C6'].forEach((n, i) =>
        band.pluck(when + i * 0.12, { hz: hz(n), len: 0.7, gain: 0.3 * o.gain, bright: 0.95 }),
      ),
    bark: (band, when, o) =>
      [0, 0.17].forEach((d) => band.tap(when + d, { what: 'cloth', size: 1.1, gain: 0.8 * o.gain })),
  },
};
