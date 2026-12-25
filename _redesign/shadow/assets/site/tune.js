// A reed, a frame drum and finger bells behind a lit cloth, in sevens: three, two, two.
import { song } from './sound/score.js';
import { hz } from './sound/theory.js';

const DRUM = [0, 1, 2, 3, 4, 5];
export const plan = {
  room: { size: 1.1, wet: 0.16, dull: 0.7 },
  places: { lamp: { what: 'fire', gain: 0.04 } },
  music: song({
    bpm: 108,
    steps: 8,
    bar: 7,
    root: 'D4',
    mode: 'hijaz',
    chords: '0 0 1 0 | 3 3 1 0 | 0 6 3 0 | 3 1 1 0',
    parts: [
      {
        tune: `4 - - 5 4 3 2 | 2 - - 3 2 1 0 | 1 - 2 3 - 5 3 | 2 - - - - . . |
               3 - 4 5 - 7 5 | 7 - - 8 7 5 3 | 5 - 3 1 - 3 5 | 4 - - - - . . |
               7 - - 4 - 5 4 | 6 - 5 3 - 1 3 | 5 - - 3 - 5 7 | 4 - - 2 - - . |
               7 - 5 3 - 4 5 | 3 - - 5 - 3 1 | 1 - 3 1 - 0 -1 | 0 - - - - . .`,
        round: (r) => r % 3 !== 2,
        loose: 0.02,
        play: (band, when, n) =>
          band.blown(when, {
            hz: n.hz,
            len: n.len * 0.92,
            gain: 0.13 * n.loud,
            shape: 'square',
            cut: 1500,
            breath: 0.1,
            vibrato: 18,
            from: n.hz * 0.94,
          }),
      },
      {
        hold: 'x - - - - - -',
        near: 'D3',
        play: (band, when, n) =>
          n.notes.forEach((h) =>
            band.pad(when, {
              hz: h,
              len: n.len * 0.8,
              attack: 0.15,
              release: 0.3,
              gain: 0.05,
              shape: 'square',
              cut: 500,
              open: 1.4,
            }),
          ),
      },
      {
        bass: 'x . . 4 . x .',
        play: (band, when, n) => band.pluck(when, { hz: n.hz, len: 1.2, gain: 0.34, bright: 0.2 }),
      },
      {
        hits: 'X . o x . x . | X . o x o x o',
        in: DRUM.slice(1),
        play: (band, when, n) => {
          band.tap(when, { what: 'skin', size: 1.6, gain: 0.5 * n.loud });
          if (n.loud > 0.8) band.kick(when, { hz: 70, gain: 0.35, len: 0.22, snap: 1.6 });
        },
      },
      {
        hits: '. . . . . . . | . . . . . x .',
        pan: 0.5,
        play: (band, when) => band.struck(when, { hz: 2350, kind: 'glass', len: 0.9, gain: 0.07 }),
      },
    ],
  }),
  effects: {
    hello: (band, when, o) =>
      [0, 0.14].forEach((d, i) =>
        band.blown(when + d, {
          hz: hz(i ? 'A5' : 'D5'),
          len: 0.1,
          gain: 0.16 * o.gain,
          shape: 'square',
          cut: 1700,
        }),
      ),
    bark: (band, when, o) =>
      [0, 0.16].forEach((d) => band.tap(when + d, { what: 'cloth', size: 0.7, gain: 0.7 * o.gain })),
  },
};
