/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// A chase in six: wooden bars that hop, plucked strings that run under them, and a whistle that is always a little ahead.
// Each place has its own way to play it: the Sun is crowded, space is nearly empty, the leaf is a machine, the head is asleep.
import { song } from './sound/score.js';
import { hz } from './sound/theory.js';

const [SUN, SPACE, LEAF, MIND, EDGE] = [0, 1, 2, 3, 4];

export const plan = {
  room: { size: 2.1, wet: 0.24, dull: 0.45 },
  bright: 5,
  music: song({
    bpm: 106,
    steps: 8,
    bar: 6,
    root: 'G4',
    mode: 'lydian',
    chords: `0 1 0 4 | 5 1 3 4 | 0 1 2 5 | 3 1 4 4 |
             5 2 3 0 | 1 4 2 5 | 3 4 0 0`,
    parts: [
      {
        // the dog
        hand: '0 . 2 1 . 3',
        near: 'D5',
        size: 4,
        pan: -0.25,
        in: [SUN, LEAF, EDGE],
        play: (band, when, n) =>
          band.struck(when, { hz: n.hz, kind: 'marimba', len: 0.55, gain: n.step % 6 ? 0.19 : 0.27 }),
      },
      {
        // the same, with all the time in the world
        hand: '0 - 2 - 3 -',
        near: 'D5',
        size: 4,
        pan: 0.2,
        in: [SPACE, MIND],
        play: (band, when, n) => band.struck(when, { hz: n.hz, kind: 'glass', len: 1.9, gain: 0.13 }),
      },
      {
        hold: 'x - - - - -',
        near: 'G3',
        size: 4,
        play: (band, when, n) =>
          n.notes.forEach((h, i) =>
            band.pan((i - 1.5) * 0.4).pad(when, {
              hz: h,
              len: n.len * 0.95,
              gain: n.mood === SPACE || n.mood === EDGE ? 0.044 : 0.03,
              attack: 0.35,
              release: 1.1,
              shape: 'triangle',
              cut: 900,
            }),
          ),
      },
      {
        bass: 'x - . 4 . x',
        root: 'G2',
        in: [SUN, LEAF],
        play: (band, when, n) => band.bass(when, { hz: n.hz, len: 0.26, gain: 0.34 }),
      },
      {
        bass: 'x - - - - -',
        root: 'G2',
        in: [SPACE, MIND, EDGE],
        play: (band, when, n) => band.bass(when, { hz: n.hz, len: n.len * 0.8, gain: 0.24 }),
      },
      {
        // the light
        tune: `4 - 5 7 - . | 8 - 7 5 - . | 4 - 5 7 - 9 | 8 - - . . . |
               9 - 7 5 - . | 8 - 5 3 - . | 5 - 3 2 - 3 | 1 - - . . . |
               4 - 5 7 - . | 8 - 9 11 - . | 9 - 7 6 - 4 | 7 - - 5 - . |
               3 - 5 7 - . | 8 - 7 5 - 3 | 4 - 6 8 - 10 | 11 - - . . . |
               12 - 11 9 - . | 11 - 9 6 - . | 10 - 9 7 - 5 | 7 - - 4 - . |
               5 - 3 1 - . | 4 - 6 8 - . | 9 - 6 4 - 2 | 5 - - . . . |
               7 - 5 3 - . | 4 - 6 8 - 6 | 7 - - - - - | . . . . . .`,
        root: 'G4',
        round: (r) => r % 3 !== 2, // it rests every third time, and the others carry on
        loud: (stop) => [1, 0.85, 0.9, 0.7, 0.8][stop] ?? 0.8,
        play: (band, when, n) =>
          band.blown(when, {
            hz: n.hz * (n.mood === MIND ? 0.5 : 1),
            len: n.len * 0.8,
            gain: 0.125 * n.loud,
            attack: 0.03,
            breath: 0.22,
            vibrato: 18,
            cut: 3200,
          }),
      },
      {
        hits: 'x . . o . o',
        in: [SUN],
        pan: 0.35,
        play: (band, when, n) => band.brush(when, { gain: 0.13 * n.loud, len: 0.07, hz: 5200 }),
      },
      {
        // the works: a press, a valve, a press, a valve
        hits: 'X . o x . o',
        in: [LEAF],
        pan: 0.3,
        play: (band, when, n) =>
          band.tap(when, {
            what: n.loud > 0.8 ? 'metal' : 'wood',
            gain: 0.15 * n.loud,
            size: n.loud > 0.8 ? 1.25 : 0.6,
          }),
      },
      {
        hits: 'X . . . . .',
        in: [SUN, LEAF],
        play: (band, when) => band.kick(when, { hz: 62, gain: 0.3, len: 0.18 }),
      },
    ],
  }),
  effects: {
    thump: (band, when, o) => {
      band.kick(when, { hz: 84, gain: 0.45 * o.gain, len: 0.3 });
      ['D6', 'A5', 'E6'].forEach((n, i) =>
        band.struck(when + 0.03 + i * 0.05, { hz: hz(n), kind: 'marimba', len: 0.3, gain: 0.16 * o.gain }),
      );
    },
    ping: (band, when, o) => band.struck(when, { hz: hz('B6'), kind: 'glass', len: 1.2, gain: 0.2 * o.gain }),
    clap: (band, when, o) => {
      for (let i = 0; i < 16; i++)
        band.brush(when + i * 0.055 + (i % 3) * 0.017, {
          gain: (0.34 - i * 0.015) * o.gain,
          len: 0.035,
          hz: 1500 + (i % 5) * 260,
        });
    },
    fire: (band, when, o) =>
      ['E5', 'B5', 'D6'].forEach((n, i) =>
        band.struck(when + i * 0.07, { hz: hz(n), kind: 'glass', len: 1, gain: 0.17 * o.gain }),
      ),
    fuse: (band, when) => {
      for (let i = 0; i < 26; i++)
        band.brush(when + i * 0.055, { gain: 0.05 + i * 0.002, len: 0.04, hz: 6800 });
    },
    bang: (band, when) => {
      band.kick(when, { hz: 60, gain: 0.75, len: 0.7, snap: 3 });
      ['G4', 'B4', 'D5', 'G5', 'B5', 'D6'].forEach((n, i) =>
        band.struck(when + 0.18 + i * 0.07, { hz: hz(n), kind: 'marimba', len: 0.5, gain: 0.24 }),
      );
    },
    pop: (band, when) =>
      ['D5', 'G5'].forEach((n, i) =>
        band.struck(when + i * 0.09, { hz: hz(n), kind: 'marimba', len: 0.35, gain: 0.26 }),
      ),
    throw: (band, when) => {
      band.blown(when + 0.5, { hz: 1500, from: 420, len: 0.4, gain: 0.13, vibrato: 0, breath: 0.35 });
      [0.15, 0.32].forEach((d) =>
        band.blown(when + d, {
          hz: 170,
          from: 400,
          len: 0.07,
          gain: 0.2,
          shape: 'square',
          cut: 1000,
          vibrato: 0,
        }),
      );
    },
  },
  // what the visitor does, and what is heard then. The Sun, the planets and the cells ask for their own noises themselves
  on: {
    app: 'pop',
    '[data-bang][data-pattern]': ['pop', ['pop', { wait: 0.1 }], ['pop', { wait: 0.2 }]],
    '[data-bang]:not([data-pattern])': ['fuse', ['bang', { wait: 1.5 }]],
    '[data-throw]': 'throw',
  },
};
