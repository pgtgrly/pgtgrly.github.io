/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// One tune, older than anyone. Every stop hands it to the next age: bone, string, pipes, brass, and something not built yet.
import { song } from './sound/score.js';
import { hz } from './sound/theory.js';

const AGES = [
  (band, when, n) =>
    band.blown(when, {
      hz: n.hz,
      len: n.len * 0.95,
      attack: 0.08,
      gain: 0.17 * n.loud,
      shape: 'sine',
      breath: 0.9,
      vibrato: 20,
    }),
  (band, when, n) => {
    band.pluck(when, { hz: n.hz, len: 1.8, gain: 0.36 * n.loud, bright: 0.5 });
    band.pluck(when + 0.03, { hz: n.hz / 2, len: 1.8, gain: 0.14, bright: 0.4 });
  },
  (band, when, n) =>
    [1, 2, 3].forEach((k) =>
      band.blown(when, {
        hz: n.hz * k,
        len: n.len * 0.95,
        attack: 0.03,
        gain: 0.09 / k,
        shape: 'triangle',
        breath: 0.12,
        vibrato: 4,
      }),
    ),
  (band, when, n) =>
    band.blown(when, {
      hz: n.hz,
      len: n.len * 0.9,
      attack: 0.05,
      gain: 0.12 * n.loud,
      shape: 'sawtooth',
      cut: 1700,
      breath: 0.06,
      vibrato: 10,
    }),
  (band, when, n) => {
    band.keys(when, { hz: n.hz, len: 1.6, gain: 0.2 * n.loud });
    band.pan(0.5).keys(when + 0.18, { hz: n.hz * 2, len: 0.9, gain: 0.05 });
  },
];
export const plan = {
  room: { size: 2.6, wet: 0.28, dull: 0.55 },
  places: { grass: { what: 'wind', gain: 0.07 }, water: { what: 'sea', gain: 0.05 } },
  music: song({
    bpm: 84,
    steps: 8,
    bar: 6,
    root: 'E4',
    mode: 'minor',
    chords: '0 6 0 3 | 5 2 6 0 | 2 6 5 3 | 0 6 0 0',
    parts: [
      {
        tune: `4 - - 5 4 2 | 1 - 3 - . . | 4 - - 7 6 4 | 5 - 3 - . . |
               7 - - 9 7 5 | 6 - 4 - 2 - | 3 - 1 - -1 - | 0 - - - . . |
               6 - - 8 6 4 | 8 - 6 - 3 - | 7 - - 5 7 9 | 7 - 5 - 3 - |
               4 - - 5 4 2 | 1 - -1 - 1 - | 0 - - - - - | . . . . . .`,
        round: (r) => r % 3 !== 2,
        play: (band, when, n) => AGES[Math.min(AGES.length - 1, n.mood)](band, when, n),
      },
      {
        hold: 'x - - - - -',
        near: 'B3',
        in: [1, 2, 3, 4, 5],
        play: (band, when, n) =>
          n.notes.forEach((h) =>
            band.pad(when, {
              hz: h,
              len: n.len * 0.8,
              gain: 0.03,
              attack: 0.6,
              release: 1.2,
              cut: 600 + 120 * n.mood,
            }),
          ),
      },
      {
        bass: 'x - - 4 - -',
        play: (band, when, n) => band.pluck(when, { hz: n.hz, len: 1.6, gain: 0.3, bright: 0.2 }),
      },
      {
        hits: 'X . . . o x',
        play: (band, when, n) => band.tap(when, { what: 'skin', size: 2, gain: 0.5 * n.loud }),
      },
    ],
  }),
  // what the visitor does, and the noise it makes (see sound/along.js)
  on: { 'button': 'stone', scene: 'stone', stop: 'wave', app: 'wave' },
  effects: {
    stone: (band, when, o) => {
      band.tap(when, { what: 'stone', size: 1.2, gain: 0.24 * o.gain });
      band.drip(when + 0.09, { hz: 300, len: 0.2, gain: 0.4 * o.gain });
      [0.2, 0.31].forEach((d) => band.drip(when + d, { hz: 700, gain: 0.16 * o.gain }));
    },
    wave: (band, when, o) => {
      band.whoosh(when, { from: 400, to: 1500, len: 1.1, gain: 0.3 * o.gain });
      band.whoosh(when + 0.8, { from: 2200, to: 500, len: 1.4, gain: 0.16 * o.gain });
    },
    hello: (band, when, o) =>
      ['E5', 'B5'].forEach((n, i) =>
        band.blown(when + i * 0.14, { hz: hz(n), len: 0.12, gain: 0.2 * o.gain, shape: 'sine', breath: 0.8 }),
      ),
    bark: (band, when, o) =>
      [0, 0.17].forEach((d) =>
        band.blown(when + d, {
          hz: 480,
          from: 260,
          len: 0.06,
          gain: 0.34 * o.gain,
          shape: 'triangle',
          breath: 0.8,
          vibrato: 0,
        }),
      ),
  },
};
