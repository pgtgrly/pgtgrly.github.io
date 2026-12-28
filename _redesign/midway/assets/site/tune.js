/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The merry-go-round is in three. Low brass takes the downbeat,
// the shutters give two short chords and a pair of pipes trade tunes.
import { song } from './sound/score.js';

const pipes = `
  2 4 7 - 6 4 | 3 - 5 7 10 - | 9 7 5 - 4 3 | 4 - - . 1 2 |
  3 5 8 - 7 5 | 6 - 4 3 2 1 | 2 - 7 - 4 2 | 1 - - . 4 6 |
  7 - 9 7 4 - | 3 2 3 - 5 7 | 9 - 7 5 6 7 | 9 - - . 7 6 |
  5 6 7 5 3 - | 1 2 3 4 5 6 | 7 - 9 - 4 6 | 7 - - . 5 4 |
  5 - 2 - 0 - | 1 2 3 1 - 3 | 4 5 6 - 4# 2 | 5 - - . 4 5 |
  3 - 0 - - 1 | 2 - 4 7 6 - | 5 4 3 2 1 - | 6 - 4 - 1 - |
  2 4 7 - 6 4 | 8 - 10 - 5 8 | 9 7 5 4 3 - | 4 - - . 1 2 |
  3 5 8 - 7 5 | 6 - 4 1 5 6 | 7 9 11 9 7 4 | 7 - - - . .`;
const harmony = `
  0 3 5 4 | 1 4 0 4 | 0 3 5 2 | 3 4 0 0 |
  5 1 2+ 5 | 3 0 1 4 | 0 3 5 4 | 1 4 0 0`;

function lead(band, at, n) {
  const soft = n.mood === 3 || n.mood === 4;
  const open = n.len * 0.81;
  band.blown(at, {
    hz: n.hz,
    len: open,
    gain: (soft ? 0.104 : 0.139) * n.loud,
    attack: 0.034,
    release: 0.081,
    breath: 0.12,
    vibrato: 7,
  });
  if (!soft)
    band.blown(at + 0.012, {
      hz: n.hz * 1.995,
      len: open * 0.96,
      gain: 0.029,
      attack: 0.019,
      release: 0.068,
      breath: 0.06,
      vibrato: 4,
    });
}
function shutters(band, at, n) {
  n.notes.forEach((hz, i) =>
    band.horn(at + i * 0.004, {
      hz,
      len: 0.136,
      attack: 0.029,
      release: 0.115,
      bright: 3.7,
      gain: n.loud * (n.mood === 1 ? 0.049 : 0.036),
    }),
  );
}
function answer(band, at, n) {
  band.struck(at, { kind: 'musicbox', hz: n.hz, len: 0.79, gain: 0.128 * n.loud });
}

export const plan = {
  room: { size: 1.5, wet: 0.177 },
  music: song({
    root: 'Bb4',
    mode: 'major',
    bpm: 104,
    steps: 8,
    bar: 6,
    chords: harmony,
    swing: 0.033,
    parts: [
      { tune: pipes, play: lead },
      { hold: '. . x . o .', near: 'Bb3', pan: -0.23, play: shutters },
      {
        bass: 'x - . . 4 . | x - . . . .',
        root: 'Bb1',
        play: (band, at, n) => band.bass(at, { hz: n.hz, len: n.len * 0.96, gain: 0.216 * n.loud, cut: 410 }),
      },
      {
        hand: '0 - . . 1 2 | 3 - . . . . | . . 3 2 . 1 | 2 . 3 . 0 .',
        near: 'Bb5',
        pan: 0.31,
        play: answer,
        in: [1, 2, 4],
      },
      {
        hits: 'o . . . x . | . . o x . o',
        pan: -0.28,
        in: [0, 2, 3],
        play: (band, at, n) => band.tap(at, { what: 'wood', size: 1.2, gain: 0.08 * n.loud }),
      },
      {
        hits: 'x . . . . . | o . . . o .',
        play: (band, at, n) => band.kick(at, { hz: 91, gain: 0.16 * n.loud, len: 0.16 }),
      },
    ],
  }),
  effects: {
    canter: (b, t) =>
      [0, 0.073, 0.192, 0.306].forEach((dt, i) =>
        b.tap(t + dt, { what: 'wood', gain: 0.24 - i * 0.024, size: i % 2 ? 0.89 : 1.32 }),
      ),
    cuckoo: (b, t) => {
      b.blown(t, { hz: 698.46, len: 0.118, attack: 0.016, gain: 0.21, breath: 0.32 });
      b.blown(t + 0.162, { hz: 587.33, len: 0.24, attack: 0.019, gain: 0.18, breath: 0.21 });
    },
    fanfare: (b, t) =>
      [349.23, 466.16, 587.33, 698.46].forEach((hz, i) =>
        b.struck(t + i * 0.071, { kind: 'marimba', hz, len: 0.65, gain: 0.22 }),
      ),
    punch: (b, t) => {
      b.tap(t, { what: 'metal', gain: 0.152, size: 1.43 });
      b.brush(t + 0.12, { len: 0.35, hz: 2180, gain: 0.224 });
      b.tap(t + 0.47, { what: 'paper', gain: 0.32 });
      b.tap(t + 0.54, { what: 'wood', gain: 0.195, size: 0.74 });
    },
    ride: (b, t) =>
      [0, 0.22].forEach((dt, i) =>
        b.struck(t + dt, { hz: i ? 932.33 : 698.46, len: 1.32, gain: 0.186, kind: 'bell' }),
      ),
    bulbs: (b, t) =>
      [466.16, 698.46, 932.33].forEach((hz, i) =>
        b.struck(t + i * 0.035, { kind: 'glass', hz, len: 0.44, gain: 0.108 }),
      ),
  },
  on: { app: 'bulbs' },
};
