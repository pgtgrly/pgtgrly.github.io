/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// A song that is still arriving. At nought it has one phrase; every stop brings the next, and at a hundred you hear all of it.
import { song } from './sound/score.js';
import { hz } from './sound/theory.js';

const PHRASES = [
  '4 - - 5 4 - 2 - | 0 - - - . . . .',
  '5 - - 7 5 - 3 - | 5 - - - . . . .',
  '6 - - 8 6 - 4 - | 1 - - - . . . .',
  '7 - - 9 7 - 4 - | 2 - - - . . . .',
  '8 - - 5 8 - 10 - | 9 - - 7 4 - . .',
  '3 - - 1 3 - 5 - | 4 - - 2 0 - . .',
];
const NONE = '. . . . . . . . | . . . . . . . .';
export const plan = {
  room: { size: 1.3, wet: 0.2, dull: 0.35 },
  music: song({
    bpm: 104,
    steps: 8,
    bar: 8,
    root: 'B3',
    mode: 'major',
    chords: '0 0 3 3 | 4 4 0 0 | 1 0 3 0',
    parts: [
      ...PHRASES.map((words, i) => ({
        tune: PHRASES.map((_, k) => (k === i ? words : NONE)).join(' | '),
        root: 'B4',
        in: [0, 1, 2, 3, 4, 5, 6].filter((stop) => stop >= i),
        round: (r) => r % 3 !== 2,
        play: (band, when, n) => band.struck(when, { hz: n.hz, kind: 'glass', len: 1.2, gain: 0.3 * n.loud }),
      })),
      {
        hand: '0 . 1 . 2 . 1 .',
        near: 'D#4',
        loose: 0.01,
        play: (band, when, n) => band.pluck(when, { hz: n.hz, len: 0.8, gain: 0.17 * n.loud, bright: 0.4 }),
      },
      {
        hand: '. 3 . 4 . 3 . 5',
        near: 'D#4',
        in: [3, 4, 5, 6],
        pan: 0.4,
        play: (band, when, n) => band.pluck(when, { hz: n.hz, len: 0.6, gain: 0.13, bright: 0.6 }),
      },
      {
        bass: 'x - - - 4 - x -',
        in: [1, 2, 3, 4, 5, 6],
        play: (band, when, n) => band.bass(when, { hz: n.hz, len: 0.4, gain: 0.36 }),
      },
      {
        hits: 'X . . . x . . .',
        in: [2, 3, 4, 5, 6],
        play: (band, when, n) => band.kick(when, { gain: 0.36 * n.loud }),
      },
      {
        hits: '. . x . . . x o',
        in: [4, 5, 6],
        pan: -0.3,
        play: (band, when, n) => band.tap(when, { what: 'glass', size: 0.7, gain: 0.07 * n.loud }),
      },
      {
        hold: 'x - - - - - - -',
        near: 'F#4',
        in: [5, 6],
        play: (band, when, n) =>
          n.notes.forEach((h) =>
            band.pad(when, { hz: h, len: n.len * 0.9, gain: 0.035, attack: 0.3, release: 0.6, cut: 1500 }),
          ),
      },
    ],
  }),
  effects: {
    hello: (band, when, o) =>
      ['F#5', 'B5'].forEach((n, i) =>
        band.struck(when + i * 0.11, { hz: hz(n), kind: 'glass', len: 0.6, gain: 0.3 * o.gain }),
      ),
    bark: (band, when, o) =>
      [0, 0.13].forEach((d) => band.tap(when + d, { what: 'glass', size: 1.7, gain: 0.4 * o.gain })),
  },
};
