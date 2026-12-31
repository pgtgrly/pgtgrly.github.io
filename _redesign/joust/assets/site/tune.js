/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// "The spring lists". A horn announces each new pair at the gate.
// A single pipe replies from the gallery over a plucked drone in D.
import { song } from './sound/score.js';

// overtones of a helmet that somebody hits
const STEEL = [
  [1, 1, 1],
  [2.32, 0.5, 0.6],
  [4.25, 0.34, 0.34],
  [6.63, 0.16, 0.2],
];
// a stand full of people
function cheer(b, t, much) {
  b.brush(t, { hz: 820, len: 1.1, gain: 0.16 * much });
  b.brush(t + 0.12, { hz: 1350, len: 0.9, gain: 0.1 * much });
  b.brush(t + 0.3, { hz: 610, len: 1.3, gain: 0.1 * much });
}

const call = [
  '0 - 2 4 - 2 | 3 - 4 5 - 4 | 2 - 3 4 2 1 | 0 - - - . .',
  '4 . 5 6 - 4 | 7 - 6 5 - 4 | 3 2 1 2 - 3 | 4 - - - . .',
  '. . 4 7 - 6 | 5 - 3 4 - 5 | 6 - 4 5 4 3 | 4 - 2 0 - .',
  '1 2 3 5 . 3 | 0 . 2 4 - . | 3 - 1 -1 - 1 | 0 - - . . .',
  '7 . 5 7 - 6 | 4 - 2 1 - 0 | 1 - 2 3 - 5 | 4 - - - . .',
  '5 - 4 3 - 1 | 6 - 3 1 - 2 | 0 - -1 -2 - . | -1 - 0 1 - .',
  '0 . 2 4 2 0 | 3 . 4 5 4 2 | 3 - 1 4 - 2 | 0 - - . 2 4',
  '6 - 4 7 - 6 | 5 - 3 2 1 0 | 4 - 2 1 - -1 | 0 - - - . .',
].join(' | ');
function brass(b, t, n) {
  b.horn(t, { hz: n.hz, len: n.len * 0.69, attack: 0.042, release: 0.19, bright: 2.7, gain: 0.102 * n.loud });
}
function pipe(b, t, n) {
  b.flute(t, { hz: n.hz, len: n.len * 0.81, gain: 0.137 * n.loud });
}
function lute(b, t, n) {
  b.pluck(t, { hz: n.hz, len: n.len * 0.67 + 0.46, bright: 0.74, gain: 0.131 * n.loud });
}
function salute(b, t) {
  b.whoosh(t, { from: 347, to: 1373, len: 0.37, gain: 0.099 });
  for (const [i, hz] of [293.66, 440, 587.33].entries()) {
    b.horn(t + i * 0.103, { hz, len: i === 2 ? 0.44 : 0.082, gain: 0.087, bright: 3.12, attack: 0.028 });
  }
}
export const plan = {
  room: { size: 1.658, wet: 0.207 },
  music: song({
    root: 'D4',
    mode: 'dorian',
    bar: 6,
    steps: 8,
    bpm: 96,
    chords: '0 3 4 0 | 6 0 1 4 | 0 3 6 0 | 1 0 4 0 | 0 4 3 4 | 3 6 5 4 | 0 3 4 0 | 6 3 4 0',
    parts: [
      { tune: call, pan: -0.194, in: [0, 1, 4], play: brass },
      { tune: call, pan: 0.139, in: [2, 3], play: pipe },
      {
        tune: '. . . -3 . -1 | 1 . . . . -1 | 0 . -2 -1 . . | 0 - 1 2 - 3',
        in: [0, 4],
        pan: 0.291,
        play: pipe,
      },
      {
        hand: '0 . 2 3 2 1 | 0 2 3 1 . 2 | 0 1 2 3 - 1 | 0 - 1 2 . 1',
        pan: -0.256,
        near: 'B3',
        size: 4,
        loose: 0.014,
        play: lute,
      },
      {
        bass: 'x - - 4 - . | x - 2 4 - 2',
        root: 'D2',
        play: (b, t, n) => b.pluck(t, { hz: n.hz, len: n.len + 0.32, bright: 0.35, gain: 0.29 * n.loud }),
      },
      {
        hits: 'X . o x . . | X . . x o x',
        play: (b, t, n) => b.tap(t, { what: 'skin', hard: 0.51, size: 1.63, gain: 0.292 * n.loud }),
      },
      {
        hits: '. . . x . o | . . x . . .',
        in: [0, 1, 2],
        pan: 0.36,
        play: (b, t, n) => b.tap(t, { what: 'metal', size: 1.89, hard: 0.28, gain: 0.048 * n.loud }),
      },
    ],
  }),
  effects: {
    // iron on iron, close to your ear
    clang(b, t) {
      b.tap(t, { what: 'metal', size: 1.5, hard: 1, gain: 0.3 });
      b.tap(t + 0.012, { what: 'metal', size: 2.2, hard: 0.6, gain: 0.16 });
      b.struck(t, { kind: STEEL, hz: 311 + ((t * 977) % 60), gain: 0.13, len: 1.1 });
    },
    // two lances, then the pieces come down
    bang(b, t) {
      b.drum(t, { kind: 'deep', hz: 66, gain: 0.36 });
      b.tap(t, { what: 'wood', size: 1.9, hard: 1, gain: 0.34 });
      b.tap(t + 0.02, { what: 'metal', size: 1.7, hard: 0.9, gain: 0.24 });
      b.struck(t, { kind: STEEL, hz: 196, gain: 0.14, len: 1.8 });
      b.whoosh(t, { from: 3200, to: 500, len: 0.4, gain: 0.2 });
      for (let i = 0; i < 11; i++) b.tap(t + 0.2 + 0.09 * i + 0.05 * (i % 3), { what: 'wood', size: 0.6 + 0.2 * (i % 4), hard: 0.8, gain: 0.11 / (1 + i * 0.15) }); // prettier-ignore
      cheer(b, t + 0.35, 0.8);
    },
    hooves(b, t) {
      for (let i = 0; i < 18; i++) {
        const d = t + Math.floor(i / 3) * 0.36 * 0.94 ** (i / 3) + [0, 0.11, 0.18][i % 3];
        b.tap(d, { what: 'skin', size: 1.9, gain: 0.08 + 0.007 * i });
        b.tap(d + 0.01, { what: 'wood', size: 1.5 + (i % 3) * 0.14, gain: 0.06 + 0.006 * i });
      }
    },
    // the helmet goes up or down
    visor(b, t) {
      b.brush(t, { hz: 1900, len: 0.24, gain: 0.12 });
      b.tap(t + 0.24, { what: 'metal', size: 1.9, hard: 0.8, gain: 0.26 });
      b.struck(t + 0.24, { kind: STEEL, hz: 233, gain: 0.08, len: 0.7 });
    },
    trumpet(b, t) {
      for (const [i, hz] of [293.66, 440, 440, 587.33, 440, 739.99].entries())
        b.horn(t + [0, 0.16, 0.3, 0.44, 0.66, 0.82][i], { hz, len: i === 5 ? 0.8 : 0.13, gain: 0.1, bright: 3.1, attack: 0.026 }); // prettier-ignore
    },
    cheer: (b, t) => cheer(b, t, 1),
    spark(b, t) {
      b.brush(t, { hz: 5200, len: 0.4, gain: 0.13 });
      b.drip(t + 0.08, { hz: 620, len: 0.1, gain: 0.08 });
      b.tap(t, { what: 'metal', size: 0.9, hard: 0.7, gain: 0.12 });
    },
    salute,
    'fall-land': (b, t) => b.tap(t, { what: 'wood', size: 1.2, hard: 0.7, gain: 0.17 }),
    'fall-pop': (b, t) => [293.66, 440, 587.33].forEach((hz, i) => b.horn(t + 0.07 * i, { hz, len: 0.12, gain: 0.07, bright: 3, attack: 0.02 })), // prettier-ignore
    'crowd-gate': (b, t) => b.flute(t, { hz: 880, len: 0.12, gain: 0.09 }),
    'crowd-pull': (b, t) => b.whoosh(t, { from: 180, to: 760, len: 0.7, gain: 0.13 }),
    'crowd-fling': (b, t) => b.tap(t, { what: 'metal', size: 1.2, hard: 0.6, gain: 0.16 }),
    'rim-bounce': (b, t) => b.tap(t, { what: 'metal', size: 0.9, hard: 0.6, gain: 0.08 }),
    'rim-shatter': (b, t) => b.tap(t, { what: 'glass', size: 0.8, hard: 0.8, gain: 0.13 }),
    'rim-pop': (b, t) => [587.33, 880].forEach((hz, i) => b.pluck(t + 0.06 * i, { hz, len: 0.4, bright: 0.8, gain: 0.12 })), // prettier-ignore
    'grains-slide': (b, t) => b.brush(t, { hz: 3400, len: 0.5, gain: 0.09 }),
  },
  on: { app: 'salute' },
};
