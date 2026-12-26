/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// A dusty two-bar loop, an upright bass and a kick that sits a little behind the beat. Shake the can on the way out.
import { song } from './sound/score.js';
import { hz } from './sound/theory.js';

export const plan = {
  room: { size: 1.0, wet: 0.14, dull: 0.6 },
  places: {
    crackle: { what: { kind: 'white', type: 'highpass', hz: 5200, q: 0.4, sway: [0.8, 800] }, gain: 0.006 },
    street: { what: 'room', gain: 0.18 },
  },
  music: song({
    bpm: 87,
    steps: 16,
    swing: 0.3,
    bar: 16,
    root: 'E4',
    mode: 'dorian',
    chords: '0 3 0 3 | 0 3 1 4 | 2 3 0 0 | 5 1 4 4',
    parts: [
      {
        hits: 'X . . . . . . x . . X . . . . o',
        play: (band, when, n) => band.kick(when + 0.012, { gain: 0.6 * n.loud, len: 0.26, hz: 50 }),
      },
      {
        hits: '. . . . X . . . . o . . X . . .',
        play: (band, when, n) => band.snare(when, { gain: 0.24 * n.loud, len: 0.15, cut: 1400, hz: 175 }),
      },
      {
        hits: 'x . x . x . x o x . x . x x x .',
        pan: 0.25,
        play: (band, when, n) => band.hat(when, { gain: 0.05 * n.loud }),
      },
      {
        bass: 'x - - . . . x - . . 4 - . . 6 .',
        play: (band, when, n) => band.pluck(when, { hz: n.hz, len: 0.8, gain: 0.6, bright: 0.12 }),
      },
      {
        hold: 'x - - - . . . . . . x - - . . .',
        size: 4,
        near: 'D4',
        pan: -0.3,
        play: (band, when, n) =>
          n.notes.forEach((h) => band.keys(when, { hz: h * 0.996, len: 0.7, gain: 0.055 * n.loud, bite: 1 })),
      },
      {
        tune: `. . . . 7 - 9 - 8 - 7 - 4 - - - | . . . . . . 7 - 5 - - - . . . . | . . . . 7 - 9 - 11 - 9 - 7 - - - | . . . . . . 10 - 7 - - - . . . . |
               . . . . 4 - 7 - 9 - 7 - 4 - - - | . . . . . . 5 - 3 - - - . . . . | . . . . 8 - 10 - 8 - 5 - 3 - - - | . . . . . . 8 - 6 - 4 - . . . . |
               . . . . 9 - 11 - 9 - 8 - 6 - - - | . . . . . . 7 - 10 - - - . . . . | . . . . 9 - 7 - 4 - 2 - 0 - - - | . . . . . . . . . . . . . . . . |
               . . . . 7 - 9 - 7 - 5 - 7 - - - | . . . . . . 5 - 8 - - - . . . . | . . . . 8 - 6 - 4 - 6 - 8 - - - | . . . . . . . . . . . . . . . .`,
        round: (r) => r % 2 === 1,
        pan: 0.2,
        loose: 0.02,
        play: (band, when, n) =>
          band.blown(when, {
            hz: n.hz,
            len: n.len * 0.9,
            attack: 0.03,
            gain: 0.1 * n.loud,
            shape: 'triangle',
            cut: 1700,
            breath: 0.45,
            vibrato: 14,
          }),
      },
    ],
  }),
  effects: {
    hello: (band, when, o) =>
      ['B5', 'E6'].forEach((n, i) => band.keys(when + i * 0.1, { hz: hz(n), len: 0.3, gain: 0.24 * o.gain })),
    bark: (band, when, o) =>
      [0, 0.14].forEach((d) =>
        band.whoosh(when + d, { from: 2400, to: 900, len: 0.08, gain: 0.9 * o.gain, q: 0.8 }),
      ),
  },
};
