/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// “Through the open window”. A study in three for two sets of hands,
// E minor out to G and back. The last G sharp turns to G on the repeat.
import { song } from './sound/score.js';

const upper = [
  '4 - - 3 2 1 | 0 - 2 - 4 . | 5 - 4 - 3 2 | 1 - - . 4 .',
  '7 - 6 5 4 2 | 3 - 1 2 0 . | -1# - 1 . 3 1 | 0 - - - . .',
  '6 - 4 5 6 7 | 8 - 7 6 5 4 | 5 - 3 - 2 . | 4 - - - . .',
  '5 . 6 7 8 9 | 6 . 4 - 2 4 | 3 - 2 - 1 0 | -1# - - . 1 .',
  '2 - 1 . 0 1 | 3 - 5 4 3 . | 4 - 5 . 7 4 | 6# - - 5 4 3',
  '2 - . 4 3 2 | 3 5 4 - 3 2 | 1 - - 0 -1# . | 0 - - - 2# -',
].join(' | ');

function nylon(b, t, hz, gain) {
  // Limit the number of different samples. Open strings in a strum
  // are also present in the score, right down to the bass E.
  b.pluck(t, { hz, bright: 0.38, len: 1.17, gain });
}
// An open E minor tuning. The six notes sound as the pick reaches them.
const E = [82.4069, 123.4708, 164.8138, 195.9977, 246.9417, 329.6276];
function rake(b, t, reverse = false) {
  for (let i = 0; i < 6; i++) nylon(b, t + 0.166 + i * 0.039, E[reverse ? 5 - i : i], 0.169 - i * 0.009);
}
function tool(b, t, size, gain = 0.094) {
  b.tap(t, { what: 'wood', size, gain });
}
function over(b, t, hz, gain = 0.056) {
  b.keys(t, { hz, len: 0.827, bite: 0.871, ratio: 2.01, gain });
}

export const plan = {
  room: { size: 1.97, wet: 0.186 },
  bright: 2.71,
  music: song({
    root: 'E4',
    mode: 'minor',
    bpm: 84,
    steps: 8,
    bar: 6,
    chords: '0 0 3 4+ | 5 1 4+ 0 | 2 6 5 2 | 3 0 1 4+ | 0 3 0 4+ | 5 3 4+ 0+',
    parts: [
      {
        tune: upper,
        pan: -0.17,
        loose: 0.008,
        play: (b, t, n) => nylon(b, t, n.hz, (n.len > 1 ? 0.188 : 0.151) * n.loud),
      },
      {
        hand: '. 0 . 1 . 2 | . 0 . 2 1 0 | . 1 2 . . 1 | . 1 . 2 . .',
        near: 'G3',
        pan: 0.16,
        loose: 0.017,
        play: (b, t, n) => nylon(b, t, n.hz, 0.094 * n.loud),
      },
      {
        bass: 'x - - 4 - . | x - 4 - 2 . | x - - . 4 . | x - - 4 - .',
        root: 'E2',
        pan: -0.084,
        play: (b, t, n) => nylon(b, t, n.hz, (n.len > 1 ? 0.189 : 0.139) * n.loud),
      },
      {
        tune: '4 - - - . . | 5 - - 1 - . | 3 - - - 4 - | 0 - - - . .',
        in: [1, 3, 4],
        pan: 0.34,
        root: 'E3',
        play: (b, t, n) =>
          b.blown(t, {
            hz: n.hz,
            breath: 0.081,
            vibrato: 10,
            attack: 0.203,
            len: n.len * 0.93,
            gain: 0.053 * n.loud,
            cut: 1219,
          }),
      },
      {
        hand: '. . . 1 - - | . . . 3 - - | . . 1 . . 2 | 2 - - . . .',
        near: 'C5',
        pan: 0.21,
        in: [0, 4],
        round: (r) => r % 2 === 1,
        play: (b, t, n) => over(b, t, n.hz, 0.034),
      },
      {
        hits: '. . . . . o | . . . . . . | . . . . . o | . . o . . .',
        pan: -0.3,
        in: [2, 3],
        play: (b, t, n) => b.brush(t, { hz: 816, len: 0.17, gain: 0.044 * n.loud }),
      },
    ],
  }),
  effects: {
    strum: (b, t) => rake(b, t),
    return: (b, t) => rake(b, t, true),
    wind(b, t) {
      tool(b, t, 0.68, 0.061);
      b.blown(t + 0.072, {
        hz: 329.628,
        from: 264,
        vibrato: 3,
        attack: 0.053,
        breath: 0.043,
        len: 0.59,
        gain: 0.066,
      });
      nylon(b, t + 0.673, E[5], 0.171);
    },
    shave(b, t) {
      tool(b, t, 0.98, 0.124);
      b.whoosh(t + 0.116, { from: 487, to: 1803, q: 1.1, len: 0.82, gain: 0.118 });
      b.brush(t + 0.18, { hz: 1407, len: 0.71, gain: 0.116 });
      tool(b, t + 1.034, 1.38, 0.108);
    },
    lid(b, t) {
      tool(b, t, 0.76, 0.092);
      tool(b, t + 0.132, 1.4, 0.111);
      b.whoosh(t + 0.19, { from: 1134, to: 402, q: 1.34, len: 0.68, gain: 0.081 });
      nylon(b, t + 0.84, E[3], 0.152);
    },
    click(b, t) {
      tool(b, t, 0.45, 0.132);
      b.tap(t + 0.041, { what: 'metal', size: 0.59, gain: 0.047 });
    },
    tick: (b, t) => tool(b, t, 0.68, 0.106),
    tock: (b, t) => tool(b, t, 0.974, 0.1),
    nickel(b, t) {
      b.tap(t, { what: 'metal', gain: 0.071, size: 1.15 });
      nylon(b, t + 0.088, E[2], 0.152);
    },
    slide(b, t) {
      b.whoosh(t, { from: 3096, to: 415, q: 2.02, len: 0.233, gain: 0.103 });
      nylon(b, t + 0.21, E[1], 0.139);
    },
    harmonic(b, t) {
      over(b, t, E[5] * 2);
      over(b, t + 0.049, E[4] * 4, 0.049);
    },
    fret(b, t) {
      tool(b, t, 0.72, 0.071);
      nylon(b, t + 0.043, E[4], 0.159);
    },
    touch: (b, t) => tool(b, t, 0.85, 0.041),
  },
  on: { stop: 'touch' },
};
