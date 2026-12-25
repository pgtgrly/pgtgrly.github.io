// A paper waltz: a music box that somebody winds, with a page for a drum.
import { song } from './sound/score.js';
import { hz } from './sound/theory.js';

export const plan = {
  room: { size: 0.8, wet: 0.12, dull: 0.5 },
  music: song({
    bpm: 144,
    steps: 8,
    bar: 6,
    root: 'G4',
    mode: 'major',
    chords: '0 0 3 0 | 1 4 0 4 | 0 2 3 1 | 5 1 4 0',
    parts: [
      {
        tune: `4 - 2 - 4 - | 7 - - - 4 - | 5 - 3 - 5 - | 4 - - - . . |
               3 - 5 - 8 - | 6 - 4 - 1 - | 2 - 4 3 2 1 | 1 - - - . . |
               4 - 2 - 4 - | 6 - - - 4 - | 5 - 7 - 5 - | 3 - 5 4 3 1 |
               2 - 0 - 2 - | 3 - 1 - 3 - | 1 - -1 - 1 - | 0 - - - . .`,
        round: (r) => r % 4 !== 3,
        play: (band, when, n) =>
          band.struck(when, { hz: n.hz * 2, kind: 'musicbox', len: 1.3, gain: 0.26 * n.loud }),
      },
      {
        hand: '. . 1 . 2 .',
        near: 'B4',
        loose: 0.012,
        play: (band, when, n) => band.struck(when, { hz: n.hz, kind: 'musicbox', len: 0.7, gain: 0.15 }),
      },
      {
        bass: 'x - - - - - | 4 - - - - -',
        play: (band, when, n) => band.pluck(when, { hz: n.hz, len: 1.1, gain: 0.3, bright: 0.15 }),
      },
      {
        hits: '. . o . o . | . . o . x .',
        in: [1, 2, 3, 4, 5],
        pan: 0.3,
        play: (band, when, n) => band.tap(when, { what: 'paper', gain: 0.22 * n.loud }),
      },
    ],
  }),
  // what the visitor does, and the noise it makes (see sound/along.js)
  on: {
    '[data-do="pull"]': 'slide',
    '[data-do="wheel"]': 'turn',
    '[data-do="wait"]': 'slide',
    scene: 'card',
    stop: 'page',
    app: 'turn',
  },
  effects: {
    card: (band, when, o) => band.tap(when, { what: 'paper', size: 0.8, gain: 0.5 * o.gain }),
    slide: (band, when, o) => {
      band.brush(when, { hz: 2400, len: 0.3, gain: 0.3 * o.gain });
      band.tap(when + 0.26, { what: 'paper', size: 1.2, gain: 0.4 * o.gain });
    },
    turn: (band, when, o) => {
      band.brush(when, { hz: 1900, len: 0.2, gain: 0.26 * o.gain });
      band.tap(when + 0.2, { what: 'wood', size: 0.6, gain: 0.2 * o.gain });
    },
    page: (band, when, o) => {
      band.whoosh(when, { from: 700, to: 2600, len: 0.5, gain: 0.3 * o.gain });
      [0.4, 0.47, 0.56].forEach((d) => band.tap(when + d, { what: 'paper', size: 1, gain: 0.3 * o.gain }));
    },
    hello: (band, when, o) =>
      [0, 0.1, 0.2].forEach((d, i) =>
        band.struck(when + d, {
          hz: hz(['G5', 'B5', 'D6'][i]),
          kind: 'musicbox',
          len: 0.5,
          gain: 0.2 * o.gain,
        }),
      ),
    bark: (band, when, o) =>
      [0, 0.13].forEach((d) => band.tap(when + d, { what: 'paper', size: 0.6, gain: 0.8 * o.gain })),
  },
};
