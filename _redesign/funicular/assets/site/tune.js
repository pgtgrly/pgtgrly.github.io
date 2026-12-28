/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// "Post for the Other Side". A pair of five-note calls across a valley.
// The bass steps in sixes to the wheels. At the top the bell takes over.
import { song } from './sound/score.js';

const ridge = [
  '0 - 2 4 - 2 | 5 - 4 2 - . | 3 - 2 1 - 0 | -1 - - . . -3',
  '0 - 2 4 - 7 | 6 - 4 3 - 1 | 0 - - 2 - - | 1 - - . . .',
  '2 - 4 7 - 4 | 5 - 7 8 - 9 | 7 - 5 4 - 2 | 1 - 2 3 - .',
  '3 - - 5 - 3 | 2 - 0 -1 - 1 | 0 - - - - . | . . . . . .',
  '3 - 5 7 - 8 | 9 - 7 5 - 2 | 3 - - 1 - 3 | 4 - - - . .',
  '2 - 4 5 - 3 | 2 - - 0 - . | -1 - 1 3 - 5 | 4 - - 1 - .',
  '0 - 2 4 - 2 | 7 - 4 2 - 0 | 1 - 3 5 - 3 | 2 - - 4 - .',
  '5 - 3 2 - 0 | -1 - 1 4 - 1 | 0 - - - - . | . . . . -3 -1',
].join(' | ');
const answer = [
  '. . . . . . | . . . . . 7 | 8 - 7 6 - 5 | 4 - - - . .',
  '. . . . . . | . . . . . . | 4 - 7 9 - 7 | 8 - - 6 5 4',
  '. . . 4 - 2 | 3 - . . . . | . . . . . . | 6 - 7 8 - 6',
  '5 - - 7 - 5 | 4 - - 6 - . | 7 - 9 11 - 9 | 8 - 6 4 - .',
  '. . . . . . | . . . . . . | 5 - - 8 - 5 | 6 - 5 4 - 3',
  '. . . . . . | 7 - 4 2 - 0 | 1 - - . . . | . . . . 4 6',
  '7 - . . . . | 9 - . . . . | 8 - . . . . | 7 - 9 11 - .',
  '10 - 8 7 - . | 6 - . . . . | 7 - - 4 - 2 | 0 - - . . .',
].join(' | ');
export const plan = {
  room: { size: 1.48, wet: 0.18 },
  music: song({
    root: 'G3',
    bpm: 108,
    steps: 8,
    bar: 6,
    chords: '0 -2 1 -3 | 0 -3 0 -3 | 0 3 -2 -3 | 3 -3 0 -3 | 3 -2 1 -3 | -2 0 1 -3 | 0 0 1 2 | 3 -3 0 0',
    parts: [
      {
        tune: ridge,
        pan: -0.12,
        play: (b, t, n) => {
          if (n.mood === 4) b.struck(t, { kind: 'glass', hz: n.hz * 2, gain: 0.09, len: n.len + 1.34 });
          else
            b.horn(t, {
              hz: n.hz,
              gain: 0.067 * n.loud,
              len: n.len * 0.85,
              attack: 0.058,
              release: 0.16,
              bright: 3.36,
            });
        },
      },
      {
        tune: answer,
        pan: 0.32,
        loose: 0.011,
        play: (b, t, n) =>
          b.blown(t, {
            hz: n.hz * 2,
            len: n.len * 0.81,
            gain: 0.132 * n.loud,
            attack: 0.031,
            release: 0.13,
            breath: 0.093,
            vibrato: 8,
            cut: 2450,
          }),
      },
      {
        bass: 'x - . 4 - . | x - . 4 . 2 | x - . 4 - . | x - 4 x - .',
        root: 'G2',
        play: (b, t, n) =>
          b.bass(t, { hz: n.hz, len: n.len * 0.73, gain: n.mood === 4 ? 0.12 : 0.199, cut: 600 }),
      },
      {
        hold: '. x . . x . | . x . . x . | . x . . x . | . x . . . .',
        near: 'D4',
        pan: -0.33,
        loose: 0.014,
        play: (b, t, n) =>
          n.notes.forEach((hz, i) => b.pluck(t + 0.012 * i, { hz, len: 0.456, gain: 0.062, bright: 0.48 })),
      },
      {
        hits: 'X . o x . o | X . . x o o | X . o x . o | X . . x . .',
        in: [1, 2, 3],
        pan: 0.12,
        play: (b, t, n) =>
          b.tap(t, { what: 'wood', size: n.step % 3 ? 0.52 : 1.32, hard: 0.38, gain: 0.108 * n.loud }),
      },
      {
        hand: '. . 1 . . 2 | . . . 0 1 3 | 2 . . . 1 0 | 1 . 2 3 . .',
        in: [0, 3, 4],
        near: 'G4',
        loose: 0.012,
        pan: -0.37,
        play: (b, t, n) => b.struck(t, { kind: 'marimba', hz: n.hz, gain: 0.072, len: 0.71 }),
      },
    ],
  }),
  effects: {
    birds: (b, t) =>
      [1318, 1661, 1480, 1108, 1318].forEach((hz, i) =>
        b.blown(t + [0, 0.1, 0.21, 0.46, 0.58][i], {
          hz,
          len: 0.085,
          gain: 0.055,
          attack: 0.013,
          release: 0.043,
          breath: 0.13,
          shape: 'sine',
        }),
      ),
    chime: (b, t) => {
      b.tap(t, { what: 'metal', size: 0.89, gain: 0.16 });
      b.struck(t, { kind: 'bell', hz: 1174.66, gain: 0.19, len: 2.6 });
      b.struck(t + 0.33, { kind: 'bell', hz: 987.77, gain: 0.13, len: 2 });
    },
    latch: (b, t) => {
      b.tap(t, { what: 'metal', size: 1.21, gain: 0.144 });
      b.tap(t + 0.076, { what: 'wood', size: 1.6, gain: 0.215 });
    },
    whistle: (b, t) => {
      b.whoosh(t, { from: 1200, to: 4300, len: 0.61, gain: 0.116 });
      for (const hz of [587.33, 739.99, 880]) {
        b.blown(t + 0.064, { hz, len: 0.165, gain: 0.108, shape: 'sine', vibrato: 7, breath: 0.19 });
        b.blown(t + 0.36, { hz, len: 0.42, gain: 0.094, shape: 'sine', vibrato: 9, breath: 0.19 });
      }
    },
    mail: (b, t) => {
      b.whoosh(t, { from: 360, to: 2686, len: 0.73, gain: 0.16 });
      b.whoosh(t + 0.46, { from: 2420, to: 560, len: 0.96, gain: 0.115 });
      b.tap(t + 1.19, { what: 'wood', size: 1.52, gain: 0.18 });
    },
    meteor: (b, t) =>
      [987.77, 1318.51, 1567.98, 1975.53].forEach((hz, i) =>
        b.struck(t + 0.081 * i, { hz, kind: 'glass', len: 2.19, gain: 0.099 - i * 0.014 }),
      ),
    roll: (b, t) => b.brush(t, { hz: 1300, gain: 0.103, len: 0.24 }),
  },
  on: { stop: 'roll' },
};
