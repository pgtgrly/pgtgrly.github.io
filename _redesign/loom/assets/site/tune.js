/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The loom keeps time and the strings go over and under it: one hand on the odd threads, the other on the even.
import { song } from './sound/score.js';
import { hz } from './sound/theory.js';

export const plan = {
  room: { size: 1.2, wet: 0.18, dull: 0.6 },
  music: song({
    bpm: 92,
    steps: 16,
    bar: 16,
    root: 'C4',
    mode: 'mixolydian',
    chords: '0 0 6 0 | 3 0 6 4 | 0 5 3 0 | 3 6 0 0',
    parts: [
      {
        hand: '0 . 2 . 1 . 2 . 0 . 3 . 1 . 2 .',
        size: 4,
        near: 'E4',
        pan: -0.5,
        play: (band, when, n) => band.pluck(when, { hz: n.hz, len: 1.4, gain: 0.2 * n.loud, bright: 0.6 }),
      },
      {
        hand: '. 3 . 1 . 3 . 2 . 3 . 0 . 3 . 1',
        size: 4,
        near: 'E4',
        pan: 0.5,
        in: [1, 2, 3, 4, 5, 6, 7],
        play: (band, when, n) => band.pluck(when, { hz: n.hz, len: 1.2, gain: 0.16 * n.loud, bright: 0.75 }),
      },
      {
        tune: `4 - - - 5 - 4 - 2 - - - . . . . | 4 - - - 7 - 5 - 4 - - - . . . . |
               6 - - - 5 - 3 - 1 - - - 3 - - - | 2 - - - - - . . . . . . . . . . |
               5 - - - 7 - 5 - 3 - - - 5 - - - | 4 - - - 2 - - - 0 - 1 - 2 - - - |
               1 - - - 3 - 1 - -1 - - - 1 - - - | 4 - - - - - 3 - 1 - - - . . . . |
               2 - - - 4 - 2 - 7 - - - . . . . | 7 - - - 5 - 4 - 2 - - - 0 - - - |
               3 - - - 5 - 3 - 5 - 7 - 5 - - - | 4 - - - - - . . 2 - 1 - 0 - - - |
               5 - 3 - 5 - 7 - 8 - - - 7 - 5 - | 6 - - - 5 - 3 - 3 - 1 - -1 - - - |
               0 - - - 2 - 1 - 0 - - - . . . . | . . . . . . . . . . . . . . . .`,
        round: (r) => r % 2 === 0,
        play: (band, when, n) =>
          band.blown(when, {
            hz: n.hz,
            len: n.len * 0.95,
            gain: 0.14 * n.loud,
            shape: 'triangle',
            breath: 0.3,
            vibrato: 12,
          }),
      },
      {
        bass: 'x - - - - - . . x - . . 4 - - -',
        play: (band, when, n) => band.bass(when, { hz: n.hz, len: 0.5, gain: 0.3 }),
      },
      {
        hits: 'X . . . o . x . . . x . o . . .',
        play: (band, when, n) =>
          band.tap(when, { what: 'wood', size: n.loud > 0.8 ? 2.4 : 1.1, gain: 0.3 * n.loud }),
      },
      {
        hits: '. . . . x . . . . . . . x . . .',
        loud: (stop) => (stop ? 1 : 0),
        play: (band, when) => band.brush(when, { gain: 0.09, len: 0.2, hz: 2600 }),
      },
    ],
  }),
  effects: {
    // the reed beats the new rows up against the cloth
    beat(band, when, o) {
      band.tap(when, { what: 'wood', size: 2.6, gain: 0.34 * o.gain, hard: 0.35 });
      band.tap(when + 0.018, { what: 'wood', size: 1.5, gain: 0.16 * o.gain, hard: 0.6 });
    },
    shuttle(band, when, o) {
      band.whoosh(when, { len: 0.22, gain: 0.07 * o.gain, from: 900, to: 2600, q: 0.9 });
      band.tap(when + 0.2, { what: 'wood', size: 0.9, gain: 0.12 * o.gain, hard: 0.7 });
    },
    // a pulled thread goes back to its place
    twang: (band, when, o) => band.pluck(when, { hz: hz('E4'), len: 0.7, gain: 0.34 * o.gain, bright: 0.8 }),
    snip(band, when, o) {
      for (const [d, size] of [
        [0, 0.6],
        [0.06, 0.8],
      ])
        band.tap(when + d, { what: 'metal', size, gain: 0.24 * o.gain, hard: 1 });
      band.pluck(when + 0.07, { hz: hz('Bb3'), len: 0.35, gain: 0.2 * o.gain, bright: 0.9 });
    },
    // three gold stitches
    darn: (band, when, o) =>
      ['G5', 'Bb5', 'C6'].forEach((n, i) =>
        band.pluck(when + i * 0.08, { hz: hz(n), len: 0.9, gain: 0.2 * o.gain, bright: 0.85 }),
      ),
    match(band, when, o) {
      band.brush(when, { gain: 0.3 * o.gain, len: 0.28, hz: 4200 });
      band.whoosh(when + 0.16, { len: 0.5, gain: 0.12 * o.gain, from: 900, to: 400, q: 0.6 });
    },
    fuse: (band, when, o) =>
      band.whoosh(when, { len: o.long || 3, gain: 0.26 * o.gain, from: 5200, to: 7400, q: 0.8 }),
    bang(band, when, o) {
      band.duck(when, 0.15, 2.4);
      band.boom(when, { gain: 0.9 * o.gain, len: 1.7, hz: 41 });
      // every string of the loom at once
      ['C3', 'G3', 'Bb3', 'E4', 'G4'].forEach((n, i) =>
        band
          .pan(i / 2 - 1)
          .pluck(when + 0.05 + i * 0.012, { hz: hz(n), len: 2, gain: 0.2 * o.gain, bright: 0.9 }),
      );
    },
    // it is all one cloth again
    whole: (band, when, o) =>
      ['C5', 'E5', 'G5', 'C6'].forEach((n, i) =>
        band.pluck(when + i * 0.07, { hz: hz(n), len: 1.2, gain: 0.26 * o.gain, bright: 0.7 }),
      ),
    // another pattern: the cards clatter through, and she runs
    change(band, when, o) {
      for (let i = 0; i < 9; i++)
        band
          .pan((i / 4 - 1) * (o.pan < 0 ? -1 : 1))
          .tap(when + i * 0.1, { what: 'wood', size: i & 1 ? 0.7 : 1, gain: 0.17 * o.gain, hard: 0.7 });
      band.pluck(when + 0.95, { hz: hz('C4'), len: 0.8, gain: 0.26 * o.gain, bright: 0.6 });
    },
    hello: (band, when, o) =>
      [0, 0.09, 0.18].forEach((d, i) =>
        band.pluck(when + d, { hz: hz(['C5', 'E5', 'G5'][i]), len: 0.6, gain: 0.3 * o.gain, bright: 0.7 }),
      ),
    bark: (band, when, o) =>
      [0, 0.15].forEach((d) => band.pluck(when + d, { hz: 233, len: 0.12, gain: 0.6 * o.gain, bright: 0.9 })),
  },
};
