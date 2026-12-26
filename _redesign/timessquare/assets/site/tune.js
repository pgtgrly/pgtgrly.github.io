/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Four on the floor and every light on. Strings go up when the screens do.
import { song } from './sound/score.js';
import { hz } from './sound/theory.js';

export const plan = {
  room: { size: 1.9, wet: 0.2, dull: 0.35 },
  places: {
    crowd: { what: { kind: 'pink', type: 'bandpass', hz: 520, q: 0.5, sway: [0.17, 160] }, gain: 0.05 },
  },
  bright: 4,
  music: song({
    bpm: 119,
    steps: 16,
    bar: 16,
    root: 'Eb4',
    mode: 'major',
    chords: '5 5 3 3 | 0 0 4 4 | 5 5 3 3 | 1 1 4 4',
    parts: [
      {
        hits: 'X . . . X . . . X . . . X . . .',
        play: (band, when) => band.kick(when, { gain: 0.5, len: 0.24 }),
      },
      {
        hits: '. . x . . . x . . . x . . . x o',
        pan: 0.2,
        play: (band, when, n) => band.hat(when, { gain: 0.09 * n.loud, len: 0.08, cut: 6800 }),
      },
      {
        hits: '. . . . X . . . . . . . X . . .',
        in: [1, 2, 3, 4],
        play: (band, when) => band.snare(when, { gain: 0.16, len: 0.13 }),
      },
      {
        bass: 'x . . 7 . . x . x . 7 . . x . 7',
        play: (band, when, n) =>
          band.bass(when, { hz: n.hz, len: 0.17, gain: 0.44, shape: 'sawtooth', cut: 420 }),
      },
      {
        hold: '. . . x . . x . . . . x . . x .',
        size: 4,
        near: 'G4',
        pan: -0.25,
        play: (band, when, n) =>
          n.notes.forEach((h) => band.keys(when, { hz: h, len: 0.3, gain: 0.075 * n.loud, bite: 1.8 })),
      },
      {
        tune: `4 - - - - - 5 - 7 - - - - - 9 - | 7 - - - - - 5 - 4 - - - . . . . | 5 - - - - - 7 - 10 - - - - - 9 - | 7 - - - - - 5 - 3 - - - . . . . |
               4 - - - - - 7 - 9 - - - - - 7 - | 11 - - - - - 9 - 7 - - - . . . . | 8 - - - - - 6 - 4 - - - - - 6 - | 8 - - - - - 10 - 11 - - - . . . . |
               12 - - - - - 11 - 9 - - - - - 7 - | 9 - - - - - 7 - 5 - - - . . . . | 10 - - - - - 9 - 7 - - - - - 5 - | 7 - - - - - 9 - 10 - - - . . . . |
               8 - - - - - 7 - 5 - - - - - 3 - | 5 - - - - - 7 - 8 - - - . . . . | 6 - - - - - 8 - 11 - - - - - 8 - | 13 - - - - - 11 - 8 - - - . . . .`,
        root: 'Eb4',
        round: (r) => r % 2 === 1,
        play: (band, when, n) =>
          band.pad(when, {
            hz: n.hz,
            len: n.len,
            attack: 0.06,
            release: 0.2,
            gain: 0.085,
            cut: 2300,
            open: 1.4,
            spread: 12,
          }),
      },
      {
        hold: 'x - - - - - - - - - - - - - - -',
        near: 'Bb3',
        in: [2, 3, 4],
        play: (band, when, n) =>
          n.notes.forEach((h) =>
            band.pad(when, { hz: h, len: n.len * 0.9, attack: 0.3, release: 0.5, gain: 0.03, cut: 1100 }),
          ),
      },
    ],
  }),
  effects: {
    hello: (band, when, o) =>
      ['Bb5', 'Eb6'].forEach((n, i) =>
        band.keys(when + i * 0.08, { hz: hz(n), len: 0.3, gain: 0.26 * o.gain, bite: 2.2 }),
      ),
    bark: (band, when, o) =>
      [0, 0.13].forEach((d) =>
        band.blown(when + d, {
          hz: 415,
          from: 230,
          len: 0.05,
          gain: 0.34 * o.gain,
          shape: 'sawtooth',
          cut: 2000,
          breath: 0.3,
          vibrato: 0,
        }),
      ),
  },
};
