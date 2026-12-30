/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// "Upstream", a procession in six. One flute player on the shore, plucked strings answering from a boat.
import { song } from './sound/score.js';
const air = [
  '0 1 2 4 - 2 | 1 - - - . -2 | 0 - 1 2 4 5 | 4 - - 2 . .',
  '1 2 4 5 - 4 | 2 - - - 1 2 | 1 - 0 -2 0 1 | 0 - - - - .',
  '4 - 5 7 8 7 | 5 - 4 2 4 5 | 4 5 7 9 - 8 | 7 - - - . 8',
  '9 8 7 5 - 4 | 2 1 4 2 - . | 1 - 2 4 2 1 | 0 - - - 1 2',
  '4 - - - . 5 | 7 - 4 5 - 2 | 1 2 4 5 4 2 | 1 - - - . -2',
  '0 1 2 4 - 5 | 4 - 5 7 5 4 | 2 1 2 0 -2 0 | 1 - - - - .',
  '2 - 4 5 7 5 | 4 - - 2 1 2 | 4 5 7 8 - 7 | 5 - - - . 4',
  '2 - 1 0 - 1 | 2 - 1 -2 0 1 | 0 - - - - . | . . . -2 - 0',
].join(' | ');
const bell = (b, t, hz, gain, kind = 'kalimba', len = 1.2) => b.struck(t, { kind, hz, gain, len });
const paper = (b, t, size, gain, hard = 0.4) => b.tap(t, { what: 'paper', size, hard, gain });
const wood = (b, t, size, gain, hard = 0.35) => b.tap(t, { what: 'wood', size, hard, gain });
const breeze = (b, t, from, to, len, gain, q = 0.7) => b.whoosh(t, { from, to, len, gain, q });
export const plan = {
  room: { size: 1.68, wet: 0.22 },
  places: { wicks: { what: 'fire', gain: 0.045 } },
  opens: { play: 'flare', wait: 0.32 },
  music: song({
    root: 'G4',
    mode: 'major',
    bar: 6,
    steps: 8,
    bpm: 106,
    chords: '0 4 5 2 | 3 5 4 0 | 3 5 0 4 | 5 2 4 0 | 2 5 3 4 | 0 3 5 4 | 5 2 0 3 | 5 4 0 0',
    parts: [
      {
        tune: air,
        pan: 0.13,
        play: (b, t, n) =>
          b.flute(t, {
            hz: n.hz,
            len: n.len - 0.024,
            slide: 0.073,
            from: n.step % 12 === 0 ? n.hz * 0.888 : 0,
            breath: 0.24,
            sway: 12,
            gain: 0.158 * n.loud,
          }),
      },
      {
        hand: '0 . 2 3 . 2 | 1 2 3 4 . 0 | 2 . 0 1 3 1 | 0 1 2 4 . .',
        near: 'A3',
        pan: -0.34,
        loose: 0.013,
        play: (b, t, n) => {
          b.pluck(t, { hz: n.hz, len: 1.15, bright: 0.5, gain: 0.15 * n.loud });
          if (n.step % 16 === 7)
            b.pluck(t + 0.082, { hz: n.hz, len: 0.76, bright: 0.59, gain: 0.091 * n.loud });
        },
      },
      {
        bass: 'x - - 4 - . | x - 2 4 - - | x - - 4 . 2 | x - - - - .',
        play: (b, t, n) => b.bass(t, { hz: n.hz, len: n.len * 1.15, cut: 335, gain: 0.18 * n.loud }),
      },
      {
        hold: 'x - - - - - | x - - . . .',
        near: 'A3',
        play: (b, t, n) =>
          n.notes.forEach((hz, i) => b.blown(t + 0.041 * i, { hz, len: n.len * 1.27, gain: 0.031 * n.loud })),
      },
      {
        hand: '3 . . . . 4 | 5 . 3 2 . . | 0 . . 3 1 . | . . 2 . 3 4',
        in: [1, 3, 4],
        near: 'B4',
        pan: 0.42,
        loose: 0.027,
        play: (b, t, n) => b.struck(t, { kind: 'glass', hz: n.hz, len: 1.1, gain: 0.059 * n.loud }),
      },
      {
        hits: 'X . o x . . | X . . x . o',
        pan: -0.11,
        play: (b, t, n) => b.drum(t, { kind: 'deep', hz: 139, gain: 0.171 * n.loud }),
      },
      {
        hits: '. . o . x o | . . o . . . | . o o . x . | . . o x . x',
        in: [0, 1, 2],
        pan: 0.25,
        loose: 0.018,
        play: (b, t, n) => b.tap(t, { what: 'wood', size: 1.5, gain: 0.118 * n.loud }),
      },
      {
        hits: 'X . . . . . | . . . . . . | . . . . . . | . . . . . .',
        in: [2, 3],
        play: (b, t, n) => b.struck(t, { kind: 'gong', hz: 197, len: 2.24, gain: 0.086 * n.loud }),
      },
    ],
  }),
  effects: {
    // a match is struck, and the wick takes the flame
    match(b, t) {
      breeze(b, t, 3800, 900, 0.42, 0.2, 0.5);
      for (let i = 0; i < 6; i++) paper(b, t + 0.03 * i, 0.5 + 0.1 * i, 0.09, 0.7);
      breeze(b, t + 0.9, 240, 620, 0.7, 0.12);
    },
    burn(b, t) {
      breeze(b, t, 300, 1500, 1.3, 0.15, 0.5);
      for (let i = 0; i < 9; i++) paper(b, t + 0.11 * i + 0.04 * (i % 3), 0.6 + 0.2 * (i % 4), 0.1, 0.6);
      [1, 9 / 8, 1.5].forEach((k, i) => bell(b, t + 0.7 + 0.16 * i, 392 * k, 0.11));
    },
    // the wheel begins to turn on its needle
    creak(b, t) {
      for (let i = 0; i < 7; i++) wood(b, t + 0.17 * i - 0.006 * i * i, 1.1 + 0.16 * (i % 3), 0.1);
      b.struck(t + 0.2, { kind: 'gong', len: 2.6, hz: 147, gain: 0.12 });
    },
    tear(b, t) {
      for (let i = 0; i < 6; i++) paper(b, t + 0.028 * i, 1.7 - 0.2 * i, 0.2, 0.7);
      breeze(b, t + 0.03, 2600, 500, 0.3, 0.16, 0.6);
      breeze(b, t + 0.2, 260, 190, 0.9, 0.1);
    },
    flare(b, t) {
      breeze(b, t, 180, 1240, 0.62, 0.26, 0.5);
      bell(b, t + 0.18, 587, 0.1);
      bell(b, t + 0.3, 880, 0.07);
    },
    // paper tiger, large shadow
    roar(b, t) {
      b.drum(t, { kind: 'deep', hz: 82, gain: 0.3 });
      breeze(b, t, 520, 110, 0.95, 0.28, 2.2);
      breeze(b, t + 0.06, 340, 90, 0.8, 0.2, 3);
      paper(b, t + 0.86, 2.4, 0.24);
      wood(b, t + 0.9, 2.4, 0.2);
    },
    feathers(b, t) {
      for (let i = 0; i < 9; i++) paper(b, t + 0.06 * i, 2.2 - 0.16 * i, 0.15);
      [1, 9 / 8, 5 / 4, 1.5, 5 / 3].forEach((k, i) => bell(b, t + 0.1 + 0.09 * i, 784 * k, 0.085, 'glass'));
    },
    bark(b, t) {
      for (const i of [0, 0.16]) {
        breeze(b, t + i, 900, 380, 0.09, 0.3, 4);
        wood(b, t + i, 1.2, 0.12);
      }
    },
    chirp(b, t) {
      bell(b, t, 988, 0.1, 'glass', 0.3);
      bell(b, t + 0.09, 1319, 0.1, 'glass', 0.4);
    },
    // one more goes up
    rise(b, t) {
      breeze(b, t, 160, 700, 1.2, 0.16);
      [1, 5 / 4, 1.5, 2].forEach((k, i) => bell(b, t + 0.12 * i, 392 * k, 0.1));
    },
    turn: (b, t) => (wood(b, t, 1.3, 0.14), paper(b, t + 0.05, 1.5, 0.14)),
    'fall-land': (b, t) => paper(b, t, 1.5, 0.16),
    'fall-pop'(b, t) {
      breeze(b, t, 240, 1500, 0.5, 0.2);
      [1, 5 / 4, 1.5, 2].forEach((k, i) => bell(b, t + 0.06 * i, 523 * k, 0.12));
    },
    'crowd-gate': (b, t) => (bell(b, t, 659, 0.1), bell(b, t + 0.07, 784, 0.09)),
    'crowd-pull': (b, t) => breeze(b, t, 180, 760, 0.7, 0.16, 2),
    'crowd-fling': (b, t) => (
      breeze(b, t, 1100, 200, 0.5, 0.18),
      b.drum(t, { kind: 'deep', hz: 130, gain: 0.2 })
    ),
    'rim-bounce': (b, t) => bell(b, t, 880, 0.045, 'glass', 0.5),
    'rim-shatter': (b, t) => (bell(b, t, 1318, 0.09, 'glass'), paper(b, t, 0.8, 0.12)),
    'rim-pop': (b, t) => [1, 1.25, 1.5].forEach((k, i) => bell(b, t + 0.05 * i, 1046 * k, 0.09, 'glass')),
    'grains-slide': (b, t) => b.brush(t, { hz: 3600, len: 0.5, gain: 0.12 }),
  },
  on: { app: 'turn' },
};
