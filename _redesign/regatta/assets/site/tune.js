/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// “Round the point”. A syncopated keyboard line with clipped guitar chords and hand drums.
import { song } from './sound/score.js';

const race = [
  '2 4 . 5 4 . 2 0 | . . 1 - 3 4 5 3 | 4 7 - 7 . 6 5 4 | . 1 - . 1 2 3 .',
  '5 - 5 4 . 2 - . | 1 3 . 5 - 3 2 . | 4 - 2 0 . 4 . 5 | 4 . 1 - - . . 1',
  '2 4 . 5 4 . 2 0 | . . 3 - 4 5 7 5 | 4 . 7 - . 6 5 4 | . 2# - 3 . 4 . 5',
  '7 - 6 7 . 5 - 4 | 3 . 1 2 - . 3 . | 4 . 2 0 . . -1 2 | 0 - - . . . 4 5',
  '6 - 8 6 - 4 . 2 | . 1 3 5 - . 5 4 | 2 . 0 2 - 4 . 5 | 6 - 4 . 1 . 3 2',
  '3 . 5 - . 5 4 3 | 4 2 . 0 - 2 . . | 1 - 3 5 4 . . -1 | 0 - - . . . . .',
].join(' | ');
const colour = (b, t, n) => {
  b.keys(t, { hz: n.hz, len: n.len + 0.31, gain: 0.21 * n.loud, bite: 1.45, ratio: 2.007 });
  if (n.len > 0.32)
    b.blown(t + 0.045, {
      hz: n.hz * 0.5,
      len: n.len * 0.8,
      gain: 0.083 * n.loud,
      vibrato: 4.6,
      breath: 0.23,
      cut: 2070,
    });
};
function waves(b, t) {
  b.whoosh(t, { from: 202, to: 1411, len: 0.79, q: 0.72, gain: 0.14 });
  b.whoosh(t + 0.49, { from: 1630, to: 204, len: 1, q: 0.91, gain: 0.11 });
  for (let j = 0; j < 5; j++)
    b.drip(t + 0.12 + j * 0.138, { hz: 820 + 230 * b.dice(), len: 0.075, gain: 0.084 });
}
export const plan = {
  room: { size: 1.82, wet: 0.162 },
  music: song({
    root: 'F3',
    mode: 'major',
    bpm: 108,
    bar: 8,
    steps: 8,
    swing: 0.062,
    chords: '0 1 0 -3 | -2 1 0 -3 | 0 3 0 -3 | 3 1 -3 0 | 2 1 0 -3 | 3 0 -3 0',
    parts: [
      { tune: race, root: 'F4', play: colour, pan: 0.11, loose: 0.009 },
      {
        hold: '. x . . . x . x | . x . x . . x . | . x . . . x . x | . x . . . . x .',
        near: 'A3',
        size: 3,
        pan: -0.32,
        loose: 0.018,
        play: (b, t, n) =>
          n.notes.forEach((hz, j) =>
            b.pluck(t + j * 0.016, { hz, len: 0.32, bright: 0.53, gain: 0.089 * n.loud }),
          ),
      },
      {
        bass: 'x - . 4 . . x . | x . 4 . . x 2 . | x - . 2 . . 4 . | x . . 4 . 2 x .',
        root: 'F2',
        play: (b, t, n) => b.bass(t, { hz: n.hz, len: n.len + 0.06, cut: 600, gain: 0.22 * n.loud }),
      },
      {
        hits: 'X . . x X . o . | X . . x . . x o',
        pan: 0.34,
        loose: 0.012,
        play: (b, t, n) =>
          b.drum(t, {
            hz: n.loud < 0.65 ? 354 : 241,
            kind: n.loud > 0.89 ? 'deep' : 'dry',
            gain: 0.16 * n.loud,
          }),
      },
      {
        hits: '. o x o . x o x | . o x o x . x o',
        in: [0, 1, 2, 3],
        pan: -0.42,
        loose: 0.017,
        play: (b, t, n) => b.brush(t, { len: 0.09, hz: 5600, gain: 0.071 * n.loud }),
      },
      {
        hand: '. . 2 . 3 - . . | . . . 3 1 . 2 . | . . . . 3 . 4 3 | 2 - . . 1 0 . .',
        near: 'C4',
        in: [2, 4],
        pan: 0.42,
        play: (b, t, n) => b.pluck(t, { hz: n.hz, len: n.len + 0.35, bright: 0.32, gain: 0.1 * n.loud }),
      },
    ],
  }),
  effects: {
    gust: (b, t) => {
      waves(b, t);
      b.whoosh(t + 0.08, { from: 101, to: 2281, len: 1.66, gain: 0.19 });
      b.tap(t + 0.48, { what: 'paper', size: 1.36, gain: 0.37 });
    },
    bell: (b, t) => {
      [0, 0.337, 0.702, 1.19].forEach((v, i) => {
        b.struck(t + v, { hz: i % 2 ? 524.2 : 523.3, len: 1.62, kind: 'bell', gain: 0.177 - i * 0.03 });
        b.tap(t + v, { what: 'metal', size: 1.55, gain: 0.071 });
      });
    },
    trim: (b, t) => {
      b.tap(t, { what: 'wood', size: 1.14, gain: 0.23 });
      waves(b, t + 0.18);
      for (let j = 0; j < 5; j++)
        b.tap(t + 0.085 + j * 0.093, { what: 'paper', size: 1.49 - j * 0.04, gain: 0.23 });
    },
    compass: (b, t) => {
      for (let j = 0; j < 7; j++)
        b.tap(t + j * (0.036 + j * 0.007), { what: 'metal', size: 0.72 + j * 0.047, gain: 0.076 });
      b.struck(t + 0.69, { hz: 698.46, len: 0.61, gain: 0.125, kind: 'glass' });
    },
    home: (b, t) => {
      b.horn(t, { hz: 130.8, len: 0.76, gain: 0.17, attack: 0.08, bright: 2 });
      b.horn(t + 0.41, { hz: 174.61, len: 1.04, gain: 0.14, attack: 0.13, bright: 2 });
      waves(b, t + 0.81);
      for (let j = 0; j < 3; j++) {
        const lift = t + 0.3 * j;
        b.whoosh(lift, { from: 522, to: 2401, len: 0.52, q: 1.61, gain: 0.112 });
        b.drum(lift + 0.61, { hz: 124 + j * 25, kind: 'deep', gain: 0.146 });
        b.brush(lift + 0.69, { len: 0.32, hz: 4170, gain: 0.071 });
      }
    },
    // The brass rings meet, lines twang, or a few drops land on deck.
    rings: (b, t) => {
      b.tap(t, { what: 'metal', size: 1.17, gain: 0.097 });
      b.tap(t + 0.047, { what: 'metal', size: 0.87, gain: 0.068 });
    },
    starboard: (b, t) => {
      b.pluck(t, { hz: 349.23, len: 0.33, bright: 0.76, gain: 0.138 });
      b.pluck(t + 0.089, { hz: 523.25, len: 0.298, bright: 0.81, gain: 0.126 });
    },
    shower: (b, t) => {
      b.drip(t, { hz: 698.46, len: 0.071, gain: 0.119 });
      b.drip(t + 0.058, { hz: 440, len: 0.085, gain: 0.098 });
      b.drip(t + 0.135, { hz: 349.23, len: 0.11, gain: 0.083 });
    },
    change: (b, t) => {
      b.whoosh(t, { from: 338, to: 1570, len: 0.28, gain: 0.105 });
      b.tap(t + 0.093, { what: 'paper', size: 1.51, gain: 0.16 });
    },
    sweep: waves,
  },
  on: { stop: 'sweep' },
};
