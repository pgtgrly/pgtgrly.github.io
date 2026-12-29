/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Ember tide. Seven quavers grouped 3 + 2 + 2. The horn under the ash
// recedes as the furnace and its little tuned glasses come into earshot.
import { song } from './sound/score.js';
const songline = [
  '0 - - . 1 2 - | 4 - 5 4 - 2 . | 3 - - 2 - 1 . | 0 - - - . -3 -',
  '0 - - . 1 2 - | 4 - 5 4 . 6 - | 5 - 3 - 2 1 - | 0 - - - . . .',
  '2 - . 4 5 6 - | 7 - - 5 - 4 - | 4 . 2 - - 3 - | 1 - - - 0 -1 .',
  '0 - 1 2 - 3 - | 5 - - 4 6 5 . | 3 - - 2 - 1 . | 0 - - - - - .',
  '7 - - . 5 4 - | 2 - 0 1 - 2 - | 4 - . 2 5 3 - | 4 - - - . 1 -',
  '0 - - . 1 2 - | 4 - 5 4 - 2 . | 3 - 2 1 - -1 . | 0 - - - - . .',
].join(' | ');
export const plan = {
  room: { size: 2.65, wet: 0.22 },
  music: song({
    root: 'E3',
    mode: 'phrygian',
    bpm: 84,
    steps: 8,
    bar: 7,
    chords: '0 2 1 0 | 0 2 3 0 | 2 5 0 1 | 0 2 1 0 | 5 0 3 4- | 0 2 1 0',
    parts: [
      {
        tune: songline,
        root: 'E4',
        pan: 0.14,
        loose: 0.011,
        play: (b, t, n) =>
          b.struck(t, {
            kind: 'marimba',
            hz: n.hz,
            len: 0.56 + n.len * 1.5,
            gain: n.step % 7 === 0 ? 0.146 : 0.108,
          }),
      },
      {
        bass: 'x - - 4 . 2 . | x - . 2 - x - | x - - . x 4 - | x - - - - . .',
        root: 'E2',
        play: (b, t, n) => b.bass(t, { hz: n.hz, len: n.len * 0.81, cut: 370, gain: 0.159 }),
      },
      {
        hold: 'x - - - - - . | . . x - - - -',
        near: 'G3',
        in: [0, 1, 4],
        play: (b, t, n) =>
          n.notes.forEach((hz, i) =>
            b.horn(t + 0.068 * i, {
              hz,
              len: n.len * 0.82,
              attack: 0.37,
              release: 0.75,
              bright: 3.4,
              gain: 0.032,
            }),
          ),
      },
      {
        hand: '0 . 1 2 . 1 3 | 0 2 . . 2 1 . | . 1 2 3 . 4 . | 3 . . 2 1 0 .',
        near: 'E4',
        in: [2, 3],
        pan: -0.33,
        play: (b, t, n) => b.struck(t, { kind: 'glass', hz: n.hz, len: 1.23, gain: 0.043 }),
      },
      {
        hits: 'X . o x . x . | X . . x . o o',
        pan: -0.14,
        loose: 0.012,
        play: (b, t, n) =>
          b.drum(t, {
            kind: n.loud > 0.9 ? 'deep' : 'dry',
            hz: n.loud > 0.9 ? 111 : 224,
            gain: 0.112 * n.loud,
          }),
      },
      {
        hits: '. . . o . . o | . . o . . o .',
        pan: 0.28,
        in: [0, 1, 2],
        play: (b, t, n) => b.brush(t, { hz: 2600, len: 0.18, gain: n.loud * 0.069 }),
      },
    ],
  }),
  effects: {
    vent: (b, t) => {
      b.boom(t, { hz: 62, len: 1.04, gain: 0.46 });
      b.whoosh(t + 0.021, { from: 78, to: 1272, len: 1.13, gain: 0.18 });
      for (let i = 0; i < 6; i++)
        b.tap(t + 0.13 + i * 0.089, { what: 'metal', hard: 0.34, size: 0.35 + i * 0.062, gain: 0.06 });
    },
    strike: (b, t) => {
      b.snare(t, { hz: 203, cut: 4790, len: 0.12, gain: 0.18 });
      b.boom(t + 0.106, { hz: 66, len: 1.45, gain: 0.39 });
      b.boom(t + 0.44, { hz: 41, len: 1.7, gain: 0.21 });
    },
    pour: (b, t) => {
      b.struck(t, { kind: 'gong', hz: 171, len: 1.51, gain: 0.14 });
      for (let i = 0; i < 7; i++) b.drip(t + 0.09 * i, { hz: 940 - 79 * i, len: 0.18, gain: 0.088 });
    },
    break: (b, t) => {
      b.tap(t, { what: 'metal', gain: 0.18, size: 1.73 });
      [330, 494, 698, 817, 1230].forEach((hz, i) =>
        b.struck(t + 0.073 * i, { kind: 'glass', hz, len: 1.36, gain: 0.084 }),
      );
    },
    wave: (b, t) => {
      b.whoosh(t, { from: 229, to: 2048, len: 0.85, gain: 0.23 });
      b.whoosh(t + 0.36, { from: 2880, to: 668, len: 1.18, gain: 0.15 });
    },
    change: (b, t) => {
      b.drip(t, { hz: 330, len: 0.22, gain: 0.14 });
      b.struck(t + 0.085, { kind: 'glass', hz: 494, len: 0.77, gain: 0.11 });
    },
    fall: (b, t) => b.whoosh(t, { from: 810, to: 160, len: 0.45, gain: 0.12 }),
  },
  on: { app: 'change', stop: 'fall' },
};
