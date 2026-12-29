/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The doll that woke at dusk. A D minor waltz. At the puppet show
// the second part answers the reed. At the cottage, wood and glass.
import { song } from './sound/score.js';
const steps = [
  '0 1 2 - . 4 | 5 - 2 0 - . | 1 . 1 2 3 1 | 4 - - 2 1 -1#',
  '0 2 4 - 5 4 | 3 2 3 5 - 1 | 1 0 -1# - 1 4 | 0 - - . . -3',
  '0 1 2 - . 4 | 7 - 6 4 2 - | 3 - 1 2 3 5 | 4 - - 1 6# -',
  '7 - 2 0 5 - | 3 2 3 - 5 3 | 1 . -1# 0 1 -1# | 0 - - - . .',
  '2 - 4 - 7 - | 6 7 6 1 - . | 2 4 7 8 7 4 | 5 - - - . 2',
  '3 4 5 - 3 1 | 2 3 4 - 2 0 | 1 2 3 - 1 5 | 4 - 1 0 -1# .',
  '0 1 2 - . 4 | 5 - 2 0 - . | 1 . 1 2 3 5 | 4 - - 2 1 -1#',
  '0 2 4 5 7 - | 3 . 5 3 - 2 | 1 0 -1# - 1 -1# | 0 - - - . .',
].join(' | ');
function reed(b, t, hz, len, gain) {
  b.blown(t, {
    hz,
    len,
    gain,
    shape: 'sawtooth',
    cut: 1990,
    attack: 0.032,
    release: 0.057,
    breath: 0.024,
    vibrato: 6,
  });
  b.keys(t + 0.011, { hz: hz * 1.008, gain: gain * 0.43, bite: 0.32, ratio: 1, len: len + 0.179 });
}
function bead(b, t, hz) {
  b.struck(t, { kind: 'marimba', hz, len: 0.42, gain: 0.21 });
  b.tap(t, { what: 'wood', hard: 0.41, size: 0.76, gain: 0.087 });
}
export const plan = {
  room: { size: 0.97, wet: 0.14 },
  music: song({
    steps: 8,
    bar: 6,
    bpm: 107,
    swing: 0.032,
    root: 'D3',
    mode: 'minor',
    chords: '0 5 6 4+ | 0 3 4+ 0 | 0 2 6 4+ | 5 3 4+ 0 | 2 6 0 5 | 3 0 1 4+ | 0 5 6 4+ | 0 3 4+ 0',
    parts: [
      {
        tune: steps,
        root: 'D4',
        pan: -0.17,
        loose: 0.008,
        play: (b, t, n) => {
          const turn = n.step % 192;
          if (b.mood === 4) b.struck(t, { kind: 'glass', hz: n.hz * 2, len: 0.94, gain: 0.083 });
          else if (turn >= 96 && turn < 144)
            b.flute(t, { hz: n.hz, len: n.len * 0.96, gain: 0.119, sway: 10, breath: 0.12 });
          else reed(b, t, n.hz, n.len * 0.9, 0.067);
        },
      },
      {
        hand: '. . 0 2 1 . | . . 1 - 2 . | . 2 1 . 0 2 | . . 2 - 0 .',
        near: 'D4',
        pan: 0.27,
        loose: 0.014,
        play: (b, t, n) => b.pluck(t, { hz: n.hz, bright: 0.54, len: 0.57, gain: 0.104 }),
      },
      {
        bass: 'x - - . 4 . | x - - 4 . . | x - - - . . | x - . 4 - .',
        root: 'D2',
        play: (b, t, n) => b.bass(t, { hz: n.hz, gain: 0.16, len: n.len * 0.83, cut: 512 }),
      },
      {
        hand: '2 . . 0 1 2 | 3 . 1 2 . . | 1 . 2 3 . 2 | . . 0 - 1 .',
        near: 'F4',
        in: [1, 2],
        pan: 0.34,
        play: (b, t, n) => b.keys(t, { hz: n.hz, len: n.len + 0.22, gain: 0.069, bite: 2.1, ratio: 2 }),
      },
      {
        hits: '. . o . x . | X . . o x . | . . x . o . | x . o . . .',
        in: [0, 1, 2, 3],
        pan: -0.32,
        play: (b, t, n) =>
          b.tap(t, { what: 'wood', hard: 0.32, size: n.step % 6 ? 1.05 : 2.24, gain: 0.083 * n.loud }),
      },
    ],
  }),
  effects: {
    shell: (b, t) => {
      b.tap(t, { what: 'wood', size: 1.92, hard: 0.48, gain: 0.27 });
      b.whoosh(t + 0.044, { from: 369, to: 1649, len: 0.29, q: 4.1, gain: 0.046 });
      bead(b, t + 0.31, 293.66);
      bead(b, t + 0.47, 440);
      bead(b, t + 0.56, 587.33);
    },
    toys: (b, t) => [293.66, 349.23, 440, 587.33].forEach((hz, j) => bead(b, t + j * 0.098, hz)),
    paint: (b, t) => {
      b.brush(t, { hz: 790, len: 0.29, gain: 0.076 });
      b.brush(t + 0.24, { hz: 2190, len: 0.38, gain: 0.083 });
      b.drip(t + 0.61, { hz: 659.26, gain: 0.088, len: 0.23 });
      b.struck(t + 0.83, { kind: 'glass', hz: 880, len: 1.22, gain: 0.105 });
    },
    duet: (b, t) => {
      [293.66, 349.23, 440, 587.33].forEach((hz, j) => {
        b.pluck(t + j * 0.046, { hz, len: 0.68, bright: 0.58, gain: 0.13 });
        reed(b, t + 0.186 + j * 0.127, hz * 0.5, 0.36, 0.056);
      });
    },
    lamp: (b, t) => {
      b.tap(t, { what: 'wood', hard: 0.51, size: 1.22, gain: 0.16 });
      b.struck(t + 0.126, { kind: 'bell', hz: 880, len: 1.3, gain: 0.086 });
      b.struck(t + 0.29, { kind: 'bell', hz: 1174.66, len: 2.78, gain: 0.094 });
    },
    turn: (b, t) => {
      bead(b, t, 391.99);
      bead(b, t + 0.092, 493.88);
    },
    shelf: (b, t) => b.tap(t, { what: 'wood', hard: 0.24, size: 2.54, gain: 0.08 }),
  },
  on: { app: 'turn', stop: 'shelf' },
};
