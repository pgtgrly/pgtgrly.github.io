/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// One line that never lifts from the floor: a single string playing without one rest, round and round the dots, before sunrise.
import { song } from './sound/score.js';
import { hz } from './sound/theory.js';

const DAWN = [0, 1, 4, 5, 7, 8, 11]; // the seven notes of an early morning
const light = (band) => Math.min(1, (band.mood || 0) / 5); // how far the night has gone, from stop to stop
export const plan = {
  room: { size: 1.4, wet: 0.2, dull: 0.55 },
  places: {
    morning: { what: { kind: 'pink', type: 'bandpass', hz: 2400, q: 0.6, sway: [0.07, 500] }, gain: 0.014 },
  },
  music: song({
    bpm: 72,
    steps: 16,
    bar: 8,
    root: 'C4',
    mode: DAWN,
    chords: '0 0 3 0 | 0 5 3 0 | 0 3 5 3 | 1 1 0 0 | 0 0 3 0 | 5 3 1 0 | 3 0 1 0 | 0 1 0 0',
    parts: [
      {
        tune: `0 1 2 1 2 3 4 - | 4 5 4 3 2 1 2 - | 3 4 5 4 5 6 7 - | 7 6 5 4 3 4 2 - | 2 3 4 5 6 7 9 - | 9 8 7 6 5 6 7 - | 7 8 7 5 4 5 3 - | 2 3 4 3 2 1 0 - |
               4 5 4 2 4 5 7 - | 7 8 7 5 7 8 10 - | 9 8 7 8 7 6 5 - | 5 6 5 4 3 4 5 - | 5 4 3 4 3 2 1 - | 1 2 3 4 3 2 1 - | 0 1 2 3 4 3 2 - | 4 3 2 1 0 -1 0 - |
               7 6 7 8 9 8 7 - | 9 10 9 8 7 6 7 - | 7 8 7 6 5 4 3 - | 4 5 4 3 2 3 4 - | 5 6 7 6 5 4 5 - | 7 8 7 6 5 4 3 - | 5 4 3 2 1 2 3 - | 2 3 4 5 4 3 2 - |
               3 2 3 4 5 6 7 - | 4 3 4 5 6 7 9 - | 8 7 5 4 3 2 1 - | 2 1 2 3 4 3 2 - | 4 3 2 3 2 1 0 - | 1 2 3 2 1 0 1 - | 0 -1 0 1 2 1 0 - | 0 1 0 -1 0 1 0 -`,
        play: (band, when, n) => {
          band.pluck(when, { hz: n.hz, len: 1.5, gain: 0.3 * n.loud, bright: 0.6 });
          if (n.len > 0.35)
            band.blown(when, {
              hz: n.hz,
              from: n.hz * 0.95,
              len: 0.22,
              attack: 0.03,
              release: 0.3,
              gain: 0.03 + 0.025 * light(band),
              shape: 'triangle',
              breath: 0,
              vibrato: 45,
            });
        },
      },
      {
        tune: '0 - - - 4 - - - 7 - - - 4 - - -',
        root: 'C2',
        free: true,
        play: (band, when, n) => band.pluck(when, { hz: n.hz, len: 3, gain: 0.16, bright: 0.9 }),
      },
      {
        hits: 'X . . o . x . . x . o . x . o .',
        in: [2, 3, 4, 5, 6],
        pan: 0.25,
        play: (band, when, n) => {
          band.tap(when, {
            what: 'skin',
            size: n.loud > 0.8 ? 1.9 : 0.8,
            gain: (0.36 + 0.14 * light(band)) * n.loud,
          });
          if (n.loud > 0.8) band.kick(when, { hz: 78, gain: 0.24, len: 0.24, snap: 1.5 });
        },
      },
    ],
  }),
  // flour, flame, water, birds, and the two of them
  effects: {
    hello: (band, when, o) =>
      ['G4', 'C5'].forEach((n, i) =>
        band.pluck(when + i * 0.12, { hz: hz(n), len: 0.8, gain: 0.34 * o.gain, bright: 0.65 }),
      ),
    bark: (band, when, o) =>
      [0, 0.16].forEach((d) =>
        band.blown(when + d, {
          hz: 440,
          from: 250,
          len: 0.05,
          gain: 0.3 * o.gain,
          shape: 'sawtooth',
          cut: 1500,
          breath: 0.5,
          vibrato: 0,
        }),
      ),
    pour: (band, when, o) => band.brush(when, { gain: 0.05 * o.gain, len: 0.16, hz: 4200 * o.pitch }),
    dot: (band, when, o) => {
      band.drip(when, { hz: 520 * o.pitch, gain: 0.1 * o.gain, len: 0.06 });
      band.brush(when, { gain: 0.05 * o.gain, len: 0.07, hz: 5200 });
    },
    swish: (band, when, o) =>
      band.whoosh(when, { len: 0.9, gain: 0.13 * o.gain, from: 2600, to: 5200, q: 0.8 }),
    light: (band, when, o) => {
      band.hat(when, { gain: 0.08 * o.gain, len: 0.03, cut: 3000 });
      band.whoosh(when, { len: 0.4, gain: 0.16 * o.gain, from: 800, to: 260 });
    },
    fuse: (band, when, o) => {
      band.whoosh(when, { len: o.len, gain: 0.12 * o.gain, from: 5600, to: 7600, q: 0.7 });
      for (let i = 0; i < o.len * 14; i++)
        band.hat(when + band.dice() * o.len, { gain: 0.05 * band.dice(), len: 0.02, cut: 4200 });
    },
    bang: (band, when, o) => {
      band.duck(when, 0.25, 1.4);
      band.boom(when, { gain: 0.85 * o.gain, len: 1.5, hz: 40 });
      band.whoosh(when, { len: 1.6, gain: 0.34 * o.gain, from: 3600, to: 160, q: 0.5 });
      for (let i = 0; i < 16; i++)
        band.brush(when + 0.25 + band.dice() * 1.1, { gain: 0.05, len: 0.06, hz: 4600 });
    },
    letter: (band, when, o) =>
      band.pluck(when, { hz: hz('C5') * o.pitch, len: 1.1, gain: 0.3 * o.gain, bright: 0.7 }),
    splash: (band, when, o) => {
      band.whoosh(when, { len: 0.7, gain: 0.3 * o.gain, from: 1700, to: 480, q: 0.5 });
      for (const [d, f] of [
        [0.08, 900],
        [0.17, 620],
        [0.3, 1100],
      ])
        band.drip(when + d, { hz: f, gain: 0.14 * o.gain });
    },
    wash: (band, when, o) => {
      band.duck(when, 0.5, 2.4);
      band.whoosh(when, { len: 3, gain: 0.36 * o.gain, from: 1500, to: 420, q: 0.4 });
      band.whoosh(when + 0.2, { len: 2, gain: 0.18 * o.gain, from: 4400, to: 1300, q: 0.6 });
      for (let i = 0; i < 12; i++)
        band.drip(when + 1 + band.dice() * 2, { hz: 500 + band.dice() * 900, gain: 0.08 });
    },
    bell: (band, when, o) =>
      [0, 0.16, 0.5, 0.66].forEach((d) =>
        band.struck(when + d, { hz: 2350, len: 0.5, gain: 0.14 * o.gain, kind: 'bell' }),
      ),
    peck: (band, when, o) => band.tap(when, { what: 'stone', size: 0.4, gain: 0.12 * o.gain }),
    wings: (band, when, o) =>
      Array.from({ length: 7 }, (_, i) =>
        band.brush(when + i * 0.034, { gain: 0.07 * o.gain, len: 0.03, hz: 1300 }),
      ),
  },
};
