/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Express service. A clipped trumpet line lopes past the counter,
// with off-beat electric piano and the metallic click of valves.
import { song } from './sound/score.js';

const brass = `
  . 2 4 7 - 6 4 . | 3 - . 1 3 5 - 4 | 2 - 0 2 5 4 3 - | 1 - - . 3 - 4# 5 |
  . 7 9 - . 7 5 4 | 3 1 - . 3 4 5 7 | 6 - 4 1 4 - 3 1 | 2 - - - . . 0 1 |
  2 4 - 7 . 9 7 4 | 3 - . 5 3 1 - 0 | 2 4 . 3 2 - - . | 5 4 3 1 4 - . . |
  . 7 9 - 7 4 - 5 | 6 8 - 6 . 3 4 5 | 4 2 - . 2 4 3 1 | 0 - - - . 0 2 4 |
  7 - - 9 7 4 5 4 | 6 - . 4 2 4 - . | . 3 5 8 - 7 5 . | 6 - - . 4# - 5 6 |
  7 5 - 3 7 5 - 3 | . 4 6 4 2 4 - . | . 0 2 - 0 5 4 2 | 4 - 3 1 - . 0 1 |
  2 - . 4 . 7 6 4 | 3 - . 1 3 5 - 4 | 2 0 2 - . 4 5 7 | 6 - 4 1 3 - 4# 5 |
  . 7 9 - 7 10 - 9 | 8 6 - 8 5 - . 3 | 4 2 - 4 1 3 - 1 | 0 - - - . . . .`;
const harmony = `
  0 1 5 4 | 3 1 4 0 | 0 1 5 4 | 0 1 4 0 |
  5 2 1 4 | 3 2 5 4 | 0 1 5 4 | 3 1 4 0`;

function call(b, when, n) {
  const len = n.len * 0.75,
    hit = n.mood === 1 ? 0.124 : 0.094;
  b.horn(when, { hz: n.hz, len, gain: hit * n.loud, attack: 0.033, release: 0.089, bright: 4.86 });
  if (n.mood === 2 || n.mood === 4)
    b.struck(when + 0.006, { kind: 'bell', hz: n.hz * 2, len: 0.49, gain: 0.053 * n.loud });
}
function answer(b, when, n) {
  n.notes.forEach((hz, i) =>
    b.keys(when + i * 0.004, { hz, gain: 0.084 * n.loud, bite: 0.89, len: 0.62, ratio: 2 }),
  );
}
function whistle(b, when, n) {
  b.blown(when, {
    hz: n.hz,
    len: minLen(n.len),
    attack: 0.051,
    release: 0.085,
    breath: 0.21,
    gain: 0.075 * n.loud,
  });
}
const minLen = (len) => Math.max(0.11, len * 0.7);

function hiss(b, t) {
  b.tap(t, { what: 'metal', size: 1.83, gain: 0.25 });
  b.whoosh(t + 0.055, { from: 2010, to: 193, len: 0.33, gain: 0.38, q: 2 });
  b.tap(t + 0.382, { what: 'paper', gain: 0.31 });
  b.tap(t + 0.412, { what: 'wood', size: 0.86, gain: 0.27 });
}
function duet(b, t) {
  for (const [dt, hz] of [
    [0, 329.63],
    [0.13, 493.88],
    [0.36, 392],
  ]) {
    b.horn(t + dt, { hz, len: 0.26, attack: 0.035, release: 0.19, bright: 4, gain: 0.121 });
    b.blown(t + dt + 0.04, { hz: hz * 2, len: 0.18, attack: 0.045, breath: 0.42, gain: 0.066 });
  }
}
function stamp(b, t) {
  b.tap(t, { what: 'paper', gain: 0.42 });
  b.tap(t + 0.091, { what: 'wood', size: 1.35, gain: 0.31 });
  b.tap(t + 0.097, { what: 'metal', size: 1.49, gain: 0.14 });
}
function nib(b, t) {
  b.tap(t, { what: 'paper', size: 1.25, gain: 0.31 });
  for (const [dt, hz] of [
    [0.06, 2860],
    [0.31, 1971],
    [0.48, 3640],
    [0.77, 2102],
  ]) {
    b.brush(t + dt, { hz, len: 0.19, gain: 0.165 });
    b.drip(t + dt, { hz: hz * 0.21, len: 0.059, gain: 0.067 });
  }
}
function wings(b, t) {
  b.whoosh(t, { len: 0.76, from: 516, to: 1840, gain: 0.32, q: 0.91 });
  for (const dt of [0, 0.1, 0.22, 0.37, 0.54]) b.tap(t + dt, { what: 'paper', gain: 0.24 });
  b.struck(t + 0.48, { kind: 'bell', hz: 659.26, len: 1.47, gain: 0.186 });
}
export const plan = {
  room: { size: 1.84, wet: 0.139 },
  music: song({
    root: 'E4',
    mode: 'dorian',
    bpm: 129,
    steps: 8,
    bar: 8,
    swing: 0.152,
    chords: harmony,
    parts: [
      { tune: brass, play: call },
      { hold: '. x . . o . . x | . . . x . x . .', near: 'C4', size: 4, pan: -0.21, play: answer },
      { hand: '0 - . 2 3 1 . 2 | . 1 2 3 2 - 0 .', near: 'E5', pan: 0.24, play: whistle, in: [1, 3, 4] },
      {
        bass: 'x - 2 3 4 - 3 2 | x - 4 3 2 - 1 -',
        root: 'E2',
        play: (b, t, n) => b.bass(t, { hz: n.hz, len: 0.23, gain: 0.184 * n.loud, cut: 405 }),
      },
      {
        hits: 'x . . . o . . x | x . . o . . x .',
        play: (b, t, n) => b.kick(t, { hz: 60, len: 0.184, gain: 0.168 * n.loud }),
      },
      {
        hits: '. . x . . o x . | . . x . . . x o',
        pan: -0.13,
        in: [0, 1, 2],
        play: (b, t, n) => b.brush(t, { len: 0.16, hz: 4400, gain: 0.11 * n.loud }),
      },
      {
        hits: 'o o x o o x o x | o x . o o x . .',
        pan: 0.19,
        play: (b, t, n) => b.tap(t, { what: 'metal', size: 1.88, hard: 0.34, gain: 0.059 * n.loud }),
      },
    ],
  }),
  effects: { hiss, duet, stamp, nib, wings },
  on: { app: 'stamp' },
};
