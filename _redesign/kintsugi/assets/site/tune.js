/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// "Mended", for cups and strings. Struck porcelain answers a plucked line that keeps leaving a gap, and each time round the
// gap is filled by something else: first by nothing, then by a bowl, in the end by both at once.
import { song } from './sound/score.js';

// overtones of thin porcelain, and of a thick bowl that has been glued
const thin = [
  [1, 1, 1],
  [2.71, 0.34, 0.5],
  [5.18, 0.2, 0.28],
  [8.4, 0.09, 0.14],
];
const mended = [
  [1, 1, 0.8],
  [1.013, 0.5, 0.7],
  [2.46, 0.3, 0.3],
  [4.1, 0.1, 0.14],
];
const line = [
  '4 - - 5 . . 2 - | 3 - - . . . . . | 4 - 5 - 7 - 6 5 | 4 - - . . . . .',
  '7 - - 8 . 7 5 - | 6 - - . . . . . | 5 - 4 - 2 - 3 1 | 2 - - - . . . .',
].join(' | ');
const answer = [
  '. . . . . . . . | . . . 9 - 7 8 - | . . . . . . . . | . . . 6 - 7 9 -',
  '. . . . . . . . | . . . 10 - 9 7 - | . . . . . . . . | . . . . 9 - 11 -',
].join(' | ');
const ping = (b, t, hz, gain, len = 1.9, kind = thin) => b.struck(t, { kind, hz, gain, len });

export const plan = {
  room: { size: 2.1, wet: 0.28 },
  opens: { play: 'smash', wait: 1.4 },
  music: song({
    root: 'D4',
    mode: 'hirajoshi',
    bar: 8,
    steps: 8,
    bpm: 66,
    chords: '0 3 1 4 | 0 2 3 0',
    parts: [
      {
        tune: line,
        pan: -0.18,
        loose: 0.02,
        play: (b, t, n) => b.pluck(t, { hz: n.hz, bright: 0.42, len: 2.2, gain: 0.2 * n.loud }),
      },
      {
        tune: answer,
        pan: 0.3,
        loose: 0.014,
        round: (r) => r % 3 > 0,
        play: (b, t, n) => ping(b, t, n.hz * 2, 0.09 * n.loud, 2.6),
      },
      {
        tune: answer,
        pan: 0.05,
        round: (r) => r % 3 === 2,
        play: (b, t, n) => b.flute(t + 0.03, { hz: n.hz, len: n.len * 0.95, slide: 0.07, breath: 0.4, sway: 8, gain: 0.06 * n.loud }), // prettier-ignore
      },
      {
        hand: '0 . . 2 . . 1 . | 0 . . 3 . 2 . .',
        near: 'D3',
        pan: 0.12,
        loose: 0.018,
        play: (b, t, n) => b.struck(t, { kind: mended, hz: n.hz, len: 1.5, gain: 0.14 * n.loud }),
      },
      {
        bass: 'x - - - - - . . | x - - - . 4 - -',
        play: (b, t, n) => b.bass(t, { hz: n.hz, len: n.len, cut: 230, gain: 0.17 * n.loud }),
      },
      {
        hold: 'x - - - - - - -',
        near: 'D4',
        in: [2, 3, 4],
        play: (b, t, n) =>
          n.notes.forEach((hz, i) => b.pad(t + 0.09 * i, { hz, len: n.len * 0.9, attack: 0.9, release: 1.6, cut: 640, gain: 0.026 * n.loud })), // prettier-ignore
      },
      {
        hits: 'o . . . . . x . | . . . . o . . .',
        in: [0, 1, 3],
        pan: -0.35,
        play: (b, t, n) => b.tap(t, { what: 'wood', size: 1.5, hard: 0.3, gain: 0.07 * n.loud }),
      },
    ],
  }),
  effects: {
    slip: (b, t) => (
      b.brush(t, { hz: 2400, len: 0.24, gain: 0.12 }),
      b.whoosh(t + 0.1, { from: 300, to: 900, len: 0.55, gain: 0.1 })
    ),
    // the floor, the crack, and a great many pieces that ring on
    smash(b, t) {
      b.drum(t, { kind: 'deep', hz: 74, gain: 0.34 });
      b.tap(t, { what: 'stone', size: 1.1, hard: 0.9, gain: 0.3 });
      b.whoosh(t, { from: 5200, to: 1400, len: 0.32, gain: 0.26, q: 0.5 });
      for (let i = 0; i < 16; i++) ping(b, t + 0.006 * i * i * 0.62 + 0.004 * i, 1180 + ((i * 677) % 2900), 0.11 / (1 + i * 0.12), 0.5 + 0.12 * (i % 7)); // prettier-ignore
      for (let i = 0; i < 7; i++) b.tap(t + 0.3 + 0.13 * i + 0.05 * (i % 3), { what: 'glass', size: 0.8 + 0.2 * (i % 3), hard: 0.5, gain: 0.05 }); // prettier-ignore
    },
    // one finger, one crack, and the gold that comes after
    ping(b, t) {
      const k = [1, 1.125, 1.333, 1.5, 1.688, 2][Math.floor(t * 7) % 6];
      b.tap(t, { what: 'glass', size: 0.7, hard: 0.9, gain: 0.12 });
      ping(b, t, 1174.7 * k, 0.2, 2.4);
      b.brush(t + 0.02, { hz: 6800, len: 0.1, gain: 0.06 });
      ping(b, t + 0.6, 587.3 * k, 0.08, 2.2, mended);
    },
    drop: (b, t) => (b.drip(t, { hz: 260, len: 0.26, gain: 0.24 }), b.drip(t + 0.1, { hz: 390, len: 0.18, gain: 0.12 }), ping(b, t + 0.12, 587.3, 0.07, 2)), // prettier-ignore
    air: (b, t) => b.whoosh(t, { from: 500, to: 1300, len: 0.3, gain: 0.09 }),
    app: (b, t) => (
      b.tap(t, { what: 'glass', size: 1.5, hard: 0.4, gain: 0.1 }),
      ping(b, t + 0.09, 880, 0.07, 1)
    ),
    'fall-land': (b, t) => b.tap(t, { what: 'glass', size: 1.8, hard: 0.5, gain: 0.12 }),
    'fall-pop': (b, t) => [1, 1.125, 1.5, 2, 2.25].forEach((k, i) => ping(b, t + 0.05 * i, 587.3 * k, 0.12)),
    'crowd-gate': (b, t) => (ping(b, t, 587.3, 0.1), ping(b, t + 0.08, 880, 0.09)),
    'crowd-pull': (b, t) => b.whoosh(t, { from: 180, to: 760, len: 0.7, gain: 0.13, q: 2 }),
    'crowd-fling': (b, t) => (b.whoosh(t, { from: 1200, to: 240, len: 0.5, gain: 0.14 }), b.drum(t, { kind: 'deep', hz: 104, gain: 0.15 })), // prettier-ignore
    'rim-bounce': (b, t) => ping(b, t, 1318.5, 0.05, 0.7),
    'rim-shatter': (b, t) => (b.tap(t, { what: 'glass', size: 0.8, hard: 0.8, gain: 0.12 }), ping(b, t, 1760, 0.06, 0.9)), // prettier-ignore
    'rim-pop': (b, t) => [1, 1.333, 1.5].forEach((k, i) => ping(b, t + 0.05 * i, 1174.7 * k, 0.08)),
    'grains-slide': (b, t) => b.brush(t, { hz: 3400, len: 0.5, gain: 0.09 }),
  },
};
