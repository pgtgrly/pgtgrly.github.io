/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// “Third deck”. The organ takes two choruses, a brass section calls
// from across the field and the claps carry on over the turn.
import { song } from './sound/score.js';

const stops = [
  '2 - 1 0 . -2 2 . | 4 . 3 - 1 . 0 . | -1 . 0 . 2 - 5 . | 4 - - . . 1 0 1',
  '2 - 4 . 5 2 4 . | 5 . 4 . 2 - 0 . | 1 - 3 . . 1 2 3 | 4 - 3 1 0 - - .',
  '. 5 3 0 . 3 5 . | 6 - 5 3 4 - . 2 | 1 . 0 . 5 - 4 . | 2 - 4 . 4 - - .',
  '5 . 3 . 0 1 3 . | 5 . 6b . 6 - 4 2 | 1 - - . 2 . 3 . | 4 . 5 . 4 - . 3',
  '2 . 1 0 . -2 2 . | 5 . 4 . 3 - 1 . | 0 . 2 . 5 4 2 . | 1 - - . . 1 2 3',
  '4 . 7 . 5 . 3 2 | 1 - 2 . 3 - 5 . | 4 . 1 2 4 . 6b . | 7 - - . . -2 0 1',
].join(' | ');

function organ(b, t, n) {
  const level = 0.077 * n.loud;
  b.pad(t, {
    hz: n.hz,
    len: n.len * 0.66,
    shape: 'square',
    gain: level,
    cut: 1230,
    open: 1.23,
    attack: 0.015,
    spread: 4,
    release: 0.107,
  });
  b.keys(t + 0.003, { hz: n.hz * 2, len: n.len * 0.48 + 0.13, gain: level * 0.89, bite: 0.64, ratio: 3 });
}
function horns(b, t, n) {
  b.horn(t, {
    hz: n.hz,
    len: n.len * 0.63,
    attack: 0.059,
    release: 0.144,
    bright: 3.1,
    gain: 0.078 * n.loud,
  });
}
function clack(b, t) {
  for (let i = 0; i < 5; i++)
    b.tap(t + i * 0.063, { what: 'wood', hard: 0.854, size: 1.02 - i * 0.074, gain: 0.162 - i * 0.018 });
}
function crack(b, t) {
  b.whoosh(t + 0.05, { from: 913, to: 3271, len: 0.29, gain: 0.13 });
  b.tap(t + 0.339, { what: 'wood', size: 0.69, gain: 0.43, hard: 0.985 });
  b.snare(t + 0.34, { hz: 326, cut: 5602, gain: 0.189, len: 0.083 });
  b.clap(t + 0.713, { gain: 0.119, hands: 7, loose: 0.167 });
}
export const plan = {
  room: { size: 1.345, wet: 0.173 },
  music: song({
    root: 'F4',
    mode: 'major',
    bar: 8,
    steps: 8,
    bpm: 106,
    swing: 0.113,
    chords: '0 4 5 4 | 0 5 1 4 | 3 3 1 0 | 3 1 1 4 | 0 4 5 1 | 3 1 4 0',
    parts: [
      { tune: stops, pan: 0.11, play: organ },
      {
        tune: '. . . . 4 . 5 . | 6 - 4 . . . 1 . | . . . 4 . 5 2 . | 1 . . . . . . .',
        root: 'F3',
        pan: -0.34,
        in: [1, 3, 4],
        play: horns,
      },
      {
        hold: '. . x . . . o . | . . x . . x - .',
        size: 3,
        near: 'A3',
        pan: -0.086,
        play: (b, t, n) =>
          n.notes.forEach((hz, j) =>
            b.keys(t + 0.007 * j, { hz, bite: 0.55, ratio: 2.03, len: n.len * 0.8, gain: 0.093 * n.loud }),
          ),
      },
      {
        bass: 'x - . 2 4 - . 2 | x . 4 2 4 . 3 . | x - 2 . 4 . 2 4 | x . . 4 x . 4 .',
        root: 'F2',
        play: (b, t, n) => b.bass(t, { hz: n.hz, len: n.len * 0.84, cut: 493, gain: 0.296 * n.loud }),
      },
      {
        hits: 'X . . . x . . o | X . . . x o . .',
        play: (b, t, n) => b.kick(t, { hz: 64, gain: 0.23 * n.loud, len: 0.18 }),
      },
      {
        hits: '. . x . . . x . | . . x . . . x o',
        pan: 0.297,
        in: [0, 2, 4],
        loose: 0.02,
        play: (b, t, n) => b.clap(t, { gain: 0.097 * n.loud, hands: 4 }),
      },
      {
        hits: 'o . x o o . x . | o o x . o . o x',
        pan: -0.29,
        play: (b, t, n) => b.hat(t, { gain: 0.039 * n.loud }),
      },
    ],
  }),
  effects: {
    release(b, t) {
      b.brush(t, { len: 0.112, hz: 2727, gain: 0.128 });
      b.whoosh(t + 0.15, { len: 0.72, from: 610, to: 2678, gain: 0.25 });
      b.tap(t + 0.79, { what: 'skin', size: 1.28, gain: 0.31 });
    },
    spin(b, t) {
      for (let i = 0; i < 4; i++)
        b.brush(t + 0.119 * i, { len: 0.18, hz: 2058 + i * 415, gain: 0.124 - i * 0.016 });
      b.tap(t + 0.95, { what: 'wood', size: 1.76, gain: 0.162 });
    },
    salute(b, t) {
      b.whoosh(t, { len: 0.235, from: 439, to: 3857, gain: 0.224 });
      for (const [i, hz] of [64, 92, 45].entries()) {
        b.boom(t + 0.2 + i * 0.217, { gain: 0.277, len: 1.45, hz });
        b.clap(t + 0.22 + i * 0.237, { gain: 0.139, hands: 5, loose: 0.076 });
      }
    },
    clack,
    crack,
  },
  on: { app: 'crack' },
};
