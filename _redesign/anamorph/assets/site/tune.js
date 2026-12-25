// The notes of one waltz, hung all over the room: high, low, left, right. Stand in the right place and it is a tune.
import { song } from './sound/score.js';
import { hz } from './sound/theory.js';

const HANG = [-0.8, 0.7, -0.3, 0.9, 0.1, -0.9, 0.4]; // where each thread hangs
const FLOOR = [1, 2, 0.5, 1, 2, 1, 0.5]; // and how high
export const plan = {
  room: { size: 1.9, wet: 0.26, dull: 0.4 },
  music: song({
    bpm: 118,
    steps: 8,
    bar: 6,
    root: 'D4',
    mode: 'major',
    chords: '0 2 3 0 | 5 1 4 4 | 0 2 5 3 | 1 4 0 0 | 3 4 2 5 | 3 1 4 4 | 0 2 3 1 | 4 4 0 0',
    parts: [
      {
        tune: `4 - - - 2 - | 4 - - - 6 - | 7 - - - 5 - | 4 - - - . . | 5 - - - 7 - | 5 - - - 3 - | 4 - - - 1 - | 4 - - - . . |
               7 - - - 9 - | 8 - - - 6 - | 7 - - - 5 - | 3 - - - . . | 3 - - - 5 - | 6 - - - 4 - | 2 - - - 4 - | 0 - - - . . |
               5 - - - 3 - | 6 - - - 4 - | 4 - - - 2 - | 5 - - - . . | 7 - - - 10 - | 8 - - - 5 - | 6 - - - 8 - | 6 - - - . . |
               9 - - - 7 - | 8 - - - 4 - | 5 - - - 7 - | 5 - - - . . | 4 - - - 6 - | 3 - - - 1 - | 0 - - - - - | . . . . . .`,
        play: (band, when, n) => {
          const k = Math.floor(n.step / 2) % 7,
            apart = [1, 0.85, 0.6, 0.45, 0.25, 0][Math.min(5, n.mood)];
          band
            .pan(HANG[k] * (0.2 + 0.8 * apart))
            .struck(when + 0.05 * apart * band.dice(), {
              hz: n.hz * (apart > 0.4 ? FLOOR[k] : 1),
              kind: k % 3 ? 'kalimba' : 'musicbox',
              len: 1.8,
              gain: 0.3 * n.loud,
            });
        },
      },
      {
        hand: '. . 1 - 2 -',
        near: 'F#4',
        loose: 0.02,
        play: (band, when, n) =>
          band.pan(n.step % 4 ? 0.6 : -0.6).pluck(when, { hz: n.hz, len: 1.2, gain: 0.11, bright: 0.4 }),
      },
      {
        bass: 'x - - - - -',
        play: (band, when, n) => band.pluck(when, { hz: n.hz, len: 1.8, gain: 0.34, bright: 0.2 }),
      },
      {
        hits: '. . . . . . . . . o . . . . . . . . . . . . . x . . . . . . . . .',
        pan: 0.7,
        play: (band, when, n) => band.tap(when, { what: 'metal', size: 0.8, gain: 0.05 * n.loud }),
      },
    ],
  }),
  effects: {
    hello: (band, when, o) =>
      ['A5', 'D6'].forEach((n, i) =>
        band
          .pan(i ? 0.6 : -0.6)
          .struck(when + i * 0.12, { hz: hz(n), kind: 'kalimba', len: 0.7, gain: 0.32 * o.gain }),
      ),
    bark: (band, when, o) =>
      [0, 0.15].forEach((d) => band.tap(when + d, { what: 'wood', size: 1, gain: 0.55 * o.gain })),
  },
};
