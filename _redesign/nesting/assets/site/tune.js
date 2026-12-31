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
const SCALE = [293.66, 329.63, 349.23, 392, 440, 466.16, 523.25, 587.33, 659.26, 698.46];
function knocks(b, t, deep) {
  for (let i = 0; i <= deep; i++)
    for (const again of [0, 0.13])
      b.tap(t + i * 0.36 + again, {
        what: 'wood',
        hard: 0.5 - 0.07 * i,
        size: 0.9 + 0.5 * i,
        gain: 0.26 * 0.72 ** i,
      });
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
    // a knock, and the shells answer, each a little lower: the deeper you are, the more of them
    knock: (b, t) => knocks(b, t, 1),
    knock2: (b, t) => knocks(b, t, 2),
    knock3: (b, t) => knocks(b, t, 3),
    knock4: (b, t) => knocks(b, t, 4),
    // ten small dolls on a scale
    ...Object.fromEntries(SCALE.map((hz, i) => [`letter${i}`, (b, t) => bead(b, t, hz)])),
    home: (b, t) => {
      [...SCALE].reverse().forEach((hz, i) => bead(b, t + 0.1 + i * 0.095, hz));
      b.tap(t + 1.12, { what: 'wood', size: 2.3, hard: 0.5, gain: 0.3 });
    },
    peg: (b, t) => b.tap(t, { what: 'wood', hard: 0.62, size: 0.7, gain: 0.12 }),
    bead: (b, t) => bead(b, t, 587.33),
    gate: (b, t) => [293.66, 440].forEach((hz, i) => bead(b, t + i * 0.09, hz)),
    pop: (b, t) => {
      b.drip(t, { hz: 440, gain: 0.12, len: 0.1 });
      b.tap(t + 0.02, { what: 'wood', hard: 0.4, size: 0.9, gain: 0.14 });
    },
    burst: (b, t) => [293.66, 349.23, 440, 587.33, 698.46].forEach((hz, i) => bead(b, t + i * 0.055, hz)),
    crack: (b, t) => {
      b.tap(t, { what: 'wood', hard: 0.9, size: 0.6, gain: 0.2 });
      b.struck(t + 0.02, { kind: 'glass', hz: 1174.66, len: 0.7, gain: 0.07 });
    },
    pour: (b, t) => b.brush(t, { hz: 2600, len: 0.5, gain: 0.06 }),
    hum: (b, t) => b.bass(t, { hz: 73.42, len: 0.7, gain: 0.14, cut: 380 }),
    turn: (b, t) => {
      bead(b, t, 391.99);
      bead(b, t + 0.092, 493.88);
    },
    shelf: (b, t) => b.tap(t, { what: 'wood', hard: 0.24, size: 2.54, gain: 0.08 }),
  },
  on: { app: 'turn', stop: 'shelf' },
};
