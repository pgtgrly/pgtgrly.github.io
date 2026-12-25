// White walls, blue shade, and a dance in nine that counts two, two, two and three.
import { song } from './sound/score.js';
import { hz } from './sound/theory.js';

export const plan = {
  room: { size: 0.9, wet: 0.14, dull: 0.3 },
  music: song({
    bpm: 120,
    steps: 8,
    bar: 9,
    root: 'B3',
    mode: 'dorian',
    chords: '0 0 3 0 | 6 3 0 0 | 2 3 6 0 | 3 6 0 0',
    parts: [
      {
        hits: 'X . x . x . X . x',
        play: (band, when, n) => {
          band.tap(when, { what: 'skin', size: n.loud > 0.8 ? 1.8 : 0.7, gain: 0.5 * n.loud });
          if (n.loud > 0.8) band.kick(when, { hz: 72, gain: 0.3, len: 0.2, snap: 1.6 });
        },
      },
      {
        hold: '. . x . x . . x .',
        near: 'F#4',
        pan: -0.35,
        play: (band, when, n) =>
          n.notes.forEach((h, i) =>
            band.pluck(when + i * 0.007, { hz: h, len: 0.3, gain: 0.12 * n.loud, bright: 0.8 }),
          ),
      },
      {
        bass: 'x - . 4 - . x - .',
        play: (band, when, n) => band.pluck(when, { hz: n.hz, len: 0.9, gain: 0.4, bright: 0.2 }),
      },
      {
        tune: `4 - 5 - 4 2 4 - - | 2 - 0 - 2 4 2 - - | 3 - 5 - 7 5 3 - - | 4 - 2 - 0 - - . . |
               6 - 8 - 6 5 6 - - | 5 - 3 - 5 7 5 - - | 4 - 7 - 4 2 0 - - | 2 - 4 - - - - . . |
               8 - 6 - 8 9 8 - - | 7 - 5 - 7 10 7 - - | 6 - 3 - 6 8 6 - - | 7 - 4 - 2 - - . . |
               5 - 7 - 5 3 5 - - | 3 - 1 - 3 6 3 - - | 4 - 2 - 0 -1 0 - - | 0 - - - - . . . .`,
        root: 'B4',
        round: (r) => r % 3 !== 2,
        pan: 0.2,
        play: (band, when, n) => {
          const count = n.len > 0.4 ? Math.round(n.len / 0.083) : 1;
          for (let i = 0; i < count; i++)
            band.pluck(when + i * 0.083, {
              hz: n.hz,
              len: 0.4,
              gain: (i ? 0.12 : 0.26) * n.loud,
              bright: 0.9,
            });
        },
      },
    ],
  }),
  effects: {
    hello: (band, when, o) =>
      ['F#5', 'B5'].forEach((n, i) =>
        band.pluck(when + i * 0.09, { hz: hz(n), len: 0.5, gain: 0.34 * o.gain, bright: 0.9 }),
      ),
    bark: (band, when, o) =>
      [0, 0.14].forEach((d) => band.drip(when + d, { hz: 260, gain: 0.6 * o.gain, len: 0.06 })),
  },
};
