/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Two players who will not agree. Whatever the low one says, the high one says upside down.
import { song } from './sound/score.js';
import { hz } from './sound/theory.js';

const SAYS = `0 . 2 . 4 - - . 3 . | 2 - - . . . . . . . | 0 . 3 . 5 - - . 4 . | 3 - - . . . . . . . |
              4 . 6 . 7 - - . 6 . | 4 - - . 1 - - . . . | 5 . 4 . 2 - - . 0 . | 0 - - . . . . . . .`;
const flat = SAYS.replaceAll('|', ' ').trim().split(/\s+/);
const answer = flat.map((n) => (/\d/.test(n) ? String(4 - Number(n)) : n)); // the same words, upside down
const quiet = flat.map(() => '.');
export const plan = {
  room: { size: 0.7, wet: 0.1, dull: 0.4 },
  music: song({
    bpm: 136,
    steps: 8,
    swing: 0.3,
    bar: 10,
    root: 'C4',
    mode: 'minor',
    chords: '0 0 3 3 | 4 4 5 0 | 0 0 5 5 | 0 0 3 0',
    parts: [
      {
        tune: [...flat, ...quiet].join(' '),
        root: 'C3',
        free: true,
        round: (r) => r % 3 !== 2,
        pan: -0.6,
        play: (band, when, n) =>
          band.blown(when, {
            hz: n.hz,
            len: Math.max(0.09, n.len * 0.7),
            attack: 0.02,
            release: 0.06,
            gain: 0.2 * n.loud,
            shape: 'square',
            cut: 900,
            breath: 0.1,
            vibrato: 8,
          }),
      },
      {
        tune: [...quiet, ...answer].join(' '),
        root: 'C5',
        free: true,
        round: (r) => r % 3 !== 2,
        pan: 0.6,
        play: (band, when, n) =>
          band.blown(when, {
            hz: n.hz,
            len: Math.max(0.09, n.len * 0.7),
            attack: 0.02,
            release: 0.06,
            gain: 0.15 * n.loud,
            shape: 'triangle',
            cut: 4000,
            breath: 0.35,
            vibrato: 8,
          }),
      },
      {
        bass: 'x . . . x . 4 . x .',
        play: (band, when, n) => band.pluck(when, { hz: n.hz, len: 0.55, gain: 0.5, bright: 0.12 }),
      },
      {
        hits: 'x . x o . x . x . o',
        pan: 0.1,
        play: (band, when, n) => band.brush(when, { gain: 0.09 * n.loud, len: 0.12, hz: 4600 }),
      },
      {
        hits: '. . . . x . . . . x',
        play: (band, when) => band.tap(when, { what: 'wood', size: 0.75, gain: 0.14 }),
      },
    ],
  }),
  effects: {
    hello: (band, when, o) =>
      ['G4', 'C5'].forEach((n, i) =>
        band.blown(when + i * 0.12, {
          hz: hz(n),
          len: 0.08,
          gain: 0.24 * o.gain,
          shape: 'square',
          cut: 1200,
        }),
      ),
    bark: (band, when, o) =>
      [0, 0.14].forEach((d) =>
        band.blown(when + d, {
          hz: 350,
          from: 200,
          len: 0.05,
          gain: 0.36 * o.gain,
          shape: 'square',
          cut: 1500,
          breath: 0.3,
          vibrato: 0,
        }),
      ),
  },
};
