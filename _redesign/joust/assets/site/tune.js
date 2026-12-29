/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// "The spring lists". A horn announces each new pair at the gate.
// A single pipe replies from the gallery over a plucked drone in D.
import { song } from './sound/score.js';

const call = [
  '0 - 2 4 - 2 | 3 - 4 5 - 4 | 2 - 3 4 2 1 | 0 - - - . .',
  '4 . 5 6 - 4 | 7 - 6 5 - 4 | 3 2 1 2 - 3 | 4 - - - . .',
  '. . 4 7 - 6 | 5 - 3 4 - 5 | 6 - 4 5 4 3 | 4 - 2 0 - .',
  '1 2 3 5 . 3 | 0 . 2 4 - . | 3 - 1 -1 - 1 | 0 - - . . .',
  '7 . 5 7 - 6 | 4 - 2 1 - 0 | 1 - 2 3 - 5 | 4 - - - . .',
  '5 - 4 3 - 1 | 6 - 3 1 - 2 | 0 - -1 -2 - . | -1 - 0 1 - .',
  '0 . 2 4 2 0 | 3 . 4 5 4 2 | 3 - 1 4 - 2 | 0 - - . 2 4',
  '6 - 4 7 - 6 | 5 - 3 2 1 0 | 4 - 2 1 - -1 | 0 - - - . .',
].join(' | ');
function brass(b, t, n) {
  b.horn(t, { hz: n.hz, len: n.len * 0.69, attack: 0.042, release: 0.19, bright: 2.7, gain: 0.102 * n.loud });
}
function pipe(b, t, n) {
  b.flute(t, { hz: n.hz, len: n.len * 0.81, gain: 0.137 * n.loud });
}
function lute(b, t, n) {
  b.pluck(t, { hz: n.hz, len: n.len * 0.67 + 0.46, bright: 0.74, gain: 0.131 * n.loud });
}
function salute(b, t) {
  b.whoosh(t, { from: 347, to: 1373, len: 0.37, gain: 0.099 });
  for (const [i, hz] of [293.66, 440, 587.33].entries()) {
    b.horn(t + i * 0.103, { hz, len: i === 2 ? 0.44 : 0.082, gain: 0.087, bright: 3.12, attack: 0.028 });
  }
}
export const plan = {
  room: { size: 1.658, wet: 0.207 },
  music: song({
    root: 'D4',
    mode: 'dorian',
    bar: 6,
    steps: 8,
    bpm: 96,
    chords: '0 3 4 0 | 6 0 1 4 | 0 3 6 0 | 1 0 4 0 | 0 4 3 4 | 3 6 5 4 | 0 3 4 0 | 6 3 4 0',
    parts: [
      { tune: call, pan: -0.194, in: [0, 1, 4], play: brass },
      { tune: call, pan: 0.139, in: [2, 3], play: pipe },
      {
        tune: '. . . -3 . -1 | 1 . . . . -1 | 0 . -2 -1 . . | 0 - 1 2 - 3',
        in: [0, 4],
        pan: 0.291,
        play: pipe,
      },
      {
        hand: '0 . 2 3 2 1 | 0 2 3 1 . 2 | 0 1 2 3 - 1 | 0 - 1 2 . 1',
        pan: -0.256,
        near: 'B3',
        size: 4,
        loose: 0.014,
        play: lute,
      },
      {
        bass: 'x - - 4 - . | x - 2 4 - 2',
        root: 'D2',
        play: (b, t, n) => b.pluck(t, { hz: n.hz, len: n.len + 0.32, bright: 0.35, gain: 0.29 * n.loud }),
      },
      {
        hits: 'X . o x . . | X . . x o x',
        play: (b, t, n) => b.tap(t, { what: 'skin', hard: 0.51, size: 1.63, gain: 0.292 * n.loud }),
      },
      {
        hits: '. . . x . o | . . x . . .',
        in: [0, 1, 2],
        pan: 0.36,
        play: (b, t, n) => b.tap(t, { what: 'metal', size: 1.89, hard: 0.28, gain: 0.048 * n.loud }),
      },
    ],
  }),
  effects: {
    hooves(b, t) {
      for (let i = 0; i < 15; i++) {
        const d = t + Math.floor(i / 3) * 0.331 + [0, 0.127, 0.188][i % 3];
        b.tap(d, { what: 'wood', size: 1.46 + (i % 3) * 0.143, gain: 0.187 - Math.abs(i - 7) * 0.014 });
        b.tap(d + 0.011, { what: 'skin', size: 1.82, gain: 0.13 });
      }
      b.whoosh(t + 0.48, { from: 410, to: 1734, len: 0.75, gain: 0.17 });
    },
    ring(b, t) {
      b.whoosh(t, { from: 422, to: 2001, len: 0.48, gain: 0.16 });
      b.tap(t + 0.443, { what: 'metal', gain: 0.264, size: 0.96, hard: 0.97 });
      b.tap(t + 0.545, { what: 'metal', gain: 0.096, size: 1.214 });
    },
    seal(b, t) {
      b.tap(t + 0.136, { what: 'wood', size: 0.812, hard: 1, gain: 0.223 });
      b.brush(t + 0.17, { len: 0.294, hz: 2640, gain: 0.276 });
      b.brush(t + 1.19, { len: 0.44, hz: 1558, gain: 0.114 });
    },
    lark(b, t) {
      b.tap(t + 0.12, { what: 'metal', size: 2.073, gain: 0.14 });
      for (const [i, hz] of [1397, 1760, 2093, 1760].entries()) {
        b.flute(t + 0.37 + i * 0.088, { hz, len: 0.087, gain: 0.056 });
      }
    },
    salute,
  },
  on: { app: 'salute' },
};
