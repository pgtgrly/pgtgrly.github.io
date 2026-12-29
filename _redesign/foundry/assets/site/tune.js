/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// “The fifth stroke”. A five-beat circuit, three for the ladle and two
// for the press. The brass answer wards off the ringing blow on beat one.
import { song } from './sound/score.js';
const chant = [
  '0 - 4 . 3 2 | 4 - 1 - | 0 . 2 - 4 5 | 7 - 4 .',
  '3 - 2 1 0 . | -1 - 1 - | -2 . -1 . 2 1 | 0 - - .',
  '0 - 4 . 3 2 | 4 - 5 - | 6 - - . 4 2 | 1 2 3 .',
  '4 - 3 2 1 . | -1 - 1 - | -2 . -1 . 2 1 | 0 - 1 .',
  '5 - 7 . 5 7 | 9 - 8 - | 7 - 5 4 3 . | 2 . 4 .',
  '5 - - . 2 4 | 6 - 5 4 | 3 2 1 - 0 . | -1 - - .',
  '0 . 2 . 4 5 | 7 - 6 - | 5 6 5 4 3 . | 1 - 2 -',
  '3 - - 3 5 . | 6 - 5 - | 4 . 2 . 1 2 | 0 - - -',
  '0 - 4 . 3 2 | 4 - 1 - | 0 . 2 - 4 5 | 7 - 4 .',
  '3 - 2 1 0 . | -1 - 1 - | -2 . -1 . 2 1 | 0 - - .',
].join(' | ');
function iron(b, t, hz, gain = 0.067) {
  b.struck(t, { hz, kind: 'gong', len: 0.64, attack: 0.002, gain });
}
function hiss(b, t, len = 0.38, gain = 0.087) {
  b.whoosh(t, { from: 721, to: 4078, len, q: 0.71, gain });
}
export const plan = {
  room: { size: 2.41, wet: 0.168 },
  music: song({
    root: 'D4',
    mode: 'dorian',
    bpm: 105,
    steps: 8,
    bar: 10,
    chords: '0 3 6 0 | 0 2 6 0 | 3 5 3 4 | 0 1 6 0 | 0 3 6 0',
    parts: [
      {
        tune: chant,
        pan: -0.12,
        play: (b, t, n) =>
          b.struck(t, {
            hz: n.hz,
            len: 0.63 + n.len * 0.57,
            kind: 'marimba',
            gain: 0.218 * n.loud,
            attack: 0.002,
          }),
      },
      {
        bass: 'x - . . 0 2 4 - 2 . | x - . 4 . . 0 - - .',
        root: 'D2',
        play: (b, t, n) =>
          b.bass(t, { hz: n.hz, cut: 336, len: n.len * 0.71, gain: 0.174 * n.loud, shape: 'sawtooth' }),
      },
      {
        hand: '. . 1 - 2 . . . 1 . | . . 2 . . . 0 1 2 -',
        near: 'A3',
        pan: 0.19,
        loose: 0.009,
        play: (b, t, n) =>
          b.keys(t, { hz: n.hz, len: 0.32 + n.len * 0.43, bite: 1.25, ratio: 2.01, gain: 0.076 }),
      },
      {
        tune: '. . . . . . 4 - 1 - | 2 - - . . . . . . . | . . . . 6 5 4 - 1 - | 0 - - - . . . . . .',
        root: 'D3',
        pan: -0.44,
        in: [0, 3, 4],
        play: (b, t, n) =>
          b.horn(t, { hz: n.hz, len: n.len * 0.86, gain: 0.08, bright: 3.58, attack: 0.135 }),
      },
      {
        hits: 'X . . . x . x . . . | X . . x . . x . o .',
        play: (b, t, n) => b.kick(t, { hz: 56, len: 0.246, gain: 0.218 * n.loud, snap: 2.2 }),
      },
      {
        hits: '. . o . . x . . x . | . x . . . x . . x o',
        pan: 0.32,
        play: (b, t, n) => b.brush(t, { hz: 1886, len: 0.14, gain: 0.046 * n.loud }),
      },
      {
        hits: '. . . x . . . . o . | . . . . . . x . . o',
        in: [1, 2, 4],
        pan: 0.35,
        play: (b, t, n) => b.tap(t, { what: 'metal', size: 1.86, gain: 0.061 * n.loud }),
      },
      {
        hand: '0 . . . . . . . . . | . . . . . . 1 . . .',
        near: 'D4',
        round: (r) => r % 2,
        pan: -0.21,
        play: (b, t, n) => iron(b, t, n.hz, 0.036),
      },
    ],
  }),
  effects: {
    ladle(b, t) {
      b.tap(t, { what: 'metal', size: 1.77, gain: 0.138 });
      hiss(b, t + 0.067, 0.78, 0.109);
      b.brush(t + 0.35, { hz: 796, len: 0.72, gain: 0.083 });
      iron(b, t + 0.74, 146.83, 0.062);
    },
    hammer(b, t) {
      b.whoosh(t, { from: 1590, to: 260, len: 0.34, q: 1.6, gain: 0.138 });
      b.kick(t + 0.345, { hz: 47, len: 0.28, snap: 5, gain: 0.34 });
      b.tap(t + 0.354, { what: 'metal', size: 1.36, hard: 0.82, gain: 0.25 });
      iron(b, t + 0.356, 219.9, 0.095);
    },
    bath(b, t) {
      b.tap(t, { what: 'metal', size: 0.84, gain: 0.081 });
      b.brush(t + 0.17, { hz: 741, len: 0.63, gain: 0.128 });
      hiss(b, t + 0.184, 0.811, 0.148);
      b.drip(t + 0.69, { hz: 319, len: 0.219, gain: 0.107 });
    },
    teeth(b, t) {
      for (let i = 0; i < 6; i++) {
        const u = i / 6;
        b.tap(t + 0.087 + u * 0.746 + 0.142 * u * u, {
          what: 'stone',
          size: 0.78 + u * 0.53,
          gain: 0.083 - u * 0.03,
        });
      }
      iron(b, t + 1.025, 293.6, 0.075);
    },
    whistle(b, t) {
      hiss(b, t, 0.46, 0.09);
      b.blown(t + 0.025, { hz: 439, len: 0.59, gain: 0.123, breath: 0.21 });
      b.blown(t + 0.06, { hz: 586.7, len: 0.53, gain: 0.086, breath: 0.15 });
      b.horn(t + 0.42, { hz: 219, len: 0.46, gain: 0.046, attack: 0.129 });
    },
    cut(b, t) {
      b.tap(t, { what: 'metal', size: 1.14, gain: 0.092 });
      iron(b, t + 0.044, 293.6, 0.069);
    },
    magnet(b, t) {
      b.tap(t, { what: 'metal', size: 0.95, gain: 0.087 });
      b.tap(t + 0.044, { what: 'metal', size: 1.63, gain: 0.117 });
    },
    lathe(b, t) {
      b.whoosh(t, { from: 1566, to: 314, len: 0.31, gain: 0.091 });
      iron(b, t + 0.047, 437, 0.056);
    },
    wash(b, t) {
      b.drip(t, { hz: 257, len: 0.17, gain: 0.131 });
      hiss(b, t + 0.051, 0.241, 0.067);
    },
    crank(b, t) {
      b.tap(t, { what: 'wood', size: 0.91, gain: 0.053 });
      iron(b, t + 0.041, 222, 0.039);
    },
  },
  on: { stop: 'crank' },
};
