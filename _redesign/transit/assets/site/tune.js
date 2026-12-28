/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// “Last connection”. Electric piano and tuned bars run a syncopated pattern over the wheels.

import { song } from './sound/score.js';
const line = [
  '. 0 2 4 . 2 1 0 | 3 - . 5 3 . 0 1 | 2 - 4 . 6 5 4 . | 2 . 2 - 1 - . .',
  '. 0 2 4 . 2 4 5 | 7 - 6 5 - . 3 1 | 2 . 4 - 2 1 0 . | 1 - 3 . 4 - . 1',
  '. 0 2 4 . 2 1 0 | 3 - . 5 3 . 5 6 | 7 - 6 . 4 5 3 2 | 1 - . 4 1 . . 2',
  '4 . 6 7 - 5 . 4 | 3 - . 5 4 3 . 0 | -1 1 4 - 1 . 2 1 | 0 - - . . . . .',
  '7 . 7 9 - . 7 5 | 4 - . . 4 7 9 6 | 5 . 5 7 - . 5 3 | 2 . 2 - . . 3 4',
  '5 . 3 - 1 2 . 4 | 6 - . . 5 . 4 2 | 1 4 - . 1 4 - 3 | 0 . 0 - . . . .',
  '. 0 2 4 . 2 4 5 | 7 - . 6 5 - 3 2 | 4 . 7 9 . 5 4 2 | 1 - . 4 . 1 3 5',
  '7 - . . 9 7 6 4 | 5 - 3 4 3 - 1 . | 1 . 4 2 - 1 0 -1 | 0 - - . . . . .',
].join(' | ');
const melody = (b, t, n) => {
  b.struck(t, { hz: n.hz, len: 0.66 + n.len, gain: n.loud * 0.132, kind: 'marimba' });
  b.keys(t + 0.008, { hz: n.hz, len: n.len + 1.17, bite: 0.78, ratio: 3.013, gain: n.loud * 0.121 });
};
function chime(b, t) {
  b.struck(t, { hz: 587.33, len: 1.21, kind: 'glass', gain: 0.139 });
  b.struck(t + 0.192, { hz: 783.99, len: 1.7, kind: 'glass', gain: 0.149 });
}
function doors(b, t) {
  b.whoosh(t, { from: 1326, to: 341, len: 0.36, q: 0.81, gain: 0.125 });
  b.tap(t + 0.167, { what: 'metal', size: 2.23, gain: 0.162 });
  b.tap(t + 0.228, { what: 'metal', size: 1.32, gain: 0.131 });
}
function track(b, t) {
  b.whoosh(t, { from: 92, to: 233, len: 1.122, q: 1.24, gain: 0.121 });
  for (let j = 0; j < 3; j++) {
    const a = t + 0.06 + j * 0.337;
    b.tap(a, { what: 'wood', size: 2.8, gain: 0.245 });
    b.tap(a + 0.077, { what: 'metal', size: 2.1, gain: 0.088 });
  }
}
export const plan = {
  room: { size: 1.61, wet: 0.172 },
  music: song({
    root: 'G3',
    mode: 'dorian',
    bpm: 116,
    bar: 8,
    steps: 8,
    swing: 0.047,
    chords: '0 3 -2 -3 | 0 3 -2 -3 | 0 3 2 -3 | 2 1 -3 0 | 3 2 1 0 | 1 2 -3 0 | 0 3 2 4 | 2 1 -3 0',
    parts: [
      { tune: line, root: 'G4', play: melody, pan: 0.046, loose: 0.007 },
      {
        hold: 'x - . . x - . . | . . x - . . x . | x - . x - . . x | . . x . x - - .',
        near: 'D3',
        size: 4,
        loose: 0.012,
        pan: -0.24,
        play: (b, t, n) =>
          n.notes.forEach((hz, j) =>
            b.keys(t + 0.011 * j, { hz, bite: 1.19, ratio: 2.003, len: n.len + 0.749, gain: n.loud * 0.091 }),
          ),
      },
      {
        bass: 'x - . x . 4 x . | x . . 2 . 4 . 2',
        root: 'G2',
        play: (b, t, n) => b.bass(t, { hz: n.hz, len: n.len + 0.074, cut: 464, gain: n.loud * 0.224 }),
      },
      {
        hits: 'X . . x . . x . | X . . . . x . .',
        play: (b, t, n) => b.kick(t, { gain: n.loud * 0.218, hz: 48.5, len: 0.27 }),
      },
      {
        hits: '. . x . . . x . | . . x . . . x o',
        pan: -0.17,
        in: [0, 2, 3],
        play: (b, t, n) => b.snare(t, { hz: 268, cut: 2570, gain: 0.089 * n.loud, len: 0.122 }),
      },
      {
        hits: 'o x . x o x x . | o x . x . x o x',
        pan: 0.32,
        in: [1, 2, 3],
        play: (b, t, n) => b.hat(t, { len: 0.046, hz: 7147, gain: 0.093 * n.loud }),
      },
      {
        hand: '. 1 . 3 4 . 3 . | . 1 . 3 2 1 . . | . . 1 . 2 3 . 2 | . 4 . 3 . 2 . 1',
        near: 'D4',
        in: [1, 4],
        loose: 0.02,
        pan: 0.41,
        play: (b, t, n) => b.pluck(t, { hz: n.hz, len: 0.84, bright: 0.62, gain: 0.106 * n.loud }),
      },
    ],
  }),
  effects: {
    route: (b, t) => {
      b.tap(t, { what: 'wood', size: 1.63, gain: 0.32 });
      b.tap(t + 0.16, { what: 'metal', size: 1.06, gain: 0.21 });
      chime(b, t + 0.217);
    },
    bell: (b, t) => {
      for (let j = 0; j < 3; j++)
        b.struck(t + 0.238 * j, { hz: 523.2 + 1.75 * j, kind: 'bell', gain: 0.144 - 0.024 * j, len: 1.74 });
      doors(b, t + 0.357);
    },
    punch: (b, t) => {
      b.tap(t, { what: 'paper', size: 1.54, gain: 0.227 });
      b.tap(t + 0.123, { what: 'metal', size: 1.96, gain: 0.299 });
      b.tap(t + 0.23, { what: 'wood', size: 0.87, gain: 0.161 });
      track(b, t + 0.267);
    },
    token: (b, t) => {
      b.struck(t, { hz: 1408, kind: 'bell', len: 0.354, gain: 0.168 });
      for (let j = 0; j < 6; j++)
        b.tap(t + 0.258 + 0.113 * j, { what: 'metal', size: 0.61 + 0.2 * j, gain: 0.117 });
      b.tap(t + 1.11, { what: 'wood', size: 2.04, gain: 0.31 });
    },
    depart: (b, t) => {
      chime(b, t);
      track(b, t + 0.19);
      b.whoosh(t + 0.24, { from: 115, to: 3264, len: 1.28, gain: 0.233, q: 0.65 });
      track(b, t + 1.21);
      b.whoosh(t + 1.61, { from: 2587, to: 91, len: 1.38, gain: 0.191, q: 0.74 });
    },
    // The same short syncopation, played on the thing in the
    // destination window. A rapid change leaves no long echo.
    flaps: (b, t) => {
      b.tap(t, { what: 'paper', size: 1.53, gain: 0.154 });
      b.tap(t + 0.063, { what: 'wood', size: 0.734, gain: 0.131 });
      b.tap(t + 0.112, { what: 'wood', size: 0.894, gain: 0.097 });
    },
    coupling: (b, t) => {
      b.whoosh(t, { from: 332, to: 1523, len: 0.092, q: 1.06, gain: 0.094 });
      b.tap(t + 0.063, { what: 'metal', size: 2.46, gain: 0.143 });
      b.tap(t + 0.112, { what: 'metal', size: 1.16, gain: 0.107 });
    },
    orbit: (b, t) => {
      b.struck(t, { kind: 'glass', hz: 587.33, len: 0.37, gain: 0.103 });
      b.struck(t + 0.063, { kind: 'glass', hz: 783.99, len: 0.42, gain: 0.088 });
      b.struck(t + 0.112, { kind: 'glass', hz: 1174.66, len: 0.49, gain: 0.061 });
    },
    reservoir: (b, t) => {
      b.tap(t, { what: 'glass', size: 1.19, gain: 0.116 });
      b.drip(t + 0.063, { hz: 392, len: 0.171, gain: 0.138 });
      b.drip(t + 0.112, { hz: 587.33, len: 0.211, gain: 0.104 });
    },
    doors,
    track,
  },
  on: { stop: 'track' },
};
