/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Seven small waves. The frame drum divides the bar into three, two
// and two. The reed takes up the lyre's question a fifth higher.
import { song } from './sound/score.js';

const walk = `
  0 1 2 4 - 2 1 | 3 2 1 0 - . 1 | 3 - 5 6 5 3 - | 2# - - 1 0 - . |
  0 - 1 2 0 4 3 | 2 - 3 4 - 1 2 | 1 0 - 4 3 2 1 | 0 - - . 1 2 3 |
  4 6 7 9 - 8 7 | 6 - 4 3 2 1 . | 1 4 5 3 4 2 - | 1 0 1 2 - 4 . |
  5 6 7 6 5 4 3 | 3 - 0 1 3 4 1 | 2 4 3 2 1 0 1 | 0 - - 4 5 6 . |
  7 - 5 4 2 3 1 | 3 5 4 3 1 0 - | 4 3 2 1 2 1 . | 2# 1 0 - 0 1 3 |
  5 - 2 3 4 5 7 | 8 7 5 3 - 1 2 | 1 - 2 4 3 1 - | 0 - - . 4 . .`;
const answer = `
  . . . 7 - 5 4 | 3 - - 5 - - . | . 5 - 6 - 8 - | 7 - - - - . . |
  . . 3 4 - 6 - | 4 - . . 5 6 - | 5 - 4 3 4 2 - | 4 - - - . 1 2 |
  4 - - 2 - 5 - | 4 - - - - . . | 5 - 8 10 - 8 7 | 6 - - - 7 6 - |
  5 - . . 10 8 - | 7 - 5 4 - 3 - | 1 - - . 2 3 1 | 0 - - . 1 2 3 |
  4 - - 6 - 7 - | 5 - 1 0 - - . | 4 - - 3 - 5 - | 4 - - - . 1 2 |
  3 - 7 9 - 7 8 | 8 - - 5 4 3 . | 5 - - . . 3 - | 2# - - 0 - - .`;
const chords = `
  0 1 3 0+ | 5 0 1 0 |
  2 6 1 0  | 5 3 1 0 |
  0 3 1 0+ | 5 1 1 0+`;

function lyre(b, t, n) {
  b.pluck(t, { hz: n.hz, len: 1.18, bright: 0.44, gain: 0.31 * n.loud });
}
function reed(b, t, n) {
  b.blown(t, {
    hz: n.hz,
    len: n.len * 0.94,
    attack: 0.069,
    release: 0.148,
    gain: 0.113 * n.loud,
    breath: 0.22,
    vibrato: 17,
    cut: 2240,
  });
}
function strings(b, t, n) {
  for (const [i, hz] of n.notes.entries()) {
    b.pluck(t + i * 0.026, { hz, len: 1.42, gain: 0.094 * n.loud, bright: 0.29 });
  }
}
function low(b, t, n) {
  b.bass(t, { hz: n.hz, len: n.len + 0.23, gain: 0.125 * n.loud, cut: 347 });
}
function splash(b, t) {
  b.whoosh(t, { from: 880, to: 2536, len: 0.48, gain: 0.24, q: 0.54 });
  for (const [i, hz] of [443, 578, 887, 707, 1130, 1320, 836].entries()) {
    b.drip(t + 0.053 * i, { hz, gain: 0.15, len: 0.134 });
  }
}
function shell(b, t) {
  b.horn(t, { hz: 165, len: 0.64, attack: 0.13, release: 0.4, gain: 0.17, bright: 2.55 });
  b.blown(t + 0.2, {
    hz: 330,
    from: 239,
    len: 0.44,
    attack: 0.17,
    release: 0.42,
    gain: 0.128,
    breath: 0.29,
    vibrato: 12,
  });
  b.horn(t + 0.72, { hz: 246.94, len: 0.75, attack: 0.14, release: 0.71, gain: 0.103, bright: 2.8 });
}
function bronze(b, t) {
  b.tap(t, { what: 'metal', size: 1.39, gain: 0.31 });
  b.struck(t + 0.043, { kind: 'glass', hz: 329.6, gain: 0.16, len: 1.23 });
  b.tap(t + 0.124, { what: 'stone', size: 0.81, gain: 0.3 });
}
function swallow(b, t) {
  for (let i = 0; i < 3; i++) b.drip(t + i * 0.086, { hz: 740 * i + 811, gain: 0.11, len: 0.089 });
  b.brush(t + 0.141, { hz: 1803, gain: 0.27, len: 0.41 });
  b.blown(t + 0.44, { hz: 1622, from: 1090, gain: 0.046, len: 0.12, breath: 0.23, release: 0.073 });
}
function harbour(b, t) {
  b.tap(t, { what: 'wood', size: 1.36, gain: 0.22 });
  for (const [i, hz] of [165, 246.94, 329.63, 392].entries()) {
    b.pluck(t + 0.08 * i, { hz, len: 1.6, bright: 0.36, gain: 0.23 });
  }
}
export const plan = {
  room: { size: 2.35, wet: 0.26 },
  music: song({
    bpm: 91,
    bar: 7,
    steps: 8,
    root: 'E4',
    mode: 'phrygian',
    chords,
    parts: [
      { tune: walk, play: lyre, pan: -0.24, loose: 0.008 },
      { tune: answer, play: reed, pan: 0.24, in: [0, 1, 4] },
      { hold: 'x - - . . x . | x - - x - . .', near: 'C4', play: strings, pan: 0.11, loose: 0.016 },
      { bass: 'x - - 4 - 2 - | x - - 2 - . .', root: 'E2', play: low },
      {
        hits: 'X . . . . o . | x . . x . . .',
        play: (b, t, n) => b.drum(t, { kind: 'deep', hz: 123, gain: 0.156 * n.loud }),
      },
      {
        hits: '. . o x . . o | . o . . o x o',
        play: (b, t, n) => b.tap(t, { what: 'skin', size: 0.81, gain: 0.161 * n.loud }),
        pan: -0.21,
      },
      {
        hits: '. . . . . x . | . . o . . x .',
        play: (b, t, n) => b.drum(t, { kind: 'ring', hz: 329.63, gain: 0.079 * n.loud }),
        in: [2, 3],
      },
    ],
  }),
  effects: { splash, shell, bronze, swallow, harbour },
  on: { app: 'bronze' },
};
