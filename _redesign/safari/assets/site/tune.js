/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// “Long shadows”. A six-beat walk in G. In the middle distance the
// melody moves from the marimba to a breathy wooden flute.
import { song } from './sound/score.js';

const trail = [
  '0 . 1 2 - 1 | 0 . . -2 0 . | 3 . 2 1 . 0 | -1 - . -2 . .',
  '2 - 3 4 - 2 | 1 . 0 1 . . | -1 . -2 1 . 0 | 0 - - . . .',
  '3 4 5 . 7 5 | 4 - 2 1 - . | 2 1 0 . 1 3 | 4 - - . 4 3',
  '2 . 0 -1 - . | 0 . 2 3 . 1 | 2 - . 1 . -1 | 0 - - - . .',
].join(' | ');
const bars = (b, t, n) =>
  b.struck(t, { hz: n.hz, kind: 'marimba', gain: 0.286 * n.loud, len: n.len + 0.44, attack: 0.007 });
const songbird = (b, t, n) => b.flute(t, { hz: n.hz, len: 0.94 * n.len, gain: 0.109 * n.loud, air: 0.165 });
const roll = (b, t, level) => {
  b.whoosh(t, { len: 0.47, gain: 0.118 * level, from: 341, to: 1208 });
  b.brush(t + 0.1, { len: 0.52, gain: 0.193 * level, hz: 1733 });
  for (let n = 0; n < 4; n++)
    b.struck(t + 0.23 + n * 0.083, { hz: 586 + 129 * n, kind: 'marimba', len: 0.19, gain: 0.096 * level });
};
function splash(b, t) {
  roll(b, t, 1);
  roll(b, t + 0.78, 0.86);
  b.tap(t + 1.18, { what: 'wood', size: 1.3, gain: 0.19 });
}
export const plan = {
  room: { size: 2.247, wet: 0.24 },
  music: song({
    root: 'G4',
    mode: 'pentatonic',
    steps: 8,
    bpm: 83,
    bar: 6,
    chords: '0 3 1 2 | 3 1 2 0 | 3 4 1 2 | 0 3 2 0 | 3 2 1 2 | 3 4 1 0 | 0 1 4 1 | 3 0 2 0',
    parts: [
      { tune: trail, in: [0, 2, 3], pan: -0.248, loose: 0.013, play: bars },
      { tune: trail, in: [1, 4], pan: 0.25, play: songbird },
      {
        tune: '. . . 2 4 5 | 4 - - - . . | . . . 5 4 2 | 3 - 2 - . . | . . . 5 3 2 | 1 - - . . . | . . . 3 - 4 | 5 - - . . .',
        in: [0, 3],
        pan: 0.167,
        play: songbird,
      },
      {
        hand: '0 2 . 1 . 3 | 2 . . 1 . 0 | 0 . 3 . 2 1 | . 1 . 3 . 2',
        near: 'D3',
        size: 4,
        loud: 0.62,
        pan: -0.373,
        play: bars,
      },
      {
        bass: 'x - . 2 - . | x - - . 3 2 | x . . 2 - . | x - - - . .',
        root: 'G2',
        play: (b, t, n) => b.pluck(t, { hz: n.hz, len: n.len + 0.33, gain: 0.278 * n.loud, bright: 0.23 }),
      },
      {
        hits: 'X . o x . . | x . . X o x',
        loud: (m) => (m === 4 ? 0.4 : 0.93),
        play: (b, t, n) => b.tap(t, { what: 'skin', size: 1.97, hard: 0.43, gain: 0.276 * n.loud }),
      },
      {
        hits: '. x . . o . | . x o . . .',
        in: [0, 1, 2],
        pan: 0.25,
        play: (b, t, n) => b.brush(t, { hz: 3191, len: 0.101, gain: 0.078 * n.loud }),
      },
    ],
  }),
  effects: {
    herd(b, t) {
      for (let j = 0; j < 8; j++)
        b.tap(t + 0.249 * j, {
          what: 'skin',
          hard: 0.52,
          size: 2.02 - 0.13 * (j % 3),
          gain: 0.335 - j * 0.019,
        });
      b.horn(t + 0.173, { hz: 293.66, len: 0.53, gain: 0.125, bright: 3.43, attack: 0.093 });
      b.horn(t + 0.704, { hz: 195.99, len: 0.79, gain: 0.083, bright: 3.31, attack: 0.1 });
    },
    sip(b, t) {
      roll(b, t + 1.01, 0.79);
    },
    splash,
    roar(b, t) {
      b.whoosh(t + 0.33, { from: 460, to: 91, len: 1.19, gain: 0.28 });
      b.horn(t + 0.466, { hz: 98, len: 0.97, gain: 0.09, bright: 4.7, attack: 0.203 });
      b.brush(t + 0.47, { len: 1.14, hz: 658, gain: 0.24 });
    },
    wish(b, t) {
      b.whoosh(t, { from: 3220, to: 497, len: 0.76, gain: 0.091 });
      for (const [i, hz] of [1568, 1174.66, 987.77, 783.99, 585.33, 391.99].entries()) {
        b.struck(t + i * 0.113, { hz, len: 1.91, kind: 'marimba', gain: 0.123 });
      }
    },
  },
  on: { app: 'splash' },
};
