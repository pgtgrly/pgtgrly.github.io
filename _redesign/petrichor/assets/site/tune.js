/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// What the court sounds like: rain on stone, drop by drop with the picture, and a slow tune in fives on tuned stones that leaves room for it.
import { song } from './sound/score.js';
import { hz } from './sound/theory.js';

const STONE = [
  [1, 1, 1],
  [2.71, 0.3, 0.32],
  [5.15, 0.14, 0.12],
]; // how a slab rings when it is hung up and struck: pitch, loudness, how long
const ON_STONE = [170, 260]; // where a drop on stone sits, in hertz, and how far it strays
const RAIN = [0.55, 0.8, 1.15, 0.7, 0.3, 0.02]; // how hard it rains, stop by stop
const [NAME, WORK, TALKS, STUDIO, WRITING, END] = [0, 1, 2, 3, 4, 5]; // the stops

export const plan = {
  room: { size: 3.2, wet: 0.34, dull: 0.55 },
  bright: 3,
  places: {
    rain: { what: { kind: 'pink', type: 'bandpass', hz: 2300, q: 0.35, sway: [0.07, 700] }, gain: 0.085 },
    gutters: { what: { kind: 'brown', type: 'bandpass', hz: 520, q: 0.8, sway: [0.31, 190] }, gain: 0.07 },
    air: { what: 'wind', gain: 0.03 },
  },
  music: song({
    bpm: 66,
    steps: 8,
    bar: 10,
    root: 'E4',
    mode: 'mixolydian',
    chords: '0 6 3 4 | 0 5 6 3 | 3 1 6 4',
    parts: [
      // the tuned stones carry the tune, and rest every third time round
      {
        tune: `4 - - . 5 4 - 2 - . | 1 - - - . 3 - 1 . . | 0 - . 3 - 5 - - . . | 4 - - - - . . . . . |
               4 - . 5 7 - - 5 - . | 5 - 4 - 2 - - . . . | 3 - - 1 - 3 - - . . | 0 - - - - - . . . . |
               7 - . 5 - 3 - . 5 - | 5 - - 3 . 1 - - . . | 6 - 5 - 3 - 1 - . . | 1 - - - . . . . . .`,
        root: 'E4',
        round: (r) => r % 3 !== 2,
        loose: 0.03,
        play: (band, when, n) => band.struck(when, { hz: n.hz, kind: STONE, len: 1.5, gain: 0.3 * n.loud }),
      },
      // drops that happen to fall in tune: seven steps against ten, so they never fall the same way twice
      {
        hand: '2 . . 0 . 3 .',
        size: 4,
        near: 'B5',
        loose: 0.09,
        pan: 0.4,
        play: (band, when, n) =>
          band.dice() < 0.62 && band.drip(when, { hz: n.hz / 1.4, len: 0.1, gain: 0.085 }),
      },
      {
        hand: '. . 1 . . . . 3 . . 2',
        size: 4,
        near: 'E5',
        loose: 0.12,
        pan: -0.5,
        in: [WORK, TALKS, STUDIO, WRITING],
        play: (band, when, n) =>
          band.dice() < 0.7 && band.drip(when, { hz: n.hz / 1.4, len: 0.14, gain: 0.09 }),
      },
      {
        bass: 'x - - - - - 4 - - -',
        root: 'E2',
        play: (band, when, n) =>
          band.bass(when, { hz: n.hz, len: n.len * 0.95, gain: n.mood === END ? 0.16 : 0.24 }),
      },
      // a big frame drum, far off, while the storm is overhead
      {
        hits: 'X . . . . . o . . .',
        in: [TALKS],
        play: (band, when, n) => band.tap(when, { what: 'skin', size: 2.3, gain: 0.16 * n.loud, hard: 0.2 }),
      },
      // warm air when the sun comes through
      {
        hold: 'x - - - - - - - - -',
        size: 4,
        near: 'B3',
        in: [NAME, STUDIO, WRITING, END],
        loud: (stop) => ({ [NAME]: 0.5, [STUDIO]: 0.7 })[stop] ?? 1,
        play: (band, when, n) =>
          n.notes.forEach((h) =>
            band.pad(when, {
              hz: h,
              len: n.len,
              gain: 0.05 * n.loud,
              attack: 1.4,
              release: 2,
              cut: 620,
              open: 1.7,
              shape: 'triangle',
            }),
          ),
      },
    ],
  }),
  moved: (places, stop, when) => {
    places.rain.level(RAIN[stop], when, 2);
    places.gutters.level([0.2, 0.6, 1, 0.8, 0.6, 0.15][stop], when, 2);
    places.air.level(stop === END ? 1.6 : 0.8, when, 2);
  },
  effects: {
    drop: (band, when, o) => {
      const [at, stray] = ON_STONE;
      band.tap(when, {
        what: 'stone',
        size: at / (at + band.dice() * stray),
        gain: 0.16 * o.gain,
        hard: 0.3,
      });
      if (band.dice() < 0.35)
        band.drip(when + 0.01, { hz: 700 + band.dice() * 900, len: 0.05, gain: 0.05 * o.gain });
    },
    splash: (band, when, o) => {
      band.whoosh(when, { len: 0.22, gain: 0.16 * o.gain, from: 2600, to: 700, q: 0.6 });
      for (let i = 0; i < 5; i++)
        band.drip(when + 0.03 + band.dice() * 0.2, {
          hz: 420 + band.dice() * 800,
          len: 0.07,
          gain: 0.11 * o.gain,
        });
    },
    pour: (band, when, o) => band.drip(when, { hz: 300 + band.dice() * 420, len: 0.09, gain: 0.12 * o.gain }),
    grind: (band, when, o) =>
      band.whoosh(when, { len: 0.26, gain: 0.3 * o.gain, from: 240, to: 170 + band.dice() * 60, q: 1.6 }), // a stone turning in its socket
    home: (band, when, o) => {
      band.tap(when, { what: 'stone', size: 2.2, gain: 0.5 * o.gain, hard: 0.8 });
      band.struck(when + 0.05, { hz: hz('E3'), kind: STONE, len: 2, gain: 0.28 * o.gain });
    },
    search: (band, when, o) =>
      ['E5', 'F#5', 'A5', 'B5', 'C#6', 'E6'].forEach((n, i) =>
        band.drip(when + i * 0.13, { hz: hz(n) / 1.4, len: 0.09, gain: 0.11 * o.gain }),
      ),
    fuse: (band, when, o) =>
      band.whoosh(when, { len: 1.5, gain: 0.14 * o.gain, from: 5200, to: 7600, q: 0.7 }),
    bang: (band, when, o) => {
      band.duck(when, 0.25, 1.6);
      band.boom(when, { gain: 0.75 * o.gain, len: 1.5, hz: 44 });
      band.whoosh(when + 0.12, { len: 2.6, gain: 0.26 * o.gain, from: 5200, to: 1300, q: 0.4 }); // the water leaving as steam
    },
    wind: (band, when, o) =>
      band.whoosh(when, { len: 1.1, gain: 0.24 * o.gain, from: 380, to: 1500, q: 0.7 }),
    thunder: (band, when, o) => {
      for (const [late, loud, len] of [
        [0, 1, 1.8],
        [0.5, 0.55, 2.2],
        [1.3, 0.4, 2.6],
      ])
        band.boom(when + late, { gain: 0.34 * loud * o.gain, len, hz: 34 });
    },
    letter: (band, when, o) =>
      band.struck(when, { hz: hz('E4') * o.pitch, kind: STONE, len: 0.9, gain: 0.24 * o.gain }),
    crater: (band, when, o) =>
      band.tap(when, { what: 'cloth', size: 0.5 + band.dice() * 0.3, gain: 0.11 * o.gain, hard: 0.2 }),
    lid: (band, when, o) => {
      band.whoosh(when, { len: 0.7, gain: 0.34 * o.gain, from: 130, to: 210, q: 2 });
      band.struck(when + 0.55, { hz: hz('E2'), kind: STONE, len: 2.6, gain: 0.34 * o.gain });
    },
    hello: (band, when, o) =>
      [
        ['B4', 0],
        ['E5', 0.13],
      ].forEach(([n, d]) => band.struck(when + d, { hz: hz(n), kind: STONE, len: 0.5, gain: 0.26 * o.gain })),
    bark: (band, when, o) =>
      [0, 0.17].forEach((d) =>
        band.blown(when + d, {
          hz: 330,
          from: 520,
          len: 0.06,
          gain: 0.28 * o.gain,
          breath: 0.5,
          cut: 1500,
          vibrato: 0,
        }),
      ),
  },
};
