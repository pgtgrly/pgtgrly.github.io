/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Wind above a pol. In each group of eight, the heavy side of the
// dhol and the touch on the rim trade places beneath a five-note tune.
import { song } from './sound/score.js';
const cloud = [
  '0 1 2 - 4 - 5 4 | 2 1 0 - . -3 0 1 | 2 4 2 1 0 - 1 2 | 4 - - 5 4 2 1 -',
  '0 1 2 - 4 5 7 - | 5 4 2 - . 1 2 4 | 1 0 -3 0 1 - 4 2 | 1 0 0 - - . . .',
  '2 4 5 4 5 - 4 7 | 8 7 5 - 4 - . 4 | 5 7 8 9 7 5 4 5 | 7 - - . 4 5 7 -',
  '9 8 7 5 4 - 2 1 | 2 4 2 - 5 4 2 1 | 0 - 2 1 0 -3 -2 -3 | 0 - - - . . 1 2',
  '4 - 2 4 5 4 5 7 | 8 - 7 5 4 - - . | 5 4 2 1 0 2 4 1 | 2 - 0 - 1 - 2 4',
  '5 - 4 7 5 4 2 1 | 2 4 1 - 0 - . 2 | 1 0 -3 -2 -3 0 1 - | 0 - - - . . . .',
].join(' | ');
function spool(b, t) {
  for (let j = 0; j < 6; j++) {
    b.tap(t + j * 0.052, { what: 'wood', hard: 0.36, size: 1.14 - j * 0.071, gain: 0.128 - j * 0.014 });
  }
}
function stroke(b, t, gain, hollow) {
  b.drum(t, { hz: hollow ? 194 : 293.66, kind: hollow ? 'deep' : 'ring', gain });
  if (hollow) b.tap(t + 0.016, { what: 'skin', size: 2.7, hard: 0.48, gain: gain * 0.63 });
}
export const plan = {
  room: { size: 1.13, wet: 0.117 },
  music: song({
    bpm: 103,
    steps: 8,
    bar: 8,
    swing: 0.022,
    root: 'D3',
    mode: 'major',
    chords: '0 0 0 0 | 5 0 5 0 | 0 5 0 0 | 5 5 0 0 | 0 5 5 0 | 0 5 0 0',
    parts: [
      {
        tune: cloud,
        root: 'D4',
        pan: -0.12,
        play: (b, t, n) => {
          const lift = n.step % 8;
          if (b.mood === 4) {
            b.pluck(t, { hz: n.hz, gain: 0.108, len: 0.89, bright: 0.45 });
            if (lift === 0) b.struck(t, { kind: 'glass', hz: n.hz * 2, gain: 0.049, len: 1.78 });
          } else
            b.flute(t, {
              hz: n.hz,
              len: n.len * 0.91,
              sway: 8,
              breath: 0.135,
              gain: 0.138,
              from: lift === 0 ? n.hz * 0.921 : 0,
              slide: 0.1,
            });
        },
      },
      {
        tune: '-3 - - . 0 - - . | 0 - - . -7 - - .',
        root: 'D3',
        pan: 0.13,
        play: (b, t, n) => b.string(t, { hz: n.hz, len: 1.82, buzz: 0.57, bright: 0.34, gain: 0.086 }),
      },
      {
        tune: '. . . . 4 2 1 2 | 0 1 2 - . 4 5 - | . 4 2 0 2 - 1 . | -3 - . 0 . . 1 2',
        root: 'D3',
        loose: 0.005,
        pan: 0.26,
        play: (b, t, n) => b.pluck(t, { hz: n.hz, gain: 0.112, len: 0.38, bright: 0.86 }),
      },
      {
        hits: 'X o x . x o X x | X . x o . o X x | X o x o x x X o | X . x . . x o x',
        in: [0, 1, 2, 3],
        pan: -0.19,
        loose: 0.003,
        play: (b, t, n) =>
          stroke(b, t, (b.mood === 2 ? 0.24 : 0.149) * n.loud, [0, 1, 6].includes(n.step % 8)),
      },
      {
        hits: '. . x . . . x o | . . x . . x o x',
        in: [1, 2],
        pan: 0.37,
        play: (b, t, n) => b.tap(t, { what: 'metal', size: 0.62, gain: n.loud * 0.097, hard: 0.37 }),
      },
    ],
  }),
  effects: {
    gust: (b, t) => {
      b.whoosh(t, { from: 257, to: 1261, len: 0.58, q: 2.1, gain: 0.063 });
      b.tap(t + 0.16, { what: 'paper', size: 1.36, hard: 0.75, gain: 0.24 });
      spool(b, t + 0.185);
      b.string(t + 0.248, { hz: 440, from: 293.66, len: 1.18, slide: 0.184, gain: 0.088, buzz: 0.62 });
    },
    wind: (b, t) => {
      spool(b, t);
      [293.66, 329.63, 369.99, 440, 493.88, 587.33].forEach((hz, j) => {
        b.pluck(t + j * 0.052, { hz, len: 0.53, bright: 0.69, gain: 0.114 });
      });
    },
    call: (b, t) => {
      for (const j of [0, 1, 3, 4, 5, 7]) stroke(b, t + j * 0.163, j % 3 ? 0.19 : 0.31, j % 3 === 0);
      b.tap(t + 0.52, { what: 'metal', size: 0.86, gain: 0.178, hard: 0.47 });
      b.tap(t + 1.14, { what: 'metal', size: 0.76, gain: 0.158, hard: 0.51 });
    },
    string: (b, t) => {
      b.tap(t, { what: 'wood', size: 1.31, hard: 0.26, gain: 0.21 });
      b.whoosh(t + 0.046, { from: 1740, to: 760, len: 0.24, q: 3.1, gain: 0.046 });
      b.brush(t + 0.151, { hz: 740, len: 0.35, gain: 0.126 });
      b.struck(t + 0.28, { kind: 'glass', hz: 880, gain: 0.091, len: 0.94 });
    },
    lamp: (b, t) => {
      b.tap(t, { what: 'paper', size: 0.74, gain: 0.132 });
      [440, 587.33, 739.99, 987.77].forEach((hz, j) =>
        b.struck(t + j * 0.21, { kind: 'bell', hz, len: 1.96, gain: 0.078 }),
      );
    },
    turn: (b, t) => {
      b.pluck(t, { hz: 587.33, bright: 0.58, gain: 0.09, len: 0.42 });
      b.tap(t + 0.052, { what: 'paper', size: 1.03, gain: 0.114 });
    },
    breeze: (b, t) => b.whoosh(t, { from: 511, to: 1337, len: 0.63, q: 0.82, gain: 0.032 }),
  },
  on: { app: 'turn', stop: 'breeze' },
};
