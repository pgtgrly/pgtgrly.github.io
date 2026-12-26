/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Built the way the page is: one brick of music at the first stop, one more on top at every stop after it.
import { song } from './sound/score.js';
import { hz } from './sound/theory.js';

const from = (n) => [0, 1, 2, 3, 4, 5, 6, 7].filter((i) => i >= n);
export const plan = {
  room: { size: 0.6, wet: 0.1, dull: 0.4 },
  music: song({
    bpm: 112,
    steps: 16,
    bar: 16,
    root: 'C5',
    mode: 'major',
    chords: '0 0 3 4 | 0 5 3 4 | 5 5 3 3 | 1 4 0 0',
    parts: [
      {
        hits: 'x . . x . . x . . . x . x . . .',
        play: (band, when, n) => band.tap(when, { what: 'plastic', size: 1.1, gain: 0.36 * n.loud }),
      },
      {
        tune: `4 - - - 2 - 4 - 7 - - - . . . . | 4 - - - 2 - 0 - 2 - - - . . . . | 5 - - - 3 - 5 - 7 - - - . . . . | 6 - - - 4 - 1 - 4 - - - . . . . |
               2 - - - 4 - 7 - 9 - - - . . . . | 7 - - - 5 - 2 - 5 - - - . . . . | 3 - - - 5 - 7 - 5 - - - . . . . | 4 - 6 - 8 - 6 - 4 - - - . . . . |
               7 - 5 - 7 - 5 - 9 - - - . . . . | 7 - 5 - 7 - 5 - 2 - - - . . . . | 5 - 3 - 5 - 7 - 10 - - - . . . . | 7 - 5 - 3 - 5 - 0 - - - . . . . |
               3 - - - 1 - 3 - 5 - - - . . . . | 6 - - - 4 - 1 - -1 - - - . . . . | 0 - - - 4 - 7 - 7 - - - . . . . | 0 - - - . . . . . . . . . . . .`,
        round: (r) => r % 3 !== 2,
        play: (band, when, n) =>
          band.struck(when, {
            hz: n.hz,
            kind: [
              [1, 1, 1],
              [2.76, 0.3, 0.3],
              [5.4, 0.12, 0.1],
            ],
            len: 0.7,
            gain: 0.3 * n.loud,
          }),
      },
      {
        bass: 'x - - . x . . . 4 - - . 4 . . .',
        root: 'C3',
        in: from(1),
        play: (band, when, n) => band.pluck(when, { hz: n.hz, len: 0.5, gain: 0.42, bright: 0.2 }),
      },
      {
        hand: '. . 1 . . . 2 . . . 1 . . . 3 .',
        near: 'G4',
        in: from(2),
        pan: 0.4,
        play: (band, when, n) =>
          band.struck(when, { hz: n.hz, kind: 'marimba', len: 0.35, gain: 0.24 * n.loud }),
      },
      {
        hits: '. . . . x . . . . . . . x . . o',
        in: from(3),
        pan: -0.3,
        play: (band, when, n) => {
          for (let i = 0; i < 4; i++)
            band.tap(when + i * 0.013, { what: 'plastic', size: 0.7, gain: 0.13 * n.loud });
        },
      },
      {
        hold: 'x - - - . . . . x - - - . . . .',
        near: 'E4',
        in: from(4),
        pan: -0.4,
        play: (band, when, n) =>
          n.notes.forEach((h) =>
            band.blown(when, {
              hz: h,
              len: n.len * 0.8,
              attack: 0.02,
              gain: 0.035,
              shape: 'square',
              cut: 1700,
              breath: 0.2,
              vibrato: 0,
            }),
          ),
      },
    ],
  }),
  effects: {
    // Botch says hello
    hello: (band, when, o) =>
      ['G5', 'C6'].forEach((n, i) =>
        band.struck(when + i * 0.1, { hz: hz(n), kind: 'marimba', len: 0.4, gain: 0.4 * o.gain }),
      ),
    // Fetch, whose bark is three bricks
    bark: (band, when, o) =>
      [0, 0.13].forEach((d) => {
        for (let i = 0; i < 3; i++)
          band.tap(when + d + i * 0.012, { what: 'plastic', size: 1.3, gain: 0.4 * o.gain });
        band.chip(when + d, { hz: 330, len: 0.07, slide: 1.5, duty: 0.25, gain: 0.05 * o.gain });
      }),
    // two bricks that have found each other
    click: (band, when, o) => {
      band.tap(when, { what: 'plastic', size: 0.62 / o.pitch, hard: 0.9, gain: 0.34 * o.gain });
      band.tap(when + 0.012, { what: 'wood', size: 0.4 / o.pitch, hard: 0.8, gain: 0.16 * o.gain });
    },
    clicks: (band, when, o) => {
      for (let i = 0; i < 1 + o.n / 14 && i < 5; i++)
        band.tap(when + band.dice() * 0.05, {
          what: 'plastic',
          size: 0.5 + band.dice() * 0.4,
          hard: 0.9,
          gain: Math.min(0.12, 0.04 + o.n / 700) * o.gain,
        });
    },
    rattle: (band, when, o) => {
      for (let i = 0; i < 1 + o.n / 10 && i < 5; i++)
        band.tap(when + band.dice() * 0.05, {
          what: 'plastic',
          size: 0.8 + band.dice() * 1.5,
          hard: 0.3,
          gain: 0.13 * o.gain,
        });
    },
    pull: (band, when, o) => {
      band.tap(when, { what: 'plastic', size: 0.7, hard: 1, gain: 0.26 * o.gain });
      band.chip(when, { hz: 300, len: 0.05, slide: 1.9, duty: 0.5, gain: 0.04 * o.gain });
    },
    key: (band, when, o) => {
      band.tap(when, { what: 'plastic', size: 1, hard: 0.8, gain: 0.3 * o.gain });
      band.tap(when + 0.03, { what: 'metal', size: 0.5, gain: 0.06 * o.gain });
    },
    ding: (band, when, o) => band.struck(when, { hz: 2093, kind: 'bell', len: 1.1, gain: 0.16 * o.gain }),
    squeak: (band, when, o) =>
      band.chip(when, { hz: 620 * o.pitch, len: 0.13, slide: 1.8, duty: 0.5, gain: 0.08 * o.gain }),
    creak: (band, when, o) => {
      band.whoosh(when, { len: 0.9, from: 180, to: 520, q: 5, gain: 0.3 * o.gain });
      for (let i = 0; i < 8; i++)
        band.tap(when + i * 0.1, { what: 'plastic', size: 1.8 - i * 0.1, gain: 0.05 * (i + 1) * o.gain });
    },
    throw: (band, when, o) =>
      band.whoosh(when, { len: 0.55, from: 420, to: 1600, q: 1.1, gain: 0.2 * o.gain }),
    fuse: (band, when, o) => {
      band.whoosh(when, { len: 1.15, from: 4200, to: 8200, q: 0.6, gain: 0.22 * o.gain });
      for (let i = 0; i < 14; i++)
        band.tap(when + i * 0.08 + band.dice() * 0.05, { what: 'wood', size: 0.3, gain: 0.07 * o.gain });
    },
    bang: (band, when, o) => {
      band.duck(when, 0.2, 1.6);
      band.boom(when, { gain: 0.8 * o.gain });
    },
    // the audience, which is made of plastic too
    clap: (band, when, o) => {
      for (let i = 0; i < 30; i++)
        band.tap(when + band.dice() * 1.3, {
          what: 'plastic',
          size: 0.5 + band.dice() * 0.7,
          hard: 1,
          gain: 0.1 * o.gain,
        });
    },
    launch: (band, when, o) => {
      for (let i = 0; i < 3; i++)
        band.struck(when + i * 0.9, { hz: hz('E5'), kind: 'marimba', len: 0.3, gain: 0.36 * o.gain });
      band.struck(when + 2.7, { hz: hz('B5'), kind: 'marimba', len: 0.7, gain: 0.36 * o.gain });
      band.whoosh(when + 1.8, { len: 5.4, from: 130, to: 480, q: 0.4, gain: 0.55 * o.gain });
    },
  },
};
