// A fairground organ driving a plaster wheel: quick two in a bar, and every picture gets its own pipe.
import { song } from './sound/score.js';
import { hz } from './sound/theory.js';

export const plan = {
  room: { size: 0.8, wet: 0.12, dull: 0.4 },
  music: song({
    bpm: 146,
    steps: 16,
    bar: 8,
    root: 'C4',
    mode: 'major',
    chords: '0 0 4 4 | 4 4 0 0 | 3 3 0 0 | 1 4 0 0 | 5 5 2 2 | 3 3 0 0 | 1 1 4 4 | 0 4 0 0',
    parts: [
      {
        tune: `4 - 2 4 7 - 4 - | 9 - 7 - 4 - . . | 8 - 6 8 11 - 8 - | 6 - 4 - . . . . |
               8 - 6 4 6 - 8 - | 10 - 8 - 6 - . . | 9 - 7 4 7 - 9 - | 7 - - - . . . . |
               7 - 5 7 10 - 7 - | 5 - 3 - . . . . | 9 - 7 9 11 - 9 - | 7 - 4 - . . . . |
               8 - 5 8 10 - 8 - | 6 - 4 - 3 - 1 - | 0 - 2 4 7 - 4 - | 7 - - - . . . . |
               5 - 4 5 7 - 5 - | 9 - 7 - . . . . | 4 - 2 4 6 - 4 - | 8 - 6 - . . . . |
               5 - 3 5 7 - 5 - | 10 - 7 - . . . . | 9 - 7 4 2 - 4 - | 7 - 4 - . . . . |
               3 - 1 3 5 - 3 - | 8 - 5 - . . . . | 6 - 4 6 8 - 6 - | 11 - 8 - . . . . |
               9 - 7 4 7 - 9 - | 8 - 6 - 4 - 1 - | 0 - 4 - 7 - . . | 0 - . . . . . .`,
        round: (r) => r % 3 !== 1,
        play: (band, when, n) =>
          band.blown(when, {
            hz: n.hz,
            len: n.len * 0.75,
            attack: 0.012,
            release: 0.04,
            gain: 0.11 * n.loud,
            shape: 'square',
            cut: 2600,
            breath: 0.15,
            vibrato: 0,
          }),
      },
      {
        hold: '. . x . . . x .',
        near: 'E4',
        play: (band, when, n) =>
          n.notes.forEach((h) =>
            band.blown(when, {
              hz: h,
              len: 0.07,
              attack: 0.01,
              release: 0.03,
              gain: 0.05,
              shape: 'square',
              cut: 1500,
              breath: 0.1,
              vibrato: 0,
            }),
          ),
      },
      {
        bass: 'x - . . 4 - . .',
        play: (band, when, n) =>
          band.blown(when, {
            hz: n.hz,
            len: 0.12,
            attack: 0.012,
            release: 0.05,
            gain: 0.2,
            shape: 'square',
            cut: 500,
            breath: 0.1,
            vibrato: 0,
          }),
      },
      {
        hand: '. 3 . 4 . 5 . 4',
        near: 'E5',
        in: [1, 3, 5],
        pan: 0.4,
        play: (band, when, n) => band.struck(when, { hz: n.hz, kind: 'musicbox', len: 0.35, gain: 0.07 }),
      },
      {
        hits: 'X . . . x . . . | X . . . x . x .',
        play: (band, when, n) =>
          n.loud > 0.8
            ? band.kick(when, { gain: 0.3, hz: 62, len: 0.16 })
            : band.snare(when, { gain: 0.1, len: 0.09 }),
      },
    ],
  }),
  effects: {
    hello: (band, when, o) =>
      [0, 0.09, 0.18].forEach((d, i) =>
        band.blown(when + d, {
          hz: hz(['G4', 'C5', 'E5'][i]),
          len: 0.07,
          gain: 0.18 * o.gain,
          shape: 'square',
          cut: 2200,
        }),
      ),
    bark: (band, when, o) =>
      [0, 0.12].forEach((d) =>
        band.blown(when + d, {
          hz: 262,
          from: 392,
          len: 0.05,
          gain: 0.3 * o.gain,
          shape: 'square',
          cut: 1500,
          vibrato: 0,
        }),
      ),
  },
};
