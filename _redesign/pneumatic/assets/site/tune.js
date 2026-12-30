/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// A clipped trumpet line lopes down the stairs of the house, with an electric piano off the beat and the click of valves. Each
// letter of the name has a note of its own, which is heard wherever it goes: from the horns, on its board, on its roof.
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

const STAIRS = [0, 2, 3, 5, 7, 9, 10]; // the steps of the scale, in half notes
const NAME = [0, 2, 4, 5, 4, 7, 3, 4, 2, 0]; // letter by letter
const note = (o, from = 329.63) => {
  const step = NAME[(o.letter ?? 0) % NAME.length];
  return from * 2 ** ((STAIRS[step % 7] + 12 * Math.floor(step / 7)) / 12);
};

// the bellows and the pump let go of their air
function hiss(b, t, { gain }) {
  b.whoosh(t, { from: 2400, to: 520, len: 0.34, gain: 0.34 * gain, q: 1.4 });
  b.tap(t + 0.02, { what: 'cloth', size: 1.6, gain: 0.2 * gain });
}
function toot(b, t, o) {
  const hz = note(o, 164.81 * (1 + (o.horn ?? 0) * 0.5));
  b.horn(t, { hz, len: 0.24, attack: 0.03, release: 0.16, bright: 4.2, gain: 0.13 * o.gain });
  b.blown(t + 0.02, { hz: hz * 2, len: 0.16, attack: 0.04, breath: 0.5, gain: 0.05 * o.gain });
}
// off the board, and into the bell
function pop(b, t, o) {
  b.drip(t, { hz: note(o) * 0.8, gain: 0.22 * o.gain, len: 0.09 });
  b.tap(t, { what: 'metal', size: 1.3, gain: 0.05 * o.gain });
}
function gulp(b, t, o) {
  b.whoosh(t, { from: 1500, to: 210, len: 0.24, gain: 0.32 * o.gain, q: 2.2 });
  b.drip(t + 0.13, { hz: 170, gain: 0.3 * o.gain, len: 0.13 });
}
function land(b, t, o) {
  b.struck(t, { kind: 'bell', hz: note(o, 659.26), len: 0.9, gain: 0.13 * o.gain });
  b.tap(t, { what: 'plastic', size: 1.7, gain: 0.12 * o.gain });
}
function poke(b, t, o) {
  b.drip(t, { hz: note(o) * 0.5, gain: 0.32 * o.gain, len: 0.16 });
}
// a squeak while it is held shut, and then all at once
function pinch(b, t, { gain }) {
  b.blown(t, { hz: 1244.5, len: 0.2, attack: 0.06, breath: 0.9, gain: 0.07 * gain });
  b.tap(t, { what: 'metal', size: 2.2, gain: 0.1 * gain });
}
function burst(b, t, { gain }) {
  b.boom(t, { hz: 58, len: 0.6, gain: 0.3 * gain });
  b.whoosh(t, { from: 300, to: 3200, len: 0.5, gain: 0.36 * gain, q: 1 });
  [0, 1, 2, 3, 4].forEach((i) =>
    b.tap(t + 0.05 + i * 0.045, { what: 'metal', size: 2 - i * 0.2, gain: 0.07 * gain }),
  );
}
function strain(b, t, { gain }) {
  b.tap(t, { what: 'metal', size: 3.1, hard: 0.2, gain: 0.09 * gain });
  b.brush(t + 0.03, { hz: 620, len: 0.28, gain: 0.07 * gain });
}
function machine(b, t, { gain, event }) {
  if (event === 'shatter') b.tap(t, { what: 'glass', gain: 0.12 * Math.min(1.5, gain) });
  else if (event === 'fling' || event === 'gate')
    b.whoosh(t, { from: 700, to: 1900, len: 0.18, gain: 0.16 * Math.min(1.5, gain) });
  else b.drip(t, { hz: 520 + 90 * b.dice(), gain: 0.14 * Math.min(1.6, gain), len: 0.08 });
}
// a card comes out of the pipe, and is signed
function spit(b, t, { gain }) {
  b.whoosh(t, { from: 480, to: 2100, len: 0.2, gain: 0.24 * gain });
  b.tap(t + 0.17, { what: 'paper', gain: 0.2 * gain });
}
function nib(b, t, { gain }) {
  for (const [dt, hz] of [
    [0, 2860],
    [0.17, 1970],
    [0.31, 3640],
    [0.47, 2100],
  ])
    b.brush(t + dt, { hz, len: 0.15, gain: 0.1 * gain });
}
function blast(b, t, o) {
  b.horn(t, { hz: note(o, 164.81), len: 0.3, attack: 0.02, release: 0.2, bright: 5, gain: 0.17 * o.gain });
  b.whoosh(t, { from: 260, to: 2600, len: 0.42, gain: 0.3 * o.gain, q: 1 });
}
function light(b, t, o) {
  b.tap(t, { what: 'metal', size: 0.9, gain: 0.05 * o.gain });
  b.struck(t + 0.02, { kind: 'bell', hz: note(o, 659.26), len: 1.6, gain: 0.16 * o.gain });
}
function gust(b, t, { gain }) {
  b.whoosh(t, { from: 380, to: 1500, len: 1.2, gain: 0.26 * gain, q: 0.8 });
  NAME.forEach((_, i) => b.struck(t + 0.1 + i * 0.085, { kind: 'bell', hz: note({ letter: i }, 659.26), len: 1.2, gain: 0.07 * gain })); // prettier-ignore
}
function wings(b, t, { gain }) {
  b.whoosh(t, { len: 0.7, from: 516, to: 1500, gain: 0.24 * gain, q: 0.9 });
  for (const dt of [0, 0.13, 0.27, 0.42]) b.tap(t + dt, { what: 'cloth', gain: 0.16 * gain });
}
function flap(b, t, { gain }) {
  b.tap(t, { what: 'metal', size: 1.5, gain: 0.09 * gain });
  b.tap(t + 0.08, { what: 'wood', size: 1.2, gain: 0.2 * gain });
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
  effects: { hiss, toot, pop, gulp, land, poke, pinch, burst, strain, machine, spit, nib, blast, light, gust, wings, flap }, // prettier-ignore
  on: { app: 'flap' },
};
