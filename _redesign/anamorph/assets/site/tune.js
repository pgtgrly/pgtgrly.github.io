/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The notes of one waltz, hung all over the room: high, low, left, right. Stand in the right place and it is a tune.
import { song } from './sound/score.js';
import { hz } from './sound/theory.js';

const HANG = [-0.8, 0.7, -0.3, 0.9, 0.1, -0.9, 0.4]; // where each thread hangs
const FLOOR = [1, 2, 0.5, 1, 2, 1, 0.5]; // and how high
export const plan = {
  room: { size: 1.9, wet: 0.26, dull: 0.4 },
  music: song({
    bpm: 118,
    steps: 8,
    bar: 6,
    root: 'D4',
    mode: 'major',
    chords: '0 2 3 0 | 5 1 4 4 | 0 2 5 3 | 1 4 0 0 | 3 4 2 5 | 3 1 4 4 | 0 2 3 1 | 4 4 0 0',
    parts: [
      {
        tune: `4 - - - 2 - | 4 - - - 6 - | 7 - - - 5 - | 4 - - - . . | 5 - - - 7 - | 5 - - - 3 - | 4 - - - 1 - | 4 - - - . . |
               7 - - - 9 - | 8 - - - 6 - | 7 - - - 5 - | 3 - - - . . | 3 - - - 5 - | 6 - - - 4 - | 2 - - - 4 - | 0 - - - . . |
               5 - - - 3 - | 6 - - - 4 - | 4 - - - 2 - | 5 - - - . . | 7 - - - 10 - | 8 - - - 5 - | 6 - - - 8 - | 6 - - - . . |
               9 - - - 7 - | 8 - - - 4 - | 5 - - - 7 - | 5 - - - . . | 4 - - - 6 - | 3 - - - 1 - | 0 - - - - - | . . . . . .`,
        play: (band, when, n) => {
          const k = Math.floor(n.step / 2) % 7,
            apart = [1, 0.85, 0.6, 0.45, 0.25, 0][Math.min(5, n.mood)];
          band.pan(HANG[k] * (0.2 + 0.8 * apart)).struck(when + 0.05 * apart * band.dice(), {
            hz: n.hz * (apart > 0.4 ? FLOOR[k] : 1),
            kind: k % 3 ? 'kalimba' : 'musicbox',
            len: 1.8,
            gain: 0.3 * n.loud,
          });
        },
      },
      {
        hand: '. . 1 - 2 -',
        near: 'F#4',
        loose: 0.02,
        play: (band, when, n) =>
          band.pan(n.step % 4 ? 0.6 : -0.6).pluck(when, { hz: n.hz, len: 1.2, gain: 0.11, bright: 0.4 }),
      },
      {
        bass: 'x - - - - -',
        play: (band, when, n) => band.pluck(when, { hz: n.hz, len: 1.8, gain: 0.34, bright: 0.2 }),
      },
      {
        hits: '. . . . . . . . . o . . . . . . . . . . . . . x . . . . . . . . .',
        pan: 0.7,
        play: (band, when, n) => band.tap(when, { what: 'metal', size: 0.8, gain: 0.05 * n.loud }),
      },
    ],
  }),
  // the reels under the roof, heard for as long as they turn
  places: { reels: { what: { kind: 'pink', type: 'bandpass', hz: 640, q: 3, sway: [23, 160] }, gain: 0.16 } },
  moved: (places, stop, when) => places.reels.level(0, when, 0.1),
  effects: {
    // a thing was brushed: the bigger, the lower
    tick(band, when, o) {
      const f = [523, 587, 659, 784, 880, 1047, 1175][Math.min(6, Math.floor(0.9 / (o.size || 0.3)))];
      band.struck(when, { hz: f * 2, kind: 'musicbox', len: 0.8, gain: 0.16 * o.gain });
    },
    // something landed on the oak floor
    thud(band, when, o) {
      const { size = 0.4, hit = 6 } = o,
        k = Math.min(1, hit / 8) * o.gain;
      band.tap(when, { what: 'wood', size: 0.7 + size * 1.6, gain: 0.5 * k, hard: 0.4 });
      if (size < 0.3) band.tap(when + 0.01, { what: 'metal', size: 0.6, gain: 0.1 * k });
    },
    // one of the last pieces drops into its place
    click(band, when, o) {
      const { which = 0 } = o;
      band.tap(when, { what: 'plastic', size: 0.8 + ((which * 7) % 5) * 0.1, gain: 0.3 * o.gain, hard: 0.8 });
    },
    // and now it is a picture
    lock(band, when, o) {
      ['G4', 'D5', 'G5', 'D6'].forEach((n, i) =>
        band
          .pan(i / 2 - 0.75)
          .struck(when + i * 0.045, { hz: hz(n), kind: 'kalimba', len: 1.8 - i * 0.2, gain: 0.26 * o.gain }),
      );
      band.pluck(when, { hz: hz('G2'), len: 1.4, gain: 0.3 * o.gain, bright: 0.2 });
    },
    // things are hauled to other places, and turn round as they go
    winch(band, when, o) {
      for (let i = 0; i < 9; i++)
        band
          .pan((i / 4 - 1) * (o.pan < 0 ? -1 : 1))
          .tap(when + i * 0.06, { what: 'wood', size: 0.5, gain: 0.16 * o.gain, hard: 0.8 });
      band.whoosh(when, { len: 0.8, gain: 0.14 * o.gain, from: 500, to: 1300 });
    },
    snip(band, when, o) {
      for (const [d, size] of [
        [0, 0.6],
        [0.06, 0.8],
      ])
        band.tap(when + d, { what: 'metal', size, gain: 0.24 * o.gain, hard: 1 });
    },
    fuse(band, when, o) {
      band.whoosh(when, { len: o.long || 1.5, gain: 0.3 * o.gain, from: 5200, to: 7400, q: 0.8 });
    },
    boom(band, when, o) {
      band.duck(when, 0.15, 2.2);
      band.boom(when, { gain: 0.9 * o.gain, len: 1.8, hz: 40 });
      band.whoosh(when + 0.05, { len: 1.1, gain: 0.3 * o.gain, from: 1800, to: 300 });
    },
    hello: (band, when, o) =>
      ['A5', 'D6'].forEach((n, i) =>
        band
          .pan(i ? 0.6 : -0.6)
          .struck(when + i * 0.12, { hz: hz(n), kind: 'kalimba', len: 0.7, gain: 0.32 * o.gain }),
      ),
    bark: (band, when, o) =>
      [0, 0.15].forEach((d) => band.tap(when + d, { what: 'wood', size: 1, gain: 0.55 * o.gain })),
  },
};
