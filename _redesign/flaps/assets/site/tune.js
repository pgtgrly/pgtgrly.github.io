// The waiting room at an hour when trains still run: walking bass, brushes, vibraphone, and three notes before each announcement.
import { song } from './sound/score.js';
import { hz } from './sound/theory.js';

export const plan = {
  room: { size: 2.0, wet: 0.2, dull: 0.5 },
  places: { hall: { what: 'room', gain: 0.12 } },
  music: song({
    bpm: 122,
    steps: 8,
    swing: 0.34,
    bar: 8,
    root: 'Bb3',
    mode: 'major',
    chords: '0 5 1 4 | 2 5 1 4 | 0 3 2 5 | 1 4 0 0',
    parts: [
      {
        bass: 'x - 2 - 4 - 5 - | 7 - 5 - 4 - 2 -',
        root: 'Bb1',
        play: (band, when, n) => band.pluck(when, { hz: n.hz, len: 0.9, gain: 0.5, bright: 0.1 }),
      },
      {
        hold: '. . . x - . . . | . x - . . . . .',
        size: 4,
        near: 'D4',
        pan: -0.25,
        play: (band, when, n) =>
          n.notes.slice(1).forEach((h) =>
            band.struck(when, {
              hz: h,
              kind: [
                [1, 1, 1],
                [4, 0.2, 0.3],
              ],
              len: 1.4,
              gain: 0.1,
            }),
          ),
      },
      {
        tune: `. . 4 - 6 - 7 - | 9 - - 7 - - . . | . 8 - 5 3 - 5 - | 6 - - - 4 - . . |
               . . 6 - 8 - 9 - | 7 - 5 - - 4 5 - | 3 - - 1 - 3 5 - | 8 - 6 - - - . . |
               . 4 - 7 9 - 7 - | 7 - - 5 - - . . | 8 - 6 - 4 - 6 - | 7 - 4 - - 2 - . |
               3 - 5 - 8 - 7 - | 6 - - 4 - 1 3 - | 2 - - 0 - - . . | . . . . . . . .`,
        root: 'Bb4',
        round: (r) => r % 3 !== 1,
        pan: 0.2,
        play: (band, when, n) =>
          band.struck(when, {
            hz: n.hz,
            kind: [
              [1, 1, 1],
              [4, 0.22, 0.25],
              [10, 0.05, 0.08],
            ],
            len: 1.8,
            gain: 0.26 * n.loud,
          }),
      },
      {
        hits: 'x . x o x . x o',
        pan: 0.35,
        play: (band, when, n) => band.brush(when, { gain: 0.1 * n.loud, len: 0.2, hz: 4200 }),
      },
      { hits: '. . x . . . x .', play: (band, when) => band.hat(when, { gain: 0.035, len: 0.05 }) },
    ],
  }),
  effects: {
    chime: (band, when, o) =>
      ['D5', 'Bb4', 'F5'].forEach((n, i) =>
        band.struck(when + i * 0.42, { hz: hz(n), kind: 'glass', len: 1.6, gain: 0.24 * o.gain }),
      ),
    hello: (band, when, o) =>
      ['F5', 'Bb5'].forEach((n, i) =>
        band.struck(when + i * 0.13, { hz: hz(n), kind: 'glass', len: 0.6, gain: 0.26 * o.gain }),
      ),
    bark: (band, when, o) => {
      for (let i = 0; i < 6; i++)
        band.tap(when + (i < 3 ? 0 : 0.15) + (i % 3) * 0.018, {
          what: 'plastic',
          size: 0.9,
          gain: 0.45 * o.gain,
        });
    },
  },
};
