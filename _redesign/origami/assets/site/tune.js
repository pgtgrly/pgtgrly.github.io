// One tune and the same tune folded: turned upside down in the left hand, then run backwards. Nothing is added and nothing is cut.
import { song } from './sound/score.js';
import { hz } from './sound/theory.js';

const TUNE = `0 - 1 - 2 - 4 - | 3 - 2 - 1 - - - | 2 - 4 - 5 - 7 - | 5 - 4 - 2 - - - |
              4 - 5 - 7 - 9 - | 7 - 5 - 4 - - - | 5 - 4 - 2 - 1 - | 0 - - - - - . . |
              4 - 7 - 9 - 7 - | 8 - 5 - 3 - - - | 5 - 7 - 5 - 3 - | 7 - 4 - 2 - - - |
              5 - 8 - 10 - 8 - | 9 - 7 - 4 - - - | 3 - 5 - 3 - 1 - | 2 - 0 - - - . .`;
const AXIS = 4; // the crease: a note as far above it lands as far below
const flat = TUNE.replaceAll('|', ' ').trim().split(/\s+/);
const folded = flat.map((n) => (/\d/.test(n) ? String(AXIS - Number(n)) : n)).join(' ');

export const plan = {
  room: { size: 1.0, wet: 0.16, dull: 0.5 },
  music: song({
    bpm: 80,
    steps: 16,
    bar: 8,
    root: 'A4',
    mode: 'pentatonic',
    chords: '0 3 0 3 | 0 3 3 0 | 0 3 3 0 | 3 0 3 0',
    parts: [
      {
        tune: TUNE,
        free: true,
        loose: 0.02,
        play: (band, when, n) =>
          band.struck(when, { hz: n.hz, kind: 'kalimba', len: 1.5, gain: 0.32 * n.loud }),
      },
      {
        tune: folded,
        root: 'A3',
        free: true,
        in: [1, 2, 3, 4, 5, 6, 7],
        pan: -0.45,
        play: (band, when, n) =>
          band.struck(when, { hz: n.hz, kind: 'kalimba', len: 1.7, gain: 0.3 * n.loud }),
      },
      // and folded again: twice as long
      {
        tune: flat.map((n) => (n === '.' ? '. .' : n + ' -')).join(' '),
        root: 'A2',
        free: true,
        in: [2, 3, 4, 5, 6, 7],
        pan: 0.45,
        play: (band, when, n) => band.pluck(when, { hz: n.hz, len: 2, gain: 0.26, bright: 0.3 }),
      },
      {
        hits: 'x . . . . . . . . . . . . . o . | . . . . x . . . . . . . . . . .',
        pan: 0.2,
        play: (band, when, n) => band.brush(when, { gain: 0.12 * n.loud, len: 0.25, hz: 3800 }),
      },
    ],
  }),
  effects: {
    hello: (band, when, o) =>
      [0, 0.11].forEach((d, i) =>
        band.struck(when + d, { hz: hz(i ? 'E6' : 'A5'), kind: 'kalimba', len: 0.6, gain: 0.3 * o.gain }),
      ),
    bark: (band, when, o) =>
      [0, 0.13].forEach((d) => band.tap(when + d, { what: 'paper', size: 0.5, gain: 0.9 * o.gain })),
  },
};
