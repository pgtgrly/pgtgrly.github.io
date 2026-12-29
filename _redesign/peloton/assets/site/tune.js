/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The last kilometre. Number 17's four-note call, a steep climb in
// fourths, a break with the high bells, and the drive back to E.
import { song } from './sound/score.js';
const course = [
  '4 2 . 0 . 4 - . | 3 1 . -1 . 4 - . | 3 - 5 7 - - 5 4 | 2 - - . 0 1 2 .',
  '4 2 . 0 . 4 - . | 5 3 . 1 . 6 - . | 7 - 5 4 3 - 1 - | 0 - - . 2 3 4 .',
  '5 - 7 . . 8 7 . | 6 - 8 . . 9 8 . | 7 - . 4 8 - . 5 | 9 - 7 . 6 5 4 .',
  '5 - . 2 6 - . 3 | 7 - . 4 8 - . 5 | 9 8 . 6 5 - 4 . | 4 - - . . . 0 1',
  '2 - 4 - . 7 - . | 3 - 5 - - 4 3 . | 2 0 . -1 0 - 2 - | 1 - - - . . 0 1',
  '2 - 4 - . 9 - . | 8 - 6 - 5 - 3 - | 4 2 . 1 0 2 . 3 | 4 - - - . 1 3 .',
  '4 2 . 0 . 4 - . | 3 1 . -1 . 4 - . | 3 - 5 7 - - 5 4 | 2 - - . 0 1 2 .',
  '4 - 5 7 . 8 7 . | 9 7 . 6 5 - 3 - | 1 2 . 3 4 - 6 - | 7 - - - - . . .',
].join(' | ');
// Two slightly separated modes of a small brass dome ring over the
// sharp first transient. The second stroke uses the same bell.
const brass = [
  [1, 1, 1],
  [1.007, 0.73, 0.64],
  [2.141, 0.48, 0.483],
  [3.63, 0.117, 0.172],
];
function bell(b, t, hz = 987.76, gain = 0.093) {
  b.struck(t, { hz, kind: brass, len: 0.83, attack: 0.0019, gain });
}
function clutch(b, t, delay = 0.051, total = 7) {
  for (let i = 0; i < total; i++) {
    b.tap(t + i * delay + i * i * 0.00116, {
      what: 'plastic',
      size: 0.66 + 0.027 * (i % 3),
      gain: 0.042 - 0.0021 * i,
      hard: 0.78,
    });
  }
}
function call(b, t, hz = 493.88) {
  b.chip(t, { hz, len: 0.107, duty: 0.21, slide: 1.16, gain: 0.044 });
  b.keys(t + 0.093, { hz: hz * 1.5, len: 0.365, bite: 1.36, ratio: 2.015, gain: 0.082 });
}
function drive(b, t, hz, len, gain) {
  b.keys(t, { hz, len, bite: 1.78, ratio: 2.993, gain });
}
export const plan = {
  room: { size: 1.28, wet: 0.116 },
  music: song({
    root: 'E4',
    mode: 'mixolydian',
    bpm: 128,
    steps: 8,
    bar: 8,
    chords: '0 6 3 0 | 0 3 6 0 | 3 6 0 4 | 3 0 6 4 | 5 3 0 6 | 5 6 0 4 | 0 6 3 0 | 5 3 6 0',
    parts: [
      {
        tune: course,
        loud: (stop) => (stop === 2 ? 0.735 : 0.975),
        play: (b, t, n) => {
          drive(b, t, n.hz, n.len * 0.84 + 0.094, 0.149 * n.loud);
          if (n.step % 8 === 0)
            b.chip(t, { hz: n.hz / 2, len: 0.115, duty: 0.31, slide: 1.003, gain: 0.039 * n.loud });
        },
      },
      {
        bass: 'x - . 4 . 7 2 . | x - 4 x . 2 . 4 | x . . x 2 - 4 . | x . 7 4 x - . 4',
        root: 'E2',
        play: (b, t, n) =>
          b.bass(t, { hz: n.hz, len: n.len * 0.82, cut: 471, gain: 0.182 * n.loud, shape: 'sawtooth' }),
      },
      {
        hand: '. 1 . 2 3 . 2 . | 0 . 1 . . 2 . 1 | . 2 1 . 3 2 . . | . 1 0 . 2 . 1 3',
        pan: -0.32,
        near: 'A3',
        in: [0, 1, 3],
        play: (b, t, n) => b.keys(t, { hz: n.hz, len: 0.166, bite: 1.1, ratio: 2.01, gain: 0.095 * n.loud }),
      },
      {
        hand: '2 . . . . . 1 . | . . 1 . . . . . | 2 . . . . . 1 . | . . . . 2 . . .',
        pan: 0.29,
        near: 'B4',
        in: [1, 2, 4],
        play: (b, t, n) => bell(b, t, n.hz, 0.054 * n.loud),
      },
      {
        tune: '0 - - . 0 . 1 - | -1 - - . -1 . . . | 0 - - . 2 . 4 - | 3 - . . 2 - . .',
        pan: 0.28,
        root: 'E3',
        in: [0, 4],
        loose: 0.013,
        play: (b, t, n) =>
          b.horn(t, {
            hz: n.hz,
            len: n.len * 0.86,
            attack: 0.081,
            release: 0.156,
            bright: 3.14,
            gain: 0.048 * n.loud,
          }),
      },
      {
        hits: 'X . x . X . x . | X . x o X . x . | X . x . X . x . | X . . x X . x o',
        loud: (stop) => (stop === 1 ? 0.74 : 1),
        play: (b, t, n) => b.kick(t, { hz: 54, len: 0.231, gain: 0.295 * n.loud, snap: 2.56 }),
      },
      {
        hits: '. . x . . . X . | . . x . . o X .',
        play: (b, t, n) => b.snare(t, { hz: 214, len: 0.137, cut: 2176, gain: 0.096 * n.loud }),
      },
      {
        hits: '. x o x . o . X | . x . x o x . o',
        pan: 0.25,
        loose: 0.003,
        play: (b, t, n) =>
          b.hat(t, { gain: 0.056 * n.loud, cut: 6741, len: n.step % 8 === 7 ? 0.122 : 0.044 }),
      },
      {
        hits: '. . . . . . . . | . . . . . . . . | . . . . . . . . | . . . . . . o .',
        round: (r) => r % 2 === 1,
        pan: -0.4,
        play: (b, t) => clutch(b, t, 0.043, 4),
      },
    ],
  }),
  effects: {
    jump(b, t) {
      clutch(b, t, 0.032, 6);
      b.whoosh(t + 0.08, { from: 381, to: 2740, q: 0.81, len: 0.51, gain: 0.137 });
      bell(b, t + 0.19);
      bell(b, t + 0.36, 987.76, 0.061);
    },
    rail(b, t) {
      bell(b, t, 739.99, 0.129);
      b.whoosh(t + 0.091, { from: 77, to: 1142, q: 1.35, len: 1.28, gain: 0.095 });
      b.whoosh(t + 0.819, { from: 751, to: 318, q: 1.45, len: 1.21, gain: 0.091 });
      b.tap(t + 1.77, { what: 'metal', size: 1.58, gain: 0.061 });
    },
    shift(b, t) {
      b.tap(t, { what: 'metal', size: 1.18, gain: 0.097 });
      clutch(b, t + 0.087, 0.034, 9);
      b.tap(t + 0.524, { what: 'metal', size: 0.803, gain: 0.063 });
    },
    gun(b, t) {
      b.snare(t, { hz: 182, cut: 1031, len: 0.231, gain: 0.182 });
      b.kick(t + 0.016, { hz: 68, snap: 4.61, len: 0.245, gain: 0.243 });
      bell(b, t + 0.182, 659.25, 0.069);
    },
    win(b, t) {
      b.clap(t, { hands: 5, gain: 0.061 });
      bell(b, t + 0.034, 659.25, 0.101);
      drive(b, t + 0.131, 830.61, 0.412, 0.096);
      drive(b, t + 0.225, 987.76, 0.41, 0.082);
      b.clap(t + 0.267, { hands: 7, gain: 0.081 });
      bell(b, t + 0.342, 1318.51, 0.084);
    },
    pull(b, t) {
      b.tap(t, { what: 'metal', size: 1.2, gain: 0.081 });
      b.tap(t + 0.082, { what: 'metal', size: 0.87, gain: 0.071 });
    },
    spoke(b, t) {
      bell(b, t, 739.99, 0.089);
    },
    slip(b, t) {
      b.drip(t, { hz: 312, len: 0.153, gain: 0.126 });
      b.drip(t + 0.12, { hz: 589, len: 0.177, gain: 0.083 });
    },
    free(b, t) {
      call(b, t);
    },
    stage(b, t) {
      clutch(b, t, 0.046, 4);
    },
  },
  on: { stop: 'stage' },
};
