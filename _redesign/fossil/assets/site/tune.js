// Late sun and a dry riverbed: a slide on one low string, and a xylophone that might be somebody's ribs.
import { song } from './sound/score.js';
import { hz } from './sound/theory.js';

export const plan = {
  room: { size: 1.9, wet: 0.2, dull: 0.45 },
  places: { heat: { what: 'wind', gain: 0.05 } },
  music: song({
    bpm: 69,
    steps: 12,
    bar: 12,
    root: 'A3',
    mode: 'mixolydian',
    chords: '0 0 3 0 | 3 3 0 0 | 4- 3 0 0 | 6 3 0 0',
    parts: [
      {
        tune: `4 - - - - - 2 - 1 0 - - | . . . . . . . . . . . . | 5 - - 3 - 5 7 - - 5 - - | 4 - - - - - . . . . . . |
               7 - - 5 - 3 5 - - - - - | 3 - 5 7 - - 5 - - . . . | 4 - - 2 - 4 6 - - 4 - - | 2 - - - - - . . . . . . |
               8 - - 6b - - 4 - - 8 - - | 7 - - 5 - 3 - - . . . . | 4 - 2 0 - - 2 - 1 0 - - | 0 - - - - - . . . . . . |
               6 - - 8 - - 6 - - 3 - - | 5 - - 3 - 5 7 - - 5 - 3 | 2 - - 0 - - - - - - - - | . . . . . . . . . . . .`,
        round: (r) => r % 2 === 0,
        loose: 0.03,
        play: (band, when, n) =>
          band.blown(when, {
            hz: n.hz,
            from: n.hz * 0.89,
            len: n.len,
            attack: 0.02,
            release: 0.35,
            gain: 0.15 * n.loud,
            shape: 'sawtooth',
            cut: 1500,
            breath: 0,
            vibrato: 24,
          }),
      },
      {
        hand: '0 . 1 2 . 1 3 . 2 1 . 2',
        size: 4,
        near: 'A4',
        in: [1, 2, 3, 4, 5],
        pan: 0.4,
        play: (band, when, n) => {
          band.struck(when, { hz: n.hz, kind: 'marimba', len: 0.22, gain: 0.18 * n.loud });
          band.tap(when, { what: 'wood', size: 0.5, gain: 0.05 });
        },
      },
      {
        bass: 'x - - - - . x - 4 - - .',
        play: (band, when, n) => band.pluck(when, { hz: n.hz, len: 1.8, gain: 0.44, bright: 0.25 }),
      },
      {
        hits: 'x . . . . . X . . . . o',
        play: (band, when, n) => band.tap(when, { what: 'stone', size: 1.8, gain: 0.4 * n.loud }),
      },
      {
        hits: 'o . x o . x o . x o . x',
        in: [2, 3, 4, 5],
        pan: -0.4,
        play: (band, when, n) => band.hat(when, { gain: 0.05 * n.loud, len: 0.07, cut: 5200 }),
      },
    ],
  }),
  effects: {
    hello: (band, when, o) =>
      band.blown(when, {
        hz: hz('A4'),
        from: hz('E4'),
        len: 0.24,
        gain: 0.24 * o.gain,
        shape: 'sawtooth',
        cut: 1500,
        breath: 0,
      }),
    bark: (band, when, o) =>
      [0, 0.15].forEach((d) => band.tap(when + d, { what: 'stone', size: 1, gain: 0.8 * o.gain })),
  },
};
