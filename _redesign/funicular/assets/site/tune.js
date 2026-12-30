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
    // out of the pipe into the tank
    water: (b, t) => {
      b.tap(t, { what: 'metal', size: 1.2, gain: 0.13 });
      b.whoosh(t + 0.05, { from: 900, to: 2600, len: 1.25, gain: 0.1 });
      for (let i = 0; i < 7; i++)
        b.blown(t + 0.12 + i * 0.16, { hz: 420 + i * 70, len: 0.07, gain: 0.05, shape: 'sine', breath: 0.3 });
    },
    // it creaks, and is tight
    rope: (b, t) => {
      [196, 220, 262].forEach((hz, i) => b.pluck(t + i * 0.11, { hz, len: 0.3, gain: 0.12, bright: 0.7 }));
      b.whoosh(t, { from: 300, to: 1500, len: 0.42, gain: 0.07 });
    },
    bang: (b, t) => {
      b.tap(t, { what: 'wood', size: 2.4, hard: 0.9, gain: 0.34 });
      b.tap(t + 0.03, { what: 'metal', size: 2, gain: 0.2 });
      b.tap(t + 0.16, { what: 'wood', size: 1.7, gain: 0.16 });
      b.brush(t + 0.1, { hz: 900, gain: 0.12, len: 0.7 });
    },
    bell: (b, t) =>
      [0, 0.3, 0.6, 0.9].forEach((d, i) => {
        b.tap(t + d, { what: 'metal', size: 0.8, gain: 0.07 });
        b.struck(t + d, { kind: 'bell', hz: i % 2 ? 987.77 : 1174.66, gain: 0.16 - 0.02 * i, len: 1.8 });
      }),
    // two hands, one of them of tin, and then both bells
    clap: (b, t) => {
      b.tap(t, { what: 'wood', size: 0.7, hard: 1, gain: 0.3 });
      b.tap(t + 0.012, { what: 'metal', size: 0.6, gain: 0.12 });
      [0.06, 0.2, 0.34].forEach((d, i) =>
        b.struck(t + d, {
          kind: 'bell',
          hz: [1174.66, 1567.98, 1174.66][i],
          gain: 0.13 - 0.03 * i,
          len: 1.6,
        }),
      );
    },
    hop: (b, t) => b.blown(t, { hz: 520, len: 0.14, gain: 0.11, shape: 'sine', vibrato: 7, breath: 0.15 }),
    jump: (b, t) => {
      b.whoosh(t, { from: 500, to: 2200, len: 0.7, gain: 0.12 });
      [587, 740, 880].forEach((hz, i) =>
        b.blown(t + i * 0.1, { hz, len: 0.12, gain: 0.09, shape: 'sine', breath: 0.15 }),
      );
    },
    land: (b, t) => {
      b.tap(t, { what: 'wood', size: 1.6, gain: 0.2 });
      b.tap(t + 0.09, { what: 'metal', size: 1.1, gain: 0.05 });
    },
    hurrah: (b, t) =>
      [784, 988, 1175].forEach((hz, i) =>
        b.struck(t + 0.07 * i, { hz, kind: 'glass', len: 1.2, gain: 0.08 - i * 0.012 }),
      ),
    pour: (b, t) => b.brush(t, { hz: 3200, gain: 0.05, len: 0.2 }),
    plane: (b, t) => {
      b.whoosh(t, { from: 360, to: 2686, len: 0.73, gain: 0.14 });
      b.whoosh(t + 0.46, { from: 2420, to: 560, len: 0.96, gain: 0.1 });
      b.tap(t + 1.19, { what: 'wood', size: 1.52, gain: 0.14 });
    },
    roll: (b, t) => b.brush(t, { hz: 1300, gain: 0.103, len: 0.24 }),
  },
  on: { stop: 'roll' },
};
