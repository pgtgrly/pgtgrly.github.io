/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Two whistles for the headland. A short 6/8 march. The rails take
// the tune over from the wheelhouse for the eight bars before the return.
import { song } from './sound/score.js';
const whistle = [
  '4 . 4 5 - 4 | 2 - 0 1 - . | 3 - 2 1 - 2 | 0 - - . . 1',
  '2 - 4 5 - 6 | 7 - 4 2 . 4 | 3 2 0 -2 - 0 | 1 - - - . 5',
  '4 . 4 5 - 4 | 2 - 0 1 - . | 3 - 2 1 3 1 | 0 - 0 -2 - .',
  '1 - 3 2 . 0 | 4 - 5 6 - 3 | 3 2 1 2 - 1 | 0 - - - . .',
  '5 - - 7 - 5 | 4 5 4 3 - . | 2 - 3 4 - 2 | 1 - - - . .',
  '6 - - 7 6 5 | 4 - 2 5 - 4 | 3 1 3 2 - 1 | 4 - - - - .',
  '4 . 4 5 - 4 | 2 - 0 1 - . | 3 - 2 1 - 2 | 0 - - . . 1',
  '2 - 4 5 - 6 | 7 4 6 5 - 3 | 3 2 0 -2 - 1 | 0 - - - . .',
].join(' | ');
function ratchet(b, t, n, gain) {
  for (let i = 0; i < n; i++) {
    const k = i / n;
    b.tap(t + 0.061 * i + 0.095 * k * k, {
      what: 'metal',
      hard: 0.74,
      size: 0.64 + 0.35 * k,
      gain: gain * (1 - k * 0.42),
    });
  }
}
function steam(b, t) {
  b.whoosh(t, { from: 700, to: 3900, q: 0.95, len: 0.26, gain: 0.17 });
  b.whoosh(t + 0.09, { from: 2670, to: 310, q: 0.74, len: 0.68, gain: 0.11 });
}
export const plan = {
  room: { size: 1.17, wet: 0.13 },
  music: song({
    root: 'G3',
    mode: 'mixolydian',
    steps: 8,
    bar: 6,
    bpm: 98,
    swing: 0.047,
    chords: '0 0 3 0 | 2 0 3 4+ | 0 0 3 0 | 1 4 6 0 | 3 6 0 4 | 6 0 1 4+ | 0 0 3 0 | 2 0 6 0',
    parts: [
      {
        tune: whistle,
        root: 'G4',
        pan: 0.09,
        loose: 0.008,
        play: (b, t, n) => {
          if (n.step % 192 >= 96 && n.step % 192 < 144)
            b.keys(t, { hz: n.hz, len: 0.2 + n.len, gain: 0.126, bite: 1.35 });
          else
            b.blown(t, {
              hz: n.hz,
              len: n.len * 0.79,
              attack: 0.052,
              release: 0.092,
              breath: 0.29,
              gain: 0.114,
            });
        },
      },
      {
        bass: 'x - . 4 . . | 2 . . 4 - . | x - . x 4 . | x . . 4 . 2',
        root: 'G2',
        play: (b, t, n) => b.bass(t, { hz: n.hz, cut: 598, gain: 0.167, len: n.len * 0.73 }),
      },
      {
        hold: '. x . . x . | . x . . x x',
        near: 'F3',
        pan: -0.28,
        play: (b, t, n) =>
          n.notes.forEach((hz, j) => b.pluck(t + 0.016 * j, { hz, len: 0.32, gain: 0.048, bright: 0.43 })),
      },
      {
        hand: 'x - . . 2 1 | 3 - - 2 - . | 1 . 2 3 - 1 | 2 - - . . .',
        near: 'G3',
        in: [2, 4],
        pan: 0.2,
        play: (b, t, n) =>
          b.horn(t, { hz: n.hz, len: 0.8 * n.len, bright: 3.8, attack: 0.063, release: 0.13, gain: 0.054 }),
      },
      {
        hits: 'X . . x . . | X . . x . o',
        in: [0, 1, 2, 3],
        play: (b, t, n) => b.drum(t, { kind: n.loud > 0.8 ? 'deep' : 'dry', hz: 225, gain: n.loud * 0.125 }),
      },
      {
        hits: '. . o . x o | . x o . . x | . . o . x o | . x o x x .',
        pan: -0.19,
        loose: 0.013,
        play: (b, t, n) => b.tap(t, { what: 'wood', size: 0.55, gain: n.loud * 0.077 }),
      },
      {
        hits: 'X . . . . . | . . . x . .',
        in: [0, 1, 3],
        pan: 0.34,
        play: (b, t, n) => b.tap(t, { what: 'metal', hard: 0.4, size: 0.67, gain: n.loud * 0.074 }),
      },
    ],
  }),
  effects: {
    hoist: (b, t) => {
      ratchet(b, t, 9, 0.104);
      b.whoosh(t + 0.02, { from: 290, to: 1200, q: 2.2, len: 0.69, gain: 0.103 });
      b.tap(t + 0.805, { what: 'metal', hard: 0.82, size: 2.06, gain: 0.34 });
    },
    load: (b, t) => {
      ratchet(b, t, 6, 0.114);
      b.tap(t + 0.61, { what: 'wood', hard: 0.54, size: 2.11, gain: 0.29 });
    },
    horn: (b, t) => {
      steam(b, t);
      for (const [i, hz] of [146.83, 196, 293.7].entries()) {
        b.horn(t + i * 0.019, {
          hz,
          len: 0.66,
          bright: 6.4,
          attack: 0.066,
          release: 0.32,
          gain: 0.14 - 0.021 * i,
        });
        b.horn(t + 0.91 + i * 0.019, {
          hz,
          len: 0.29,
          bright: 5.9,
          attack: 0.06,
          release: 0.14,
          gain: 0.098 - 0.022 * i,
        });
      }
    },
    signal: (b, t) => {
      b.struck(t, { kind: 'bell', hz: 739.99, len: 1.17, gain: 0.144 });
      for (let i = 0; i < 11; i++)
        b.tap(t + 0.26 + i * 0.14, { what: 'metal', size: i % 2 ? 0.82 : 1.56, hard: 0.62, gain: 0.13 });
      steam(b, t + 1.52);
    },
    lamp: (b, t) => {
      b.tap(t, { what: 'metal', hard: 0.48, size: 1.45, gain: 0.18 });
      b.struck(t + 0.088, { kind: 'bell', hz: 493.88, len: 2.54, gain: 0.105 });
      b.horn(t + 0.43, { hz: 98, len: 0.89, bright: 4, gain: 0.121, attack: 0.25, release: 0.46 });
    },
    catch: (b, t) => {
      b.tap(t, { what: 'metal', hard: 0.74, size: 1.21, gain: 0.204 });
      b.tap(t + 0.093, { what: 'metal', hard: 0.4, size: 0.71, gain: 0.151 });
    },
    wash: (b, t) => b.whoosh(t, { from: 108, to: 1210, len: 0.51, q: 0.59, gain: 0.09 }),
  },
  on: { app: 'catch', stop: 'wash' },
};
