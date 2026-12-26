/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// A low reed and a harp in an autumn wood. Halfway through the day one note of the scale is raised, and everything looks different.
import { song } from './sound/score.js';
import { hz } from './sound/theory.js';

const opened = (stop) => stop >= 2 && stop <= 4;
const REED = `4 - - 6 - 4 | 2 - - - . . | 3 - 5 7 - 5 | 4 - - - . . | 6 - - 8 - 6 | 3 - - - . . | 5 - 3 1 - 3 | 2 - - - . . |
              7 - - 9 - 7 | 5 - - - . . | 8 - 6 3 - 6 | 5 - - - . . | 4 - - 2 - 1 | 0 - - - . . | 0 - - - - - | . . . . . .`;
const reed = (band, when, n) =>
  band.blown(when, {
    hz: n.hz,
    from: n.hz * 0.97,
    len: n.len * 0.95,
    attack: 0.08,
    release: 0.25,
    gain: 0.12 * n.loud,
    shape: 'square',
    cut: 1300,
    breath: 0.14,
    vibrato: 18,
  });
export const plan = {
  room: { size: 2.5, wet: 0.3, dull: 0.55 },
  places: { leaves: { what: 'wind', gain: 0.08 } },
  music: song({
    bpm: 80,
    steps: 8,
    bar: 6,
    root: 'E4',
    mode: 'dorian',
    chords: '0 0 3 0 | 6 6 3 0 | 0 5 6 5 | 0 0 0 0',
    parts: [
      { tune: REED, in: [0, 1, 5, 6], play: reed },
      {
        tune: REED,
        mode: 'mixolydian',
        in: [2, 3, 4],
        free: true,
        play: (band, when, n) => {
          reed(band, when, n);
          band
            .pan(0.5)
            .struck(when + 0.04, { hz: n.hz * 2, kind: 'glass', len: 2, gain: 0.05, attack: 0.02 });
        },
      },
      {
        hand: '0 1 2 3 2 1',
        near: 'B3',
        loose: 0.02,
        pan: -0.35,
        play: (band, when, n) => {
          if (!opened(n.mood)) band.pluck(when, { hz: n.hz, len: 1.7, gain: 0.17 * n.loud, bright: 0.35 });
        },
      },
      {
        tune: '0 4 7 9 7 4',
        mode: 'mixolydian',
        root: 'E3',
        free: true,
        in: [2, 3, 4],
        pan: -0.35,
        play: (band, when, n) => band.pluck(when, { hz: n.hz, len: 2.4, gain: 0.17 * n.loud, bright: 0.6 }),
      },
      {
        bass: 'x - - - - -',
        play: (band, when, n) =>
          band.pad(when, {
            hz: opened(n.mood) ? hz('E2') : n.hz,
            len: n.len * 0.8,
            gain: 0.1,
            attack: 0.5,
            release: 1.2,
            cut: 300,
          }),
      },
      {
        hits: '. . . . . . . . . . . . . . . . . . . . . o . x . . . . . . . . . . . . . . . . . . . . . . .',
        pan: 0.7,
        play: (band, when, n) =>
          band.blown(when, {
            hz: 2100,
            from: 2700,
            len: 0.07,
            gain: 0.05 * n.loud,
            shape: 'sine',
            breath: 0.3,
            vibrato: 90,
          }),
      },
    ],
  }),
  effects: {
    hello: (band, when, o) =>
      ['B4', 'E5'].forEach((n, i) =>
        band.blown(when + i * 0.15, {
          hz: hz(n),
          len: 0.12,
          gain: 0.2 * o.gain,
          shape: 'square',
          cut: 1400,
          breath: 0.2,
        }),
      ),
    bark: (band, when, o) =>
      [0, 0.18].forEach((d) => band.tap(when + d, { what: 'wood', size: 1.9, gain: 0.7 * o.gain })),
  },
};
