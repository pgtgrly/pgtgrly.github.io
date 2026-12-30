/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Wind over the roofs. A flute has the tune, a drum keeps the town together, and at night a plucked string and small bells
// take over. Whatever the hand does is heard in the string: a tug hums, and further up the paper answers.
import { song } from './sound/score.js';
const cloud = [
  '0 1 2 - 4 - 5 4 | 2 1 0 - . -3 0 1 | 2 4 2 1 0 - 1 2 | 4 - - 5 4 2 1 -',
  '0 1 2 - 4 5 7 - | 5 4 2 - . 1 2 4 | 1 0 -3 0 1 - 4 2 | 1 0 0 - - . . .',
  '2 4 5 4 5 - 4 7 | 8 7 5 - 4 - . 4 | 5 7 8 9 7 5 4 5 | 7 - - . 4 5 7 -',
  '9 8 7 5 4 - 2 1 | 2 4 2 - 5 4 2 1 | 0 - 2 1 0 -3 -2 -3 | 0 - - - . . 1 2',
  '4 - 2 4 5 4 5 7 | 8 - 7 5 4 - - . | 5 4 2 1 0 2 4 1 | 2 - 0 - 1 - 2 4',
  '5 - 4 7 5 4 2 1 | 2 4 1 - 0 - . 2 | 1 0 -3 -2 -3 0 1 - | 0 - - - . . . .',
].join(' | ');
function spool(b, t) {
  for (let j = 0; j < 6; j++) {
    b.tap(t + j * 0.052, { what: 'wood', hard: 0.36, size: 1.14 - j * 0.071, gain: 0.128 - j * 0.014 });
  }
}
function stroke(b, t, gain, hollow) {
  b.drum(t, { hz: hollow ? 194 : 293.66, kind: hollow ? 'deep' : 'ring', gain });
  if (hollow) b.tap(t + 0.016, { what: 'skin', size: 2.7, hard: 0.48, gain: gain * 0.63 });
}
export const plan = {
  room: { size: 1.13, wet: 0.117 },
  music: song({
    bpm: 103,
    steps: 8,
    bar: 8,
    swing: 0.022,
    root: 'D3',
    mode: 'major',
    chords: '0 0 0 0 | 5 0 5 0 | 0 5 0 0 | 5 5 0 0 | 0 5 5 0 | 0 5 0 0',
    parts: [
      {
        tune: cloud,
        root: 'D4',
        pan: -0.12,
        play: (b, t, n) => {
          const lift = n.step % 8;
          if (b.mood === 4) {
            b.pluck(t, { hz: n.hz, gain: 0.108, len: 0.89, bright: 0.45 });
            if (lift === 0) b.struck(t, { kind: 'glass', hz: n.hz * 2, gain: 0.049, len: 1.78 });
          } else
            b.flute(t, {
              hz: n.hz,
              len: n.len * 0.91,
              sway: 8,
              breath: 0.135,
              gain: 0.138,
              from: lift === 0 ? n.hz * 0.921 : 0,
              slide: 0.1,
            });
        },
      },
      {
        tune: '-3 - - . 0 - - . | 0 - - . -7 - - .',
        root: 'D3',
        pan: 0.13,
        play: (b, t, n) => b.string(t, { hz: n.hz, len: 1.82, buzz: 0.57, bright: 0.34, gain: 0.086 }),
      },
      {
        tune: '. . . . 4 2 1 2 | 0 1 2 - . 4 5 - | . 4 2 0 2 - 1 . | -3 - . 0 . . 1 2',
        root: 'D3',
        loose: 0.005,
        pan: 0.26,
        play: (b, t, n) => b.pluck(t, { hz: n.hz, gain: 0.112, len: 0.38, bright: 0.86 }),
      },
      {
        hits: 'X o x . x o X x | X . x o . o X x | X o x o x x X o | X . x . . x o x',
        in: [0, 1, 2, 3],
        pan: -0.19,
        loose: 0.003,
        play: (b, t, n) =>
          stroke(b, t, (b.mood === 2 ? 0.24 : 0.149) * n.loud, [0, 1, 6].includes(n.step % 8)),
      },
      {
        hits: '. . x . . . x o | . . x . . x o x',
        in: [1, 2],
        pan: 0.37,
        play: (b, t, n) => b.tap(t, { what: 'metal', size: 0.62, gain: n.loud * 0.097, hard: 0.37 }),
      },
    ],
  }),
  effects: {
    // the kite is caught: the string hums, the paper fills with a bang
    caught(b, t) {
      b.whoosh(t, { from: 1900, to: 260, len: 0.3, q: 1.6, gain: 0.12 });
      b.string(t, { hz: 293.66, from: 146.83, len: 1.7, slide: 0.09, gain: 0.13, buzz: 0.7 });
      b.tap(t + 0.07, { what: 'paper', size: 2.2, hard: 0.95, gain: 0.34 });
      b.drum(t + 0.07, { hz: 98, kind: 'deep', gain: 0.24 });
      b.whoosh(t + 0.16, { from: 240, to: 1300, len: 0.9, q: 0.9, gain: 0.08 });
    },
    tug(b, t) {
      const hz = [293.66, 329.63, 369.99, 440, 493.88][Math.floor(t * 5) % 5];
      b.string(t, { hz, from: hz * 0.72, len: 0.8, slide: 0.05, gain: 0.1, buzz: 0.55 });
      b.tap(t, { what: 'wood', size: 1.1, hard: 0.3, gain: 0.08 });
    },
    // the tug has got there
    kite: (b, t) => (
      b.tap(t, { what: 'paper', size: 1.5, hard: 0.8, gain: 0.17 }),
      b.brush(t + 0.05, { hz: 1500, len: 0.24, gain: 0.05 })
    ),
    drum: (b, t) => (stroke(b, t, 0.3, true), stroke(b, t + 0.14, 0.13, false)),
    // fourteen strings spring tight, from the lowest to the highest, and the lamps ring on them
    pull(b, t) {
      spool(b, t);
      [146.83, 220, 293.66, 369.99, 440, 587.33, 739.99].forEach((hz, i) => b.string(t + 0.028 * i, { hz, from: hz * 0.5, len: 1.9, slide: 0.16, gain: 0.06, buzz: 0.4 })); // prettier-ignore
      b.drum(t + 0.24, { hz: 73.4, kind: 'deep', gain: 0.32 });
      [880, 1174.66, 1479.98, 1760, 2349.3].forEach((hz, i) =>
        b.struck(t + 0.3 + 0.07 * i, { kind: 'bell', hz, len: 2.4, gain: 0.05 }),
      );
    },
    app: (b, t) => (
      b.tap(t, { what: 'paper', size: 1, gain: 0.12 }),
      b.pluck(t + 0.05, { hz: 587.33, bright: 0.6, gain: 0.08, len: 0.4 })
    ),
    air: (b, t) => b.whoosh(t, { from: 420, to: 1200, len: 0.6, q: 0.8, gain: 0.035 }),
    'fall-land': (b, t) => b.tap(t, { what: 'paper', size: 1.3, hard: 0.6, gain: 0.12 }),
    'fall-pop': (b, t) => [440, 493.88, 587.33, 739.99, 880].forEach((hz, i) => b.pluck(t + 0.05 * i, { hz, len: 0.5, bright: 0.8, gain: 0.1 })), // prettier-ignore
    'crowd-gate': (b, t) => (b.brush(t, { hz: 900, len: 0.2, gain: 0.08 }), b.pluck(t + 0.05, { hz: 739.99, len: 0.3, bright: 0.7, gain: 0.08 })), // prettier-ignore
    'crowd-pull': (b, t) => b.whoosh(t, { from: 180, to: 760, len: 0.7, gain: 0.13, q: 2 }),
    'crowd-fling': (b, t) => (
      b.whoosh(t, { from: 1200, to: 240, len: 0.5, gain: 0.14 }),
      stroke(b, t, 0.18, true)
    ),
    'rim-bounce': (b, t) => b.struck(t, { kind: 'glass', hz: 1318.5, len: 0.6, gain: 0.045 }),
    'rim-shatter': (b, t) => (b.tap(t, { what: 'glass', size: 0.8, hard: 0.8, gain: 0.12 }), b.struck(t, { kind: 'glass', hz: 1760, len: 0.9, gain: 0.05 })), // prettier-ignore
    'rim-pop': (b, t) => [1174.66, 1479.98, 1760].forEach((hz, i) => b.struck(t + 0.05 * i, { kind: 'glass', hz, len: 0.8, gain: 0.06 })), // prettier-ignore
    'grains-slide': (b, t) => b.brush(t, { hz: 3000, len: 0.5, gain: 0.08 }),
  },
  on: { stop: 'air' },
};
