// Steel pans, a shaker and a bass that skips: three, three, two, cut out of plain colours.
import { song } from './sound/score.js';
import { hz } from './sound/theory.js';

export const plan = {
  room: { size: 0.9, wet: 0.14, dull: 0.35 },
  music: song({
    bpm: 114,
    steps: 16,
    bar: 16,
    root: 'Ab4',
    mode: 'major',
    chords: '0 3 4 0 | 0 3 4 4 | 5 2 3 0 | 3 4 0 0',
    parts: [
      {
        tune: `4 - - 4 - - 5 - 7 - - 5 4 - - - | 5 - - 5 - - 7 - 5 - 3 - . . . . | 6 - - 6 - - 4 - 6 - - 8 6 - - - | 7 - - 4 - - 2 - 4 - - - . . . . |
               9 - - 9 - - 7 - 4 - - 7 9 - - - | 10 - - 7 - - 5 - 7 - - - . . . . | 8 - - 8 - - 6 - 4 - - 6 8 - - - | 8 - - 6 - - 4 - 1 - - - . . . . |
               7 - - 9 - - 7 - 5 - - 7 9 - - - | 6 - - 4 - - 2 - 4 - - - . . . . | 5 - - 7 - - 5 - 3 - - 5 7 - - - | 4 - - 2 - - 0 - 2 - - - . . . . |
               3 - - 5 - - 7 - 5 - - 7 10 - - - | 8 - - 6 - - 4 - 6 - 4 - 1 - . . | 0 - - 2 - - 4 - 7 - - - - - . . | . . . . . . . . . . . . . . . .`,
        round: (r) => r % 3 !== 2,
        play: (band, when, n) => {
          band.struck(when, {
            hz: n.hz,
            kind: [
              [1, 1, 1],
              [2, 0.5, 0.6],
              [3.01, 0.22, 0.35],
              [4.1, 0.1, 0.2],
            ],
            len: 0.7,
            gain: 0.32 * n.loud,
          });
          if (n.len > 0.4) band.struck(when + 0.13, { hz: n.hz, kind: 'kalimba', len: 0.4, gain: 0.08 });
        },
      },
      {
        hold: '. . x . . x . . . . x . . x . .',
        near: 'C5',
        pan: -0.4,
        play: (band, when, n) =>
          n.notes.forEach((h) =>
            band.struck(when, {
              hz: h,
              kind: [
                [1, 1, 1],
                [2, 0.4, 0.5],
              ],
              len: 0.25,
              gain: 0.07,
            }),
          ),
      },
      {
        bass: 'x - - 4 - - 2 - x - - 4 - - 2 -',
        play: (band, when, n) => band.bass(when, { hz: n.hz, len: 0.28, gain: 0.42 }),
      },
      {
        hits: 'X . . . X . . . X . . . X . . .',
        in: [1, 2, 3, 4, 5],
        play: (band, when) => band.kick(when, { gain: 0.3, len: 0.18 }),
      },
      {
        hits: 'x o x X x o x X x o x X x o x X',
        pan: 0.4,
        play: (band, when, n) => band.hat(when, { gain: 0.045 * n.loud, len: 0.05, cut: 5600 }),
      },
    ],
  }),
  effects: {
    hello: (band, when, o) =>
      ['Eb5', 'Ab5', 'C6'].forEach((n, i) =>
        band.struck(when + i * 0.08, {
          hz: hz(n),
          kind: [
            [1, 1, 1],
            [2, 0.5, 0.6],
          ],
          len: 0.4,
          gain: 0.32 * o.gain,
        }),
      ),
    bark: (band, when, o) =>
      [0, 0.13].forEach((d) => band.tap(when + d, { what: 'paper', size: 0.9, gain: 1 * o.gain })),
  },
};
