/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// A music box somebody left on the workbench, with a warm chord under it, crickets, and the wind that keeps the islands up.
import { song } from './sound/score.js';
import { hz } from './sound/theory.js';

export const plan = {
  room: { size: 2.4, wet: 0.3, dull: 0.5 },
  places: { wind: { what: 'wind', gain: 0.05 } },
  music: song({
    bpm: 72,
    steps: 12,
    bar: 12,
    root: 'D4',
    mode: 'major',
    chords: '0 5 3 4 | 0 2 3 4 | 5 3 0 4 | 3 4 0 0',
    parts: [
      {
        tune: `4 - - 7 - - 9 - 8 7 - - | 5 - - 4 - - 2 - - - - . | 3 - - 5 - - 7 - 5 3 - - | 4 - - - - - 1 - - - - . |
               4 - - 7 - - 9 - 11 9 - - | 8 - - 6 - - 4 - - - - . | 5 - 7 5 - 3 2 - 3 5 - - | 6 - - 4 - - - - - . . . |
               9 - - 7 - - 5 - 7 9 - - | 10 - - 7 - - 5 - - - - . | 7 - - 4 - - 2 - 4 7 - - | 6 - - 8 - - 4 - - - - . |
               5 - - 3 - - 7 - 5 3 - - | 4 - - 6 - - 8 - 6 4 - - | 7 - - - - - 4 - - 2 - - | 0 - - - - - . . . . . .`,
        round: (r) => r % 4 !== 3,
        play: (band, when, n) => {
          band.struck(when, { hz: n.hz * 2, len: 1.5, gain: 0.075 * n.loud, kind: 'glass' });
          band.pluck(when, { hz: n.hz, len: 1.1, gain: 0.05 * n.loud });
        },
      },
      {
        hand: '0 . . 1 . . 2 . . 1 . .',
        near: 'A3',
        play: (band, when, n) => band.pluck(when, { hz: n.hz, len: 1.3, gain: 0.05 * n.loud }),
      },
      {
        hold: 'x - - - - - - - - - - -',
        near: 'A3',
        play: (band, when, n) =>
          n.notes.forEach((f) => band.pad(when, { hz: f, len: n.len * 1.04, gain: 0.028 })),
      },
      {
        bass: 'x - - - - - . . . 4 - -',
        round: (r) => r > 0,
        play: (band, when, n) => band.bass(when, { hz: n.hz, len: n.len * 0.9, gain: 0.1 * n.loud }),
      },
      // crickets, two of them, never quite together
      {
        hits: '. o o . . . . o o . . .',
        pan: 0.55,
        play: (band, when, n) =>
          [0, 0.045, 0.09].forEach((d) =>
            band.chip(when + d, { hz: 3900, len: 0.022, gain: 0.0045 * n.loud, duty: 0.5 }),
          ),
      },
    ],
  }),
  // what the visitor does, and the noise it makes (see sound/along.js)
  on: { stop: 'bridge', app: null },
  effects: {
    lamp: (band, when, o) => {
      band.tap(when, { what: 'glass', size: 0.7, gain: 0.12 * o.gain });
      band.chip(when, { hz: hz('A5'), len: 0.12, gain: 0.03 * o.gain, duty: 0.5 });
    },
    dark: (band, when, o) => band.tap(when, { what: 'wood', size: 0.8, gain: 0.2 * o.gain }),
    wake: (band, when, o) =>
      ['D5', 'F#5', 'A5', 'D6'].forEach((n, i) =>
        band.struck(when + i * 0.11, { hz: hz(n), len: 1.4, gain: 0.07 * o.gain, kind: 'glass' }),
      ),
    bed: (band, when, o) =>
      ['A5', 'F#5', 'D5', 'A4'].forEach((n, i) =>
        band.struck(when + i * 0.17, { hz: hz(n), len: 1.6, gain: 0.06 * o.gain, kind: 'glass' }),
      ),
    bark: (band, when, o) =>
      [0, 0.13].forEach((d, i) =>
        band.chip(when + d, { hz: 520 + i * 90, slide: 0.55, len: 0.09, gain: 0.07 * o.gain, duty: 0.25 }),
      ),
    beep: (band, when, o) =>
      ['E5', 'A5'].forEach((n, i) =>
        band.chip(when + i * 0.09, { hz: hz(n), len: 0.08, gain: 0.05 * o.gain, duty: 0.5 }),
      ),
    hop: (band, when, o) =>
      band.chip(when, { hz: 330, slide: 1.8, len: 0.11, gain: 0.05 * o.gain, duty: 0.5 }),
    found: (band, when, o) =>
      band.struck(when, {
        hz: hz(['D6', 'F#6', 'A6'][Math.floor(band.dice() * 3)]),
        len: 0.9,
        gain: 0.05 * o.gain,
        what: 'glass',
      }),
    trot: (band, when, o) =>
      [0, 0.09, 0.18, 0.27, 0.36, 0.45].forEach((d, i) =>
        band.tap(when + d, { what: 'wood', size: 0.6 + (i % 2) * 0.15, gain: 0.13 * o.gain }),
      ),
    channel: (band, when, o) => {
      band.tap(when, { what: 'plastic', size: 1.3, gain: 0.34 * o.gain });
      band.brush(when + 0.02, { hz: 2600, len: 0.4, gain: 0.07 * o.gain });
      band.chip(when + 0.42, { hz: hz('D5'), len: 0.09, gain: 0.05 * o.gain, duty: 0.5 });
    },
    bridge: (band, when, o) =>
      [0, 0.16, 0.31].forEach((d) => band.tap(when + d, { what: 'wood', size: 1.2, gain: 0.12 * o.gain })),
    fuse: (band, when, o) => {
      band.tap(when, { what: 'wood', size: 0.5, gain: 0.2 * o.gain });
      band.brush(when + 0.05, { hz: 3600, len: 2.8, gain: 0.03 * o.gain });
    },
    throw: (band, when, o) => band.whoosh(when, { from: 300, to: 900, len: 0.6, gain: 0.12 * o.gain }),
    bang: (band, when, o) => {
      band.boom(when, { gain: 0.5 * o.gain });
      ['D4', 'A4', 'E5', 'B5', 'F#6'].forEach((n, i) =>
        band.struck(when + 0.25 + i * 0.16, { hz: hz(n), len: 3, gain: 0.05 * o.gain, kind: 'glass' }),
      );
    },
    settle: (band, when, o) =>
      ['F#6', 'B5', 'E5', 'A4', 'D4'].forEach((n, i) =>
        band.struck(when + i * 0.13, { hz: hz(n), len: 1.8, gain: 0.05 * o.gain, kind: 'glass' }),
      ),
  },
};
