/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// What the islands sound like: one bright tune on an old sound chip, played differently at every stop.
// The library has it on a music box, the reef on soft keys, and the last island hums it slowly.
import { degree, hz } from './sound/theory.js';
import { song } from './sound/score.js';

const ROOT = 'G4';
const MODE = 'major';
const [NAME, LIBRARY, WORKSHOP, SHIP, REEF, LAST] = [0, 1, 2, 3, 4, 5];
const PACE = { [LIBRARY]: 118, [REEF]: 112, [LAST]: 104 }; // beats a minute, where it is not the usual one
const USUAL = 144;
export const hero = { sliding: false }; // the page sets this while Fetch runs down a slope: the drums come in

const CHORDS = '0 5 3 4 | 0 5 1 4 | 3 4 2 5 | 3 4 0 0 | 0 5 3 4 | 5 3 4 0 | 3 3 0 0 | 1 1 4 4';
const TUNE = [
  '4 - 2 4 7 - 6 4 | 5 - - 4 2 - . . | 3 - 5 7 9 - 8 7 | 8 - 6 - 4 - . .',
  '4 - 2 4 7 - 8 9 | 9 - 7 - 5 - . 4 | 3 - 5 3 8 - 7 5 | 6 - - - . . . .',
  '7 . 7 9 10 - 9 7 | 8 . 8 6 4 - . . | 6 . 6 8 9 - 8 6 | 7 - 5 - 2 - . .',
  '3 4 5 7 - 5 7 - | 6 - 8 - 11 - 10 - | 9 - - 7 - - 4 - | 7 - - - . . . .',
  '4 - 2 4 7 - 6 4 | 5 - - 4 2 - . . | 3 - 5 7 9 - 8 7 | 8 - 6 - 4 - 6 8',
  '9 - - 8 9 - 7 - | 10 - 9 - 7 - 5 - | 6 - 7 8 - 6 4 - | 7 - - - - - . .',
  '. . . . 9 - 7 - | 5 - - - . . . . | . . . . 9 - 8 7 | 4 - - - . . . .',
  '. . . . 10 - 8 - | 5 - - - 7 - 5 - | 6 - - - 8 - 6 - | 4 - 3 - 2 - 3 -',
].join(' | ');

const LOUD = [NAME, WORKSHOP, SHIP]; // the stops where the chip itself plays
const QUIET = [LIBRARY, REEF, LAST];
const DUTY = { [NAME]: 0.25, [WORKSHOP]: 0.125, [SHIP]: 0.5 }; // how thin the chip's voice is
const drums = (stop) => (hero.sliding || stop === WORKSHOP ? 1 : 0);
const sung = (n) => n.len > 0.3; // the quiet versions leave the quick notes out

const tune = song({
  bpm: USUAL,
  steps: 8,
  bar: 8,
  root: ROOT,
  mode: MODE,
  chords: CHORDS,
  parts: [
    {
      tune: TUNE,
      in: LOUD,
      play(band, when, n) {
        const note = { hz: n.hz, len: n.len * 0.86, duty: DUTY[n.mood], gain: 0.085 * n.loud };
        band.chip(when, note);
        band.chip(when + band.step * 1.5, { ...note, gain: note.gain * 0.28 });
      },
    },
    {
      tune: TUNE,
      in: [LIBRARY],
      play: (band, when, n) =>
        sung(n) && band.struck(when, { hz: n.hz * 2, kind: 'musicbox', len: 1.8, gain: 0.2 * n.loud }),
    },
    {
      tune: TUNE,
      in: [REEF],
      play: (band, when, n) =>
        sung(n) && band.keys(when, { hz: n.hz, len: 1.9, gain: 0.17 * n.loud, bite: 1.1, ratio: 2 }),
    },
    {
      tune: TUNE,
      in: [LAST],
      play: (band, when, n) =>
        band.blown(when, { hz: n.hz, len: n.len * 0.9, gain: 0.15 * n.loud, breath: 0.22, vibrato: 14 }),
    },
    {
      hand: '0 2 1 2 3 2 1 2',
      near: 'D4',
      size: 4,
      in: [...LOUD, LAST],
      pan: 0.35,
      loud: (stop) => (stop === LAST ? 0.6 : 1),
      play: (band, when, n) =>
        band.chip(when, { hz: n.hz, len: n.len * 0.5, duty: 0.125, gain: 0.034 * n.loud }),
    },
    {
      hand: '0 . 2 . 3 . 1 . | 2 . 3 . 1 . . .',
      near: 'G4',
      size: 4,
      in: [LIBRARY, REEF],
      pan: -0.35,
      loose: 0.015,
      play: (band, when, n) => band.pluck(when, { hz: n.hz, len: 1.6, gain: 0.12 * n.loud, bright: 0.35 }),
    },
    {
      hold: 'x - - - - - - -',
      near: 'B3',
      size: 3,
      in: QUIET,
      play(band, when, n) {
        for (const f of n.notes)
          band.pad(when, {
            hz: f,
            len: n.len,
            gain: 0.05 * n.loud,
            attack: 0.5,
            release: 0.9,
            cut: 700,
            shape: 'triangle',
          });
      },
    },
    {
      bass: 'x . x 7 . x 4 .',
      in: LOUD,
      play: (band, when, n) =>
        band.bass(when, { hz: n.hz, len: n.len * 0.95, gain: 0.24 * n.loud, cut: 900, shape: 'square' }),
    },
    {
      bass: 'x - - - 4 - - -',
      in: QUIET,
      play: (band, when, n) => band.bass(when, { hz: n.hz, len: n.len, gain: 0.2 * n.loud }),
    },
    {
      hits: '. . o . . . o .',
      in: [NAME, SHIP],
      play: (band, when, n) => band.hat(when, { gain: 0.05 * n.loud }),
    },
    {
      hits: 'X . . o x . . .',
      loud: drums,
      play: (band, when, n) => band.kick(when, { hz: 52, gain: 0.34 * n.loud, len: 0.2 }),
    },
    {
      hits: '. . X . . . X o',
      loud: drums,
      play: (band, when, n) => band.snare(when, { gain: 0.12 * n.loud, len: 0.12 }),
    },
    {
      hits: 'o o x o o o x o',
      loud: drums,
      play: (band, when, n) => band.hat(when, { gain: 0.06 * n.loud }),
    },
  ],
});

/* ---- effects: short, and all from the same chip ---- */
const step = (n, root = ROOT) => hz(degree(root, MODE, n));
// a few notes in a row: [[seconds after the start, step of the scale]…]
const run =
  (notes, { len = 0.08, gain = 0.12, duty = 0.25, root } = {}) =>
  (band, when, o) => {
    for (const [t, n] of notes)
      band.chip(when + t, { hz: step(n, root) * o.pitch, len, gain: gain * o.gain, duty });
  };
const vary = (band, by = 0.06) => 1 - by / 2 + band.dice() * by;

export const plan = {
  room: { size: 1.1, wet: 0.14 },
  bright: 1.5,
  places: {
    sea: { what: 'sea', gain: 0.05 },
    wind: { what: 'wind', gain: 0.05 },
    deep: { what: { kind: 'brown', type: 'lowpass', hz: 260, q: 0.6, sway: [0.09, 90] }, gain: 0.12 },
  },
  music: { ...tune, bpm: (stop) => PACE[stop] ?? USUAL },
  moved(places, stop, when) {
    places.sea.level(stop === NAME || stop === LAST ? 1 : 0, when, 1.5);
    places.wind.level(stop === SHIP ? 1 : 0, when, 1.5);
    places.deep.level(stop === REEF ? 1 : 0, when, 1);
  },
  effects: {
    jump: (band, when, o) =>
      band.chip(when, {
        hz: 300 * vary(band) * o.pitch,
        slide: 2.1,
        len: 0.13,
        gain: 0.1 * o.gain,
        duty: 0.5,
      }),
    land: (band, when, o) =>
      band.tap(when, { what: 'wood', gain: 0.14 * o.gain, size: 1.4 * vary(band, 0.3) }),
    stroke: (band, when, o) => band.drip(when, { hz: 420 * vary(band, 0.3), gain: 0.2 * o.gain, len: 0.14 }),
    splash(band, when, o) {
      band.whoosh(when, { len: 0.35, gain: 0.2 * o.gain, from: 2400, to: 500 });
      for (let i = 0; i < 5; i++)
        band.drip(when + 0.1 + i * 0.07, { hz: 500 + band.dice() * 700, gain: 0.12 * o.gain, len: 0.08 });
    },
    spring: (band, when, o) => {
      for (let i = 0; i < 4; i++)
        band.chip(when + i * 0.05, {
          hz: 260 * 1.26 ** i,
          slide: 1.3,
          len: 0.05,
          gain: 0.1 * o.gain,
          duty: 0.5,
        });
    },
    // Fetch: two short falling squeaks
    bark(band, when, o) {
      for (const t of [0, 0.13]) {
        band.chip(when + t, {
          hz: 760 * o.pitch * vary(band),
          slide: 0.45,
          len: 0.075,
          gain: 0.16 * o.gain,
          duty: 0.25,
        });
        band.hat(when + t, { gain: 0.05 * o.gain, len: 0.03, cut: 2600 });
      }
    },
    // Botch: three sleepy steps up
    hello: run(
      [
        [0, 4],
        [0.13, 7],
        [0.26, 9],
      ],
      { len: 0.12, gain: 0.12, duty: 0.5 },
    ),
    letter: (band, when, o) => {
      band.tap(when, { what: 'stone', gain: 0.35 * o.gain, size: 1.8 });
      band.chip(when, { hz: step(o.i ?? 0, 'G3'), len: 0.16, gain: 0.1 * o.gain, duty: 0.5 });
    },
    lantern: run(
      [
        [0, 7],
        [0.07, 11],
      ],
      { len: 0.1, gain: 0.09 },
    ),
    page(band, when, o) {
      band.tap(when, { what: 'paper', gain: 0.22 * o.gain, size: vary(band, 0.4) });
      band.chip(when + 0.04, { hz: step(11 + Math.floor(band.dice() * 4)), len: 0.07, gain: 0.05 * o.gain });
    },
    hoot(band, when, o) {
      for (const [t, len] of [
        [0, 0.12],
        [0.22, 0.34],
      ])
        band.blown(when + t, { hz: 392, from: 340, len, gain: 0.24 * o.gain, breath: 0.35, vibrato: 0 });
    },
    switch(band, when, o) {
      band.tap(when, { what: 'metal', gain: 0.16 * o.gain, size: 1.5 });
      band.chip(when + 0.05, {
        hz: step(o.i ?? 0, 'G4'),
        slide: 1.5,
        len: 0.12,
        gain: 0.1 * o.gain,
        duty: 0.5,
      });
    },
    // tiles turning over, one after another, and the chain that lets the board down
    flip(band, when, o) {
      for (let i = 0; i < 9; i++) {
        band.tap(when + i * 0.055, { what: 'wood', gain: 0.13 * o.gain, size: vary(band, 0.5) });
        if (i % 2 === 0)
          band.chip(when + i * 0.055, { hz: step(4 + i / 2), len: 0.05, gain: 0.06 * o.gain, duty: 0.25 });
      }
    },
    chain(band, when, o) {
      for (let i = 0; i < 8; i++)
        band.tap(when + i * 0.06, { what: 'metal', gain: 0.09 * o.gain, size: 1.1 + band.dice() * 0.5 });
      band.chip(when, { hz: 190, slide: 2, len: 0.4, gain: 0.06 * o.gain, duty: 0.5 });
    },
    fuse: (band, when, o) =>
      band.whoosh(when, { len: 1.8, gain: 0.14 * o.gain, from: 4200, to: 7800, q: 0.9 }),
    bang(band, when, o) {
      band.duck(when, 0.2, 1.1);
      band.boom(when, { gain: 0.7 * o.gain, len: 1.3 });
      for (let i = 0; i < 6; i++)
        band.tap(when + 0.35 + i * 0.13, { what: 'stone', gain: 0.24 * o.gain, size: 1 + band.dice() });
      for (let i = 0; i < 3; i++)
        band.chip(when + 1 + i * 0.12, { hz: step(4 + i * 2), len: 0.1, gain: 0.1 * o.gain, duty: 0.5 });
    },
    sail(band, when, o) {
      band.whoosh(when, { len: 0.5, gain: 0.3 * o.gain, from: 300, to: 1100 });
      band.tap(when + 0.08, { what: 'cloth', gain: 0.4 * o.gain, size: 1.6 });
    },
    horn: run(
      [
        [0, 0],
        [0.18, 0],
        [0.3, 4],
      ],
      { len: 0.17, gain: 0.14, duty: 0.25, root: 'G3' },
    ),
    clink: (band, when, o) =>
      band.struck(when, { hz: step(o.i ?? 0, 'G5'), kind: 'glass', len: 0.9, gain: 0.24 * o.gain }),
    type(band, when, o) {
      for (let i = 0; i < 7; i++)
        band.tap(when + i * 0.1 + band.dice() * 0.03, {
          what: 'plastic',
          gain: 0.26 * o.gain,
          size: vary(band, 0.4),
        });
      band.struck(when + 0.82, { hz: 2093, kind: 'bell', len: 0.6, gain: 0.1 * o.gain });
    },
    lamp: run(
      [
        [0, 0],
        [0.1, 2],
        [0.2, 4],
        [0.3, 7],
        [0.42, 9],
        [0.54, 11],
      ],
      { len: 0.16, gain: 0.11, duty: 0.5 },
    ),
    rocket: (band, when, o) =>
      band.chip(when, { hz: 380, slide: 3.4, len: 0.45, gain: 0.05 * o.gain, duty: 0.125 }),
    burst(band, when, o) {
      band.snare(when, { gain: 0.16 * o.gain, len: 0.3, hz: 120, cut: 900 });
      for (let i = 0; i < 5; i++)
        band.hat(when + 0.12 + band.dice() * 0.5, { gain: 0.05 * o.gain, len: 0.03 });
    },
    whale(band, when, o) {
      band.blown(when, { hz: 196, from: 98, len: 0.7, gain: 0.26 * o.gain, breath: 0.2, vibrato: 30 });
      band.whoosh(when + 0.6, { len: 0.5, gain: 0.2 * o.gain, from: 900, to: 4200 });
    },
    dig: (band, when, o) =>
      band.whoosh(when, { len: 0.12, gain: 0.2 * o.gain, from: 900 * vary(band, 0.4), to: 400 }),
    find: run(
      [
        [0, 4],
        [0.09, 7],
        [0.18, 9],
        [0.27, 11],
        [0.36, 14],
        [0.52, 11],
        [0.6, 14],
      ],
      { len: 0.12, gain: 0.12, duty: 0.5 },
    ),
  },
};
