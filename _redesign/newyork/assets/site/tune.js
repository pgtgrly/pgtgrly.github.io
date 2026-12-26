/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// A muted horn on a fire escape somewhere above the traffic, two in the morning, nobody in a hurry.
import { song } from './sound/score.js';
import { hz } from './sound/theory.js';

export const plan = {
  room: { size: 2.4, wet: 0.3, dull: 0.6 },
  places: { street: { what: 'room', gain: 0.3 }, rain: { what: 'rain', gain: 0.02 } },
  music: song({
    bpm: 63,
    steps: 12,
    bar: 12,
    root: 'F4',
    mode: 'minor',
    chords: '0 3 6 2 | 5 1 4+ 0 | 3 6 2 5 | 1 4+ 0 0',
    parts: [
      {
        tune: `4 - - 5 - 7 6 - - 4 - - | 3 - - - - - 5 - - 7 - - | 8 - - 6 - 5 3 - - 1 - - | 4 - - - - - - - . . . . |
               7 - - 9 - 7 5 - - 4 - - | 3 - - - - - 1 - - 5 - - | 6# - - 8 - 7 6# - - 4 - - | 7 - - - - - - - . . . . |
               10 - - 9 - 7 5 - - 7 - - | 6 - - - - - 3 - - 8 - - | 9 - - 8 - 6 4 - - 6 - - | 5 - - - - - 7 - . . . . |
               5 - - 7 - 5 3 - - 1 - - | 4 - - - - - 6# - - 8 - - | 7 - - - - - 2 - - 0 - - | 0 - - - - - . . . . . .`,
        round: (r) => r % 3 !== 2,
        loose: 0.05,
        pan: 0.2,
        play: (band, when, n) =>
          band.blown(when, {
            hz: n.hz,
            from: n.hz * 0.96,
            len: n.len * 0.95,
            attack: 0.06,
            release: 0.25,
            gain: 0.14 * n.loud,
            shape: 'sawtooth',
            cut: 1250,
            breath: 0.16,
            vibrato: 22,
          }),
      },
      {
        hold: '. . . x - - . . . x - .',
        size: 4,
        near: 'C4',
        pan: -0.3,
        loose: 0.03,
        play: (band, when, n) =>
          n.notes.forEach((h, i) =>
            band.keys(when + i * 0.01, { hz: h, len: 1.3, gain: 0.05 * n.loud, bite: 0.7 }),
          ),
      },
      {
        bass: 'x - - 2 - . 4 - - 5 - .',
        play: (band, when, n) => band.pluck(when, { hz: n.hz, len: 1.1, gain: 0.5, bright: 0.08 }),
      },
      {
        hits: 'x . . x . o x . . x . o',
        pan: 0.35,
        play: (band, when, n) => band.brush(when, { gain: 0.1 * n.loud, len: 0.28 }),
      },
      { hits: '. . . o . . . . . o . .', play: (band, when) => band.hat(when, { gain: 0.05, len: 0.06 }) },
    ],
  }),
  effects: {
    hello: (band, when, o) =>
      ['C5', 'F5'].forEach((n, i) =>
        band.blown(when + i * 0.16, {
          hz: hz(n),
          len: 0.13,
          gain: 0.2 * o.gain,
          shape: 'sawtooth',
          cut: 1400,
          breath: 0.1,
        }),
      ),
    bark: (band, when, o) =>
      [0, 0.17].forEach((d) =>
        band.blown(when + d, {
          hz: 290,
          from: 170,
          len: 0.06,
          gain: 0.36 * o.gain,
          shape: 'sawtooth',
          cut: 1100,
          breath: 0.4,
          vibrato: 0,
        }),
      ),
  },
};
