// Somebody whistling on the way to the shop, a double bass behind them, and a broom.
import { song } from './sound/score.js';
import { hz } from './sound/theory.js';

export const plan = {
  room: { size: 0.9, wet: 0.12, dull: 0.5 },
  music: song({
    bpm: 105,
    steps: 8,
    swing: 0.32,
    bar: 8,
    root: 'C4',
    mode: 'major',
    chords: '0 5 1 4 | 0 5 3 4 | 2 5 1 4 | 3 1 4 0',
    parts: [
      {
        tune: `4 - 5 4 2 - 0 - | 2 - 4 - 5 - - . | 3 - 5 3 1 - 3 - | 4 - - 3 4 - . . |
               7 - 6 4 2 - 4 - | 5 - 4 2 0 - - . | 3 - 5 7 - 5 3 - | 4 - 3 1 - - . . |
               4 - 6 4 2 - 4 - | 7 - 5 - 2 - - . | 5 - 3 1 3 - 5 - | 6 - - 4 6 - . . |
               7 - 5 3 5 - 7 - | 8 - 5 - 3 - 1 - | 4 - 3 - 1 - -1 - | 0 - - - - . . .`,
        round: (r) => r % 3 !== 2,
        play: (band, when, n) =>
          band.blown(when, {
            hz: n.hz * 2,
            len: n.len * 0.9,
            gain: 0.11 * n.loud,
            shape: 'sine',
            breath: 0.5,
            vibrato: 26,
            from: n.hz * 1.9,
          }),
      },
      {
        bass: 'x - . . 4 - . . | x - . . 4 - 2 .',
        play: (band, when, n) => band.pluck(when, { hz: n.hz, len: 0.8, gain: 0.5, bright: 0.12 }),
      },
      {
        hold: '. . x . . . x .',
        near: 'E4',
        pan: -0.35,
        play: (band, when, n) =>
          n.notes.forEach((h, i) =>
            band.pluck(when + i * 0.008, { hz: h, len: 0.35, gain: 0.13, bright: 0.4 }),
          ),
      },
      {
        hits: 'x . x o x . x o',
        pan: 0.3,
        play: (band, when, n) => band.brush(when, { gain: 0.08 * n.loud, len: 0.16 }),
      },
    ],
  }),
  effects: {
    hello: (band, when, o) =>
      [0, 0.16].forEach((d, i) =>
        band.blown(when + d, {
          hz: hz(i ? 'C6' : 'G5'),
          len: 0.12,
          gain: 0.14 * o.gain,
          shape: 'sine',
          breath: 0.6,
        }),
      ),
    bark: (band, when, o) =>
      [0, 0.17].forEach((d) =>
        band.blown(when + d, {
          hz: 520,
          from: 300,
          len: 0.05,
          gain: 0.3 * o.gain,
          shape: 'sawtooth',
          cut: 1700,
          breath: 0.3,
          vibrato: 0,
        }),
      ),
  },
};
