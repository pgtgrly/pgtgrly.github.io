/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The projectionist's rag, for the piano below the cloth and one clarinet in the pit. The last eight bars take the road home.
// And everything that a visitor can set off: the engine, the burning film, the hats, the scissors.
import { song } from './sound/score.js';

const changes = `
    0 0 1+ 4 | 0 5 1 4 | 0 0 3 3 | 0 1+ 4 0 |
    3 3 0 0 | 2+ 5 1+ 4 | 0 0 3 3 | 1+ 4 0 0 `;
const tune = `
    . 4 7 6 - 4 2 4 | 7 - 9 8 - 7 6 5 | 5 - 3# 5 8 - 5 3# | 4 - - . . 2 3 4 |
    4 2 4 7 - 9 7 6 | 5 - 2 4 5 - 4 2 | 1 3 5 8 - 5 4 3 | 4 . 4 - 6 - . 4 |
    . 4 7 6 - 4 2 4 | 7 . 9 8 - 7 6 4 | 5 - 7 9 10 - 9 8 | 7 5 3 5 - 7 5 3 |
    2 4 6 7 - 6 7 9 | 8 - 5 3# - 1 3# 5 | 4 . 6 8 - 7 6 4 | 7 - 7 . 7 - . 2 |
    3 - - 5 7 - 8 9 | 10 . 8 10 8 - 7 5 | 4 - . 6 7 - . 4 | 2 . 4 - 0 . 2 4 |
    6 - 8 11 9# - 6 4# | 5 7 9 12 - 11 9 7 | 8 - . 8 5 - 3# 1 | 4 - 3 2 1 . 4 6 |
    7 . 9 7 - 9 8 7 | 4 2 0 2 4 . 5 6 | 7 5 7 10 - 9 8 7 | 5 - 3 5 7 - 5 3 |
    3# - 5 8 - 5 3# 1 | 4 6 8 11 - 10 8 6 | 7 - 9 . 7 - 4 2 | 0 - - . 7 . . .`;

function upright(b, t, n) {
  const drive = n.mood === 2 || n.mood === 4;
  const accent = n.step % 4 === 3 || n.len > 0.31;
  b.keys(t, {
    hz: n.hz,
    len: n.len + (accent ? 0.36 : 0.24),
    gain: n.loud * (accent ? 0.218 : 0.162),
    ratio: 2,
    bite: drive ? 1.42 : 1.02,
  });
  if (drive || accent)
    b.struck(t + 0.004, { hz: n.hz * 1.99, kind: 'marimba', gain: 0.067 * n.loud, len: 0.33 });
  if (n.mood === 1 || n.mood === 3)
    b.blown(t + 0.014, {
      hz: n.hz * 0.5,
      len: n.len * 0.93,
      gain: 0.082 * n.loud,
      attack: 0.033,
      release: 0.087,
      breath: 0.06,
      vibrato: 4.45,
    });
}
function left(b, t, n) {
  n.notes.forEach((hz, i) =>
    b.keys(t + i * 0.007, { hz, len: 0.265, gain: n.loud * 0.09, bite: 1.17, ratio: 2.02 }),
  );
}
function stride(b, t, n) {
  b.bass(t, { hz: n.hz, len: 0.233, gain: 0.31 * n.loud, cut: 388 });
  b.keys(t, { hz: n.hz * 2, len: 0.385, gain: 0.113 * n.loud, bite: 0.96 });
}
function clarinet(b, t, n) {
  b.blown(t, {
    hz: n.hz,
    len: n.len * 0.89,
    gain: 0.117 * n.loud,
    attack: 0.04,
    release: 0.127,
    breath: 0.11,
    vibrato: 5.18,
  });
}

// the engine comes out of the cloth: linen tears, the whistle blows, and thirteen metres of iron go over
function train(b, t) {
  for (let i = 0; i < 9; i++)
    b.tap(t + 0.028 * i, { what: 'cloth', size: 0.7 + 0.12 * i, gain: 0.26 - 0.016 * i, hard: 0.9 });
  b.whoosh(t, { from: 900, to: 2600, len: 0.34, gain: 0.16, q: 0.7 });
  for (const hz of [349.23, 440, 523.25]) {
    b.horn(t + 0.16, { hz, len: 0.16, gain: 0.085, bright: 4.3, attack: 0.024, release: 0.065 });
    b.horn(t + 0.42, { hz: hz * 0.97, len: 0.62, gain: 0.09, bright: 4, attack: 0.024, release: 0.26 });
  }
  b.whoosh(t + 0.1, { from: 84, to: 320, len: 1.1, gain: 0.26, q: 1.6 });
  b.whoosh(t + 1.1, { from: 320, to: 70, len: 1.0, gain: 0.22, q: 1.4 });
  for (let i = 0; i < 9; i++) {
    b.tap(t + 0.3 + 0.17 * i, { what: 'metal', size: 2.3, gain: 0.11 });
    b.brush(t + 0.34 + 0.17 * i, { hz: 1500, len: 0.12, gain: 0.12 });
  }
}
// the film sticks before the hot lamp, and a hole eats its way through it
function burn(b, t) {
  for (let i = 0; i < 5; i++)
    b.tap(t + 0.05 * i, { what: 'paper', size: 0.9, gain: 0.16 - 0.02 * i, hard: 0.8 });
  b.whoosh(t + 0.12, { from: 300, to: 1700, len: 0.9, gain: 0.09, q: 0.5 });
  for (let i = 0; i < 14; i++)
    b.tap(t + 0.24 + 0.07 * i + 0.021 * ((i * 5) % 3), {
      what: i % 2 ? 'paper' : 'wood',
      size: 0.5 + 0.09 * (i % 4),
      gain: 0.07,
    });
}
function hat(b, t) {
  b.whoosh(t, { from: 420, to: 1500, len: 0.3, gain: 0.12 });
  b.tap(t + 0.82, { what: 'cloth', size: 1.1, gain: 0.2 });
}
function snip(b, t) {
  b.tap(t, { what: 'metal', size: 0.72, gain: 0.17, hard: 0.9 });
  b.tap(t + 0.09, { what: 'metal', size: 0.62, gain: 0.2, hard: 0.95 });
  b.whoosh(t + 0.12, { from: 1500, to: 420, len: 0.42, gain: 0.08 });
  for (let i = 0; i < 4; i++) b.tap(t + 0.4 + 0.06 * i, { what: 'paper', size: 0.8, gain: 0.1 - 0.02 * i });
}
// the projector trips over its own film, and runs again
function stick(b, t) {
  b.tap(t, { what: 'metal', size: 1.18, gain: 0.2 });
  for (let i = 0; i < 7; i++)
    b.tap(t + 0.05 * i, { what: 'paper', hard: 0.8, gain: 0.17 - i * 0.012, size: 0.9 });
  b.whoosh(t + 0.1, { from: 700, to: 190, len: 0.5, gain: 0.1 });
  for (let i = 0; i < 9; i++) b.tap(t + 0.9 + 0.12 * i - 0.004 * i * i, { what: i % 2 ? 'wood' : 'metal', size: 0.95, gain: 0.08 }); // prettier-ignore
}
function clack(b, t) {
  b.tap(t + 0.02, { what: 'wood', size: 1.27, gain: 0.3, hard: 0.9 });
  b.tap(t + 0.04, { what: 'wood', size: 0.82, gain: 0.22, hard: 0.68 });
}
// two hundred people get up
function cheer(b, t) {
  for (const [i, hz] of [261.63, 392, 523.25].entries())
    b.horn(t + i * 0.09, {
      hz,
      len: i === 2 ? 0.5 : 0.09,
      gain: 0.12,
      bright: 3.4,
      attack: 0.02,
      release: 0.2,
    });
  for (let i = 0; i < 9; i++) b.clap(t + 0.16 + 0.19 * i, { hands: 8, gain: 0.13 - 0.009 * i, loose: 0.06 });
  b.whoosh(t + 0.1, { from: 300, to: 900, len: 0.8, gain: 0.1, q: 0.5 });
}
function star(b, t) {
  b.tap(t, { what: 'paper', gain: 0.17, size: 0.72 });
  for (const [i, hz] of [523.25, 659.26, 783.99].entries())
    b.struck(t + 0.042 * i, { hz, kind: 'musicbox', gain: 0.128, len: 0.62 });
}

export const plan = {
  room: { size: 1.89, wet: 0.165 },
  music: song({
    root: 'F4',
    mode: 'major',
    bpm: 116,
    steps: 8,
    bar: 8,
    swing: 0.086,
    chords: changes,
    parts: [
      { tune, pan: 0.13, play: upright },
      { hold: '. . x . . . X . | . . o . . x . o', near: 'F3', pan: -0.21, loose: 0.012, play: left },
      { bass: 'x . . . 4 . . . | x . . . 4 . 2 .', root: 'F2', play: stride },
      {
        hand: '. . . . 2 - 3 2 | . 1 2 - 1 . 0 . | 0 - . 1 2 - . . | . 0 1 2 1 - . .',
        near: 'C4',
        pan: 0.28,
        play: clarinet,
        in: [0, 2, 4],
      },
      {
        hits: 'o . . . x . . . | o . . . o . . o',
        pan: -0.23,
        in: [0, 2, 3, 4],
        play: (b, t, n) => b.brush(t, { len: 0.25, hz: 2810, gain: 0.086 * n.loud }),
      },
      {
        hits: '. x . . o . . o | . o . o . x . .',
        pan: -0.39,
        in: [1, 2, 4],
        play: (b, t, n) => b.tap(t, { what: 'wood', size: 1.19, gain: 0.094 * n.loud }),
      },
    ],
  }),
  effects: { train, burn, hat, snip, stick, clack, cheer, star },
  on: { app: 'star' },
};
