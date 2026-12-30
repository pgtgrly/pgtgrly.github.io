/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// 'The Last Boat'. Six quiet beats to the bar. The flute waits for the plucked string to finish a question.
import { song } from './sound/score.js';

const flute = [
  '. . 3 - 4 3 | 2 - - 1 0 . | 1 - 2 3 - 5 | 4 - 3 - - .',
  '3 . . 6 5 3 | 4 - 3 2 - . | 3 - 1 . -1 0 | 1 - - - . .',
  '. 4 5 6 - 5 | 3 - 4 5 - 7 | 6 - - . 5 3 | 4 - 3 2 1 .',
  '2 - 3 4 - 3 | 1 - - 2 . 1 | 3 2 1 0 - - | 0 - - . . .',
].join(' | ');
export const plan = {
  room: { size: 2.3, wet: 0.26 },
  music: song({
    steps: 8,
    bar: 6,
    bpm: 60,
    root: 'D3',
    mode: 'hirajoshi',
    chords: '0 2 -2 -1 | 0 -1 -2 1 | 2 -1 1 0 | -1 -2 1 0',
    parts: [
      {
        hand: '0 2 . . 1 . | 1 . 3 . . 2 | 0 1 . 3 . 2 | 1 . . . 2 3',
        size: 3,
        near: 'E4',
        pan: -0.31,
        loose: 0.015,
        play: (b, t, n) => b.pluck(t, { hz: n.hz, len: 1.6, bright: 0.43, gain: n.step % 6 ? 0.105 : 0.15 }),
      },
      {
        bass: 'x - - - . . | x - - 2 - . | x - - . . . | x - - - - .',
        root: 'D2',
        play: (b, t, n) => b.bass(t, { hz: n.hz, len: n.len * 0.86, gain: 0.22, cut: 590 }),
      },
      {
        hold: 'x - - - - -',
        size: 3,
        near: 'F3',
        pan: 0.16,
        play: (b, t, n) =>
          n.notes.forEach((hz, i) =>
            b.pad(t + i * 0.072, {
              hz,
              len: n.len * 0.94,
              gain: 0.044,
              attack: 0.58,
              release: 1.2,
              cut: 770,
            }),
          ),
      },
      {
        tune: flute,
        root: 'D4',
        pan: 0.19,
        play: (b, t, n) =>
          b.blown(t, { hz: n.hz, len: n.len * 0.82, breath: 0.22, gain: 0.145, vibrato: 9, cut: 2110 }),
      },
      {
        tune: '. . . 5 - . | . 2 . . 3 . | 1 . 0 . . 5 | 3 - 2 . . .',
        in: [2, 3, 4],
        root: 'D4',
        pan: -0.42,
        play: (b, t, n) => b.struck(t, { kind: 'kalimba', hz: n.hz, len: 2.25, gain: 0.069 }),
      },
      {
        hits: '. . . . . . | . . . . o . | . . . . . . | x . . . o o',
        in: [1, 2],
        pan: 0.27,
        play: (b, t, n) => b.tap(t, { what: 'wood', size: 0.86, hard: 0.28, gain: 0.073 * n.loud }),
      },
    ],
  }),
  effects: {
    // something falls into the water, and something comes for it
    plop: (b, t, o) => {
      b.drip(t, { hz: 520, len: 0.2, gain: 0.24 * o.gain });
      b.drip(t + 0.07, { hz: 860, len: 0.14, gain: 0.14 * o.gain });
    },
    gulp: (b, t, o) => {
      b.drip(t, { hz: 300, len: 0.16, gain: 0.3 * o.gain });
      b.drip(t + 0.1, { hz: 190, len: 0.12, gain: 0.22 * o.gain });
    },
    // the bamboo is full: it tips, pours, comes back and knocks on its stone
    tip: (b, t, o) => {
      b.whoosh(t + 0.2, { from: 670, to: 2900, len: 0.7, gain: 0.1 * o.gain });
      for (let i = 0; i < 6; i++)
        b.drip(t + 0.3 + i * 0.087, { hz: 420 + 324 * Math.sin(i * 2.92), gain: 0.1 * o.gain });
    },
    knock: (b, t, o) => {
      b.tap(t, { what: 'wood', size: 1.35, hard: 0.85, gain: 0.45 * o.gain });
      b.tap(t + 0.05, { what: 'stone', size: 0.8, gain: 0.2 * o.gain });
    },
    // the toys
    land: (b, t, o) => {
      b.tap(t, { what: 'wood', size: 0.8, gain: 0.16 * o.gain });
      b.drip(t + 0.02, { hz: 640, gain: 0.14 * o.gain });
    },
    pop: (b, t, o) => [0, 3, 7, 12].forEach((n, i) => b.struck(t + i * 0.06, { kind: 'kalimba', hz: 587.33 * 2 ** (n / 12), len: 1.3, gain: 0.12 * o.gain })), // prettier-ignore
    gate: (b, t, o) => b.struck(t, { kind: 'bell', hz: 880, len: 1.4, gain: 0.12 * o.gain }),
    fling: (b, t, o) => b.whoosh(t, { from: 700, to: 2600, len: 0.5, gain: 0.15 * o.gain }),
    bounce: (b, t, o) => b.tap(t, { what: 'glass', size: 1.2, gain: 0.1 * o.gain }),
    shatter: (b, t, o) => b.struck(t, { kind: 'glass', hz: 1174.66, len: 0.9, gain: 0.1 * o.gain }),
    pour: (b, t, o) => b.brush(t, { hz: 4600, len: 0.3, gain: 0.04 * o.gain }),
    slide: (b, t, o) => b.brush(t, { hz: 3000, len: 0.36, gain: 0.04 * o.gain }),
    light: (b, t, o) => b.struck(t, { kind: 'glass', hz: 1174.66, len: 2.5, gain: 0.14 * o.gain }),
    // up the last fall, past the glass, and down again as something else
    leap: (b, t, o) => {
      b.whoosh(t, { from: 300, to: 3600, len: 1.0, gain: 0.3 * o.gain });
      b.boom(t + 0.85, { hz: 38, len: 2.2, gain: 0.5 * o.gain });
      for (let i = 0; i < 14; i++)
        b.tap(t + 1 + i * 0.13, { what: 'stone', size: 0.5 + (i % 3) * 0.14, gain: 0.08 * o.gain });
    },
    dragon: (b, t, o) => [0, 1, 5, 7, 12].forEach((n, i) => b.struck(t + i * 0.09, { kind: 'bell', hz: 293.66 * 2 ** (n / 12), len: 3.4, gain: 0.13 * o.gain })), // prettier-ignore
    turn: (b, t, o) => b.tap(t, { what: 'wood', size: 0.68, gain: 0.18 * o.gain }),
  },
  on: { app: 'turn' },
};
