/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// A frame drum and a reed flute under a gong that somebody else's temple left behind; the voices came later, from a third.
import { song } from './sound/score.js';
import { hz } from './sound/theory.js';

export const plan = {
  room: { size: 4.6, wet: 0.42, dull: 0.6 },
  places: { water: { what: 'sea', gain: 0.06 }, wind: { what: 'wind', gain: 0.05 } },
  music: song({
    bpm: 66,
    steps: 8,
    bar: 7,
    root: 'E4',
    mode: 'hijaz',
    chords: '0 0 1 0 | 3 1 0 0 | 3 6 0 3 | 1 6 0 0',
    parts: [
      {
        tune: `4 - - - 3 2 - | 4 - - - - . . | 5 - - 3 - 1 - | 2 - - - - . . |
               7 - - 5 - 3 - | 5 - 3 - 1 - - | 0 - - 1 2 - - | 4 - - - - . . |
               7 - - - 8 7 - | 8 - 6 - 3 - - | 4 - - 7 4 - - | 5 - - - 3 . . |
               3 - - 1 - 3 - | 1 - -1 - 1 - - | 0 - - - - - - | . . . . . . .`,
        round: (r) => r % 2 === 0,
        loose: 0.05,
        pan: -0.2,
        play: (band, when, n) =>
          band.blown(when, {
            hz: n.hz,
            from: n.hz * 0.93,
            len: n.len * 0.95,
            attack: 0.12,
            release: 0.35,
            gain: 0.13 * n.loud,
            shape: 'sine',
            breath: 1,
            vibrato: 30,
          }),
      },
      {
        hits: 'X . . x . x . | X . o x . x o',
        play: (band, when, n) => {
          band.tap(when, { what: 'skin', size: 2.4, gain: 0.5 * n.loud });
          if (n.loud > 0.8) band.kick(when, { hz: 52, gain: 0.4, len: 0.5, snap: 1.5 });
        },
      },
      {
        hits: 'x . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . .',
        play: (band, when) =>
          band.struck(when, { hz: hz('E3'), kind: 'gong', len: 7, gain: 0.26, attack: 0.03 }),
      },
      {
        hold: 'x - - - - - -',
        near: 'G#3',
        in: [2, 3, 4, 5, 6],
        play: (band, when, n) =>
          n.notes.forEach((h, i) =>
            band.pan(i - 1).pad(when, {
              hz: h,
              len: n.len * 0.8,
              gain: 0.045,
              attack: 1.3,
              release: 1.8,
              shape: 'triangle',
              cut: 1000,
              spread: 16,
            }),
          ),
      },
      {
        bass: 'x - - - - - -',
        play: (band, when, n) =>
          band.pad(when, { hz: n.hz, len: n.len * 0.8, gain: 0.1, attack: 0.5, release: 1.2, cut: 240 }),
      },
    ],
  }),
  effects: {
    hello: (band, when, o) =>
      ['B4', 'E5'].forEach((n, i) =>
        band.blown(when + i * 0.18, {
          hz: hz(n),
          len: 0.14,
          gain: 0.22 * o.gain,
          shape: 'sine',
          breath: 0.9,
        }),
      ),
    bark: (band, when, o) =>
      [0, 0.22].forEach((d) => band.tap(when + d, { what: 'stone', size: 1.4, gain: 0.8 * o.gain })),
  },
};
