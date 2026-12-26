/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Talking drums and a wide wooden xylophone in twelve. Spots on one hand, stripes on the other.
import { song } from './sound/score.js';
import { hz } from './sound/theory.js';

export const plan = {
  room: { size: 1.2, wet: 0.16, dull: 0.5 },
  bright: 11, // a soft, low tune: lift the top so a small speaker has something to play
  places: { warm: { what: 'wind', gain: 0.03 } },
  music: song({
    bpm: 114,
    steps: 12,
    bar: 12,
    root: 'Bb3',
    mode: 'major',
    chords: '0 0 3 0 | 0 3 4 0 | 5 5 3 0 | 3 4 0 0',
    parts: [
      {
        hand: '0 . 2 3 . 2 1 . 2 3 . 1',
        near: 'D4',
        pan: -0.4,
        play: (band, when, n) =>
          band.struck(when, { hz: n.hz, kind: 'marimba', len: 0.6, gain: 0.3 * n.loud }),
      },
      {
        hand: '. 4 . . 5 . . 4 . . 3 .',
        near: 'D4',
        pan: 0.4,
        in: [1, 2, 3, 4, 5],
        play: (band, when, n) =>
          band.struck(when, { hz: n.hz, kind: 'marimba', len: 0.45, gain: 0.26 * n.loud }),
      },
      {
        hits: 'X . x . x X . x . x . x',
        pan: 0.6,
        play: (band, when, n) =>
          band.struck(when, {
            hz: 1480,
            kind: [
              [1, 1, 1],
              [1.48, 0.6, 0.7],
            ],
            len: 0.12,
            gain: 0.05 * n.loud,
          }),
      },
      // the drum speaks: it bends up when it asks and down when it tells
      {
        hits: '. . . x - . . . x . x -',
        play: (band, when, n) => {
          const up = band.dice() > 0.5;
          band.blown(when, {
            hz: up ? 210 : 130,
            from: up ? 140 : 210,
            len: 0.07,
            attack: 0.004,
            release: 0.16,
            gain: 0.34 * n.loud,
            shape: 'triangle',
            cut: 900,
            breath: 0,
            vibrato: 0,
          });
        },
      },
      {
        hits: 'X . . . . . X . . . . x',
        play: (band, when, n) => band.kick(when, { hz: 58, gain: 0.46 * n.loud, len: 0.3, snap: 1.8 }),
      },
      {
        tune: `7 - - 9 - - 7 - 5 4 - - | 4 - - - - - . . . . . . | 5 - - 7 - - 10 - 7 5 - - | 4 - - - - - . . . . . . |
               9 - - 11 - - 9 - 7 4 - - | 7 - - 5 - - . . . . . . | 8 - - 6 - - 4 - 6 8 - - | 7 - - - - - . . . . . . |
               9 - - 7 - - 5 - 7 9 - - | 7 - - 5 - - . . . . . . | 10 - - 7 - - 5 - 3 5 - - | 4 - - 2 - - . . . . . . |
               5 - - 3 - - 5 - 7 5 - - | 6 - - 4 - - 1 - - . . . | 0 - - - - - . . . . . . | . . . . . . . . . . . .`,
        root: 'Bb3',
        round: (r) => r % 3 === 1,
        play: (band, when, n) =>
          band.blown(when, {
            hz: n.hz,
            len: n.len * 0.9,
            attack: 0.04,
            gain: 0.15 * n.loud,
            shape: 'sine',
            breath: 0.6,
            vibrato: 16,
          }),
      },
    ],
  }),
  effects: {
    dab: (band, when, o) =>
      band.tap(when, { what: 'skin', size: 0.7 + band.dice() * 0.3, gain: 0.34 * o.gain }),
    fur: (band, when, o) => band.brush(when, { hz: 1700, len: 0.16, gain: 0.2 * o.gain }),
    roll: (band, when, o) =>
      [0, 0.09, 0.18, 0.3].forEach((d, i) =>
        band.tap(when + d, { what: 'skin', size: 1.3 - i * 0.2, gain: 0.26 * o.gain }),
      ),
    water: (band, when, o) => {
      band.whoosh(when, { from: 2600, to: 600, len: 0.9, gain: 0.3 * o.gain });
      [0.5, 0.66, 0.9, 1.1].forEach((d) =>
        band.drip(when + d, { hz: 500 + band.dice() * 500, gain: 0.2 * o.gain }),
      );
    },
    bubble: (band, when, o) =>
      [0, 0.07, 0.17].forEach((d) =>
        band.drip(when + d, { hz: 700 + band.dice() * 600, gain: 0.24 * o.gain }),
      ),
    fuse: (band, when, o) => band.brush(when, { hz: 5200, len: 2.6, gain: 0.2 * o.gain }),
    burst: (band, when, o) => {
      band.duck(when);
      band.boom(when, { gain: 0.6 * o.gain, len: 1.1 });
      [0.1, 0.2, 0.34, 0.5].forEach((d) =>
        band.tap(when + d, { what: 'skin', size: 0.6, gain: 0.3 * o.gain }),
      );
    },
    hello: (band, when, o) =>
      ['F5', 'Bb5'].forEach((n, i) =>
        band.struck(when + i * 0.1, { hz: hz(n), kind: 'marimba', len: 0.4, gain: 0.4 * o.gain }),
      ),
    bark: (band, when, o) =>
      [0, 0.16].forEach((d) =>
        band.blown(when + d, {
          hz: 200,
          from: 320,
          len: 0.06,
          attack: 0.004,
          gain: 0.5 * o.gain,
          cut: 900,
          breath: 0,
          vibrato: 0,
        }),
      ),
  },
};
