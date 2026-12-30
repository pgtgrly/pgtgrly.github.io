/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// "Let go", a night piece in six. A thumb piano rocks like a boat, a low voice under it, and a flute that waits for its turn.
import { song } from './sound/score.js';
const air = [
  '. . . . . . | . . . . . . | 7 - - - 8 9 | 11 - - - - . | 9 - - 8 - 7 | 4 - - - - . | . . 4 7 - 8 | 9 - - - - .',
  '11 - - 12 - 11 | 9 - - - 8 - | 7 - 8 9 - 7 | 4 - - - - . | 5 - - 7 - 9 | 8 - - - - 7 | 7 - - - - - | . . . . . .',
].join(' | ');
const rock = [
  '0 2 4 2 3 1 | 0 2 4 5 3 2 | 1 3 4 3 2 1 | 0 2 3 5 4 2',
  '0 2 4 3 2 1 | 0 1 4 5 4 2 | 1 2 4 3 5 3 | 0 3 4 2 1 .',
].join(' | ');
const bell = (b, t, hz, gain, kind = 'kalimba', len = 1.6) => b.struck(t, { kind, hz, gain, len });
const paper = (b, t, size, gain, hard = 0.35) => b.tap(t, { what: 'paper', size, hard, gain });
const breath = (b, t, from, to, len, gain, q = 0.6) => b.whoosh(t, { from, to, len, gain, q });
export const plan = {
  room: { size: 3.2, wet: 0.36 },
  places: { water: { what: 'sea', gain: 0.022 } },
  opens: { play: 'light', wait: 1.1 },
  music: song({
    root: 'D4',
    mode: 'major',
    bar: 6,
    steps: 8,
    bpm: 84,
    chords: '0 0 3 0 | 5 3 1 4 | 0 2 3 0 | 5 3 4 0',
    parts: [
      {
        tune: air,
        pan: 0.16,
        round: (r) => r > 0,
        play: (b, t, n) =>
          b.flute(t, { hz: n.hz, len: n.len - 0.03, slide: 0.09, breath: 0.32, sway: 9, gain: 0.1 * n.loud }),
      },
      {
        hand: rock,
        near: 'D4',
        pan: -0.2,
        loose: 0.018,
        play: (b, t, n) => b.struck(t, { kind: 'kalimba', hz: n.hz, len: 1.7, gain: 0.13 * n.loud }),
      },
      {
        hand: '. . 4 . . . | . . . . 5 . | . 3 . . . . | . . . 4 . .',
        near: 'D6',
        pan: 0.45,
        loose: 0.03,
        play: (b, t, n) => b.struck(t, { kind: 'glass', hz: n.hz, len: 2.4, gain: 0.034 * n.loud }),
      },
      {
        hold: 'x - - - - -',
        near: 'A3',
        play: (b, t, n) =>
          n.notes.forEach((hz, i) => b.blown(t + 0.06 * i, { hz, len: n.len * 1.35, gain: 0.03 * n.loud })),
      },
      {
        bass: 'x - - - - - | x - - 4 - -',
        play: (b, t, n) => b.bass(t, { hz: n.hz, len: n.len * 1.1, cut: 260, gain: 0.17 * n.loud }),
      },
      {
        hits: 'x . . . . . | . . . o . .',
        in: [1, 2, 3],
        play: (b, t, n) => b.drum(t, { kind: 'deep', hz: 92, gain: 0.16 * n.loud }),
      },
    ],
  }),
  effects: {
    // a wick takes the flame, and it goes on over the water
    light(b, t) {
      breath(b, t, 2600, 700, 0.4, 0.14, 0.5);
      for (let i = 0; i < 10; i++)
        bell(
          b,
          t + 0.25 + 0.075 * i,
          587 * [1, 9 / 8, 1.25, 1.5, 5 / 3][i % 5] * (i > 4 ? 2 : 1),
          0.05,
          'glass',
          1.8,
        );
    },
    // one more goes up
    rise(b, t) {
      paper(b, t, 1.8, 0.14);
      breath(b, t + 0.05, 160, 620, 1.3, 0.13);
      [1, 1.25, 1.5, 2].forEach((k, i) => bell(b, t + 0.12 + 0.13 * i, 440 * k, 0.09));
    },
    wind(b, t) {
      breath(b, t, 240, 900, 0.9, 0.12, 0.8);
      for (let i = 0; i < 5; i++) paper(b, t + 0.08 + 0.09 * i, 0.9 + 0.3 * (i % 3), 0.05);
    },
    night(b, t) {
      breath(b, t, 900, 180, 1.6, 0.12);
      [1, 1.25, 1.5, 15 / 8, 2, 2.5].forEach((k, i) => bell(b, t + 0.35 + 0.16 * i, 294 * k, 0.1));
    },
    morning: (b, t) => [2.5, 2, 1.5, 1.25, 1].forEach((k, i) => bell(b, t + 0.14 * i, 294 * k, 0.08)),
    turn: (b, t) => (breath(b, t, 1400, 260, 0.3, 0.13), paper(b, t + 0.16, 1.6, 0.13)),
    'fall-land': (b, t) => paper(b, t, 1.2, 0.13),
    'fall-pop'(b, t) {
      breath(b, t, 240, 1500, 0.5, 0.15);
      [1, 1.25, 1.5, 2].forEach((k, i) => bell(b, t + 0.06 * i, 587 * k, 0.1));
    },
    'crowd-gate': (b, t) => (bell(b, t, 587, 0.09), bell(b, t + 0.07, 880, 0.08)),
    'crowd-pull': (b, t) => breath(b, t, 180, 760, 0.7, 0.14, 2),
    'crowd-fling': (b, t) => (
      breath(b, t, 1100, 200, 0.5, 0.15),
      b.drum(t, { kind: 'deep', hz: 110, gain: 0.16 })
    ),
    'rim-bounce': (b, t) => bell(b, t, 1175, 0.036, 'glass', 0.5),
    'rim-shatter': (b, t) => (bell(b, t, 1480, 0.07, 'glass'), paper(b, t, 0.8, 0.1)),
    'rim-pop': (b, t) => [1, 1.25, 1.5].forEach((k, i) => bell(b, t + 0.05 * i, 1175 * k, 0.07, 'glass')),
    'grains-slide': (b, t) => b.brush(t, { hz: 3200, len: 0.5, gain: 0.09 }),
  },
  on: { app: 'turn' },
};
