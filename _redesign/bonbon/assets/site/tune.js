/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
/* “Lift the lid”. A six-eight miniature in E flat for celesta, a short
   plucked bass and a second bell answering the first across the counter. */
import { song } from './sound/score.js';
const waltz = [
  '4 - 2 0 1 2 | 3 - - 1 - 2 | 4 - 3 2 1 2 | 1 - - . -1 1',
  '4 - 5 4 3 2 | 1 - 2 3 1 -1 | -2 - 0 1 2 1 | 0 - - - . .',
  '3 - 4 5 4 3 | 2 - - 0 - 2 | 1 - 2 3 4 5 | 6 - - . 6 5',
  '4 - 3 2 1 0 | 1 - 3 5 - 3 | 4 - - 3 2 1 | -1 - - - . .',
  '7 - 4 2 3 4 | 5 - - 3 - 4 | 5 - 4 3 2 0 | 1 - - . -1 1',
  '4 - 5 4 3 2 | 1 - 2 3 2 1 | -2 - 0 1 2 -1 | 0 - - - . .',
].join(' | ');
const clasp = (b, t, hz, gain = 0.08) => b.struck(t, { hz, kind: 'glass', gain, len: 0.391, attack: 0.005 });
export const plan = {
  room: { size: 1.94, wet: 0.21 },
  music: song({
    root: 'Eb4',
    mode: 'major',
    bpm: 79,
    steps: 8,
    bar: 6,
    chords: '0 1 0 4 | 5 1 4 0 | 3 0 1 4 | 2 1 4 4 | 0 3 1 4 | 5 1 4 0',
    parts: [
      {
        tune: waltz,
        pan: -0.14,
        play: (b, t, n) =>
          b.struck(t, { hz: n.hz, len: Math.min(1.14, 0.28 + n.len * 0.81), kind: 'musicbox', gain: 0.157 }),
      },
      {
        hand: '. 1 2 . 1 2 | . 1 . 2 - .',
        near: 'Bb3',
        pan: 0.31,
        loose: 0.008,
        play: (b, t, n) => b.pluck(t, { hz: n.hz, len: 0.5, gain: 0.082, bright: 0.42 }),
      },
      {
        bass: 'x - . 4 . . | x - . 4 2 .',
        root: 'Eb2',
        play: (b, t, n) => b.bass(t, { hz: n.hz, len: n.len * 0.72, gain: 0.137, cut: 577 }),
      },
      {
        tune: '. . . . . . | . 8 10 . . . | . . . . . . | . 6 8 9 - .',
        pan: 0.48,
        round: (r) => r % 2 === 0,
        play: (b, t, n) => clasp(b, t, n.hz, 0.05),
      },
      {
        hand: '0 - - 1 - . | 2 - 1 0 - -',
        near: 'G4',
        in: [1, 3],
        pan: -0.46,
        play: (b, t, n) => b.keys(t, { hz: n.hz, len: n.len + 0.14, gain: 0.042, bite: 0.71, ratio: 2 }),
      },
      {
        hits: 'X . . x . o | . . . x . .',
        in: [2, 3, 4],
        pan: 0.29,
        play: (b, t, n) => b.tap(t, { what: 'wood', gain: 0.035 * n.loud, size: 0.72 }),
      },
      {
        hits: '. . o . . o | . x . . o .',
        pan: -0.26,
        play: (b, t, n) => b.brush(t, { hz: 2960, gain: 0.028 * n.loud, len: 0.12 }),
      },
    ],
  }),
  effects: {
    twist(b, t) {
      for (let i = 0; i < 5; i++) b.tap(t + i * 0.044, { what: 'paper', gain: 0.058, size: 0.38 + i * 0.16 });
      b.whoosh(t, { from: 1345, to: 3937, len: 0.42, gain: 0.089 });
      clasp(b, t + 0.14, 932.33);
    },
    piping(b, t) {
      b.drip(t, { hz: 293.66, gain: 0.071, len: 0.28 });
      b.drip(t + 0.127, { hz: 466.16, gain: 0.086, len: 0.23 });
      b.drip(t + 0.26, { hz: 622.25, gain: 0.071, len: 0.17 });
    },
    wheel(b, t) {
      for (let j = 0; j < 5; j++) {
        b.tap(t + 0.053 * j + 0.011 * j * j, {
          what: 'wood',
          gain: 0.061 - j * 0.005,
          size: 0.62 + j * 0.058,
        });
      }
      clasp(b, t + 0.21, 698.46, 0.068);
    },
    weigh(b, t) {
      b.tap(t, { what: 'metal', gain: 0.059, size: 1.32 });
      for (let j = 0; j < 4; j++)
        b.tap(t + 0.158 + j * 0.126, { what: 'stone', gain: 0.071, size: 0.81 + j * 0.14 });
    },
    serve(b, t) {
      b.tap(t, { what: 'metal', size: 1.71, gain: 0.054 });
      for (let j = 0; j < 6; j++)
        b.tap(t + 0.597 + j * 0.124, { what: 'glass', size: 0.71 + j * 0.083, gain: 0.048 });
    },
    glow(b, t) {
      [311.13, 392, 466.16, 622.25].forEach((hz, i) => clasp(b, t + i * 0.057, hz, 0.073));
    },
    vanilla(b, t) {
      clasp(b, t, 466.16);
      clasp(b, t + 0.087, 932.33, 0.06);
    },
    cherry(b, t) {
      b.tap(t, { what: 'glass', size: 0.85, gain: 0.042 });
      b.pluck(t + 0.045, { hz: 523.25, len: 0.31, bright: 0.42, gain: 0.14 });
    },
    violet(b, t) {
      clasp(b, t, 784);
      clasp(b, t + 0.085, 622.25, 0.069);
    },
    mint(b, t) {
      b.drip(t, { hz: 392, len: 0.17, gain: 0.118 });
      clasp(b, t + 0.116, 1046.5, 0.042);
    },
    page(b, t) {
      b.tap(t, { what: 'paper', size: 1.1, gain: 0.045 });
      b.brush(t + 0.027, { hz: 1611, gain: 0.043, len: 0.31 });
    },
  },
  on: { stop: 'page' },
};
