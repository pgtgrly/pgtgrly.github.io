// Twang, stabs and a snare that will not sit still: chase music for a page that is running out of panels.
import { song } from './sound/score.js';
import { hz } from './sound/theory.js';

export const plan = {
  room: { size: 0.8, wet: 0.18, dull: 0.3 },
  bright: 3,
  music: song({
    bpm: 168,
    steps: 8,
    bar: 8,
    root: 'E4',
    mode: 'minor',
    chords: '0 0 0 0 | 3 3 0 0 | 5 5 6 6 | 0 0 4+ 4+',
    parts: [
      {
        bass: 'x . x x 4 . x . | x . x x 6 . 4 .',
        root: 'E2',
        play: (band, when, n) => {
          band.pluck(when, { hz: n.hz, len: 0.4, gain: 0.42, bright: 0.85 });
          band.bass(when, { hz: n.hz, len: 0.18, gain: 0.2 });
        },
      },
      {
        tune: `4 - - 2 - - 0 - | 2 - 4 - - - . . | 4 - - 2 - - 0 - | -1 - 0 - - - . . |
               5 - - 3 - - 5 - | 7 - 5 - 3 - . . | 4 - - 2 - - 4 - | 7 - - - - - . . |
               9 - - 7 - - 5 - | 7 - 5 - 9 - . . | 8 - - 6 - - 8 - | 10 - 8 - 6 - . . |
               7 - - 4 - - 2 - | 0 - 2 - 4 - . . | 6# - - 4 - - 6# - | 8 - - - - - . .`,
        round: (r) => r % 3 !== 2,
        loose: 0.008,
        play: (band, when, n) => {
          band.pluck(when, { hz: n.hz, len: 1.1, gain: 0.32 * n.loud, bright: 0.95 });
          band.pan(0.5).pluck(when + 0.11, { hz: n.hz, len: 0.7, gain: 0.1, bright: 0.8 });
        },
      },
      {
        hold: 'x . . . . . . . . . . . . . . . . . . x . . x . . . . . . . . .',
        near: 'B4',
        in: [1, 2, 3, 4, 5, 6, 7, 8],
        play: (band, when, n) =>
          n.notes.forEach((h) =>
            band.blown(when, {
              hz: h,
              len: 0.12,
              attack: 0.012,
              release: 0.05,
              gain: 0.08,
              shape: 'sawtooth',
              cut: 2400,
              breath: 0.05,
              vibrato: 0,
            }),
          ),
      },
      {
        hits: 'X . . . X . x .',
        play: (band, when, n) => band.kick(when, { gain: 0.36 * n.loud, len: 0.16, hz: 55 }),
      },
      {
        hits: '. o X o . o X x',
        pan: 0.15,
        play: (band, when, n) => band.snare(when, { gain: 0.16 * n.loud, len: 0.1 }),
      },
      { hits: 'x . x . x . x .', pan: -0.4, play: (band, when) => band.hat(when, { gain: 0.05 }) },
    ],
  }),
  effects: {
    hello: (band, when, o) =>
      ['E5', 'G5'].forEach((n, i) =>
        band.pluck(when + i * 0.09, { hz: hz(n), len: 0.4, gain: 0.4 * o.gain, bright: 0.95 }),
      ),
    bark: (band, when, o) =>
      [0, 0.12].forEach((d) =>
        band.blown(when + d, {
          hz: 440,
          from: 220,
          len: 0.05,
          gain: 0.36 * o.gain,
          shape: 'sawtooth',
          cut: 2200,
          breath: 0.4,
          vibrato: 0,
        }),
      ),
  },
};
