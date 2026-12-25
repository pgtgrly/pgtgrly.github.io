// A tango for something with eight arms and no intention of being honest: accordion, plucked bass, one sly fiddle.
import { song } from './sound/score.js';
import { hz } from './sound/theory.js';

export const plan = {
  room: { size: 0.9, wet: 0.14, dull: 0.4 },
  music: song({
    bpm: 116,
    steps: 16,
    bar: 16,
    root: 'A3',
    mode: 'harmonic',
    chords: '0 0 4 4 | 4 4 0 0 | 3 3 0 0 | 5 4 0 0',
    parts: [
      {
        hold: 'x . . . x . . . x . . . x . x .',
        near: 'C4',
        pan: -0.2,
        play: (band, when, n) =>
          n.notes.forEach((h) =>
            band.blown(when, {
              hz: h,
              len: 0.08,
              attack: 0.012,
              release: 0.06,
              gain: 0.07 * n.loud,
              shape: 'sawtooth',
              cut: 1500,
              breath: 0.05,
              vibrato: 0,
            }),
          ),
      },
      {
        bass: 'x - - . . . x - 4 - - . . . 4 -',
        play: (band, when, n) => band.pluck(when, { hz: n.hz, len: 0.7, gain: 0.5, bright: 0.2 }),
      },
      {
        tune: `4 - - - - - - - 5 - 4 - 3 - 2 - | 2 - - - - - . . 0 - - . . . . . | 1 - - - - - - - 3 - 4 - 6 - 4 - | 8 - - - 6 - - . . . . . . . . . |
               6 - - - - - - - 4 - 6 - 8 - 6 - | 4 - - - - - . . 3 - - 1 - - . . | 2 - - - - - - - 4 - 2 - 0 - 2 - | 4 - - - - - - - . . . . . . . . |
               7 - - - - - - - 5 - 7 - 10 - 7 - | 5 - - - - - . . 3 - - . . . . . | 9 - - - - - - - 7 - 9 - 7 - 4 - | 2 - - - 4 - - . . . . . . . . . |
               7 - - - 5 - - - 9 - 7 - 5 - 2 - | 6 - - - 4 - - - 1 - - - 3 - - - | 2 - - 0 - - . . . . . . . . . . | . . . . . . . . . . . . . . . .`,
        root: 'A4',
        round: (r) => r % 3 !== 2,
        pan: 0.25,
        play: (band, when, n) =>
          band.blown(when, {
            hz: n.hz,
            from: n.hz * 0.95,
            len: n.len * 0.92,
            attack: 0.04,
            release: 0.1,
            gain: 0.13 * n.loud,
            shape: 'sawtooth',
            cut: 2600,
            breath: 0.04,
            vibrato: 26,
          }),
      },
      {
        hits: 'x . . . o . . o x . . . o . o .',
        pan: 0.3,
        play: (band, when, n) => band.tap(when, { what: 'wood', size: 0.9, gain: 0.16 * n.loud }),
      },
    ],
  }),
  effects: {
    hello: (band, when, o) =>
      ['E5', 'A5'].forEach((n, i) =>
        band.blown(when + i * 0.13, {
          hz: hz(n),
          len: 0.1,
          gain: 0.18 * o.gain,
          shape: 'sawtooth',
          cut: 2200,
        }),
      ),
    bark: (band, when, o) =>
      [0, 0.14].forEach((d) => band.tap(when + d, { what: 'paper', size: 0.8, gain: 0.9 * o.gain })),
  },
};
