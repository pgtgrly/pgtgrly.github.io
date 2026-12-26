/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// One tune and the same tune folded: turned upside down in the left hand, then run backwards. Nothing is added and nothing is cut.
import { song } from './sound/score.js';
import { hz } from './sound/theory.js';

const TUNE = `0 - 1 - 2 - 4 - | 3 - 2 - 1 - - - | 2 - 4 - 5 - 7 - | 5 - 4 - 2 - - - |
              4 - 5 - 7 - 9 - | 7 - 5 - 4 - - - | 5 - 4 - 2 - 1 - | 0 - - - - - . . |
              4 - 7 - 9 - 7 - | 8 - 5 - 3 - - - | 5 - 7 - 5 - 3 - | 7 - 4 - 2 - - - |
              5 - 8 - 10 - 8 - | 9 - 7 - 4 - - - | 3 - 5 - 3 - 1 - | 2 - 0 - - - . .`;
const AXIS = 4; // the crease: a note as far above it lands as far below
const flat = TUNE.replaceAll('|', ' ').trim().split(/\s+/);
const folded = flat.map((n) => (/\d/.test(n) ? String(AXIS - Number(n)) : n)).join(' ');

const paper = (band, when, { len, from, to, gain }) => band.whoosh(when, { len, from, to, gain, q: 0.8 });

export const plan = {
  room: { size: 1.0, wet: 0.16, dull: 0.5 },
  music: song({
    bpm: 80,
    steps: 16,
    bar: 8,
    root: 'A4',
    mode: 'pentatonic',
    chords: '0 3 0 3 | 0 3 3 0 | 0 3 3 0 | 3 0 3 0',
    parts: [
      {
        tune: TUNE,
        free: true,
        loose: 0.02,
        play: (band, when, n) =>
          band.struck(when, { hz: n.hz, kind: 'kalimba', len: 1.5, gain: 0.32 * n.loud }),
      },
      {
        tune: folded,
        root: 'A3',
        free: true,
        in: [1, 2, 3, 4, 5, 6, 7],
        pan: -0.45,
        play: (band, when, n) =>
          band.struck(when, { hz: n.hz, kind: 'kalimba', len: 1.7, gain: 0.3 * n.loud }),
      },
      // and folded again: twice as long
      {
        tune: flat.map((n) => (n === '.' ? '. .' : n + ' -')).join(' '),
        root: 'A2',
        free: true,
        in: [2, 3, 4, 5, 6, 7],
        pan: 0.45,
        play: (band, when, n) => band.pluck(when, { hz: n.hz, len: 2, gain: 0.26, bright: 0.3 }),
      },
      {
        hits: 'x . . . . . . . . . . . . . o . | . . . . x . . . . . . . . . . .',
        pan: 0.2,
        play: (band, when, n) => band.brush(when, { gain: 0.12 * n.loud, len: 0.25, hz: 3800 }),
      },
    ],
  }),
  effects: {
    // a fold being pressed flat: a short dry rush that ends in a tick
    crease: (band, when, o) => {
      paper(band, when, { len: 0.13, from: 2400, to: 5600, gain: 0.2 * o.gain });
      band.tap(when + 0.1, { what: 'paper', size: 0.5, gain: 0.34 * o.gain });
    },
    flutter: (band, when, o) =>
      [0, 0.09, 0.17, 0.27, 0.36, 0.48].forEach((d, i) =>
        paper(band, when + d, { len: 0.09, from: 1500 + i * 180, to: 3200, gain: 0.13 * o.gain }),
      ),
    flap: (band, when, o) =>
      [0, 0.26, 0.52].forEach((d) =>
        paper(band, when + d, { len: 0.2, from: 700, to: 1700, gain: 0.2 * o.gain }),
      ),
    pat: (band, when, o) => band.tap(when, { what: 'paper', size: 1, gain: 0.45 * o.gain }),
    hop: (band, when, o) => {
      band.tap(when, { what: 'paper', size: 0.7, gain: 0.6 * o.gain });
      paper(band, when, { len: 0.3, from: 900, to: 3000, gain: 0.12 * o.gain });
    },
    wind: (band, when, o) => band.whoosh(when, { len: 1.3, gain: 0.2 * o.gain, from: 350, to: 1100, q: 0.9 }),
    fuse: (band, when, o) => {
      paper(band, when, { len: 0.9, from: 5200, to: 6400, gain: 0.07 * o.gain });
      for (let i = 0; i < 9; i++)
        band.tap(when + i * 0.1 + Math.random() * 0.06, { what: 'paper', size: 0.3, gain: 0.12 * o.gain });
    },
    // paper cannot really explode: a big flat clap, and then everything rustles
    bang: (band, when, o) => {
      band.kick(when, { hz: 62, gain: 0.55 * o.gain, len: 0.3 });
      band.tap(when, { what: 'paper', size: 1.8, gain: 1 * o.gain });
      paper(band, when, { len: 0.5, from: 3800, to: 700, gain: 0.3 * o.gain });
      [0.3, 0.42, 0.6, 0.85].forEach((d) =>
        paper(band, when + d, { len: 0.14, from: 2600, to: 4200, gain: 0.08 * o.gain }),
      );
    },
    undo: (band, when, o) => {
      paper(band, when, { len: 0.42, from: 4200, to: 1200, gain: 0.18 * o.gain });
      band.struck(when + 0.1, { hz: hz('E5'), kind: 'kalimba', len: 0.5, gain: 0.2 * o.gain });
      band.struck(when + 0.24, { hz: hz('C5'), kind: 'kalimba', len: 0.7, gain: 0.2 * o.gain });
    },
    hello: (band, when, o) =>
      [0, 0.11].forEach((d, i) =>
        band.struck(when + d, { hz: hz(i ? 'E6' : 'A5'), kind: 'kalimba', len: 0.6, gain: 0.3 * o.gain }),
      ),
    bark: (band, when, o) =>
      [0, 0.13].forEach((d) => band.tap(when + d, { what: 'paper', size: 0.5, gain: 0.9 * o.gain })),
  },
};
