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
function jar(b, t) {
  b.tap(t, { what: 'wood', gain: 0.115, size: 0.76 });
  b.whoosh(t + 0.031, { from: 600, to: 1543, len: 0.123, gain: 0.165 });
  b.tap(t + 0.108, { what: 'glass', gain: 0.154, size: 1.74, hard: 0.4 });
  echo(b, t + 0.2, 987.77, 0.067);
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
    scatter(b, t) {
      for (const [i, hz] of [659.26, 988, 1108.73, 1318.5, 1975.53].entries())
        echo(b, t + i * 0.088, hz, 0.102 - i * 0.012);
    },
    pluck(b, t) {
      b.whoosh(t, { from: 825, to: 3507, len: 0.11, gain: 0.121 });
      b.tap(t + 0.179, { what: 'skin', size: 1.23, hard: 0.66, gain: 0.164 });
      b.pluck(t + 0.24, { hz: 123.47, len: 0.64, bright: 0.8, gain: 0.261 });
      b.pluck(t + 0.476, { hz: 164.81, len: 0.51, bright: 0.63, gain: 0.18 });
    },
    cork: jar,
    bloom(b, t) {
      b.brush(t, { len: 0.72, hz: 1792, gain: 0.106 });
      for (const [i, hz] of [329.63, 493.88, 554.37, 987.77].entries())
        echo(b, t + 0.17 + i * 0.182, hz, 0.096);
    },
    flutter(b, t) {
      for (let i = 0; i < 5; i++)
        b.brush(t + i * 0.135, { len: 0.059 + i * 0.026, hz: 3585 - 362 * i, gain: 0.162 - i * 0.012 });
      b.whoosh(t + 0.529, { len: 0.88, from: 593, to: 1251, gain: 0.127 });
    },
  },
  on: { app: 'cork' },
};
