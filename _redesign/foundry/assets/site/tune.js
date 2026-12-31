/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// “The long pour”. Five beats to a bar: three for the iron that runs, two for the hammer. The brass answer keeps
// out of the way of the blow on beat one.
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
  // the scene calls these at the moment of the blow
  effects: {
    hammer(b, t, o = {}) {
      const g = o.gain ?? 1;
      b.kick(t, { hz: 47, len: 0.3, snap: 5, gain: 0.36 * g });
      b.tap(t + 0.006, { what: 'metal', size: 1.36, hard: 0.82, gain: 0.26 * g });
      iron(b, t + 0.01, 219.9, 0.1 * g);
      b.brush(t + 0.04, { hz: 3200, len: 0.34, gain: 0.05 * g }); // the sparks come down
    },
    bath(b, t, o = {}) {
      const g = o.gain ?? 1;
      b.tap(t, { what: 'metal', size: 0.84, gain: 0.08 * g });
      hiss(b, t + 0.03, 1.3, 0.16 * g);
      b.brush(t + 0.1, { hz: 741, len: 0.9, gain: 0.13 * g });
      for (let i = 0; i < 4; i++) b.drip(t + 0.5 + i * 0.19, { hz: 319 - i * 22, len: 0.2, gain: 0.07 * g });
    },
    ring(b, t, o = {}) {
      const g = o.gain ?? 1;
      b.tap(t, { what: 'metal', size: 0.9, gain: 0.12 * g });
      b.struck(t, { hz: 440, kind: 'gong', len: 1.9, attack: 0.002, gain: 0.13 * g });
      b.struck(t + 0.004, { hz: 660, kind: 'gong', len: 1.2, attack: 0.002, gain: 0.06 * g });
    },
    crank(b, t) {
      b.tap(t, { what: 'wood', size: 0.91, gain: 0.053 });
      iron(b, t + 0.041, 222, 0.039);
    },
  },
  on: { stop: 'crank' },
};
