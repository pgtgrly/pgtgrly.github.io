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
const sparks = (b, t, hz = 440) => {
  [1, 9 / 8, 5 / 4, 1.5].forEach((k, i) => {
    b.struck(t + 0.075 * i, { kind: 'kalimba', len: 1.1, hz: hz * k, gain: 0.135 - i * 0.016 });
    b.tap(t + 0.056 * i, { what: 'paper', size: 0.8 + 0.38 * i, gain: 0.15 });
  });
};
function wake(b, t) {
  b.struck(t, { kind: 'gong', len: 2.5, hz: 147, gain: 0.175 });
  b.whoosh(t, { from: 200, to: 1760, len: 0.68, gain: 0.23, q: 0.55 });
  sparks(b, t + 0.23, 587);
}
function leap(b, t) {
  b.drum(t, { kind: 'deep', hz: 145, gain: 0.28 });
  b.whoosh(t + 0.02, { from: 1240, to: 190, len: 0.54, q: 0.9, gain: 0.14 });
  b.tap(t + 0.68, { what: 'wood', size: 2.43, hard: 0.4, gain: 0.26 });
}
function rustle(b, t) {
  for (let i = 0; i < 5; i++)
    b.tap(t + 0.067 * i, { what: 'paper', size: 2.2 - i * 0.21, hard: 0.42, gain: 0.19 });
  b.struck(t + 0.13, { kind: 'glass', len: 1.3, hz: 782, gain: 0.105 });
}
export const plan = {
  room: { size: 1.68, wet: 0.22 },
  places: { wicks: { what: 'fire', gain: 0.045 } },
  opens: { play: 'awaken', wait: 0.32 },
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
    dragon: wake,
    barge: (b, t) => sparks(b, t, 392),
    tiger: leap,
    phoenix: rustle,
    lotus: (b, t) => sparks(b, t, 522),
    awaken: (b, t) => b.struck(t, { kind: 'bell', hz: 589, len: 2.1, gain: 0.11 }),
  },
  on: { app: 'phoenix', stop: 'awaken' },
};
