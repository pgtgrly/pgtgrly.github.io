/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Five pins and one spring. The clock ticks in groups of two and three.
// A second cylinder plays the line upside down before the first one returns.
import { song } from './sound/score.js';
const cylinder = [
  '4 2 0 - . | . 1 2 6 - | 7 - - 5 4 | 3 - 2 - .',
  '4 2 0 - 7 | 9 - 8 7 5 | 6 - 5 4 3 | 2 - - - .',
  '4 2 0 - . | . 1 2 6 - | 7 - 9 7 - | 8 - 6 4 -',
  '5 . 3 2 0 | 1 - 3 2 1 | 0 - - - . | . 2 4 6 -',
  '0 2 4 - . | . 3 2 -2 - | -3 - - -1 0 | 1 - 2 - .',
  '0 2 4 - -3 | -5 - -4 -3 -1 | -2 - -1 0 1 | 2 - - - .',
  '4 2 0 - . | . 1 2 6 - | 7 - - 5 4 | 3 - 2 - .',
  '4 . 2 0 - | -3 1 0 -1 - | 0 - - - - | - . . . .',
].join(' | ');
function pluck(b, t, hz, weight) {
  b.keys(t, { hz, gain: 0.102 * weight, bite: 1.96, ratio: 2.8, len: 1.24 });
  b.tap(t, { what: 'metal', size: 0.57, hard: 0.3, gain: 0.053 * weight });
}
function spring(b, t, pitch) {
  for (let i = 0; i < 4; i++) {
    b.tap(t + 0.058 * i, { what: 'metal', hard: 0.74, size: 0.86 - 0.07 * i, gain: 0.13 - 0.025 * i });
    b.keys(t + 0.036 * i, { hz: pitch + i * 41, bite: 3, ratio: 3.5, len: 0.167, gain: 0.089 - 0.017 * i });
  }
}
export const plan = {
  room: { size: 1.05, wet: 0.16 },
  music: song({
    bpm: 86,
    steps: 8,
    bar: 5,
    mode: 'harmonic',
    root: 'E4',
    chords: '0 4 0 2 | 0 3 4 0 | 0 4 5 4 | 3 4 0 4 | 0 3 5 2 | 0 5 1 4 | 0 4 0 2 | 0 4 0 0',
    parts: [
      { tune: cylinder, pan: -0.08, loose: 0.008, play: (b, t, n) => pluck(b, t, n.hz, 1) },
      {
        hand: '0 - 2 . 1 | 0 . 2 3 . | . 1 0 - 2 | . . 2 . 1',
        near: 'A3',
        pan: 0.31,
        play: (b, t, n) => b.pluck(t, { hz: n.hz, len: 0.64, bright: 0.33, gain: 0.086 }),
      },
      {
        bass: 'x - . 4 . | x . 4 - . | x - 2 - . | x - . . .',
        root: 'E2',
        play: (b, t, n) => b.bass(t, { hz: n.hz, len: n.len, cut: 534, gain: 0.16 }),
      },
      {
        hold: 'x . . . . | . . x . .',
        near: 'E3',
        in: [1, 3],
        pan: -0.29,
        play: (b, t, n) =>
          n.notes.forEach((hz, i) =>
            b.keys(t + i * 0.033, { hz, len: 1.51, bite: 0.7, ratio: 1, gain: 0.035 }),
          ),
      },
      {
        hits: 'X . x . . | X . x . o',
        play: (b, t, n) =>
          b.tap(t, { what: 'wood', size: n.loud > 0.8 ? 1.61 : 0.72, gain: 0.103 * n.loud, hard: 0.61 }),
      },
      {
        hits: '. o . . x | . o . x .',
        in: [0, 2, 3],
        pan: 0.22,
        play: (b, t, n) => b.tap(t, { what: 'metal', size: 0.76, gain: 0.066 * n.loud, hard: 0.59 }),
      },
      {
        tune: '0 - - - . | . 1 2 - . | 4 - 3 - - | 2 - . . .',
        root: 'E5',
        pan: 0.12,
        in: [3],
        play: (b, t, n) =>
          b.blown(t, { hz: n.hz, breath: 0.08, attack: 0.059, release: 0.126, len: n.len, gain: 0.046 }),
      },
    ],
  }),
  effects: {
    // a driver meets its pin at the line
    tick(b, t) {
      b.tap(t, { what: 'metal', hard: 0.88, size: 0.42 + Math.random() * 0.1, gain: 0.1 });
    },
    // a pin stays up: a click, and a small clear note
    star(b, t) {
      b.tap(t, { what: 'metal', hard: 0.95, size: 0.5, gain: 0.15 });
      b.keys(t + 0.012, { hz: 1318.51, bite: 1.4, ratio: 3.5, len: 0.42, gain: 0.05 });
      b.keys(t + 0.05, { hz: 1975.53, bite: 0.9, ratio: 2, len: 0.5, gain: 0.03 });
    },
    // it jumps too far, and its spring complains
    slip(b, t) {
      spring(b, t, 288);
      b.tap(t + 0.31, { what: 'metal', hard: 0.6, size: 0.8, gain: 0.16 });
    },
    spring(b, t) {
      spring(b, t, 367);
    },
    // a quarter turn falls into its place
    clunk(b, t) {
      b.tap(t, { what: 'wood', hard: 0.5, size: 2.3, gain: 0.26 });
      b.tap(t + 0.012, { what: 'metal', hard: 0.7, size: 2, gain: 0.2 });
      b.tap(t + 0.07, { what: 'metal', hard: 0.4, size: 1.3, gain: 0.07 });
    },
    // all thirteen are up
    open(b, t) {
      for (let i = 0; i < 6; i++)
        b.tap(t + 0.034 * i, { what: 'metal', hard: 0.85, size: 0.5 + 0.1 * i, gain: 0.11 });
      for (const [i, hz] of [329.63, 493.88, 659.25, 987.77].entries())
        pluck(b, t + 0.26 + i * 0.085, hz, 1.1);
    },
    // the barrel shoots back, and the housing slides apart
    slide(b, t) {
      b.tap(t, { what: 'wood', hard: 0.6, size: 2.7, gain: 0.24 });
      b.whoosh(t, { from: 900, to: 180, len: 0.55, q: 1.1, gain: 0.09 });
      b.tap(t + 0.5, { what: 'wood', hard: 0.3, size: 2.9, gain: 0.16 });
    },
    // one bar flies out of its straps
    bolt(b, t) {
      b.tap(t, { what: 'metal', hard: 0.8, size: 1.8, gain: 0.19 });
      b.whoosh(t + 0.02, { from: 420, to: 1500, len: 0.2, q: 1.6, gain: 0.07 });
    },
    // wheels, chain: the door goes up
    chain(b, t) {
      for (let i = 0; i < 9; i++)
        b.tap(t + i * 0.07, { what: 'metal', hard: 0.5, size: 1.1 + (i % 2) * 0.3, gain: 0.1 - i * 0.006 });
      b.whoosh(t, { from: 160, to: 420, len: 0.7, q: 1.2, gain: 0.08 });
    },
    // the dial pops out, and the petals open
    cork(b, t) {
      b.tap(t, { what: 'wood', hard: 0.2, size: 0.8, gain: 0.3 });
      b.whoosh(t + 0.02, { from: 300, to: 1900, len: 0.24, q: 1.4, gain: 0.08 });
      for (let i = 0; i < 9; i++)
        b.tap(t + 0.24 + i * 0.045, { what: 'metal', hard: 0.9, size: 0.5 + i * 0.05, gain: 0.06 });
    },
    // the letter lock falls, with its chain
    drop(b, t) {
      for (let i = 0; i < 6; i++)
        b.tap(t + i * 0.05, { what: 'metal', hard: 0.7, size: 0.9 + ((i * 3) % 4) * 0.2, gain: 0.1 });
      b.tap(t + 0.34, { what: 'wood', hard: 0.7, size: 3, gain: 0.3 });
      b.tap(t + 0.35, { what: 'metal', hard: 0.4, size: 2.4, gain: 0.16 });
    },
    // a small dog of tin
    bark(b, t) {
      for (const [d, hz] of [
        [0, 520],
        [0.15, 610],
      ]) {
        b.keys(t + d, { hz, bite: 2.4, ratio: 1.5, len: 0.11, gain: 0.07 });
        b.blown(t + d, { hz: hz * 0.8, breath: 0.3, attack: 0.008, release: 0.05, len: 0.07, gain: 0.06 });
      }
    },
    // four claws on the door
    scratch(b, t) {
      for (let i = 0; i < 3; i++)
        b.whoosh(t + i * 0.13, { from: 1900, to: 760, len: 0.1, q: 2.4, gain: 0.05 });
    },
    // she looks up
    cat(b, t) {
      b.blown(t, { hz: 740, breath: 0.1, attack: 0.05, release: 0.12, len: 0.16, gain: 0.05 });
      b.blown(t + 0.15, { hz: 622.25, breath: 0.12, attack: 0.03, release: 0.2, len: 0.24, gain: 0.045 });
    },
    insert(b, t) {
      b.tap(t, { what: 'metal', hard: 0.75, size: 1.23, gain: 0.17 });
      b.tap(t + 0.129, { what: 'wood', hard: 0.94, size: 1.61, gain: 0.14 });
    },
    ratchet(b, t) {
      b.tap(t, { what: 'wood', size: 1.32, gain: 0.13 });
      b.tap(t + 0.088, { what: 'metal', hard: 0.36, size: 0.94, gain: 0.11 });
    },
  },
  on: { app: 'insert', stop: 'ratchet' },
};
