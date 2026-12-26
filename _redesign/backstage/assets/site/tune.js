/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// First they tune up. Then somebody lifts a stick, and it is a march with its shoes on the wrong feet.
import { song } from './sound/score.js';
import { hz } from './sound/theory.js';

const SHOW = [1, 2, 3, 4, 5, 6, 7, 8];
export const plan = {
  room: { size: 1.6, wet: 0.2, dull: 0.5 },
  places: { house: { what: 'room', gain: 0.12 } },
  music: song({
    bpm: 111,
    steps: 8,
    bar: 8,
    root: 'Bb4',
    mode: 'major',
    chords: '0 0 4 0 | 3 0 1 4 | 5 2 3 0 | 1 4 0 0',
    parts: [
      // tuning: everybody finds an A in their own time
      {
        hits: 'x . . o . x . . o . . x . o . . . x . o . . x . . . o',
        in: [0],
        play: (band, when) => {
          const h = [220, 440, 293.7, 659.3, 440, 196, 880][Math.floor(band.dice() * 7)];
          band.pan(band.dice() * 1.6 - 0.8).blown(when, {
            hz: h,
            from: h * (0.94 + band.dice() * 0.04),
            len: 0.8 + band.dice() * 1.6,
            attack: 0.15,
            release: 0.4,
            gain: 0.05,
            shape: 'sawtooth',
            cut: 1700,
            breath: 0.05,
            vibrato: 20,
          });
        },
      },
      {
        tune: `4 - 4 - 2 4 7 - | 4 - - - . . . . | 6 - 6 - 4 6 8 - | 7 - - - . . . . |
               5 - 5 - 7 5 3 - | 4 - 2 - . . . . | 3 - 5 - 3 1 3 - | 4 - 6 - . . . . |
               7 - 7 - 9 7 5 - | 6 - 4 - . . . . | 5 - 7 - 10 7 5 - | 4 - 2 - . . . . |
               3 - 1 - 3 5 8 - | 6 - 4 - 1 - 3 - | 0 - 2 - 4 - 7 - | 7 - . . . . . .`,
        in: SHOW,
        round: (r) => r % 3 !== 2,
        pan: 0.2,
        play: (band, when, n) =>
          band.blown(when, {
            hz: n.hz,
            len: n.len * 0.75,
            attack: 0.02,
            release: 0.05,
            gain: 0.13 * n.loud,
            shape: 'square',
            cut: 2100,
            breath: 0.12,
            vibrato: 10,
          }),
      },
      {
        bass: 'x - . . 4 - . .',
        in: SHOW,
        play: (band, when, n) => band.pluck(when, { hz: n.hz, len: 0.7, gain: 0.46, bright: 0.15 }),
      },
      {
        hold: '. . x . . . x .',
        in: SHOW,
        near: 'D4',
        pan: -0.35,
        play: (band, when, n) =>
          n.notes.forEach((h) =>
            band.blown(when, {
              hz: h,
              len: 0.09,
              attack: 0.015,
              release: 0.05,
              gain: 0.055,
              shape: 'sawtooth',
              cut: 1300,
              breath: 0.05,
              vibrato: 0,
            }),
          ),
      },
      {
        bass: '. . . . . . . . | . . . . . . . . | . . . . . . . . | . . . . 4 - 2 -',
        in: SHOW,
        play: (band, when, n) =>
          band.blown(when, {
            hz: n.hz * 2,
            from: n.hz * 1.7,
            len: 0.2,
            attack: 0.03,
            gain: 0.2,
            shape: 'sawtooth',
            cut: 900,
            breath: 0.05,
            vibrato: 0,
          }),
      },
      {
        hits: 'X . . . X . . . | X . . . X . x x',
        in: SHOW,
        play: (band, when, n) =>
          n.loud > 0.8
            ? band.kick(when, { gain: 0.34, len: 0.24, hz: 60 })
            : band.snare(when, { gain: 0.13, len: 0.09 }),
      },
      {
        hits: '. . x . . . x .',
        in: SHOW,
        pan: 0.4,
        play: (band, when) => band.snare(when, { gain: 0.09, len: 0.08 }),
      },
    ],
  }),
  effects: {
    hello: (band, when, o) =>
      ['F5', 'Bb5'].forEach((n, i) =>
        band.blown(when + i * 0.12, { hz: hz(n), len: 0.09, gain: 0.2 * o.gain, shape: 'square', cut: 2000 }),
      ),
    bark: (band, when, o) =>
      [0, 0.15].forEach((d) => band.tap(when + d, { what: 'wood', size: 2, gain: 0.75 * o.gain })),
  },
};
