/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Still water. A clear pipe rises a fourth above the lake, answered
// by slower waves of strings and the high, inharmonic ping of ice.
import { song } from './sound/score.js';

const air = `
  . . 0 2 - 3 | 4 - - - 2 1 | 2 - 4 5 4 - | 1 - - 0 - . |
  2 - 3 4 - 6 | 8 - 6 4 - . | 5 4 2 1 - 2 | 0 - - - - . |
  . 4 - 6 - 9 | 7 - - 4 - - | 6 - 8 9 - 8 | 6 - 4 3 - . |
  . 2 4 8 6 - | 4 - 3 4 - 2 | 1 - - - 2 3 | 4 - - - . . |
  . 0 2 3 4 - | 6 - - 5 4 2 | 4 - 2 1 0 - | 2 - - 1 - . |
  4 - 5 7 - 9 | 8 6 - 4 3 - | 4 - 2 1 - 2 | 0 - - - - .`;
const changes = `
  0 1 5 4 | 2 4 1 0 |
  2 5 6 1 | 2 0 1 4 |
  0 2 4 1 | 5 4 1 0`;

function pipe(b, t, n) {
  b.blown(t, {
    hz: n.hz,
    len: n.len * 0.87,
    attack: 0.121,
    release: 0.31,
    gain: 0.129 * n.loud,
    breath: 0.17,
    vibrato: 9,
    cut: 1660,
  });
  if (n.len > 1.02)
    b.struck(t + 0.52, { kind: 'glass', hz: n.hz * 2, attack: 0.021, len: 1.25, gain: 0.046 * n.loud });
}
function swell(b, t, n) {
  for (const hz of n.notes)
    b.pad(t, {
      hz,
      len: n.len - 0.31,
      attack: 0.77,
      release: 1.06,
      gain: 0.018 * n.loud,
      shape: 'triangle',
      cut: 674,
      open: 1.38,
      spread: 4.2,
    });
}
function lake(b, t, n) {
  b.keys(t, { hz: n.hz, gain: n.loud * 0.063, bite: 0.68, ratio: 2, len: 1.83 });
}
function depth(b, t, n) {
  b.bass(t, { hz: n.hz, gain: n.loud * 0.117, cut: 328, len: n.len + 0.49 });
}
function ice(b, t, n) {
  b.struck(t, { hz: n.hz, kind: 'glass', attack: 0.046, len: 1.74, gain: n.loud * 0.061 });
}

function winter(b, t) {
  b.whoosh(t, { from: 277, to: 3288, len: 1.28, gain: 0.31, q: 0.74 });
  for (const [j, hz] of [293.66, 440, 554.37, 659.25, 880, 1174.66].entries()) {
    b.struck(t + j * 0.113, { hz, kind: 'glass', len: 2.42, gain: 0.152 - 0.009 * j });
  }
}
function echo(b, t) {
  b.blown(t, {
    hz: 392,
    from: 163,
    len: 0.78,
    attack: 0.264,
    release: 0.38,
    gain: 0.166,
    breath: 0.31,
    vibrato: 29,
  });
  b.blown(t + 0.79, {
    hz: 197,
    from: 388,
    len: 1.03,
    attack: 0.187,
    release: 0.48,
    gain: 0.17,
    breath: 0.19,
    vibrato: 23,
  });
  b.whoosh(t + 0.57, { from: 2014, to: 266, len: 0.98, gain: 0.34, q: 0.72 });
  for (let i = 0; i < 7; i++)
    b.drip(t + 0.55 + i * 0.071, { hz: 542 + 52 * ((7 * i) % 5), gain: 0.09, len: 0.133 });
}
function polar(b, t) {
  b.struck(t, { hz: 659.25, kind: 'glass', len: 1.35, gain: 0.173 });
  b.struck(t + 0.117, { hz: 880, kind: 'musicbox', len: 1.47, gain: 0.152 });
  b.drip(t + 0.223, { hz: 1174.66, gain: 0.13, len: 0.16 });
}
function page(b, t) {
  b.tap(t, { what: 'paper', gain: 0.31 });
  b.brush(t + 0.054, { hz: 1906, len: 0.44, gain: 0.26 });
  b.tap(t + 0.39, { what: 'paper', size: 1.23, gain: 0.43 });
}
function horn(b, t) {
  for (const hz of [110, 164.81]) {
    b.horn(t, { hz, attack: 0.23, release: 0.52, len: 1.04, bright: 3.41, gain: 0.135 });
    b.horn(t + 1.11, { hz, attack: 0.19, release: 0.84, len: 0.65, bright: 2.81, gain: 0.067 });
  }
}
export const plan = {
  room: { size: 3.42, wet: 0.27 },
  music: song({
    root: 'D4',
    mode: 'lydian',
    steps: 8,
    bar: 6,
    bpm: 69,
    chords: changes,
    parts: [
      { tune: air, play: pipe },
      { hold: 'x - - - - -', near: 'D4', size: 4, pan: -0.14, play: swell },
      { hand: '0 . 2 3 . 1 | 2 . . 1 2 3 | 2 0 . 1 . .', near: 'F4', pan: 0.27, play: lake },
      { bass: 'x - - - - - | x - - 4 - .', root: 'D2', play: depth },
      {
        hand: '. . . 0 . 1 | 3 . . . 2 . | . 1 . . 0 . | . . . 1 . .',
        near: 'E5',
        pan: -0.31,
        play: ice,
        in: [0, 2, 4],
      },
      {
        hits: 'o . . . . . | . . . o . .',
        in: [1, 3],
        pan: 0.16,
        play: (b, t, n) => b.brush(t, { hz: 1290, len: 1.9, gain: 0.124 * n.loud }),
      },
    ],
  }),
  effects: { winter, echo, polar, page, horn },
  on: { app: 'polar' },
};
