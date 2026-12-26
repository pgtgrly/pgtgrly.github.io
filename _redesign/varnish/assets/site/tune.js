/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Four old viols in a slow dance. It starts out brown; at each stop a little more of the top comes back, as if somebody were cleaning it.
import { song } from './sound/score.js';
import { hz } from './sound/theory.js';

const clean = (stop) => [420, 700, 1100, 1700, 2500, 3400][Math.min(5, stop)];
export const plan = {
  room: { size: 2.3, wet: 0.24, dull: 0.6 },
  music: song({
    bpm: 66,
    steps: 8,
    bar: 8,
    root: 'G4',
    mode: 'minor',
    chords: '0 4+ 0 6 | 2 6 0 4+ | 5 2 3 0 | 1 4+ 0 0',
    parts: [
      {
        tune: `4 - - - 2 - 3 - | 4 - 6# - 4 - 1 - | 2 - - - 4 - 7 - | 6 - - - 3 - . . |
               4 - - - 6 - 4 - | 8 - 6 - 3 - 6 - | 7 - - - 4 - 2 - | 6# - - - 4 - . . |
               9 - - - 7 - 5 - | 6 - 8 - 6 - 4 - | 5 - - - 7 - 5 - | 4 - - - 2 - . . |
               3 - - - 5 - 3 - | 4 - 1 - 3 - 6# - | 0 - - - - - - - | . . . . . . . .`,
        play: (band, when, n) =>
          band.blown(when, {
            hz: n.hz,
            len: n.len * 0.97,
            attack: 0.09,
            release: 0.22,
            gain: 0.1 * n.loud,
            shape: 'sawtooth',
            cut: clean(n.mood),
            breath: 0.05,
            vibrato: 9,
          }),
      },
      {
        hold: 'x - - - x - - -',
        near: 'D4',
        play: (band, when, n) =>
          n.notes.forEach((h, i) =>
            band.pan(i * 0.6 - 0.6).blown(when, {
              hz: h,
              len: n.len * 0.96,
              attack: 0.12,
              release: 0.25,
              gain: 0.05,
              shape: 'sawtooth',
              cut: clean(n.mood) * 0.8,
              breath: 0.03,
              vibrato: 7,
            }),
          ),
      },
      {
        bass: 'x - - - 4 - - -',
        play: (band, when, n) =>
          band.blown(when, {
            hz: n.hz,
            len: n.len * 0.96,
            attack: 0.1,
            release: 0.25,
            gain: 0.13,
            shape: 'sawtooth',
            cut: 500,
            breath: 0.03,
            vibrato: 6,
          }),
      },
      {
        hand: '. 0 . 1 . 2 . 3',
        near: 'Bb4',
        in: [2, 3, 4, 5],
        pan: 0.35,
        loose: 0.02,
        play: (band, when, n) => band.pluck(when, { hz: n.hz, len: 1.1, gain: 0.13, bright: 0.6 }),
      },
      {
        hits: 'X . . . o . o .',
        in: [1, 2, 3, 4, 5],
        pan: -0.2,
        play: (band, when, n) => band.tap(when, { what: 'skin', size: 1.9, gain: 0.34 * n.loud }),
      },
    ],
  }),
  // what the visitor does, and the noise it makes (see sound/along.js)
  on: {
    '.bang': ['fuse', ['burst', { wait: 2 }]],
    '.brown': 'pour',
    scene: 'swab',
    stroke: 'swab',
    stop: 'lamp',
    app: 'lamp',
    'button': 'lamp',
  },
  effects: {
    swab: (band, when, o) => band.brush(when, { hz: 1500, len: 0.2, gain: 0.26 * o.gain }),
    lamp: (band, when, o) => {
      band.tap(when, { what: 'metal', size: 1.1, gain: 0.12 * o.gain });
      band.tap(when + 0.01, { what: 'wood', size: 0.8, gain: 0.3 * o.gain });
    },
    pour: (band, when, o) => {
      for (let i = 0; i < 8; i++)
        band.drip(when + i * 0.12, { hz: 300 + i * 30, len: 0.13, gain: 0.2 * o.gain });
    },
    fuse: (band, when, o) => band.brush(when, { hz: 5000, len: 1.9, gain: 0.16 * o.gain }),
    burst: (band, when, o) => {
      band.duck(when);
      band.boom(when, { gain: 0.5 * o.gain, len: 1.2 });
      [0.3, 0.38, 0.5].forEach((d) => band.tap(when + d, { what: 'wood', size: 0.6, gain: 0.2 * o.gain }));
    },
    hello: (band, when, o) =>
      ['D5', 'G5'].forEach((n, i) =>
        band.blown(when + i * 0.17, {
          hz: hz(n),
          len: 0.14,
          attack: 0.03,
          gain: 0.18 * o.gain,
          shape: 'sawtooth',
          cut: 2200,
        }),
      ),
    bark: (band, when, o) =>
      [0, 0.17].forEach((d) => band.brush(when + d, { gain: 0.9 * o.gain, len: 0.09, hz: 1300 })),
  },
};
