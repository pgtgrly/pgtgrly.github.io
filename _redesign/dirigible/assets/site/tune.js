/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// “Last light at the moorings”. A reed over ticking gears, joined above the clouds by distant bells.
import { song } from './sound/score.js';

const melody = [
  '. 2 4 - 5 4 2 . | 1 - - 2 3 . 4 3 | 2 0 - . 1 2 4 5 | 4 - - - . 2 3 4',
  '5 . 5 6 7 - 5 . | 4 2 - 1 2 . . 0 | 3 - 2 1 0 - 1 - | -1 - - . 0 . 1 .',
  '. 2 4 - 5 4 2 3 | 4 - 7 6 5 . 3 4 | 5 - - 3 4 3 2 . | 1 - . 3 2 . 1 .',
  '0 - 1 . 2 3 4 2 | 5 - 3 4 5 6 5 . | 4 2 - 3 1 - - . | 0 - - - . . . .',
].join(' | ');
export const plan = {
  room: { size: 2.7, wet: 0.21 },
  music: song({
    root: 'D3',
    mode: 'major',
    bar: 8,
    steps: 8,
    bpm: 78,
    swing: 0.048,
    chords: '0 1 0 -3 | -2 2 3 -3 | 0 4 -2 1 | 0 3 -3 0',
    parts: [
      {
        tune: melody,
        root: 'D4',
        pan: 0.1,
        loose: 0.014,
        play: (b, t, n) =>
          b.blown(t, {
            hz: n.hz,
            len: n.len * 0.83,
            cut: 1880,
            breath: 0.19,
            vibrato: 7,
            gain: 0.151 * n.loud,
          }),
      },
      {
        hand: '0 . 2 . 1 . 3 2 | 0 1 . 2 . 1 3 . | 0 . 2 . 3 1 0 . | 2 . . 1 . . 2 .',
        near: 'F#3',
        pan: -0.3,
        loose: 0.016,
        play: (b, t, n) => b.pluck(t, { hz: n.hz, len: 0.88, gain: 0.124 * n.loud, bright: 0.45 }),
      },
      {
        bass: 'x - . . 4 - - . | x - . x 4 - . . | x - 2 . 4 . 2 . | x - - . . 4 . 2',
        root: 'D2',
        play: (b, t, n) => b.bass(t, { hz: n.hz, len: n.len * 0.85, cut: 660, gain: 0.21 * n.loud }),
      },
      {
        hold: '. . x - . . x . | . . x . . x - .',
        near: 'B3',
        pan: 0.18,
        play: (b, t, n) =>
          n.notes.forEach((hz, i) =>
            b.keys(t + 0.012 * i, { hz, len: n.len * 1.7, gain: 0.066 * n.loud, bite: 0.4 }),
          ),
      },
      {
        hand: '. 2 . . 1 . . 3 | 4 . . . . 3 2 . | . 3 . 4 . . 3 . | 1 . . . 2 . . .',
        near: 'D4',
        in: [3, 4],
        pan: -0.41,
        play: (b, t, n) => b.struck(t, { kind: 'bell', hz: n.hz, len: 1.6, gain: 0.049 * n.loud }),
      },
      {
        hits: 'x . . o . . x . | o . . o . x o .',
        in: [0, 1, 2],
        pan: 0.24,
        play: (b, t, n) => b.tap(t, { what: 'wood', hard: 0.28, size: 1.74, gain: 0.11 * n.loud }),
      },
    ],
  }),
  effects: {
    engine: (b, t) => {
      b.tap(t, { what: 'metal', size: 1.25, gain: 0.18 });
      b.whoosh(t + 0.16, { from: 170, to: 1540, len: 1.46, gain: 0.21 });
      for (let i = 0; i < 8; i++)
        b.kick(t + 0.05 + i * (0.189 - 0.01 * i), { hz: 38 + 6 * i, len: 0.21, gain: 0.135, snap: 2.1 });
    },
    horn: (b, t) => {
      b.tap(t, { what: 'metal', gain: 0.092 });
      b.whoosh(t + 0.1, { from: 240, to: 870, len: 0.45, gain: 0.14 });
      b.horn(t + 0.12, { hz: 146.83, len: 0.76, attack: 0.084, bright: 3, gain: 0.21 });
      b.horn(t + 0.21, { hz: 220, len: 0.67, attack: 0.093, bright: 4, gain: 0.13 });
    },
    haul: (b, t) => {
      b.tap(t, { what: 'wood', size: 1.37, gain: 0.23 });
      for (let i = 0; i < 6; i++)
        b.tap(t + 0.05 + i * 0.077, { what: 'metal', size: 0.6 + 0.05 * i, gain: 0.067 });
      b.tap(t + 0.63, { what: 'wood', size: 1.6, gain: 0.33 });
    },
    post: (b, t) => {
      b.tap(t, { what: 'paper', size: 1.38, gain: 0.5 });
      b.whoosh(t + 0.12, { from: 360, to: 3740, len: 0.66, gain: 0.23 });
      b.tap(t + 0.87, { what: 'stone', size: 1.1, gain: 0.18 });
    },
    light: (b, t) =>
      [440, 587.33, 659.26, 880].forEach((hz, i) =>
        b.struck(t + i * 0.54, { kind: 'glass', hz, len: 2.1, gain: 0.136 - 0.012 * i }),
      ),
    // The case closes differently around steel, a spinning gyro or a jar.
    latch: (b, t) => {
      b.tap(t, { what: 'metal', size: 1.32, gain: 0.097 });
      b.tap(t + 0.064, { what: 'wood', size: 1.39, gain: 0.133 });
    },
    gyro: (b, t) => {
      b.whoosh(t, { from: 575, to: 2108, len: 0.19, q: 2.43, gain: 0.082 });
      b.struck(t + 0.078, { kind: 'glass', hz: 739.99, len: 0.372, gain: 0.079 });
    },
    ballast: (b, t) => {
      b.tap(t, { what: 'wood', size: 2.1, gain: 0.108 });
      b.drip(t + 0.029, { hz: 293.66, len: 0.159, gain: 0.142 });
    },
    turn: (b, t) => {
      b.tap(t, { what: 'wood', size: 0.94, gain: 0.156 });
      b.tap(t + 0.044, { what: 'metal', size: 0.75, gain: 0.051 });
    },
    lift: (b, t) => b.whoosh(t, { from: 265, to: 832, len: 0.76, gain: 0.07 }),
  },
  on: { stop: 'lift' },
};
