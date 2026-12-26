/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The music of the valley. While it sleeps there is only the wind and now and then one string. With every part that wakes, one player more sits down.
// The tune is slow and has much air in it: a breath, then as long a silence, the way a brush goes across the paper and is lifted.
import { song } from './sound/score.js';
import { hz } from './sound/theory.js';

// who is awake. The page counts it up: 0 nobody yet, 1 the name, then one for every stop
const [, NAME, TALKS, MILL, RIVER, YARD, DAWN] = [0, 1, 2, 3, 4, 5, 6];
const level =
  (...by) =>
  (mood) =>
    by[Math.min(by.length - 1, mood)];

const FLUTE = `4 - - - 2 - 4 - | 7 - - - - - . . | 8 - 7 - 5 - 3 - | 4 - - - - - . . | 4 - - 2 4 - 6 - | 8 - - 6 4 - 3 - | 4 - - 1 2 - 1 - | 0 - - - . . 4 - |
  9 - - - 8 - 6 - | 4 - 6 - 9 - - - | 10 - - 8 7 - 5 - | 7 - - - - - . . | 8 - - 6 8 - 10 - | 11 - - - 8 - 6 - | 7 - 5 - 3 - 5 - | 4 - - - - - . . |
  4 - - - 2 - 4 - | 5 - - - 7 - - - | 9 - 7 - 4 - 2 - | 1 - - - 4 - - - | 6 - - 4 6 - 9 - | 8 - - - 6 - 4 - | 3 - - 5 7 - 5 - | 4 - - - - - . . |
  8 - - - 10 - - - | 8 - 6 - 4 - 3 - | 4 - - 6 9 - - - | 6 - - - - - . . | 4 - - 6 8 - 6 - | 7 - - 5 3 - - - | 3 - 1 - 3 - 4 - | 0 - - - - - . .`;
// what the second flute answers, in the gaps of the first
const ANSWER = `. . . . . . . . | . . . . 4 - 2 - | . . . . . . . . | . . . . 2 - 0 - | . . . . . . . . | . . . . . . . . | . . . . . . . . | . . 4 - 2 - 0 - |
  2 - - - 1 - 2 - | . . . . 4 - 2 - | 3 - - - . . . . | . . 3 - 5 - 3 - | 3 - - - 1 - 3 - | 4 - - - 1 - - - | . . . . . . . . | . . 2 - 0 - - -`;

export const plan = {
  room: { size: 2.6, wet: 0.24, dull: 0.55 },
  bright: 4,
  places: { wind: { what: 'wind', gain: 0.045 }, stream: { what: 'sea', gain: 0.03 } },
  music: song({
    bpm: 74,
    steps: 8,
    bar: 8,
    root: 'D4',
    mode: 'dorian',
    chords: '0 0 3 0 2 6 4 0 | 2 2 3 3 6 4 3 0 | 0 3 0 4 2 6 3 0 | 6 6 2 2 4 3 6 0',
    parts: [
      {
        tune: FLUTE,
        root: 'D5',
        in: [NAME, TALKS, MILL, RIVER, YARD, DAWN],
        loud: level(0, 0.85, 0.9, 0.8, 1, 0.75, 1.05),
        play: (band, when, n) =>
          band.flute(when, {
            hz: n.hz,
            len: n.len,
            gain: 0.13 * n.loud,
            slide: n.len > 0.8 ? 0.14 : 0.07,
            from: n.len > 1.5 ? n.hz * 0.944 : 0,
            sway: 18,
            breath: 0.4,
          }),
      },
      {
        tune: ANSWER,
        root: 'D5',
        in: [RIVER, DAWN],
        pan: -0.5,
        loose: 0.03,
        play: (band, when, n) =>
          band.flute(when, { hz: n.hz, len: n.len, gain: 0.07 * n.loud, slide: 0.1, sway: 12, breath: 0.6 }),
      },
      // a long zither: open fifths while the land sleeps, then hands that run up through the chord
      {
        bass: 'X - - - . . 4 - | x - - - - - . .',
        root: 'D3',
        in: [0],
        pan: 0.2,
        loose: 0.03,
        play: (band, when, n) => band.pluck(when, { hz: n.hz, len: 3.2, gain: 0.24 * n.loud, bright: 0.35 }),
      },
      {
        hand: '0 1 2 3 4 . 3 . | 2 . 3 1 . 2 . 0',
        near: 'A4',
        size: 4,
        in: [NAME, TALKS, MILL, RIVER, YARD, DAWN],
        pan: 0.4,
        loose: 0.018,
        loud: level(0, 0.75, 0.9, 1, 0.8, 0.9, 1),
        play: (band, when, n) => band.pluck(when, { hz: n.hz, len: 2, gain: 0.13 * n.loud, bright: 0.6 }),
      },
      // a lute with a skin belly, dry and near, for the storyteller and the yard
      {
        hits: '. . x . o . x x | . . x . x . . o',
        in: [TALKS, YARD, DAWN],
        pan: -0.4,
        loose: 0.012,
        play: (band, when, n) => {
          const root = hz('A3') * (n.step % 5 ? 1 : 1.3348);
          band.pluck(when, { hz: root, len: 0.5, gain: 0.17 * n.loud, bright: 0.85 });
          band.tap(when, { what: 'skin', gain: 0.05 * n.loud, size: 0.5 });
        },
      },
      {
        bass: 'x - - - 4 - - - | x - - 2 - - 4 -',
        root: 'D2',
        in: [NAME, TALKS, MILL, RIVER, YARD, DAWN],
        loud: level(0, 0.7, 0.8, 1, 0.9, 1, 1),
        play: (band, when, n) => {
          band.pluck(when, { hz: n.hz, len: 2.6, gain: 0.3 * n.loud, bright: 0.3 });
          band.bass(when, { hz: n.hz, len: n.len * 0.8, gain: 0.12 * n.loud, cut: 300 });
        },
      },
      // the mill: wood on wood, as the wheel goes round
      {
        hits: 'X . . o . x . . | x . . o . x o .',
        in: [MILL],
        pan: 0.3,
        play: (band, when, n) =>
          band.tap(when, { what: 'wood', gain: 0.15 * n.loud, size: n.loud > 0.8 ? 1.7 : 1 }),
      },
      {
        hits: 'X . . . . . o . | x . . x . . . .',
        in: [MILL, YARD, DAWN],
        loud: level(0, 0, 0, 0.6, 0, 1, 0.9),
        play: (band, when, n) => band.tap(when, { what: 'skin', gain: 0.24 * n.loud, size: 2.4, hard: 0.3 }),
      },
      // a bowed string under everything, once there is a river
      {
        hold: 'x - - - - - - -',
        near: 'A3',
        size: 3,
        in: [RIVER, DAWN],
        play: (band, when, n) =>
          n.notes.forEach((h, i) =>
            band.pan(i * 0.5 - 0.5).pad(when, {
              hz: h,
              len: n.len * 0.96,
              gain: 0.035 * n.loud,
              attack: 0.7,
              release: 1,
              cut: 900,
              open: 1.4,
              spread: 6,
            }),
          ),
      },
      {
        hits: '. . . . . . . . | . . . . . . . . | . . . . . . . . | X . . . . . . .',
        in: [NAME, RIVER, DAWN],
        pan: 0.5,
        play: (band, when, n) =>
          band.struck(when, { hz: hz('A5'), kind: 'bell', len: 3.4, gain: 0.045 * n.loud }),
      },
    ],
  }),
  moved: (places, mood, when) => {
    places.wind.level([1.6, 1, 0.8, 0.5, 0.5, 0.5, 1][mood] ?? 1, when, 2);
    places.stream.level([0, 0.8, 0.4, 2, 2.6, 0.7, 0.8][mood] ?? 1, when, 2);
  },
  effects: {
    // the brush: hair on paper, heavier and darker when it is pressed, thin and high when it is quick
    touch: (band, when, o) => {
      band.tap(when, { what: 'cloth', gain: 0.16 * o.gain, size: 0.8 });
      band.brush(when, { gain: 0.16 * o.gain, len: 0.1, hz: 1800 });
    },
    stroke: (band, when, o) => band.brush(when, { gain: 0.3 * o.gain, len: 0.2, hz: 1500 * o.pitch }),
    drop: (band, when, o) => {
      band.drip(when, { hz: 410, gain: 0.22 * o.gain, len: 0.16 });
      band.brush(when + 0.08, { gain: 0.1 * o.gain, len: 0.9, hz: 900 });
    },
    sun: (band, when, o) => {
      ['D4', 'A4', 'D5', 'F5', 'A5'].forEach((n, i) =>
        band.pluck(when + i * 0.07, { hz: hz(n), len: 2.4, gain: 0.13 * o.gain, bright: 0.6 }),
      );
      band.struck(when + 0.36, { hz: hz('D5'), kind: 'bell', len: 4, gain: 0.12 * o.gain });
    },
    gust: (band, when, o) => {
      band.whoosh(when, { len: 1.9, gain: 0.34 * o.gain, from: 300, to: 1300, q: 0.8 });
      band.whoosh(when + 0.5, { len: 1.6, gain: 0.14 * o.gain, from: 2400, to: 900, q: 0.6 });
    },
    rain: (band, when, o) => {
      for (let t = 0; t < 5; t += 0.03 + band.dice() * 0.11)
        band.pan(band.dice() * 1.6 - 0.8).drip(when + t, {
          hz: 700 + band.dice() * 1500,
          gain: 0.05 * o.gain * Math.sin((t / 5) * 3.1),
          len: 0.06,
        });
    },
    bridge: (band, when, o) =>
      [0, 0.1, 0.19, 0.27, 0.34, 0.4, 0.45].forEach((t, i) =>
        band.tap(when + t, { what: 'wood', gain: 0.26 * o.gain, size: 1.5 - i * 0.12 }),
      ),
    crack: (band, when, o) => {
      band.tap(when, { what: 'stone', gain: 0.6 * o.gain, size: 1.8, hard: 1 });
      band.boom(when + 0.02, { gain: 0.3 * o.gain, len: 0.5 });
      [0.12, 0.2, 0.33, 0.41].forEach((t) =>
        band.tap(when + t, { what: 'stone', gain: 0.16 * o.gain, size: 0.7 }),
      );
    },
    // the ditch is open: water, then the wheel
    water: (band, when, o) => {
      band.whoosh(when, { len: 2.4, gain: 0.22 * o.gain, from: 500, to: 1100, q: 0.7 });
      for (let i = 0; i < 14; i++)
        band.drip(when + 0.15 + band.dice() * 1.8, {
          hz: 380 + band.dice() * 700,
          gain: 0.08 * o.gain,
          len: 0.1,
        });
      [1, 1.5, 1.95, 2.35].forEach((t) => band.tap(when + t, { what: 'wood', gain: 0.26 * o.gain, size: 2 }));
    },
    paper: (band, when, o) => band.tap(when, { what: 'paper', gain: 0.2 * o.gain, size: 1.2 }),
    sweep: (band, when, o) => {
      band.brush(when, { gain: 0.24 * o.gain, len: 0.45, hz: 1300 });
      band.brush(when + 0.5, { gain: 0.24 * o.gain, len: 0.55, hz: 1000 });
      band.tap(when + 1.1, { what: 'wood', gain: 0.12 * o.gain, size: 0.7 });
    },
    beep: (band, when, o) =>
      ['A5', 'D6'].forEach((n, i) =>
        band.chip(when + i * 0.1, { hz: hz(n), len: 0.09, gain: 0.1 * o.gain, duty: 0.5, slide: 1.04 }),
      ),
    bark: (band, when, o) =>
      [0, 0.16].forEach((d, i) =>
        band.blown(when + d, {
          hz: 290 + i * 40,
          from: 470,
          len: 0.075,
          gain: 0.3 * o.gain,
          shape: 'square',
          cut: 1500,
          breath: 0.25,
          vibrato: 0,
        }),
      ),
    fuse: (band, when, o) => {
      band.whoosh(when, { len: 1.5, gain: 0.3 * o.gain, from: 2600, to: 6000, q: 0.6 });
      for (let i = 0; i < 16; i++)
        band.tap(when + i * 0.09, { what: 'paper', gain: 0.08 * o.gain, size: 0.5 });
    },
    // the bang: a big drum, ink all over the sheet, and a chord that is left when it has run off
    bang: (band, when, o) => {
      band.duck(when, 0.08, 2.2);
      band.boom(when, { gain: 0.8 * o.gain, len: 1.4 });
      band.tap(when, { what: 'skin', gain: 0.5 * o.gain, size: 3, hard: 1 });
      for (let i = 0; i < 26; i++)
        band.pan(band.dice() * 1.8 - 0.9).tap(when + 0.05 + band.dice() * 0.5, {
          what: i % 3 ? 'cloth' : 'paper',
          gain: 0.2 * o.gain,
          size: 0.6 + band.dice(),
        });
      band.whoosh(when + 0.7, { len: 2, gain: 0.12 * o.gain, from: 1500, to: 300, q: 0.8 });
      ['D3', 'A3', 'D4', 'F4', 'A4', 'D5', 'A5'].forEach((n, i) =>
        band.pluck(when + 2.3 + i * 0.06, { hz: hz(n), len: 3, gain: 0.15 * o.gain, bright: 0.55 }),
      );
    },
  },
};
