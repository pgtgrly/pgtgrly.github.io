/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The one record there is: a slow, warm tune for electric piano, bass and brushes. Every wall down in the groove is cut from what is written here.
// The band's mood is the track that is playing: 0 is the whole tune, as the room hears it. The others are what the walls are made of: 1 a bass, 2 drums, 3 one long held chord, 4 a plucked string, 5 wooden bars.
import { song } from './sound/score.js';

export const BPM = 84;
export const TRACKS = 6;
export const BARS = 4; // how long a track is before it comes round
const FULL = [0],
  soft = (low, high) => (mood) => (mood ? low : high);

export const music = song({
  bpm: BPM,
  steps: 16,
  bar: 16,
  swing: 0.16,
  root: 'F3',
  mode: 'dorian',
  chords: '0 3 0 3 | 5 4 1 4 | 0 3 6 3 | 5 1 4 4',
  parts: [
    {
      hold: 'x - - - - - . . . x - - - - . .',
      in: [0, 1],
      near: 'C4',
      size: 4,
      loud: soft(0.7, 0.9),
      loose: 0.01,
      play: (band, when, n) =>
        n.notes.forEach((hz, i) =>
          band.keys(when + i * 0.012, { hz, len: n.len + 0.7, gain: 0.11 * n.loud, bite: 1.5 }),
        ),
    },
    {
      bass: 'x - - . . x . 4 - . 7 - . . 4 .',
      in: FULL,
      root: 'F1',
      play: (band, when, n) => band.bass(when, { hz: n.hz, len: n.len + 0.08, gain: 0.3 * n.loud, cut: 620 }),
    },
    {
      bass: 'x - - - 2 - 4 - 7 - - - 4 - 2 - | x - - - 4 - - - 7 - 6 - 4 - - -',
      in: [1],
      root: 'F1',
      play: (band, when, n) => band.bass(when, { hz: n.hz, len: n.len + 0.12, gain: 0.4 * n.loud, cut: 620 }),
    },
    {
      hits: 'X . . . . . . o . . X . . . . .',
      in: FULL,
      play: (band, when, n) => band.kick(when, { hz: 54, gain: 0.34 * n.loud }),
    },
    {
      hits: '. . . . X . . . . . . . X . . o',
      in: FULL,
      play: (band, when, n) => band.snare(when, { gain: 0.16 * n.loud, len: 0.14, cut: 2200 }),
    },
    {
      hits: 'X . . . . . x . . . X . . x . . | X . . x . . . . X . . . . . x x',
      in: [2],
      play: (band, when, n) => band.kick(when, { hz: 54, gain: 0.5 * n.loud }),
    },
    {
      hits: '. . . . X . . o . o . . X . . . | . . . . X . . o . . o . X . x o',
      in: [2],
      play: (band, when, n) => band.snare(when, { gain: 0.42 * n.loud, len: 0.15, cut: 1900 }),
    },
    {
      hits: 'x . o . x . o . x . o . x . o o',
      in: [0, 2, 3],
      pan: 0.3,
      loose: 0.008,
      play: (band, when, n) => band.brush(when, { gain: 0.06 * n.loud, len: 0.12 }),
    },
    {
      hold: 'x - - - - - - - - - - - - - - -',
      in: [3],
      near: 'F2',
      size: 3,
      play: (band, when, n) =>
        n.notes.forEach((hz, i) =>
          band.pan(i - 1).pad(when, {
            hz,
            len: n.len - 0.5,
            gain: 0.2,
            attack: 0.25,
            release: 0.5,
            shape: 'triangle',
            cut: 620,
            open: 1.2,
            spread: 5,
          }),
        ),
    },
    {
      hand: '0 . 2 . 4 . 3 . 5 . 4 . 2 . 1 .',
      in: [4],
      near: 'C3',
      size: 4,
      pan: -0.3,
      play: (band, when, n) => band.pluck(when, { hz: n.hz, len: 1.1, gain: 0.5, bright: 0.6 }),
    },
    {
      bass: 'x - - - - - - - 4 - - - - - - -',
      in: [2, 4, 5],
      root: 'F1',
      loud: 0.6,
      play: (band, when, n) => band.bass(when, { hz: n.hz, len: n.len, gain: 0.26 * n.loud, cut: 520 }),
    },
    {
      hand: '. 3 . 1 . 4 3 . . 5 . 2 . 4 1 .',
      in: [5],
      near: 'C3',
      size: 4,
      pan: 0.3,
      play: (band, when, n) => band.struck(when, { hz: n.hz, len: 0.8, gain: 0.6, kind: 'marimba' }),
    },
    {
      tune: `. . . . 7 - 8 - 9 - - - 8 7 - - | 6 - - - - - . . . . 4 - 5 6 - - | . . . . 7 - 8 - 9 - 11 - 9 8 - - | 7 - - - - - - - . . . . . . . .
             9 - - 8 7 - - - 5 - - - - - . . | 8 - - 7 6 - - - 4 - - - - - . . | 5 - 6 - 7 - 8 - 5 - - - - - . . | 6 - - - 4 - - - 6# - - - - - . .
             . . . . 7 - 8 - 9 - - - 11 9 - - | 10 - - - 8 - . . . . 6 - 7 8 - - | 9 - - - 8 - 7 - 6 - - - - - . . | 7 - - 6 5 - - - 3 - - - - - . .
             5 - - - 7 - 9 - 8 - - - 7 - . . | 6 - - - 8 - - - 5 - - - - - . . | 4 - - 6 8 - - - 6# - - - - - . . | 4 - - - - - - - . . . . . . . .`,
      in: FULL,
      root: 'F3',
      pan: -0.2,
      play: (band, when, n) =>
        band.pluck(when, { hz: n.hz, len: n.len + 0.5, gain: 0.32 * n.loud, bright: 0.6 }),
    },
  ],
});

// what else can be heard: the noises of the deck and of the two who live on it
export const effects = {
  // the lamp of a match, and the wick after it
  strike: (band, when, o) => {
    band.whoosh(when, { len: 0.35, gain: 0.3 * o.gain, from: 2600, to: 5200, q: 0.8 });
    band.tap(when, { what: 'wood', gain: 0.12 * o.gain, size: 0.5 });
  },
  spit: (band, when, o) =>
    band.brush(when, { gain: 0.16 * o.gain, len: 0.05, hz: 5200 * o.pitch * (0.8 + band.dice() * 0.5) }),
  bang: (band, when, o) => {
    band.duck(when, 0.1, 1.2);
    band.boom(when, { gain: 0.8 * o.gain, len: 1.1, hz: 46 });
    band.snare(when, { gain: 0.5 * o.gain, len: 0.3, hz: 140, cut: 700 });
    band.tap(when + 0.05, { what: 'wood', gain: 0.5 * o.gain, size: 1.6, hard: 0.9 });
  },
  // the needle dragged right across the record
  drag: (band, when, o) => {
    band.whoosh(when, { len: 0.34, gain: 0.55 * o.gain, from: 700, to: 3600, q: 2.2 });
    band.whoosh(when + 0.28, { len: 0.2, gain: 0.3 * o.gain, from: 2800, to: 500, q: 2 });
  },
  // the crack going by under the needle
  crack: (band, when, o) => {
    band.tap(when, { what: 'wood', gain: 0.5 * o.gain, size: 0.7, hard: 1 });
    band.snare(when, { gain: 0.16 * o.gain, len: 0.03, hz: 260, cut: 900 });
  },
  patch: (band, when, o) => band.tap(when, { what: 'wood', gain: 0.14 * o.gain, size: 2, hard: 0.1 }),
  tape: (band, when, o) => {
    band.whoosh(when, { len: 0.42, gain: 0.3 * o.gain, from: 1500, to: 4200, q: 3 });
    band.tap(when + 0.44, { what: 'wood', gain: 0.4 * o.gain, size: 0.8, hard: 0.3 });
  },
  drop: (band, when, o) =>
    band.tap(when, { what: 'wood', gain: 0.5 * o.gain, size: 1.1 / o.pitch, hard: 0.8 }),
  flick: (band, when, o) => {
    band.whoosh(when, { len: 0.12, gain: 0.22 * o.gain, from: 900, to: 2600, q: 1 });
    band.tap(when + 0.1, { what: 'wood', gain: 0.34 * o.gain, size: 1.5, hard: 0.25 });
  },
  hop: (band, when, o) =>
    band.tap(when, { what: 'wood', gain: 0.2 * o.gain, size: 0.6 / o.pitch, hard: 0.4 }),
  // the two of them: a small horn with a bow in the note, and a bark made of two of those
  hello: (band, when, o) =>
    [0, 4, 7].forEach((step, i) =>
      band.keys(when + i * 0.09, {
        hz: 349.2 * 2 ** (step / 12) * o.pitch,
        len: 0.35,
        gain: 0.2 * o.gain,
        bite: 2.4,
        ratio: 2,
      }),
    ),
  bark: (band, when, o) =>
    [0, 0.13].forEach((late) =>
      band.blown(when + late, {
        hz: 330 * o.pitch,
        from: 520 * o.pitch,
        len: 0.05,
        release: 0.07,
        gain: 0.34 * o.gain,
        shape: 'square',
        breath: 0.3,
        vibrato: 0,
        cut: 1800,
      }),
    ),
};
// for the test bench, and for the press: what plays in the page is the pressed record (tape.js), turned by the visitor
export const plan = { room: { size: 1.1, wet: 0.16 }, bright: 4, music, effects };
