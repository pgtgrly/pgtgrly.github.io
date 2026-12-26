/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Night drive music: a broken beat, a bass that bubbles, bells that count in threes against it, and one long tune over the top.
// Above the smoke the beat stops and only the bells and the air are left. Back at the desk you hear it as if from the next room.
import { song } from './sound/score.js';
import { hz } from './sound/theory.js';

const SKY = 0;
const STREET = 1;
const ROOF = 2;
const WALL = 3;
const CORNER = 4;
const DESK = 5;

// a line written in eighths, for a song that counts in sixteenths
const eighths = (line) => line.replace(/[^\s|]+/g, (m) => (m === '.' ? '. .' : m + ' -'));

const TUNE = `4 - - 2 4 - 7 - | 6 - 4 - - - . . | 5 - - 4 5 - 9 - | 7 - 5 - - - . . | 6 - - 4 6 - 9 - | 8 - 6 - - - 4 - | 6 - 8 - 10 - 8 - | 6 - - - . . 3 4 |
  5 - - 3 5 - 7 - | 10 - 7 - - - . . | 9 - 7 - 4 - 2 - | 4 - - - . . 4 5 | 7 - 5 - 7 - 9 - | 12 - 9 - - - . . | 11 - 8 - 6 - 8 - | 4 - - - - - . . |
  . . 9 - 9 - 7 - | . . 8 - 8 - 10 - | 9 - - 7 - - 4 - | 7 - - - - - . . | . . 9 - 9 - 12 - | . . 10 - 8 - 6 - | 9 - - 6 - - 4 - | 6 - - - - - . . |
  7 - 5 - 3 - 5 - | 9 - 7 - 5 - 7 - | 4 - - 7 - - 9 - | 7 - - - . . . . | 10 - 7 - 5 - 3 - | 4 - 6# - 8 - 6# - | 7 - - - - - - - | . . . . . . . .`;

const level =
  (...by) =>
  (stop) =>
    by[Math.min(by.length - 1, stop)];

// the two notes under each key of a telephone
const ROWS = [697, 770, 852, 941];
const COLUMNS = [1209, 1336, 1477];

export const plan = {
  room: { size: 2.4, wet: 0.26, dull: 0.45 },
  places: { hum: { what: 'room', gain: 0.07 } },
  music: song({
    bpm: 140,
    steps: 16,
    bar: 16,
    root: 'F#4',
    mode: 'minor',
    chords: '0 0 5 5 2 2 6 6 | 3 3 0 0 5 5 4- 4- | 5 6 0 0 5 6 2 2 | 3 5 0 0 3 4+ 0 0',
    parts: [
      {
        tune: eighths(TUNE),
        loud: level(0.62, 0.9, 0.75, 0.7, 0.85, 0.42),
        play: (band, when, n) => {
          if (n.mood === ROOF)
            return band.struck(when, {
              hz: n.hz * 2,
              kind: 'glass',
              len: 2.4,
              gain: 0.17 * n.loud,
              attack: 0.012,
            });
          band.blown(when, {
            hz: n.hz,
            from: n.hz * 0.97,
            len: n.len * 0.96,
            attack: 0.02,
            release: 0.22,
            gain: 0.15 * n.loud,
            shape: 'sawtooth',
            cut: n.mood === DESK ? 620 : n.mood === SKY ? 1500 : 2600,
            breath: 0,
            vibrato: 11,
          });
        },
      },
      // bells in threes, so they meet the beat again only after three bars
      {
        hand: '0 . 2 1 . 3 2 . 4 3 . 1',
        size: 4,
        near: 'C#5',
        pan: 0.45,
        loud: level(0.9, 0.55, 1, 1, 0.5, 0.3),
        play: (band, when, n) =>
          band.keys(when, {
            hz: n.hz,
            len: 0.34,
            gain: 0.075 * n.loud,
            bite: n.mood === ROOF ? 0.7 : 2.1,
            ratio: 2,
          }),
      },
      {
        hand: '4 . . 2 . . 3 . . 1 . . 2 . .',
        size: 4,
        near: 'F#5',
        pan: -0.5,
        in: [STREET, WALL, CORNER],
        play: (band, when, n) => band.chip(when, { hz: n.hz, len: 0.07, gain: 0.03 * n.loud, duty: 0.125 }),
      },
      {
        hold: 'x - - - - - - - - - - - - - - -',
        near: 'A3',
        size: 4,
        loud: level(1, 0.6, 1.25, 0.7, 0.5, 0.9),
        play: (band, when, n) =>
          n.notes.forEach((h, i) =>
            band.pan(i * 0.5 - 0.75).pad(when, {
              hz: h,
              len: n.len * 0.94,
              gain: 0.036 * n.loud,
              attack: 0.25,
              release: 0.7,
              cut: n.mood === ROOF ? 1300 : 620,
              open: 1.8,
              spread: 9,
            }),
          ),
      },
      {
        bass: 'x . x 7 . x . 4 x . 7 . x . 4 7',
        root: 'F#1',
        in: [STREET, WALL, CORNER],
        loud: level(0, 1, 0, 0.75, 0.95),
        play: (band, when, n) =>
          band.bass(when, {
            hz: n.hz * 1,
            len: 0.13,
            gain: 0.34 * n.loud,
            cut: 300 + 700 * (0.5 - 0.5 * Math.cos((n.step / 512) * 2 * Math.PI)) + 260 * (n.step % 3),
            shape: 'sawtooth',
          }),
      },
      {
        bass: 'x - - - - - - - . . . . . . . .',
        root: 'F#1',
        in: [SKY, ROOF, DESK],
        play: (band, when, n) => band.bass(when, { hz: n.hz, len: n.len, gain: 0.3 * n.loud, cut: 260 }),
      },
      {
        hits: 'X . . . . . x . . . X . . o . .',
        in: [STREET, CORNER],
        play: (band, when, n) => band.kick(when, { gain: 0.55 * n.loud, hz: 47, len: 0.24 }),
      },
      {
        hits: 'X . . . . . . . . . x . . . . .',
        in: [WALL],
        play: (band, when, n) => band.kick(when, { gain: 0.5 * n.loud, hz: 45, len: 0.3 }),
      },
      {
        hits: '. . . . X . . o . o . . X . . .',
        in: [STREET, CORNER],
        play: (band, when, n) => band.snare(when, { gain: 0.19 * n.loud, len: 0.12, hz: 205 }),
      },
      {
        hits: '. . . . . . . . X . . . . . . o',
        in: [WALL],
        play: (band, when, n) => band.snare(when, { gain: 0.2 * n.loud, len: 0.2, hz: 180 }),
      },
      {
        hits: 'o . x o . o x . o . x o . o x o',
        pan: 0.25,
        loud: level(0.5, 1, 0, 0.7, 1, 0),
        play: (band, when, n) =>
          band.hat(when, { gain: 0.05 * n.loud, len: n.step % 16 === 10 ? 0.11 : 0.032 }),
      },
    ],
  }),
  moved: (places, stop, when) => places.hum.level(stop === DESK ? 2.2 : 0.8, when, 1.5),
  effects: {
    // typing: a dry key, and the tower that answers it
    key: (band, when, o) => {
      band.tap(when, { what: 'plastic', gain: 0.24 * o.gain, size: 0.8 + band.dice() * 0.3 });
      band.keys(when + 0.02, {
        hz: hz('F#5') * o.pitch,
        len: 0.16,
        gain: 0.05 * o.gain,
        bite: 1.2,
        ratio: 2,
      });
    },
    run: (band, when, o) => {
      const long = o.secs ?? 1.3;
      band.whoosh(when, { len: long, gain: 0.2 * o.gain, from: 340, to: 1500 });
      for (let t = 0; t < long; t += 0.085 + band.dice() * 0.02)
        band.tap(when + t, { what: 'glass', gain: 0.07 * o.gain, size: 1.7 + band.dice() * 0.5 });
    },
    pass: (band, when, o) => band.whoosh(when, { len: 0.22, gain: 0.16 * o.gain, from: 900, to: 260 }),
    bark: (band, when, o) =>
      [0, 0.17].forEach((d, i) => {
        band.blown(when + d, {
          hz: 262 + i * 34,
          from: 420,
          len: 0.075,
          gain: 0.26 * o.gain,
          shape: 'square',
          cut: 1500,
          breath: 0.25,
          vibrato: 0,
        });
        band.chip(when + d, { hz: 524 + i * 68, len: 0.05, gain: 0.05 * o.gain, duty: 0.25, slide: 0.7 });
      }),
    hello: (band, when, o) =>
      ['C#5', 'F#5', 'E5'].forEach((n, i) =>
        band.chip(when + i * 0.09, { hz: hz(n), len: 0.1, gain: 0.1 * o.gain, duty: 0.5, slide: 1.03 }),
      ),
    oops: (band, when, o) =>
      ['E5', 'C#5', 'A4'].forEach((n, i) =>
        band.chip(when + i * 0.1, { hz: hz(n), len: 0.12, gain: 0.1 * o.gain, duty: 0.5, slide: 0.9 }),
      ),
    find: (band, when, o) =>
      ['F#5', 'A5', 'C#6', 'F#6'].forEach((n, i) =>
        band.struck(when + i * 0.055, { hz: hz(n), kind: 'glass', len: 0.9, gain: 0.17 * o.gain }),
      ),
    nothing: (band, when, o) =>
      band.blown(when, {
        hz: 196,
        from: 330,
        len: 0.45,
        gain: 0.22 * o.gain,
        shape: 'triangle',
        cut: 800,
        breath: 0.1,
        vibrato: 30,
      }),
    dive: (band, when, o) =>
      band.whoosh(when, { len: 1.5, gain: 0.34 * o.gain, from: 200, to: 1900, q: 0.8 }),
    dial: (band, when, o) => {
      const n = o.n ?? 4;
      for (const h of [ROWS[Math.floor(n / 3)], COLUMNS[n % 3]])
        band.keys(when, { hz: h, len: 0.2, gain: 0.14 * o.gain, bite: 0, ratio: 1 });
      band.tap(when, { what: 'metal', gain: 0.1 * o.gain, size: 0.7 });
    },
    ring: (band, when, o) => {
      for (let i = 0; i < 14; i++)
        band.struck(when + i * 0.05, {
          hz: i % 2 ? 1180 : 1420,
          kind: 'bell',
          len: 0.35,
          gain: 0.07 * o.gain,
        });
    },
    dish: (band, when, o) => {
      band.blown(when, {
        hz: 330 * o.pitch,
        from: 220 * o.pitch,
        len: 0.7,
        attack: 0.1,
        release: 0.4,
        gain: 0.12 * o.gain,
        shape: 'triangle',
        cut: 1800,
        breath: 0.35,
        vibrato: 0,
      });
      [0.55, 0.72, 0.89].forEach((d) =>
        band.keys(when + d, { hz: 1320 * o.pitch, len: 0.12, gain: 0.08 * o.gain, bite: 0.5 }),
      );
    },
    tube: (band, when, o) => {
      band.tap(when, { what: 'plastic', gain: 0.3 * o.gain, size: 1.5 });
      band.chip(when + 0.03, { hz: 2400, len: 0.12, gain: 0.025 * o.gain, duty: 0.5, slide: 2.2 });
    },
    fuse: (band, when, o) =>
      band.whoosh(when, { len: 1.1, gain: 0.3 * o.gain, from: 3000, to: 6200, q: 0.6 }),
    bang: (band, when, o) => {
      band.duck(when, 0.12, 1.6);
      band.boom(when, { gain: 0.75 * o.gain, len: 1.5 });
      ['F#4', 'C#5', 'F#5', 'A5', 'C#6', 'E6'].forEach((n, i) =>
        band
          .pan(i % 2 ? 0.6 : -0.6)
          .struck(when + 0.05 + i * 0.13, { hz: hz(n), kind: 'glass', len: 2, gain: 0.16 * o.gain }),
      );
      band.whoosh(when + 0.1, { len: 2.2, gain: 0.24 * o.gain, from: 2400, to: 240, q: 0.7 });
    },
    block: (band, when, o) =>
      band.struck(when, { hz: hz('F#5') * o.pitch, kind: 'glass', len: 0.7, gain: 0.2 * o.gain }),
    swap: (band, when, o) => {
      band.tap(when, { what: 'plastic', gain: 0.36 * o.gain, size: 1.3 });
      for (let i = 0; i < 6; i++)
        band.chip(when + 0.09 + i * 0.045, {
          hz: 420 + 180 * ((i * 5) % 4),
          len: 0.03,
          gain: 0.05 * o.gain,
          duty: 0.25,
        });
      band.tap(when + 0.4, { what: 'metal', gain: 0.2 * o.gain, size: 0.9 });
    },
    // two machines agree on how to talk to each other
    modem: (band, when, o) => {
      [350, 440].forEach((h) => band.keys(when, { hz: h, len: 0.5, gain: 0.08 * o.gain, bite: 0 }));
      [3, 7, 1, 9, 4, 0].forEach((n, i) =>
        [ROWS[Math.floor(n / 3)], COLUMNS[n % 3]].forEach((h) =>
          band.keys(when + 0.5 + i * 0.1, { hz: h, len: 0.07, gain: 0.1 * o.gain, bite: 0 }),
        ),
      );
      band.chip(when + 1.3, { hz: 2100, len: 0.4, gain: 0.035 * o.gain, duty: 0.5 });
      band.chip(when + 1.72, { hz: 980, len: 0.16, gain: 0.06 * o.gain, duty: 0.5, slide: 1.8 });
      band.chip(when + 1.9, { hz: 1650, len: 0.2, gain: 0.05 * o.gain, duty: 0.25, slide: 0.6 });
      band.whoosh(when + 2.05, { len: 0.8, gain: 0.2 * o.gain, from: 1300, to: 2900, q: 3 });
    },
    slide: (band, when, o) => {
      band.whoosh(when, { len: 1.8, gain: 0.26 * o.gain, from: 420, to: 1100, q: 2 });
      for (let i = 0; i < 9; i++)
        band.tap(when + 0.1 + i * 0.19, { what: 'wood', gain: 0.1 * o.gain, size: 0.8 });
    },
  },
};
