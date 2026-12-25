// It has no bones, so no note has an edge: everything slides into place, a little hungry, a little late.
import { song } from './sound/score.js';
import { hz } from './sound/theory.js';

export const plan = {
  room: { size: 1.3, wet: 0.2, dull: 0.6 },
  places: { wet: { what: 'underwater', gain: 0.1 } },
  music: song({
    bpm: 74,
    steps: 12,
    bar: 12,
    root: 'F3',
    mode: 'lydian',
    chords: '0 0 1 1 | 0 0 4 1 | 5 5 1 1 | 0 1 0 0',
    parts: [
      {
        bass: 'x - . x - . 4 - . 2 - .',
        root: 'F1',
        play: (band, when, n) =>
          band.blown(when, {
            hz: n.hz,
            from: n.hz * 0.7,
            len: 0.16,
            attack: 0.03,
            release: 0.16,
            gain: 0.4,
            shape: 'triangle',
            cut: 500,
            breath: 0,
            vibrato: 0,
          }),
      },
      {
        tune: `4 - - 2 - - 4 - 6 7 - - | 7 - - - - - . . . . . . | 3 - - 5 - - 8 - 7 5 - - | 5 - - 3 - - . . . . . . |
               7 - - 9 - - 7 - 4 2 - - | 4 - - - - - . . . . . . | 6 - - 4 - - 1 - 3 4 - - | 5 - - 1 - - . . . . . . |
               7 - 5 7 - - 9 - - 7 - - | 5 - - 2 - - . . . . . . | 8 - 5 3 - - 5 - - 1 - - | 3 - - - - - . . . . . . |
               2 - - 4 - - 7 - 4 2 - - | 3 - - 1 - - 5 - - 3 - - | 0 - - - - - . . . . . . | . . . . . . . . . . . .`,
        root: 'F4',
        round: (r) => r % 3 !== 2,
        play: (band, when, n) =>
          band.blown(when, {
            hz: n.hz,
            from: n.hz * 0.76,
            len: n.len * 0.9,
            attack: 0.05,
            release: 0.2,
            gain: 0.17 * n.loud,
            shape: 'triangle',
            cut: 1500,
            breath: 0.05,
            vibrato: 40,
          }),
      },
      {
        hand: '. . 1 . . 2 . . 0 . . 2',
        near: 'C5',
        pan: 0.4,
        in: [1, 2, 3, 4, 5],
        play: (band, when, n) => band.drip(when, { hz: n.hz, gain: 0.1, len: 0.1 }),
      },
      {
        hits: 'X . . . . . x . . . . .',
        play: (band, when, n) => band.kick(when, { hz: 42, snap: 1.7, gain: 0.34 * n.loud, len: 0.4 }),
      },
      {
        hits: '. . . . . o . . . . x o . . . . . . . o .',
        pan: -0.4,
        play: (band, when, n) =>
          band.whoosh(when, { from: 300, to: 1100, len: 0.09, gain: 0.3 * n.loud, q: 3 }),
      },
    ],
  }),
  effects: {
    hello: (band, when, o) =>
      band.blown(when, {
        hz: hz('C5'),
        from: hz('F4'),
        len: 0.2,
        attack: 0.03,
        gain: 0.26 * o.gain,
        breath: 0,
        vibrato: 60,
      }),
    bark: (band, when, o) =>
      [0, 0.16].forEach((d) =>
        band.blown(when + d, {
          hz: 170,
          from: 340,
          len: 0.06,
          gain: 0.4 * o.gain,
          breath: 0.1,
          vibrato: 0,
          cut: 900,
        }),
      ),
  },
};
