/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Five beats to sweep from east to west. A glass overtone on the raised
// fourth answers a soft electric piano as the short and long pulses trade.
import { song } from './sound/score.js';
const melody = [
  '0 - 7 6 - 4 - 3 2 - | 1 - - 3 4 - - . 3 1 | 2 - 4 5 - 4 - 2 1 - | -1 - - 1 - 0 - - . .',
  '4 - 6 7 - 9 - 7 6 - | 8 - - 7 4 - 3 - . . | . . 4 6 7 - - 6 4 - | 3 - 1 0 - -1 - - . .',
  '2 3 4 - 2 3 - 0 - . | 1 - - 3 4 6 - 3 - . | 2 - 4 7 - 6 4 2 - . | 1 - - - 3 4 - - . .',
  '. . 3 4 6 7 - - - 6 | 8 - - 7 6 4 - 3 1 - | 2 4 7 - 5 4 2 1 - 0 | -2 - - 0 - -1 - . . .',
  '7 - 6 4 - 3 - - 2 1 | 4 - - 6 5 4 - - . 1 | 2 - - 3 4 - 3 1 0 - | -1 - 1 0 - - - . . .',
].join(' | ');
const chime = (b, t, hz, gain, kind = 'glass') => b.struck(t, { hz, gain, kind, len: 1.87 });
const relay = (b, t, len) => {
  b.tap(t, { what: 'metal', hard: 0.18, size: 1.76, gain: 0.071 });
  b.pad(t, {
    hz: 659.26,
    len,
    shape: 'sine',
    attack: 0.012,
    release: 0.052,
    spread: 0.25,
    cut: 1830,
    gain: 0.156,
  });
};
export const plan = {
  room: { size: 1.96, wet: 0.181 },
  music: song({
    root: 'E4',
    mode: 'lydian',
    steps: 8,
    bar: 10,
    bpm: 108,
    chords: '0 1 5 4 | 0 1 2 4 | 5 1 0 4 | 3 4 5 2 | 0 1 4 0',
    parts: [
      {
        tune: melody,
        pan: -0.117,
        loose: 0.009,
        play(b, t, n) {
          b.keys(t, { hz: n.hz, len: n.len + 0.72, ratio: 2, bite: 0.72, gain: 0.156 * n.loud });
          if (n.step % 5 === 0) chime(b, t + 0.012, n.hz * 2, 0.052 * n.loud);
        },
      },
      {
        hand: '0 . 2 3 . 1 . 2 . 3 | . 1 3 . 2 . 3 4 . .',
        near: 'G3',
        size: 4,
        pan: 0.385,
        loud: (i) => (i === 4 ? 0.37 : 0.94),
        play: (b, t, n) => b.pluck(t, { hz: n.hz, len: 0.77, bright: 0.48, gain: 0.119 * n.loud }),
      },
      {
        hold: 'x - - - - - - - - -',
        near: 'F3',
        size: 3,
        pan: -0.24,
        play: (b, t, n) => {
          for (const hz of n.notes)
            b.pad(t, {
              hz,
              len: n.len * 0.8,
              attack: 0.33,
              release: 0.8,
              cut: 777,
              spread: 7,
              gain: 0.05 * n.loud,
            });
        },
      },
      {
        bass: 'x - - . . 4 - . x . | x - - 2 . 4 - . . .',
        root: 'E2',
        play: (b, t, n) => b.bass(t, { hz: n.hz, len: n.len + 0.13, cut: 350, gain: 0.245 * n.loud }),
      },
      {
        hits: 'X . . o . x . . . o | X . . x . x . x . .',
        in: [1, 2, 3],
        play: (b, t, n) => b.kick(t, { gain: n.loud * 0.249, hz: 53, len: 0.23, snap: 2.25 }),
      },
      {
        hits: '. . o . x . . X . o',
        in: [0, 2, 3],
        pan: -0.45,
        loose: 0.012,
        play: (b, t, n) => b.brush(t, { hz: 4713, len: 0.107, gain: n.loud * 0.137 }),
      },
      {
        tune: '. . . . 3 4 - - 2 . | 1 - - . . . . 4 1 . | 2 - 1 . 0 - - . . . | . . 1 2 . -1 - - . .',
        root: 'E4',
        in: [0, 1, 4],
        pan: 0.29,
        play: (b, t, n) => chime(b, t, n.hz, 0.081 * n.loud, 'kalimba'),
      },
    ],
  }),
  effects: {
    glass(b, t) {
      for (const [i, hz] of [329.63, 493.88, 622.25, 987.77].entries())
        chime(b, t + i * 0.084, hz, 0.123 - i * 0.013);
      b.whoosh(t, { from: 477, to: 1594, q: 1.3, len: 0.76, gain: 0.104 });
    },
    shutter(b, t) {
      b.tap(t, { what: 'metal', size: 2.35, hard: 0.18, gain: 0.166 });
      b.tap(t + 0.063, { what: 'plastic', size: 1.52, hard: 0.46, gain: 0.129 });
    },
    dot: (b, t) => relay(b, t, 0.16),
    dash: (b, t) => relay(b, t, 0.51),
    project(b, t) {
      b.whoosh(t, { from: 261, to: 1481, len: 0.31, gain: 0.137 });
      chime(b, t + 0.141, 659.26, 0.133);
      chime(b, t + 0.334, 1318.51, 0.091);
    },
    motor(b, t) {
      b.whoosh(t, { from: 166, to: 767, len: 1.22, q: 3, gain: 0.272 });
      b.whoosh(t + 0.47, { from: 558, to: 119, len: 1.1, q: 4, gain: 0.264 });
      for (let i = 0; i < 14; i++) b.brush(t + i * 0.077, { hz: 830 - 23 * i, len: 0.12, gain: 0.069 });
    },
    umbra(b, t) {
      b.struck(t, { hz: 83.37, kind: 'gong', len: 3.58, gain: 0.209 });
      b.pad(t, { hz: 246.94, len: 1.53, cut: 741, attack: 0.81, release: 1.55, gain: 0.089 });
      chime(b, t + 1.65, 987.77, 0.132);
    },
    wheel: (b, t) => b.tap(t, { what: 'metal', size: 1.36, hard: 0.24, gain: 0.109 }),
  },
  on: { app: 'wheel' },
};
