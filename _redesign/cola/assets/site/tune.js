/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// A jukebox ballad heard through the side of the glass. The bubbles are the backing singers.
import { song } from './sound/score.js';
import { hz } from './sound/theory.js';
import { can } from './can.js';

export const plan = {
  room: { size: 1.1, wet: 0.2, dull: 0.35 },
  places: { fizz: { what: 'fizz', gain: 0.018 } },
  opens: { play: 'can', wait: 1.5 }, // the sound comes on: somebody opens one
  music: song({
    bpm: 76,
    steps: 12,
    bar: 12,
    root: 'A4',
    mode: 'major',
    chords: '0 5 3 4 | 0 5 1 4 | 3 3 0 5 | 1 4 0 0',
    parts: [
      {
        hold: 'x . x x . x x . x x . x',
        near: 'E4',
        pan: -0.3,
        play: (band, when, n) =>
          n.notes.forEach((h) => band.keys(when, { hz: h, len: 0.35, gain: 0.05 * n.loud, bite: 1.4 })),
      },
      {
        bass: 'x - - . . x 4 - - . . 2',
        play: (band, when, n) => band.bass(when, { hz: n.hz, len: 0.4, gain: 0.42 }),
      },
      {
        tune: `4 - - - - 5 4 - 2 0 - - | 2 - - - - - . . . . . . | 5 - - - - 7 5 - 3 5 - - | 6 - - - - - . . . . . . |
               7 - - - - 9 7 - 4 2 - - | 5 - - - - - . . . . . . | 5 - - - - 3 1 - 3 5 - - | 4 - - - - - . . . . . . |
               10 - - - - 9 7 - 5 7 - - | 5 - - 3 - - . . . . . . | 9 - - - - 7 4 - 7 9 - - | 7 - - 5 - - . . . . . . |
               8 - - - - 7 5 - 3 1 - - | 6 - - 4 - - 1 - - 3 - - | 0 - - - - - - - - . . . | . . . . . . . . . . . .`,
        round: (r) => r % 2 === 0,
        play: (band, when, n) =>
          band.blown(when, {
            hz: n.hz,
            len: n.len * 0.9,
            attack: 0.05,
            gain: 0.14 * n.loud,
            shape: 'triangle',
            cut: 2600,
            breath: 0.12,
            vibrato: 26,
          }),
      },
      {
        hand: '. . 3 . . 4 . . 5 . . 4',
        near: 'A5',
        in: [1, 2, 3, 4, 5],
        pan: 0.45,
        play: (band, when, n) => band.drip(when, { hz: n.hz, gain: 0.08 * n.loud, len: 0.07 }),
      },
      { hits: 'X . . . . . X . . . . .', play: (band, when) => band.kick(when, { gain: 0.36, len: 0.2 }) },
      {
        hits: 'o . o x . o o . o x . o',
        pan: 0.2,
        play: (band, when, n) => band.brush(when, { gain: 0.12 * n.loud, len: 0.1, hz: 5600 }),
      },
    ],
  }),
  effects: {
    can,
    hello: (band, when, o) =>
      ['E6', 'A6'].forEach((n, i) =>
        band.drip(when + i * 0.1, { hz: hz(n) / 2, gain: 0.34 * o.gain, len: 0.09 }),
      ),
    bark: (band, when, o) =>
      [0, 0.14].forEach((d) => band.tap(when + d, { what: 'metal', size: 1.1, gain: 0.35 * o.gain })),
  },
};
