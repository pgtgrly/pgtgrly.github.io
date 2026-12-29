/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// A downhill call on the horn. The repeated notes mimic the teeth
// on the lift. The bass and the offbeat picks lean into each turn.
import { song } from './sound/score.js';

const racer = [
  '0 . 2 3 4 - 3 2 | 1 . 2 . 4 - . . | 3 - 2 . 1 3 2 1 | 0 - - . -1 . -3 .',
  '0 2 4 - 5 . 4 2 | 1 . 3 5 4 - 2 . | 3 . 1 2 -1 - 0 1 | 0 - - - . . . .',
  '4 4 . 4 6 - . 4 | 5 - 4 3 2 . 1 0 | 2 2 . 2 4 - 3 2 | 1 . -1 . -3 - . .',
  '2 - 4 5 7 . 6 5 | 4 . 2 4 3 . 1 2 | 4 3 2 1 0 . -2 -1 | 0 - - - - . . .',
].join(' | ');
function call(b, t, n) {
  b.horn(t, { hz: n.hz, len: n.len * 0.89, attack: 0.035, bright: 2.71, gain: 0.113 * n.loud });
}
function chime(b, t, n) {
  b.keys(t, { hz: n.hz, len: n.len * 0.71 + 0.27, bite: 1.67, ratio: 2, gain: 0.16 * n.loud });
}
function gear(b, t) {
  for (let j = 0; j < 4; j++) {
    b.pluck(t + j * 0.093, { hz: [146.83, 220, 293.66, 440][j], len: 0.48, gain: 0.23, bright: 0.64 });
    b.tap(t + 0.04 + j * 0.093, { what: 'plastic', size: 1.56 - j * 0.21, gain: 0.164 });
  }
  b.whoosh(t + 0.15, { from: 211, to: 1160, len: 0.7, gain: 0.097 });
}
export const plan = {
  room: { size: 1.83, wet: 0.197 },
  music: song({
    root: 'D4',
    mode: 'major',
    bpm: 116,
    bar: 8,
    steps: 8,
    chords: '0 1 3 4 | 0 5 4 0 | 2 5 0 4 | 5 3 4 0 | 0 1 3 4 | 2 3 1 4 | 0 5 3 1 | 3 2 4 0',
    parts: [
      { tune: racer, in: [0, 2, 4], pan: -0.185, play: call },
      { tune: racer, in: [1, 3], pan: 0.163, play: chime },
      {
        tune: '. . . . 0 . 2 4 | 5 - 4 . 3 2 . . | . . . . 2 . 0 -2 | -1 - . 0 -2 - . .',
        in: [1, 4],
        root: 'D4',
        loose: 0.004,
        pan: 0.37,
        loud: 0.674,
        play: call,
      },
      {
        hand: '. 1 2 . . 2 . 3 | . 2 . 3 1 . 3 2 | 0 . 1 . . 2 3 . | . 2 3 . 2 . . 1',
        near: 'A3',
        play: (b, t, n) => b.pluck(t, { hz: n.hz, bright: 0.35, len: n.len + 0.243, gain: 0.216 * n.loud }),
        pan: -0.28,
        loose: 0.009,
      },
      {
        bass: 'x - . 2 4 - . 2 | x - - . 2 . 4 . | x . 2 0 4 - . . | x - . 2 4 . 2 .',
        play: (b, t, n) => b.bass(t, { hz: n.hz, len: n.len * 0.87, gain: 0.202 * n.loud, cut: 454 }),
      },
      {
        hits: 'X . . . x . o . | x . . o X . . .',
        play: (b, t, n) => b.tap(t, { what: 'skin', size: 1.83, gain: 0.26 * n.loud, hard: 0.589 }),
      },
      {
        hits: '. . x o . . x . | . o x . . . x o',
        in: [0, 2, 4],
        pan: 0.23,
        play: (b, t, n) => b.brush(t, { hz: 3457, len: 0.108, gain: 0.105 * n.loud }),
      },
    ],
  }),
  effects: {
    edge(b, t) {
      b.whoosh(t, { from: 534, to: 2356, gain: 0.121, len: 0.55 });
      b.whoosh(t + 0.32, { from: 2180, to: 260, gain: 0.102, len: 0.642 });
      b.brush(t + 0.63, { hz: 3081, len: 0.396, gain: 0.17 });
    },
    cable(b, t) {
      b.struck(t, { hz: 783.99, kind: 'bell', len: 1.326, gain: 0.119 });
      for (let i = 0; i < 6; i++)
        b.tap(t + 0.176 + i * 0.238, { what: 'wood', size: i % 2 ? 1.37 : 1.59, gain: 0.074 });
    },
    gear,
    fold(b, t) {
      for (let i = 0; i < 4; i++) {
        b.brush(t + 0.165 * i, { hz: 1376 + 240 * i, len: 0.19, gain: 0.106 });
        b.tap(t + 0.142 + 0.165 * i, { what: 'paper', size: 1.12 - i * 0.087, gain: 0.21 });
      }
    },
    tick(b, t) {
      b.tap(t, { what: 'metal', size: 1.7, gain: 0.16 });
      b.tap(t + 0.11, { what: 'plastic', size: 1.46, gain: 0.13 });
      b.keys(t + 0.18, { hz: 587.33, len: 0.226, gain: 0.119, ratio: 2 });
      b.keys(t + 0.33, { hz: 880, len: 0.71, gain: 0.107, ratio: 2 });
    },
  },
  on: { app: 'gear' },
};
