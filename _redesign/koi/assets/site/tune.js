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
    drop: (b, t) => {
      b.drip(t, { hz: 679, len: 0.18, gain: 0.2 });
      b.drip(t + 0.082, { hz: 905, len: 0.14, gain: 0.13 });
    },
    bamboo: (b, t) => {
      b.whoosh(t + 0.45, { from: 670, to: 3340, len: 0.77, gain: 0.11 });
      for (let i = 0; i < 6; i++)
        b.drip(t + 0.78 + i * 0.087, { hz: 420 + 324 * Math.sin(i * 2.92), gain: 0.123 });
      b.tap(t + 1.7, { what: 'wood', size: 1.23, hard: 0.82, gain: 0.42 });
      b.tap(t + 1.77, { what: 'stone', size: 0.78, gain: 0.23 });
    },
    bell: (b, t) => {
      b.struck(t, { kind: 'bell', hz: 880, gain: 0.21, len: 2.4 });
      b.struck(t + 0.146, { kind: 'bell', hz: 1318.51, gain: 0.12, len: 1.5 });
    },
    sail: (b, t) => b.whoosh(t, { from: 2710, to: 650, len: 0.66, gain: 0.13 }),
    turn: (b, t) => b.tap(t, { what: 'wood', size: 0.68, gain: 0.18 }),
    wick: (b, t) => b.struck(t, { kind: 'glass', hz: 1174.66, len: 2.5, gain: 0.14 }),
  },
  on: { app: 'turn', stop: 'sail', '[data-sail]': 'bell' },
};
