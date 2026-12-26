/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The waiting room at an hour when trains still run: walking bass, brushes, vibraphone, and three notes before each announcement.
import { song } from './sound/score.js';
import { hz } from './sound/theory.js';

export const plan = {
  room: { size: 2.0, wet: 0.2, dull: 0.5 },
  places: { hall: { what: 'room', gain: 0.12 } },
  music: song({
    bpm: 122,
    steps: 8,
    swing: 0.34,
    bar: 8,
    root: 'Bb3',
    mode: 'major',
    chords: '0 5 1 4 | 2 5 1 4 | 0 3 2 5 | 1 4 0 0',
    parts: [
      {
        bass: 'x - 2 - 4 - 5 - | 7 - 5 - 4 - 2 -',
        root: 'Bb1',
        play: (band, when, n) => band.pluck(when, { hz: n.hz, len: 0.9, gain: 0.5, bright: 0.1 }),
      },
      {
        hold: '. . . x - . . . | . x - . . . . .',
        size: 4,
        near: 'D4',
        pan: -0.25,
        play: (band, when, n) =>
          n.notes.slice(1).forEach((h) =>
            band.struck(when, {
              hz: h,
              kind: [
                [1, 1, 1],
                [4, 0.2, 0.3],
              ],
              len: 1.4,
              gain: 0.1,
            }),
          ),
      },
      {
        tune: `. . 4 - 6 - 7 - | 9 - - 7 - - . . | . 8 - 5 3 - 5 - | 6 - - - 4 - . . |
               . . 6 - 8 - 9 - | 7 - 5 - - 4 5 - | 3 - - 1 - 3 5 - | 8 - 6 - - - . . |
               . 4 - 7 9 - 7 - | 7 - - 5 - - . . | 8 - 6 - 4 - 6 - | 7 - 4 - - 2 - . |
               3 - 5 - 8 - 7 - | 6 - - 4 - 1 3 - | 2 - - 0 - - . . | . . . . . . . .`,
        root: 'Bb4',
        round: (r) => r % 3 !== 1,
        pan: 0.2,
        play: (band, when, n) =>
          band.struck(when, {
            hz: n.hz,
            kind: [
              [1, 1, 1],
              [4, 0.22, 0.25],
              [10, 0.05, 0.08],
            ],
            len: 1.8,
            gain: 0.26 * n.loud,
          }),
      },
      {
        hits: 'x . x o x . x o',
        pan: 0.35,
        play: (band, when, n) => band.brush(when, { gain: 0.1 * n.loud, len: 0.2, hz: 4200 }),
      },
      { hits: '. . x . . . x .', play: (band, when) => band.hat(when, { gain: 0.035, len: 0.05 }) },
    ],
  }),
  effects: {
    // cards coming down: more of them, louder
    clack: (band, when, o) => {
      const many = 1 + Math.round(o.gain * 6);
      for (let i = 0; i < many; i++)
        band.pan(o.pan + (band.dice() - 0.5) * 1.2).tap(when + band.dice() * 0.035, {
          what: 'plastic',
          size: 0.45 + band.dice() * 0.35,
          hard: 0.75,
          gain: 0.07 + o.gain * 0.1,
        });
    },
    leaf: (band, when, o) =>
      [0, 0.03, 0.055, 0.09].forEach((d, i) =>
        band.tap(when + d, { what: 'plastic', size: 0.5 + i * 0.05, hard: 0.6, gain: 0.16 * o.gain }),
      ),
    // the whole wall goes over
    turn: (band, when, o) => {
      band.whoosh(when, { from: 900, to: 2600, len: 0.5, gain: 0.08 * o.gain });
      for (let i = 0; i < 16; i++)
        band.pan(Math.sin(i * 2.1) * 0.8).tap(when + i * 0.035 + band.dice() * 0.02, {
          what: 'plastic',
          size: 0.5 + band.dice() * 0.5,
          gain: 0.17 * o.gain,
        });
    },
    flutter: (band, when, o) => {
      for (let i = 0; i < 9; i++)
        band.tap(when + i * i * 0.006, {
          what: 'plastic',
          size: 0.7 - i * 0.03,
          gain: (0.2 - i * 0.015) * o.gain,
        });
    },
    key: (band, when, o) =>
      [0, 0.04].forEach((d) =>
        band.tap(when + d, { what: 'plastic', size: 0.8 / o.pitch, hard: 0.7, gain: 0.26 * o.gain }),
      ),
    chime: (band, when, o) =>
      ['D5', 'Bb4', 'F5'].forEach((n, i) =>
        band.struck(when + i * 0.42, { hz: hz(n), kind: 'glass', len: 1.6, gain: 0.24 * o.gain }),
      ),
    paws: (band, when, o) =>
      [0, 0.06].forEach((d) =>
        band.tap(when + d, { what: 'plastic', size: 1.1, hard: 0.35, gain: 0.3 * o.gain }),
      ),
    // the bomb: a match and a hiss, three notes going up, and the wall comes open
    fuse: (band, when, o) => {
      band.brush(when, { hz: 3000, len: 0.25, gain: 0.3 * o.gain });
      for (let i = 0; i < 42; i++)
        band.tap(when + 0.25 + i * 0.148, {
          what: 'paper',
          size: 0.4 + band.dice() * 0.4,
          gain: 0.1 * o.gain,
        });
    },
    count: (band, when, o) =>
      band.struck(when, { hz: hz('Bb4') * o.pitch, kind: 'glass', len: 0.8, gain: 0.26 * o.gain }),
    blast: (band, when, o) => {
      band.duck(when, 0.1, 2.4);
      band.boom(when, { gain: 0.9 * o.gain, len: 1.9, hz: 44 });
      for (let i = 0; i < 26; i++)
        band.pan(Math.sin(i * 1.7) * 0.9).tap(when + 0.12 + i * 0.05 + band.dice() * 0.05, {
          what: 'plastic',
          size: 0.6 + band.dice() * 0.8,
          gain: (0.26 - i * 0.007) * o.gain,
        });
    },
    // the last letters arrive
    knock: (band, when, o) => {
      band.tap(when, { what: 'wood', size: 1.5, gain: 0.5 * o.gain });
      band.tap(when + 0.07, { what: 'plastic', size: 1.1, gain: 0.36 * o.gain });
    },
    cheer: (band, when, o) =>
      ['Bb4', 'D5', 'F5', 'Bb5'].forEach((n, i) =>
        band.struck(when + i * 0.09, { hz: hz(n), kind: 'glass', len: 1.3, gain: 0.2 * o.gain }),
      ),
    // behind the wall: the wheel picks up speed
    chain: (band, when, o) => {
      for (let i = 0; i < 18; i++)
        band.pan(Math.sin(i) * 0.5).tap(when + i * (0.12 - i * 0.003), {
          what: i % 3 ? 'metal' : 'wood',
          size: 1.1,
          hard: 0.4,
          gain: 0.13 * o.gain,
        });
    },
    // his voice is the two notes before an announcement, the dog's a pair of cards slapped together
    hello: (band, when, o) =>
      ['F5', 'Bb5'].forEach((n, i) =>
        band.struck(when + i * 0.13, { hz: hz(n), kind: 'glass', len: 0.6, gain: 0.26 * o.gain }),
      ),
    bark: (band, when, o) => {
      for (const d of [0, 0.16]) {
        band.blown(when + d, {
          hz: 260,
          from: 400,
          len: 0.07,
          gain: 0.2 * o.gain,
          shape: 'square',
          cut: 1100,
          vibrato: 0,
        });
        for (let i = 0; i < 3; i++)
          band.tap(when + d + i * 0.014, { what: 'plastic', size: 0.9, gain: 0.3 * o.gain });
      }
    },
  },
};
