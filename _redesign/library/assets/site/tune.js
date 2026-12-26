/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Two hands at an old keyboard, late, turning one broken chord after another like pages.
import { song } from './sound/score.js';
import { hz } from './sound/theory.js';

export const plan = {
  room: { size: 2.8, wet: 0.26, dull: 0.62 },
  places: {
    room: { what: 'room', gain: 0.1 },
    rain: { what: 'rain', gain: 0.013 },
    wings: { what: { kind: 'pink', type: 'bandpass', hz: 950, q: 0.6, sway: [11, 420] }, gain: 0.34 },
  },
  // the rain is loud under the tower's glass roof, and hardly there in the little room
  moved: (steady, at, t) => {
    steady.rain.level([0.8, 0.7, 0.8, 2, 0.8, 0.25][at] ?? 0.8, t);
    steady.wings.level(0, t, 0.2);
  },
  music: song({
    bpm: 76,
    steps: 16,
    bar: 16,
    root: 'C4',
    mode: 'minor',
    chords: '0 3 6 2 | 5 1 4+ 0 | 2 6 3 0 | 5 3 4+ 0',
    parts: [
      {
        hand: '0 1 2 3 2 1 2 1 0 1 2 3 4 3 2 1',
        size: 3,
        near: 'G3',
        loose: 0.012,
        play: (band, when, n) => band.pluck(when, { hz: n.hz, len: 0.9, gain: 0.19 * n.loud, bright: 0.5 }),
      },
      {
        bass: 'x - - - - - - - 4 - - - - - - -',
        play: (band, when, n) => band.pluck(when, { hz: n.hz, len: 1.9, gain: 0.36, bright: 0.42 }),
      },
      {
        tune: `4 - - - - - - - 2 - 1 - 0 - - - | 5 - - - - - 4 - 3 - - - . . . . | 6 - - - - - 5 - 3 - 4 - 6 - - - | 4 - - - 2 - - - . . . . . . . . |
               7 - - - - - 9 - 7 - 5 - 7 - - - | 5 - - - 3 - - - 1 - - - 3 - - - | 4 - - - 1 - - - 6# - - - 4 - - - | 0 - - - - - - - . . . . . . . . |
               4 - - - 6 - 8 - 9 - - - 6 - - - | 8 - - - - - 6 - 3 - - - . . . . | 7 - - - 5 - 7 - 5 - 3 - 5 - - - | 4 - - - - - 2 - 0 - - - . . . . |
               5 - - - 7 - - - 9 - - - 7 - 5 - | 7 - - - 5 - - - 3 - - - 5 - - - | 4 - - - 6# - - - 8 - - - 6# - 4 - | 7 - - - - - - - . . . . . . . .`,
        round: (r) => r % 2 === 1,
        pan: 0.2,
        play: (band, when, n) => band.pluck(when, { hz: n.hz, len: 1.6, gain: 0.28 * n.loud, bright: 0.6 }),
      },
      {
        hits: '. . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . x . . . . . . .',
        pan: -0.6,
        play: (band, when) => band.brush(when, { gain: 0.1, len: 0.5, hz: 2400 }),
      },
    ],
  }),
  effects: {
    hello: (band, when, o) =>
      ['G5', 'C6'].forEach((n, i) =>
        band.pluck(when + i * 0.12, { hz: hz(n), len: 0.7, gain: 0.3 * o.gain, bright: 0.95 }),
      ),
    // a heavy book shut twice
    bark: (band, when, o) =>
      [0, 0.17].forEach(
        (d) => (
          band.tap(when + d, { what: 'cloth', size: 1.1, gain: 0.7 * o.gain }),
          band.tap(when + d + 0.01, { what: 'paper', size: 0.8, gain: 0.4 * o.gain })
        ),
      ),
    tick: (band, when, o) => band.tap(when, { what: 'metal', size: 0.5 / o.pitch, gain: 0.16 * o.gain }),
    // a book pulled out by its spine
    slide: (band, when, o) => band.whoosh(when, { len: 0.3, from: 380, to: 900, gain: 0.3 * o.gain }),
    page: (band, when, o) => band.whoosh(when, { len: 0.4, from: 1800, to: 5000, gain: 0.16 * o.gain }),
    // the ladder on its rail
    roll: (band, when, o) => (
      band.whoosh(when, { len: 1.1, from: 160, to: 420, q: 2, gain: 0.4 * o.gain }),
      [0, 0.16, 0.31, 0.5, 0.74, 1.02].forEach((d) =>
        band.tap(when + d, { what: 'wood', size: 1.6, gain: 0.16 * o.gain }),
      )
    ),
    fuse: (band, when, o) => band.brush(when, { gain: 0.16 * o.gain, len: 2, hz: 5600 }),
    bang: (band, when, o) => (
      band.duck(when, 0.15, 2.4),
      band.boom(when, { gain: 0.8 * o.gain, len: 1.7, hz: 40 }),
      band.whoosh(when + 0.03, { len: 1.5, from: 2600, to: 300, gain: 0.3 * o.gain })
    ),
    thunder: (band, when, o) => band.boom(when, { gain: 0.34 * o.gain, len: 3.6, hz: 34 }),
  },
};
