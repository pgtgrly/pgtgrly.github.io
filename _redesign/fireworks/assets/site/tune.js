/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// A band on the far bank plays for the display: horns, strings, two kettledrums, and a set of small bells for the studio's stop.
// Over it the shells: first the light, then, a breath later, the bang and its echo off the buildings.
import { song } from './sound/score.js';
import { hz } from './sound/theory.js';

const [NAME, STUDIO, TALKS, WRITING, YOURS, LAST] = [0, 1, 2, 3, 4, 5];
const level =
  (...by) =>
  (mood) =>
    by[Math.min(by.length - 1, mood)];

const MARCH = `0 - - 0 2 - 4 - 7 - - - 6 - 5 - | 4 - - - - - 2 - 1 - - - . . . . | 5 - - 5 4 - 5 - 7 - - - 5 - 4 - | 3 - - - - - 4 - 5 - - - . . . . |
  4 - - 4 5 - 4 - 2 - - - 0 - 2 - | 3 - - 3 2 - 3 - 5 - - - 7 - 5 - | 4 - - - 6 - - - 8 - - - 6 - 8 - | 7 - - - - - - - - - . . . . . . |
  5 - - 7 5 - 3 - 5 - - - 3 - 5 - | 4 - - 5 4 - 2 - 4 - - - . . . . | 1 - - 2 1 - 4 - 6 - - - 4 - 6 - | 5 - - 4 5 - 7 - 9 - - - . . . . |
  7 - - 7 8 - 7 - 5 - - - 3 - 5 - | 5 - - 3 1 - 3 - 5 - - - 8 - 5 - | 6 - - - 4 - - - 1 - - - 4 - 6 - | 8 - - - - - - - 6 - - - . . . . |
  9 - - 9 8 - 7 - 5 - - - 7 - 5 - | 6 - - 5 4 - 6 - 4 - - - 2 - 4 - | 5 - - 5 7 - 5 - 3 - - - 5 - 3 - | 4 - - - 2 - 4 - 7 - - - . . . . |
  7 - - 8 7 - 5 - 3 - - - 5 - 7 - | 8 - - - 5 - - - 3 - - - 1 - 3 - | 4 - - 5 6 - 4 - 8 - - - 6 - 8 - | 7 - - - - - - - - - - - . . . .`;

const BELLS = `7 . 4 . 2 . 4 . 7 . 9 . 7 - - . | 8 . 6 . 4 . 6 . 8 - - . . . . . | 9 . 7 . 5 . 7 . 9 . 7 . 5 - - . | 5 . 7 . 5 . 3 . 5 - - . . . . . |
  4 . 7 . 9 . 7 . 4 . 2 . 0 - - . | 3 . 5 . 7 . 5 . 3 . 5 . 7 - - . | 6 . 4 . 6 . 8 . 6 . 4 . 1 - - . | 2 . 4 . 2 . 0 . 0 - - - . . . . |
  5 . 3 . 5 . 7 . 5 . 7 . 10 - - . | 9 . 7 . 4 . 7 . 9 - - . . . . . | 8 . 6 . 8 . 4 . 6 . 8 . 11 - - . | 9 . 7 . 5 . 7 . 5 - - . . . . . |
  7 . 5 . 3 . 5 . 7 . 5 . 3 - - . | 5 . 3 . 1 . 3 . 5 . 8 . 5 - - . | 6 . 8 . 6 . 4 . 6 . 4 . 1 - - . | 4 . 6 . 8 . 6 . 8 - - - . . . . |
  7 . 9 . 7 . 5 . 7 . 9 . 12 - - . | 11 . 9 . 6 . 9 . 6 - - . . . . . | 10 . 7 . 5 . 7 . 10 . 7 . 5 - - . | 9 . 7 . 4 . 2 . 4 - - . . . . . |
  5 . 7 . 10 . 7 . 5 . 3 . 5 - - . | 8 . 5 . 3 . 5 . 8 . 5 . 3 - - . | 6 . 4 . 6 . 8 . 6 . 8 . 11 - - . | 7 - - - 4 . 2 . 0 - - - . . . .`;

const music = song({
  bpm: 82,
  steps: 16,
  bar: 16,
  root: 'D4',
  mode: 'major',
  chords: '0 4 5 3 0 3 4 0 | 3 0 4 5 3 1 4 4 | 5 2 3 0 3 1 4 0',
  parts: [
    {
      tune: MARCH,
      in: [NAME, LAST],
      loud: level(0.85, 0, 0, 0, 0, 1),
      pan: -0.2,
      loose: 0.012,
      play: (band, when, n) => {
        band.horn(when, {
          hz: n.hz / 2,
          len: n.len * 0.92,
          gain: 0.1 * n.loud,
          attack: 0.05,
          release: 0.16,
          bright: 5.5,
        });
        band.pad(when, {
          hz: n.hz,
          len: n.len * 0.95,
          gain: 0.03 * n.loud,
          attack: 0.05,
          release: 0.2,
          cut: 2600,
          spread: 6,
        });
      },
    },
    // for the two on the raft the bells have a tune of their own, and a finger on a string
    {
      tune: BELLS,
      in: [STUDIO],
      pan: 0.25,
      loose: 0.01,
      play: (band, when, n) => {
        band.struck(when, { hz: n.hz * 2, kind: 'bell', len: 1.4, gain: 0.05 });
        band.pluck(when, { hz: n.hz, len: 0.7, gain: 0.2, bright: 0.45 });
      },
    },
    // the strings: broad where there is something to look at, thin where there is something to read
    {
      hold: 'x - - - - - - - - - - - - - - -',
      near: 'A3',
      size: 3,
      loud: level(0.8, 0.45, 0.9, 0.8, 0.7, 1),
      pan: 0.15,
      play: (band, when, n) =>
        n.notes.forEach((h) =>
          band.pad(when, {
            hz: h,
            len: n.len * 0.96,
            gain: 0.03 * n.loud,
            attack: 0.5,
            release: 0.8,
            cut: 1500,
            open: 1.4,
            spread: 8,
          }),
        ),
    },
    {
      hand: '0 . 2 . 1 . 3 . 2 . 3 . 1 . 2 .',
      near: 'D4',
      size: 4,
      in: [TALKS, WRITING, YOURS],
      loud: level(0, 0, 0.9, 0.7, 1),
      pan: -0.3,
      loose: 0.012,
      play: (band, when, n) => band.pluck(when, { hz: n.hz, len: 1.3, gain: 0.13 * n.loud, bright: 0.35 }),
    },
    {
      bass: 'x - - - - - - . 4 - - - - - . .',
      root: 'D2',
      loud: level(0.9, 0.7, 0.7, 0.6, 0.8, 1),
      play: (band, when, n) => {
        band.bass(when, { hz: n.hz, len: n.len * 0.9, gain: 0.17 * n.loud, cut: 380 });
        band.pluck(when, { hz: n.hz * 2, len: 1, gain: 0.12 * n.loud, bright: 0.25 });
      },
    },
    // kettledrums
    {
      hits: 'X . . . . . . . x . . . . . o o | X . . . . . . . x . . . o . x .',
      in: [NAME, YOURS, LAST],
      loud: level(0.7, 0, 0, 0, 0.5, 1),
      pan: 0.1,
      play: (band, when, n) => {
        band.boom(when, { gain: 0.13 * n.loud, len: 0.9, hz: hz(n.loud > 0.6 ? 'D2' : 'A1') });
        band.tap(when, { what: 'skin', gain: 0.12 * n.loud, size: 2.2, hard: 0.4 });
      },
    },
    {
      hits: '. . x . . . x . . . x . . o x o',
      in: [STUDIO, YOURS],
      pan: 0.35,
      play: (band, when, n) => band.brush(when, { gain: 0.05 * n.loud, len: 0.06, hz: 5200 }),
    },
  ],
});

/* the display */
// what happens far away is heard again off the buildings, three times, each time duller
const far = (o, make) => {
  make(0, 1);
  for (const [t, g] of [
    [0.21, 0.24],
    [0.43, 0.16],
    [0.78, 0.1],
  ])
    make(t + 0.004 * o.gain, g);
};
const burst = (band, when, o) => {
  const big = o.big ?? 1;
  far(o, (t, g) => {
    band.boom(when + t, { gain: 0.5 * o.gain * big * g, len: 0.9 + 0.5 * big, hz: 62 / Math.sqrt(big) });
    band.whoosh(when + t, { len: 0.5 * big, gain: 0.3 * o.gain * big * g, from: 900, to: 120, q: 0.5 });
  });
  if (!o.crackle) return;
  for (let i = 0; i < 38; i++)
    band.pan((o.pan || 0) + band.dice() * 0.6 - 0.3).tap(when + 0.7 + band.dice() * 1.1, {
      what: 'metal',
      gain: (0.02 + 0.05 * band.dice()) * o.gain,
      size: 0.16 + 0.2 * band.dice(),
      hard: 1,
    });
};

export const plan = {
  room: { size: 2.6, wet: 0.24, dull: 0.62 },
  bright: 4,
  places: {
    river: { what: 'sea', gain: 0.035 },
    fire: { what: 'fizz', gain: 0.02 },
  },
  music,
  moved: (places, mood, when) => places.fire.level([1, 0.6, 0.15, 0.15, 0.15, 0.5][mood] ?? 0.3, when, 1),
  effects: {
    // a shell leaves its tube
    lift: (band, when, o) => {
      band.kick(when, { hz: 58, gain: 0.3 * o.gain, len: 0.2 });
      band.whoosh(when + 0.01, { len: 0.7, gain: 0.1 * o.gain, from: 500, to: 1900, q: 1.4 });
    },
    burst,
    // stars and sparks go out on the river
    quench: (band, when, o) => {
      for (let i = 0; i < 9; i++)
        band.whoosh(when + i * 0.09 + band.dice() * 0.07, {
          len: 0.16 + 0.2 * band.dice(),
          gain: 0.05 * o.gain,
          from: 5200,
          to: 1500,
          q: 0.8,
        });
    },
    // a tube hung on somebody catches fire
    kindle: (band, when, o) => {
      for (let i = 0; i < 12; i++)
        band.whoosh(when + i * 0.07, {
          len: 0.12,
          gain: (0.03 + i * 0.004) * o.gain,
          from: 1800,
          to: 6200,
          q: 1,
        });
    },
    // the dog, a long way from being a real one
    yip: (band, when, o) =>
      [0, 0.17].forEach((t, i) => {
        band.chip(when + t, { hz: 520 + 90 * i, len: 0.09, gain: 0.1 * o.gain, duty: 0.25, slide: 1.7 });
        band.whoosh(when + t, { len: 0.07, gain: 0.1 * o.gain, from: 900, to: 1900, q: 2 });
      }),
    // the robot is pleased
    chirp: (band, when, o) =>
      ['A4', 'D5', 'F#5'].forEach((n, i) =>
        band.keys(when + i * 0.08, { hz: hz(n), len: 0.3, gain: 0.12 * o.gain, bite: 1.2, ratio: 3 }),
      ),
    // round and round
    wheel: (band, when, o) => {
      for (let i = 0; i < 7; i++)
        band.whoosh(when + i * 0.2, {
          len: 0.2,
          gain: 0.09 * o.gain,
          from: 1400,
          to: 3600 - i * 200,
          q: 1.6,
        });
    },
    // drawing with a sparkler
    draw: (band, when, o) =>
      band.whoosh(when, { len: 0.14, gain: 0.05 * o.gain, from: 6000, to: 3600, q: 0.8 }),
  },
};
