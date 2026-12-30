/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// “Dusk between the rows”. The flute phrasing crosses the bar at
// the end of each verse. Plucked answers move across the water.
import { song } from './sound/score.js';

const pipe = [
  '2 - - 4 - 5 | 7 - 5 4 - - | 1 - - - . 0 | 2 - - - - .',
  '4 - 5 7 - - | 9 - 8 7 - 5 | 4 - - 1 - 2 | 0 - - - . -1',
  '0 - 1 2 - 4 | 1 - - 0 - - | -2 - 0 1 - - | 4 - - - - .',
  '4 - - 7 - 9 | 8 - - 5 - - | 2 4 1 - - 0 | 1 - - . . .',
  '2 - - 4 - 5 | 7 - 5 4 - 1 | 0 - - . -1 0 | -2 - - - - .',
  '2 - 4 7 - 5 | 4 - - 1 - - | 5 - - 4 2 1 | 0 - - . . -1',
].join(' | ');

function echo(b, t, hz, level) {
  b.keys(t, { hz, len: 1.26, gain: level, bite: 0.57, ratio: 3.01 });
  b.keys(t + 0.405, { hz: hz * 1.002, len: 1.45, gain: level * 0.251, bite: 0.31, ratio: 2 });
}
export const plan = {
  room: { size: 2.4, wet: 0.235 },
  music: song({
    root: 'E4',
    mode: 'dorian',
    bar: 6,
    steps: 8,
    bpm: 78,
    chords: '0 3 6 0 | 0 5 3 0 | 6 4 2 4 | 0 1 3 4 | 0 3 6 2 | 0 3 4 0',
    parts: [
      {
        tune: pipe,
        pan: -0.12,
        play: (b, t, n) =>
          b.flute(t, { hz: n.hz, len: n.len * 0.926, gain: 0.129 * n.loud, sway: 10, breath: 0.192 }),
      },
      {
        hand: '0 . 2 1 . 3 | . 0 3 1 . 2 | 2 . 0 . 1 . | . 1 . 3 2 .',
        near: 'A3',
        size: 4,
        pan: 0.246,
        loose: 0.026,
        play: (b, t, n) => b.pluck(t, { hz: n.hz, len: 1.26, bright: 0.496, gain: 0.167 * n.loud }),
      },
      {
        bass: 'x - - - . 4 | x - - 2 - -',
        root: 'E2',
        play: (b, t, n) => b.bass(t, { hz: n.hz, cut: 420, len: n.len + 0.13, gain: 0.106 * n.loud }),
      },
      {
        tune: '. . . . 2 4 | 5 - - . . . | . . 5 4 . 0 | 2 - . . . .',
        root: 'E5',
        pan: 0.39,
        in: [1, 3, 4],
        loose: 0.024,
        play: (b, t, n) => echo(b, t, n.hz, 0.054 * n.loud),
      },
      {
        hits: '. . o . o . | . o . . x o',
        pan: -0.46,
        in: [0, 2, 3],
        loose: 0.07,
        play: (b, t, n) => b.brush(t, { hz: 3023, gain: 0.049 * n.loud, len: 0.224 }),
      },
    ],
  }),
  effects: {
    // one of them goes on under a finger
    spark(b, t) {
      echo(b, t, 1318.51, 0.05);
    },
    // the hill has found the beat
    learnt(b, t) {
      for (const [i, hz] of [659.26, 880, 987.77].entries()) echo(b, t + i * 0.14, hz, 0.07);
    },
    hop(b, t) {
      b.whoosh(t, { from: 420, to: 1330, len: 0.14, gain: 0.07 });
      b.tap(t + 0.02, { what: 'skin', size: 0.8, hard: 0.3, gain: 0.09 });
    },
    lick(b, t) {
      b.whoosh(t, { from: 825, to: 3507, len: 0.11, gain: 0.12 });
      b.tap(t + 0.16, { what: 'skin', size: 1.2, hard: 0.7, gain: 0.15 });
      b.pluck(t + 0.2, { hz: 164.81, len: 0.6, bright: 0.7, gain: 0.2 });
    },
    lid(b, t) {
      b.whoosh(t, { from: 600, to: 1543, len: 0.12, gain: 0.14 });
      b.tap(t + 0.08, { what: 'glass', gain: 0.14, size: 1.7, hard: 0.4 });
      b.tap(t + 0.62, { what: 'wood', gain: 0.12, size: 0.8 });
    },
    // something small comes down on water or on glass
    land(b, t) {
      b.pluck(t, { hz: 329.63, len: 0.3, bright: 0.3, gain: 0.08 });
      b.brush(t, { len: 0.12, hz: 2100, gain: 0.04 });
    },
    tick(b, t) {
      b.tap(t, { what: 'glass', gain: 0.05, size: 0.7, hard: 0.3 });
    },
    glow(b, t) {
      for (const [i, hz] of [493.88, 739.99].entries()) echo(b, t + i * 0.09, hz, 0.07);
    },
    pop(b, t) {
      b.whoosh(t, { from: 300, to: 1900, len: 0.5, gain: 0.12 });
      for (const [i, hz] of [329.63, 493.88, 659.26, 987.77, 1108.73].entries())
        echo(b, t + 0.12 + i * 0.05, hz, 0.09);
    },
    // the flower, one step further
    open(b, t) {
      b.brush(t, { len: 0.5, hz: 1792, gain: 0.05 });
      for (const [i, hz] of [554.37, 739.99].entries()) echo(b, t + 0.1 + i * 0.16, hz, 0.06);
    },
    // all of them at once, as far as one can see
    valley(b, t) {
      for (const [i, hz] of [164.81, 246.94, 369.99, 493.88, 659.26].entries())
        echo(b, t + i * 0.07, hz, 0.085);
    },
    swish(b, t) {
      b.whoosh(t, { from: 500, to: 1250, len: 0.3, gain: 0.08 });
    },
  },
  on: { app: 'lid' },
};
