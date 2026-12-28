/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The projectionist's rag, for an upright across the aisle and one
// clarinetist in the pit. The last eight bars take the road home.
import { song } from './sound/score.js';

const changes = `
    0 0 1+ 4 | 0 5 1 4 | 0 0 3 3 | 0 1+ 4 0 |
    3 3 0 0 | 2+ 5 1+ 4 | 0 0 3 3 | 1+ 4 0 0 `;
const tune = `
    . 4 7 6 - 4 2 4 | 7 - 9 8 - 7 6 5 | 5 - 3# 5 8 - 5 3# | 4 - - . . 2 3 4 |
    4 2 4 7 - 9 7 6 | 5 - 2 4 5 - 4 2 | 1 3 5 8 - 5 4 3 | 4 . 4 - 6 - . 4 |
    . 4 7 6 - 4 2 4 | 7 . 9 8 - 7 6 4 | 5 - 7 9 10 - 9 8 | 7 5 3 5 - 7 5 3 |
    2 4 6 7 - 6 7 9 | 8 - 5 3# - 1 3# 5 | 4 . 6 8 - 7 6 4 | 7 - 7 . 7 - . 2 |
    3 - - 5 7 - 8 9 | 10 . 8 10 8 - 7 5 | 4 - . 6 7 - . 4 | 2 . 4 - 0 . 2 4 |
    6 - 8 11 9# - 6 4# | 5 7 9 12 - 11 9 7 | 8 - . 8 5 - 3# 1 | 4 - 3 2 1 . 4 6 |
    7 . 9 7 - 9 8 7 | 4 2 0 2 4 . 5 6 | 7 5 7 10 - 9 8 7 | 5 - 3 5 7 - 5 3 |
    3# - 5 8 - 5 3# 1 | 4 6 8 11 - 10 8 6 | 7 - 9 . 7 - 4 2 | 0 - - . 7 . . .`;

function upright(b, t, n) {
  const drive = n.mood === 2 || n.mood === 4;
  const accent = n.step % 4 === 3 || n.len > 0.31;
  b.keys(t, {
    hz: n.hz,
    len: n.len + (accent ? 0.36 : 0.24),
    gain: n.loud * (accent ? 0.218 : 0.162),
    ratio: 2,
    bite: drive ? 1.42 : 1.02,
  });
  if (drive || accent)
    b.struck(t + 0.004, { hz: n.hz * 1.99, kind: 'marimba', gain: 0.067 * n.loud, len: 0.33 });
  if (n.mood === 1 || n.mood === 3)
    b.blown(t + 0.014, {
      hz: n.hz * 0.5,
      len: n.len * 0.93,
      gain: 0.082 * n.loud,
      attack: 0.033,
      release: 0.087,
      breath: 0.06,
      vibrato: 4.45,
    });
}
function left(b, t, n) {
  n.notes.forEach((hz, i) =>
    b.keys(t + i * 0.007, { hz, len: 0.265, gain: n.loud * 0.09, bite: 1.17, ratio: 2.02 }),
  );
}
function stride(b, t, n) {
  b.bass(t, { hz: n.hz, len: 0.233, gain: 0.31 * n.loud, cut: 388 });
  b.keys(t, { hz: n.hz * 2, len: 0.385, gain: 0.113 * n.loud, bite: 0.96 });
}
function clarinet(b, t, n) {
  b.blown(t, {
    hz: n.hz,
    len: n.len * 0.89,
    gain: 0.117 * n.loud,
    attack: 0.04,
    release: 0.127,
    breath: 0.11,
    vibrato: 5.18,
  });
}

function turn(b, t) {
  for (let i = 0; i < 7; i++) {
    b.tap(t + 0.046 * i + 0.0049 * i * i, {
      what: i % 3 ? 'wood' : 'metal',
      size: 0.81 + i * 0.09,
      gain: 0.14 - i * 0.011,
    });
  }
  b.whoosh(t + 0.08, { from: 371, to: 738, len: 0.32, gain: 0.081 });
}
function clack(b, t) {
  b.tap(t + 0.023, { what: 'wood', size: 1.27, gain: 0.32, hard: 0.9 });
  b.tap(t + 0.041, { what: 'wood', size: 0.82, gain: 0.23, hard: 0.68 });
  b.tap(t + 0.09, { what: 'cloth', size: 1.27, gain: 0.12 });
}
function encore(b, t) {
  for (const [i, hz] of [261.63, 392, 523.25].entries()) {
    b.horn(t + i * 0.081, {
      hz,
      len: i === 2 ? 0.235 : 0.083,
      gain: 0.136,
      bright: 3.4,
      attack: 0.019,
      release: 0.143,
    });
  }
  b.clap(t + 0.18, { hands: 5, gain: 0.124, loose: 0.036 });
  b.clap(t + 0.39, { hands: 7, gain: 0.074, loose: 0.032 });
}
function rewind(b, t) {
  b.tap(t, { what: 'metal', size: 1.18, gain: 0.19 });
  b.brush(t + 0.04, { hz: 3240, len: 0.37, gain: 0.115 });
  for (let i = 0; i < 6; i++)
    b.tap(t + 0.069 + i * 0.073, { what: 'paper', hard: 0.78, gain: 0.185 - i * 0.014, size: 0.89 });
}
function rush(b, t) {
  for (const hz of [349.23, 440]) {
    b.horn(t, { hz, len: 0.12, gain: 0.115, bright: 4.3, attack: 0.024, release: 0.065 });
    b.horn(t + 0.19, { hz: hz * 0.97, len: 0.26, gain: 0.116, bright: 4, attack: 0.024, release: 0.13 });
  }
  b.whoosh(t + 0.12, { from: 104, to: 470, len: 0.94, gain: 0.2, q: 2.5 });
  b.whoosh(t + 0.97, { from: 314, to: 88, len: 0.66, gain: 0.16, q: 1.73 });
}
function star(b, t) {
  b.tap(t, { what: 'paper', gain: 0.17, size: 0.72 });
  for (const [i, hz] of [523.25, 659.26, 783.99].entries())
    b.struck(t + 0.042 * i, { hz, kind: 'musicbox', gain: 0.128, len: 0.62 });
}

export const plan = {
  room: { size: 1.89, wet: 0.165 },
  music: song({
    root: 'F4',
    mode: 'major',
    bpm: 116,
    steps: 8,
    bar: 8,
    swing: 0.086,
    chords: changes,
    parts: [
      { tune, pan: 0.13, play: upright },
      { hold: '. . x . . . X . | . . o . . x . o', near: 'F3', pan: -0.21, loose: 0.012, play: left },
      { bass: 'x . . . 4 . . . | x . . . 4 . 2 .', root: 'F2', play: stride },
      {
        hand: '. . . . 2 - 3 2 | . 1 2 - 1 . 0 . | 0 - . 1 2 - . . | . 0 1 2 1 - . .',
        near: 'C4',
        pan: 0.28,
        play: clarinet,
        in: [0, 2, 4],
      },
      {
        hits: 'o . . . x . . . | o . . . o . . o',
        pan: -0.23,
        in: [0, 2, 3, 4],
        play: (b, t, n) => b.brush(t, { len: 0.25, hz: 2810, gain: 0.086 * n.loud }),
      },
      {
        hits: '. x . . o . . o | . o . o . x . .',
        pan: -0.39,
        in: [1, 2, 4],
        play: (b, t, n) => b.tap(t, { what: 'wood', size: 1.19, gain: 0.094 * n.loud }),
      },
    ],
  }),
  effects: { turn, clack, encore, rewind, rush, star },
  on: { app: 'star' },
};
