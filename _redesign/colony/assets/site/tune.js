/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Thousands of small feet, no conductor. Each part is a few ticks long and minds its own business; the pattern belongs to nobody.
import { song } from './sound/score.js';
import { hz } from './sound/theory.js';

const deep = [2, 3, 4, 5, 6, 7, 8, 9, 10, 11];
export const plan = {
  room: { size: 1.1, wet: 0.18, dull: 0.55 },
  places: {
    litter: { what: { kind: 'pink', type: 'bandpass', hz: 3400, q: 0.8, sway: [1.7, 900] }, gain: 0.014 },
  },
  music: song({
    bpm: 132,
    steps: 16,
    bar: 24,
    root: 'D4',
    mode: 'minorPentatonic',
    chords: '0 0 2 0 | 3 2 0 0',
    parts: [
      {
        hits: 'x . o . x',
        pan: -0.7,
        play: (band, when, n) => band.tap(when, { what: 'wood', size: 0.45, gain: 0.13 * n.loud }),
      },
      {
        hits: 'x . . o . x .',
        pan: 0.7,
        play: (band, when, n) => band.tap(when, { what: 'wood', size: 0.6, gain: 0.13 * n.loud }),
      },
      {
        hits: 'o . x . . o . . x . o',
        in: deep,
        pan: 0.2,
        play: (band, when, n) => band.tap(when, { what: 'stone', size: 0.6, gain: 0.16 * n.loud }),
      },
      {
        hand: '0 . 2 . 1 . 3 . . 2 . .',
        near: 'A4',
        pan: -0.3,
        play: (band, when, n) =>
          band.struck(when, { hz: n.hz, kind: 'kalimba', len: 0.7, gain: 0.22 * n.loud }),
      },
      {
        hand: '1 . . 3 . . 4 . 2 . . . . . . .',
        near: 'D5',
        pan: 0.35,
        in: [1, ...deep, 12],
        play: (band, when, n) =>
          band.struck(when, { hz: n.hz, kind: 'kalimba', len: 0.6, gain: 0.17 * n.loud }),
      },
      {
        bass: 'x - - - - - . . . x - - . . . 4 - - . . . . . .',
        in: deep,
        play: (band, when, n) => band.bass(when, { hz: n.hz, len: 0.4, gain: 0.4, cut: 260 }),
      },
      {
        tune: `. . . . . . . . . . . . 7 - - - 5 - 7 - 9 - - - | - - - - - - 7 - 5 - - - 4 - - - - - . . . . . . | . . . . . . . . . . . . 6 - - - 4 - 6 - 7 - - - | - - - - - - 5 - 4 - - - 2 - - - - - . . . . . . |
               . . . . . . . . . . . . 5 - - - 7 - 8 - 10 - - - | 9 - - - - - 7 - 6 - - - 4 - - - - - . . . . . . | . . . . . . . . . . . . 5 - - - 4 - 2 - 4 - - - | 0 - - - - - - - . . . . . . . . . . . . . . . .`,
        free: true,
        round: (r) => r % 2 === 1,
        play: (band, when, n) =>
          band.blown(when, {
            hz: n.hz,
            len: n.len * 0.95,
            attack: 0.06,
            release: 0.2,
            gain: 0.09 * n.loud,
            shape: 'triangle',
            cut: 2200,
            breath: 0.4,
            vibrato: 16,
          }),
      },
      {
        hits: 'X . . . . . x . . . . .',
        in: deep,
        play: (band, when, n) => band.kick(when, { hz: 52, gain: 0.34 * n.loud, len: 0.26 }),
      },
    ],
  }),
  // what the visitor does, and the noise it makes (see sound/along.js)
  on: { scene: 'dig', stroke: 'legs', stop: 'crumble', app: 'line' },
  effects: {
    dig: (band, when, o) =>
      [0, 0.05, 0.11].forEach((d) =>
        band.tap(when + d, { what: 'stone', size: 0.5 + band.dice() * 0.4, gain: 0.3 * o.gain }),
      ),
    legs: (band, when, o) =>
      [0, 0.03, 0.06, 0.1].forEach((d) =>
        band.tap(when + d + band.dice() * 0.02, { what: 'wood', size: 0.3, gain: 0.12 * o.gain }),
      ),
    crumble: (band, when, o) => {
      band.brush(when, { hz: 1400, len: 0.5, gain: 0.16 * o.gain });
      [0.1, 0.17, 0.3, 0.36].forEach((d) =>
        band.tap(when + d, { what: 'stone', size: 0.7, gain: 0.14 * o.gain }),
      );
    },
    line: (band, when, o) =>
      [0, 0.06, 0.12, 0.18, 0.24].forEach((d) =>
        band.tap(when + d, { what: 'wood', size: 0.35, gain: 0.2 * o.gain }),
      ),
    hello: (band, when, o) =>
      ['A5', 'D6'].forEach((n, i) =>
        band.struck(when + i * 0.08, { hz: hz(n), kind: 'kalimba', len: 0.4, gain: 0.3 * o.gain }),
      ),
    bark: (band, when, o) =>
      [0, 0.12].forEach((d) => band.tap(when + d, { what: 'wood', size: 0.9, gain: 0.6 * o.gain })),
  },
};
