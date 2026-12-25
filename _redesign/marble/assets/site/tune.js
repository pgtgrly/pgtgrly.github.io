// Five beats to a bar, because a marble never arrives when you expect. Everything here is something a marble could hit.
import { song } from './sound/score.js';
import { hz } from './sound/theory.js';

export const plan = {
  room: { size: 0.7, wet: 0.1, dull: 0.4 },
  music: song({
    bpm: 152,
    steps: 8,
    bar: 10,
    root: 'F4',
    mode: 'major',
    chords: '0 5 3 4 | 0 2 5 4 | 3 4 5 5 | 1 4 0 0',
    parts: [
      {
        tune: `4 . 4 5 . 4 . 2 . . | 5 . 4 2 . 0 . 2 . . | 3 . 5 7 . 5 . 3 . . | 4 - . 1 . 3 . 4 . . |
               4 . 4 5 . 7 . 9 . . | 8 . 6 4 . 2 . 4 . . | 5 . 7 5 . 4 . 2 . . | 1 - . 4 . 3 . 1 . . |
               5 . 7 9 . 7 . 5 . . | 6 . 8 6 . 4 . 6 . . | 7 . 9 7 . 5 . 7 . . | 9 - . 7 . 5 . 4 . . |
               3 . 1 3 . 5 . 8 . . | 6 . 4 3 . 1 . -1 . . | 0 . 2 4 . 7 . 4 . . | 7 - - - . . . . . .`,
        round: (r) => r % 3 !== 1,
        play: (band, when, n) =>
          band.struck(when, { hz: n.hz, kind: 'marimba', len: 0.9, gain: 0.4 * n.loud }),
      },
      {
        hand: '. . 0 . 1 . . 2 . 1',
        near: 'A4',
        pan: 0.45,
        play: (band, when, n) => band.struck(when, { hz: n.hz * 2, kind: 'glass', len: 0.5, gain: 0.08 }),
      },
      {
        bass: 'x - . x . . 4 - . 2',
        play: (band, when, n) => band.bass(when, { hz: n.hz, len: 0.26, gain: 0.42 }),
      },
      { hits: 'X . . . . . X . . .', play: (band, when) => band.kick(when, { gain: 0.42, len: 0.2 }) },
      {
        hits: '. . . X . . . . X .',
        in: [1, 2, 3, 4, 5],
        play: (band, when) => band.tap(when, { what: 'metal', size: 1.8, gain: 0.12 }),
      },
      {
        hits: 'o . x o . x o . x o',
        pan: -0.4,
        play: (band, when, n) => band.tap(when, { what: 'wood', size: 0.6, gain: 0.16 * n.loud }),
      },
    ],
  }),
  effects: {
    hello: (band, when, o) =>
      [0, 0.08, 0.16].forEach((d, i) =>
        band.struck(when + d, {
          hz: hz(['F5', 'A5', 'C6'][i]),
          kind: 'marimba',
          len: 0.4,
          gain: 0.4 * o.gain,
        }),
      ),
    bark: (band, when, o) =>
      [0, 0.14].forEach((d) => band.tap(when + d, { what: 'metal', size: 2.6, gain: 0.35 * o.gain })),
  },
};
