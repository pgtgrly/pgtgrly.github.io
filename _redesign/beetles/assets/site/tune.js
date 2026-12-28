/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// "Lamellae", a nocturne in 6/8. An opening pair of sixths returns as a treble canon.
import { song } from './sound/score.js';
const air = [
  '0 - 5 4 - 2 | 1 - 6 5 - 3 | 0 - 5 4 3 2 | 4 - - . 3 1',
  '2 - 0 4 - 5 | 6 - 3 . 2 3 | 1 - 4 2 1 -1# | 0 - - - . .',
  '2 - 7 6 5 4 | 3 - 5 4 - 3 | 1 0 1 4 - 5 | 6 - - - 4 2',
  '0 - 2 3 5 4 | 2 - 4 7 - 1 | 4 - 3 1 0 -1# | 0 - - . -3 -1',
  '0 - 5 4 - 2 | 1 - 6 5 - 3 | 4 5 4 2 1 0 | -1# - 1 4 - .',
  '3 - 5 7 - 8 | 6 - 4 3 - 5 | 4 - 2 1 0 -1# | 0 - - 2 - 3',
  '4 - 5 4 - 2 | 3 - 6 5 - 3 | 0 2 3 4 - 7 | 6 - - 5 - 4',
  '3 - 2 0 - 2 | 1 - 4 3 2 1 | -1# - 1 4 - 2 | 0 - - - . .',
].join(' | ');
function snap(b, t, gain = 0.22) {
  b.tap(t, { what: 'wood', size: 0.63, gain, hard: 0.87 });
  b.tap(t + 0.011, { what: 'stone', size: 0.38, gain: gain * 0.72 });
}
function lift(b, t) {
  snap(b, t, 0.19);
  b.whoosh(t + 0.031, { from: 760, to: 1810, len: 0.31, gain: 0.095, q: 0.84 });
  b.tap(t + 0.25, { what: 'paper', size: 1.27, gain: 0.075 });
  b.tap(t + 0.32, { what: 'paper', size: 1.72, gain: 0.077 });
}
export const plan = {
  room: { size: 1.57, wet: 0.25 },
  music: song({
    root: 'G4',
    mode: 'dorian',
    bpm: 86,
    bar: 6,
    steps: 8,
    chords: '0 1 0 4 | 0 3 4+ 0 | 2 3 1 2 | 3 0 4+ 0 | 0 1 0 4+ | 3 6 4+ 0 | 0 3 0 2 | 3 1 4+ 0',
    parts: [
      {
        tune: air,
        pan: 0.14,
        play: (b, t, n) => b.struck(t, { kind: 'kalimba', hz: n.hz, len: 0.82 + n.len * 0.72, gain: 0.17 }),
      },
      {
        hand: '0 2 3 . 2 1 | 0 2 . 3 2 1 | 0 . 2 3 . 2 | 0 1 2 3 . .',
        near: 'E4',
        pan: -0.27,
        loose: 0.017,
        play: (b, t, n) => b.pluck(t, { hz: n.hz, len: 1.18, gain: 0.115, bright: 0.46 }),
      },
      {
        bass: 'x - - 4 - . | x - 2 4 - . | x - - - . . | x - - -3 - .',
        play: (b, t, n) => b.bass(t, { hz: n.hz, gain: 0.16, cut: 430, len: n.len * 1.35 }),
      },
      {
        hold: '. . . x - - | . . . x - . | x - - . . . | x - - - - .',
        near: 'C4',
        pan: -0.12,
        play: (b, t, n) =>
          n.notes.forEach((hz, i) => b.blown(t + i * 0.031, { hz, len: n.len, gain: 0.038 })),
      },
      {
        tune: ' . . . 0 - 5 | 4 - 2 1 - 6 | 5 - 3 0 - 5 | 4 - 2 . . .',
        root: 'G5',
        in: [1, 2, 4],
        pan: 0.47,
        play: (b, t, n) => b.struck(t, { kind: 'glass', hz: n.hz, len: 0.91, gain: 0.043 }),
      },
      {
        hits: 'x . o x . . | x . . o . o',
        pan: -0.32,
        play: (b, t, n) => b.tap(t, { what: 'wood', size: 0.72, gain: 0.051 * n.loud }),
      },
    ],
  }),
  effects: {
    lift,
    spar: (b, t) => {
      b.brush(t, { hz: 930, gain: 0.14, len: 0.22 });
      snap(b, t + 0.18, 0.33);
      snap(b, t + 0.23, 0.18);
      snap(b, t + 0.56, 0.27);
    },
    turn: (b, t) => {
      b.tap(t, { what: 'metal', gain: 0.127, size: 1.73 });
      b.tap(t + 0.12, { what: 'glass', gain: 0.081, size: 1.38 });
    },
    fly: (b, t) => {
      lift(b, t);
      for (let i = 0; i < 14; i++)
        b.pan(Math.sin(i * 0.46) * 0.53).brush(t + 0.16 + i * 0.086, {
          hz: 580 + i * 84,
          len: 0.12,
          gain: 0.09 - i * 0.003,
        });
    },
    case: (b, t) => {
      snap(b, t, 0.13);
      b.whoosh(t + 0.01, { from: 620, to: 1120, gain: 0.091, len: 0.21 });
    },
  },
  on: { app: 'case', stop: 'turn' },
};
