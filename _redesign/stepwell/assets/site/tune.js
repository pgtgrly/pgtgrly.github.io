/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// One string and a drone at the bottom of a deep well. The tune takes its time because the echo answers.
import { song } from './sound/score.js';
import { hz } from './sound/theory.js';

export const plan = {
  room: { size: 4.2, wet: 0.42, dull: 0.62 },
  places: { water: { what: 'underwater', gain: 0.07 } },
  music: song({
    bpm: 58,
    steps: 8,
    bar: 8,
    root: 'D4',
    mode: 'lydian',
    chords: '0 0 1 0 | 0 4 1 0 | 0 1 0 4 | 1 0 0 0',
    parts: [
      {
        tune: `4 - - - 3 2 4 - | 2 - - - . . 1 0 | 1 - - 3 5 - - 3 | 4 - - - - - . . |
               7 - - - 6 4 6 - | 6 - - 8 - - 6 4 | 5 - 3 - 1 - 3 - | 2 - - - - - . . |
               4 - 6 7 - - 9 8 | 8 - - - 5 - 3 - | 4 - - 2 - - 4 6 | 6 - - - 4 - 1 - |
               3 - - 5 3 - 1 - | 0 - - 2 1 - 0 - | 0 - - - - - - - | . . . . . . . .`,
        loose: 0.05,
        play: (band, when, n) => {
          band.pluck(when, { hz: n.hz / 2, len: 3.4, gain: 0.42 * n.loud, bright: 0.55 });
          if (n.len > 1.4) band.pluck(when + n.len * 0.5, { hz: n.hz, len: 1.6, gain: 0.07, bright: 0.3 });
        },
      },
      // the drone: fifth, root, root, low root, over and over, never quite with the tune
      {
        tune: '4 - - 7 - - 7 - - 0 - - - -',
        root: 'D2',
        drift: true,
        free: true,
        play: (band, when, n) => band.pluck(when, { hz: n.hz, len: 3.6, gain: 0.2, bright: 0.85 }),
      },
      {
        hold: 'x - - - - - - -',
        near: 'A3',
        in: [2, 3, 4, 5, 6],
        play: (band, when, n) =>
          n.notes.forEach((h) =>
            band.pad(when, {
              hz: h,
              len: n.len,
              gain: 0.025,
              attack: 1.8,
              release: 2,
              shape: 'triangle',
              cut: 900,
            }),
          ),
      },
      {
        hits: '. . . . . . o . . . . . . . . . . . . x .',
        play: (band, when, n) => band.drip(when, { hz: 700 + 500 * band.dice(), gain: 0.14 * n.loud }),
      },
    ],
  }),
  // what the visitor does, and the noise it makes (see sound/along.js)
  on: { 'button': 'step', scene: 'stone', stop: 'down', app: 'stone' },
  effects: {
    step: (band, when, o) => band.tap(when, { what: 'stone', size: 1, gain: 0.4 * o.gain }),
    stone: (band, when, o) => {
      band.tap(when, { what: 'stone', size: 1.5, gain: 0.34 * o.gain });
      band.drip(when + 0.5, { hz: 420, len: 0.2, gain: 0.2 * o.gain });
    },
    down: (band, when, o) =>
      [0, 0.24, 0.48].forEach((d, i) =>
        band.tap(when + d, { what: 'stone', size: 1.1 + i * 0.2, gain: (0.3 - i * 0.07) * o.gain }),
      ),
    hello: (band, when, o) =>
      [0, 0.2].forEach((d, i) =>
        band.pluck(when + d, { hz: hz(i ? 'A5' : 'D5'), len: 1.2, gain: 0.3 * o.gain, bright: 0.6 }),
      ),
    bark: (band, when, o) =>
      [0, 0.2].forEach((d) =>
        band.blown(when + d, {
          hz: 392,
          from: 220,
          len: 0.06,
          gain: 0.3 * o.gain,
          shape: 'square',
          cut: 1400,
          breath: 0.4,
          vibrato: 0,
        }),
      ),
  },
};
