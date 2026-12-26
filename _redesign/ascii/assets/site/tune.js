/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// One soft square wave at a time, the way a very old terminal would hum on its night off, by the sea.
import { song } from './sound/score.js';
import { hz } from './sound/theory.js';

export const plan = {
  room: { size: 1.6, wet: 0.2, dull: 0.6 },
  places: { sea: { what: 'sea', gain: 0.09 } },
  music: song({
    bpm: 100,
    steps: 16,
    bar: 16,
    root: 'G4',
    mode: 'major',
    chords: '0 0 3 3 | 5 5 4 4 | 0 0 1 3 | 1 4 0 0',
    parts: [
      {
        hand: '0 . 1 . 2 . 3 . 2 . 1 . 2 . 1 .',
        near: 'B3',
        play: (band, when, n) => band.chip(when, { hz: n.hz, len: 0.1, gain: 0.045 * n.loud, duty: 0.5 }),
      },
      {
        tune: `4 - - - 2 - 4 - 7 - - - . . . . | 6 - 4 - 2 - - - - - . . . . . . | 5 - - - 3 - 5 - 7 - - - 9 - - - | 7 - - - 5 - - - . . . . . . . . |
               4 - - - 2 - 4 - 7 - - - 5 - - - | 4 - - - 2 - 0 - - - - - . . . . | 1 - - - 3 - 4 - 6 - - - 4 - - - | 8 - - - 6 - 4 - - - . . . . . . |
               9 - - - 7 - 9 - 7 - - - 4 - - - | 7 - 4 - 2 - - - - - . . . . . . | 5 - - - 3 - 1 - 3 - - - 5 - - - | 7 - - - 5 - 3 - - - . . . . . . |
               8 - - - 5 - 3 - 5 - - - 3 - - - | 4 - 3 - 1 - - - -1 - - - 1 - - - | 0 - - - - - - - . . . . . . . . | . . . . . . . . . . . . . . . .`,
        round: (r) => r % 3 !== 2,
        play: (band, when, n) => {
          band.chip(when, { hz: n.hz, len: n.len * 0.9, gain: 0.05, duty: 0.25 });
          band.pan(0.5).chip(when + band.step * 3, { hz: n.hz, len: n.len * 0.6, gain: 0.016, duty: 0.25 });
        },
      },
      {
        bass: 'x - - - . . x - . . 4 - - - . .',
        play: (band, when, n) => band.chip(when, { hz: n.hz * 2, len: n.len * 0.8, gain: 0.07, duty: 0.5 }),
      },
      // keys, somewhere, being typed on
      {
        hits: '. . o . . o . o . . . x . . o . . . o o . . x',
        pan: -0.3,
        play: (band, when, n) =>
          band.tap(when, { what: 'plastic', size: 0.8 + band.dice() * 0.4, gain: 0.14 * n.loud }),
      },
    ],
  }),
  // what the visitor does, and the noise it makes (see sound/along.js)
  on: {
    '[data-night]': 'switch',
    '[data-rain]': 'switch',
    stroke: 'type',
    stop: 'print',
    app: 'print',
  },
  effects: {
    letter: (band, when, o) =>
      [0, 0.09, 0.18].forEach((d, i) =>
        band.chip(when + d, { hz: hz(['G4', 'D5', 'G5'][i]), len: 0.07, gain: 0.08 * o.gain }),
      ),
    block: (band, when, o) => band.tap(when, { what: 'wood', size: 1.5, gain: 0.3 * o.gain }),
    baa: (band, when, o) =>
      [0, 0.09, 0.18, 0.27].forEach((d) =>
        band.chip(when + d, { hz: 300 - d * 120, slide: 0.94, len: 0.08, gain: 0.07 * o.gain, duty: 0.125 }),
      ),
    horn: (band, when, o) =>
      [147, 220].forEach((f) => band.chip(when, { hz: f, len: 0.7, gain: 0.06 * o.gain, duty: 0.5 })),
    splash: (band, when, o) => {
      band.brush(when, { hz: 1800, len: 0.7, gain: 0.16 * o.gain });
      band.drip(when + 0.25, { gain: 0.2 * o.gain });
    },
    key: (band, when, o) => {
      band.tap(when, { what: 'plastic', size: 0.8, gain: 0.34 * o.gain });
      band.chip(when, { hz: 660 + 220 * Math.floor(band.dice() * 3), len: 0.05, gain: 0.07 * o.gain });
    },
    type: (band, when, o) =>
      band.tap(when, { what: 'plastic', size: 0.5 + band.dice() * 0.3, gain: 0.2 * o.gain }),
    print: (band, when, o) =>
      [0, 0.05, 0.1, 0.15, 0.2, 0.25].forEach((d) =>
        band.chip(when + d, {
          hz: 1200 + 300 * Math.floor(band.dice() * 4),
          len: 0.025,
          gain: 0.05 * o.gain,
          duty: 0.125,
        }),
      ),
    switch: (band, when, o) => {
      band.tap(when, { what: 'plastic', size: 1.6, gain: 0.4 * o.gain });
      band.chip(when + 0.06, { hz: 330, slide: 2, len: 0.14, gain: 0.08 * o.gain });
    },
    fuse: (band, when, o) => band.brush(when, { hz: 6000, len: 1.9, gain: 0.16 * o.gain }),
    burst: (band, when, o) => {
      band.duck(when);
      band.boom(when, { gain: 0.6 * o.gain, len: 1 });
      band.chip(when, { hz: 880, slide: 0.08, len: 0.7, gain: 0.12 * o.gain, duty: 0.5 });
    },
    hello: (band, when, o) =>
      [0, 0.07, 0.14].forEach((d, i) =>
        band.chip(when + d, { hz: hz(['G5', 'B5', 'D6'][i]), len: 0.06, gain: 0.09 * o.gain }),
      ),
    bark: (band, when, o) =>
      [0, 0.12].forEach((d) =>
        band.chip(when + d, { hz: 392, slide: 0.6, len: 0.06, gain: 0.14 * o.gain, duty: 0.125 }),
      ),
  },
};
