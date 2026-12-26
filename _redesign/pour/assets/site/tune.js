/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Everything is thick: each note leaves the last one slowly and never quite lets go of it.
import { song } from './sound/score.js';
import { hz } from './sound/theory.js';

export const plan = {
  room: { size: 3, wet: 0.3, dull: 0.7 },
  bright: 11, // a soft, low tune: lift the top so a small speaker has something to play
  places: { dark: { what: 'room', gain: 0.26 } },
  music: song({
    bpm: 50,
    steps: 8,
    bar: 8,
    root: 'C#3',
    mode: 'phrygian',
    chords: '0 0 1 1 | 5 3 1 0 | 3 3 5 1 | 6 1 0 0',
    parts: [
      {
        bass: 'x - - - - - - -',
        play: (band, when, n) => {
          band.pad(when, {
            hz: n.hz * 2,
            len: n.len * 0.9,
            gain: 0.12,
            attack: 1,
            release: 1.6,
            cut: 260,
            open: 1.6,
          });
          band.pad(when, { hz: n.hz, len: n.len * 0.9, gain: 0.1, attack: 1, release: 1.6, cut: 160 });
        },
      },
      {
        tune: `4 - - - 3 - 2 - | 4 - - - - - . . | 5 - - - 3 - 1 - | 3 - - - - - . . |
               7 - - - 5 - 9 - | 7 - 5 - 3 - . . | 5 - - 3 1 - - - | 2 - - - 0 - . . |
               7 - - - 8 - 7 - | 5 - - - - - . . | 9 - - 7 5 - - - | 8 - - - 5 - . . |
               6 - - - 8 - 10 - | 8 - - 5 3 - 1 - | 0 - - - - - - - | . . . . . . . .`,
        root: 'C#4',
        round: (r) => r % 2 === 0,
        loose: 0.05,
        play: (band, when, n) =>
          band.blown(when, {
            hz: n.hz,
            from: n.hz * 0.84,
            len: n.len,
            attack: 0.22,
            release: 0.5,
            gain: 0.13 * n.loud,
            shape: 'sawtooth',
            cut: 1100,
            breath: 0.05,
            vibrato: 24,
          }),
      },
      {
        hold: 'x - - - - - - -',
        near: 'G#3',
        in: [2, 3, 4, 5],
        play: (band, when, n) =>
          n.notes.forEach((h, i) =>
            band
              .pan(i - 1)
              .pad(when, { hz: h, len: n.len * 0.8, gain: 0.036, attack: 1.6, release: 2, cut: 500 }),
          ),
      },
      {
        hits: '. . . . . o . . . . . . . x . . . . . . . . . . . . o . . . . . . . . . .',
        pan: 0.5,
        play: (band, when, n) =>
          band.blown(when, {
            hz: 190,
            from: 120,
            len: 0.05,
            attack: 0.02,
            release: 0.1,
            gain: 0.2 * n.loud,
            breath: 0.2,
            vibrato: 0,
          }),
      },
    ],
  }),
  effects: {
    hello: (band, when, o) =>
      band.blown(when, {
        hz: hz('G#4'),
        from: hz('C#4'),
        len: 0.32,
        attack: 0.08,
        gain: 0.24 * o.gain,
        shape: 'sawtooth',
        cut: 1100,
      }),
    bark: (band, when, o) =>
      [0, 0.2].forEach((d) =>
        band.blown(when + d, {
          hz: 150,
          from: 230,
          len: 0.08,
          attack: 0.02,
          gain: 0.4 * o.gain,
          breath: 0.2,
          cut: 800,
          vibrato: 0,
        }),
      ),
  },
};
