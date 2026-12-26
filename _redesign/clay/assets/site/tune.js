/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// What the film sounds like: a band as clumsy as thumbs, with a toy piano, a low horn and two spoons, and the small noises of
// clay, wood and a camera that goes on by one picture at a time.
import { song } from './sound/score.js';
import { hz } from './sound/theory.js';

const MODE = 'major';
// the stops: the name, the cellar, the garage, the shop, the hall, the kitchen table, the end
const [NAME, CELLAR, GARAGE, SHOP, HALL, DESK, END] = [0, 1, 2, 3, 4, 5, 6];
const LIVELY = [NAME, SHOP, HALL];
const SOFT = [CELLAR, GARAGE, DESK, END];

// a square reed, a little flat when it starts
const reed = (band, when, n, o) =>
  band.blown(when, {
    hz: n.hz,
    len: 0.13,
    attack: 0.012,
    release: 0.06,
    gain: 0.15 * n.loud,
    shape: 'square',
    cut: 1300,
    breath: 0.12,
    vibrato: 0,
    from: n.hz * 0.93,
    ...o,
  });
// a wet thumb on clay
const thumb = (band, when, gain, size = 1) => {
  band.tap(when, { what: 'cloth', gain: 0.5 * gain, size: 0.8 * size });
  band.drip(when + 0.035, { hz: 240 / size, gain: 0.16 * gain, len: 0.07 });
};

export const plan = {
  room: { size: 0.7, wet: 0.13, dull: 0.6 },
  music: song({
    bpm: 98,
    steps: 8,
    swing: 0.4,
    bar: 8,
    root: 'Bb3',
    mode: MODE,
    chords: `0 0 4 4 | 4 4 0 0 | 3 3 0 5 | 1 4 0 0 |
             5 5 2 2 | 3 3 1 4`,
    parts: [
      {
        tune: `4 . 4 . 5 4 . . | 2 . 2 . 4 . . . | 3 . 3 . 4 3 . . | 1 . 1 . -1 . . . |
               1 . 3 . 4 3 . 6 | 4 . . . . . . . | 2 . 4 . 5 4 . 2 | 0 . . . . . . . |
               5 . 5 . 7 5 . 3 | 5 . . 7 . . . . | 4 . 4 . 7 4 . 2 | 5 . . 4 . 2 . . |
               3 . 1 . 3 5 . 8 | 6 . 4 . 3 1 . . | 0 . 2 . 0 . . . | . . . . . . . . |
               7 . 5 . 7 9 . 7 | 5 - . . . . . . | 6 . 4 . 6 9 . 6 | 4 - . . . . . . |
               5 . 5 7 . 5 3 . | 3 . 5 . 7 . 10 . | 8 . 5 . 3 5 . 1 | 4 . 6 . 8 - . .`,
        root: 'Bb4',
        loose: 0.03,
        play(band, when, n) {
          if (SOFT.includes(n.mood))
            band.struck(when, {
              hz: n.hz,
              kind: n.mood === CELLAR ? 'glass' : 'kalimba',
              len: 0.8,
              gain: (n.mood === CELLAR ? 0.07 : 0.24) * n.loud,
            });
          else {
            reed(band, when, n);
            band.struck(when + 0.012, { hz: n.hz * 2, kind: 'kalimba', len: 0.3, gain: 0.05 });
          }
        },
      },
      // somebody at the back hums along in the second half, a third under it all
      {
        hold: '. . . . x - - -',
        size: 2,
        near: 'F4',
        in: [GARAGE, END, HALL],
        round: (r) => r % 2 === 1,
        pan: -0.3,
        play: (band, when, n) =>
          n.notes.forEach((h) =>
            band.blown(when, {
              hz: h,
              len: n.len * 0.8,
              attack: 0.09,
              release: 0.2,
              gain: 0.035,
              shape: 'triangle',
              cut: 900,
              breath: 0.3,
              vibrato: 9,
            }),
          ),
      },
      {
        bass: 'x - . . 4 - . .',
        loose: 0.03,
        root: 'Bb1',
        loud: (m) => ({ [CELLAR]: 0.45, [DESK]: 0.6, [END]: 0.6 })[m] ?? 1,
        play: (band, when, n) =>
          band.blown(when, {
            hz: n.hz,
            len: 0.22,
            attack: 0.03,
            gain: 0.3 * n.loud,
            shape: 'square',
            cut: 340,
            breath: 0.2,
            vibrato: 0,
            from: n.hz * 0.9,
          }),
      },
      {
        hold: '. . x . . . x .',
        near: 'D4',
        loose: 0.02,
        play: (band, when, n) =>
          n.notes.forEach((h) => band.pluck(when, { hz: h, len: 0.22, gain: 0.1, bright: 0.25 })),
      },
      {
        hits: '. . x . . . x o | . . x . o . x .',
        in: [NAME, GARAGE, SHOP, HALL, END],
        pan: 0.35,
        play: (band, when, n) =>
          band.tap(when, { what: 'wood', size: 0.8 + band.dice() * 0.5, gain: 0.24 * n.loud }),
      },
      // at the kitchen table the machine keeps time
      {
        hits: 'x . o x . o x . | x o . x . . X .',
        in: [DESK],
        pan: 0.2,
        play: (band, when, n) =>
          band.tap(when, { what: 'plastic', size: 0.7 + band.dice() * 0.2, gain: 0.13 * n.loud }),
      },
      {
        hits: 'X . . . x . . .',
        in: LIVELY,
        play: (band, when, n) => band.tap(when, { what: 'skin', size: 2.4, gain: 0.5 * n.loud }),
      },
    ],
  }),
  effects: {
    thumb: (band, when, o) => thumb(band, when, o.gain),
    // a letter goes down, and comes up again
    squash(band, when, o) {
      thumb(band, when, o.gain, 1.7);
      band.blown(when + 0.06, {
        hz: 190,
        from: 92,
        len: 0.22,
        attack: 0.03,
        release: 0.16,
        gain: 0.16 * o.gain,
        shape: 'triangle',
        cut: 700,
        breath: 0.35,
        vibrato: 0,
      });
    },
    // the camera: one picture
    shutter(band, when, o) {
      band.tap(when, { what: 'plastic', gain: 0.045 * o.gain, size: 0.55 });
      band.tap(when + 0.022, { what: 'wood', gain: 0.03 * o.gain, size: 0.5 });
    },
    step: (band, when, o) =>
      [0, 0.11, 0.2, 0.31].forEach((t, i) =>
        band.tap(when + t, { what: 'plastic', gain: (i % 2 ? 0.12 : 0.17) * o.gain, size: 0.9 + 0.1 * i }),
      ),
    glow(band, when, o) {
      band.whoosh(when, { len: 0.8, gain: 0.2 * o.gain, from: 240, to: 900, q: 0.6 });
      ['Bb5', 'D6', 'F6'].forEach((n, i) =>
        band.struck(when + 0.05 + i * 0.07, { hz: hz(n), kind: 'glass', len: 1.3, gain: 0.05 * o.gain }),
      );
    },
    pump(band, when, o) {
      band.whoosh(when, { len: 0.16, gain: 0.22 * o.gain, from: 500 * o.pitch, to: 1500 * o.pitch, q: 2.4 });
      band.tap(when + 0.12, { what: 'metal', gain: 0.09 * o.gain, size: 0.8 / o.pitch });
    },
    key(band, when, o) {
      band.tap(when, { what: 'plastic', gain: 0.3 * o.gain, size: 0.9 });
      band.tap(when + 0.045, { what: 'metal', gain: 0.07 * o.gain, size: 0.45 });
      band.tap(when + 0.05, { what: 'paper', gain: 0.12 * o.gain, size: 0.7 });
    },
    // the end of a line: the bell, and the whole top half comes back
    bell(band, when, o) {
      band.struck(when, { hz: hz('F6'), kind: 'glass', len: 1.5, gain: 0.13 * o.gain });
      for (let i = 0; i < 9; i++)
        band.tap(when + 0.3 + i * 0.035, { what: 'plastic', gain: 0.09 * o.gain, size: 0.6 });
      band.tap(when + 0.64, { what: 'metal', gain: 0.12 * o.gain, size: 1.8 });
    },
    rope(band, when, o) {
      for (let i = 0; i < 3; i++) {
        band.brush(when + i * 0.3, { gain: 0.16 * o.gain, len: 0.24, hz: 1500 });
        band.blown(when + 0.04 + i * 0.3, {
          hz: 900 - i * 70,
          from: 700,
          len: 0.06,
          attack: 0.02,
          release: 0.05,
          gain: 0.018 * o.gain,
          shape: 'sawtooth',
          cut: 2400,
          breath: 0.2,
          vibrato: 0,
        });
      }
      band.tap(when + 1.15, { what: 'cloth', gain: 0.5 * o.gain, size: 1.7 });
    },
    // clay hands: they clap like wet slippers
    clap(band, when, o) {
      for (let i = 0; i < 26; i++)
        band.pan(band.dice() * 1.4 - 0.7).tap(when + band.dice() * 1.5, {
          what: 'cloth',
          gain: 0.17 * o.gain * (0.5 + band.dice()),
          size: 0.5 + band.dice() * 0.5,
        });
    },
    // the cake stand on its wooden cogs
    turn(band, when, o) {
      for (let i = 0; i < 12; i++)
        band.tap(when + 1.3 * (i / 12) ** 0.85, {
          what: 'wood',
          gain: (i % 3 ? 0.13 : 0.22) * o.gain,
          size: 1.1 + 0.1 * (i % 3),
        });
      band.struck(when + 1.32, { hz: hz('Bb5'), kind: 'kalimba', len: 0.6, gain: 0.13 * o.gain });
    },
    swap(band, when, o) {
      band.drip(when, { hz: 520, gain: 0.2 * o.gain, len: 0.05 });
      thumb(band, when + 0.27, o.gain * 0.9, 0.8);
    },
    fuse: (band, when, o) =>
      band.whoosh(when, { len: 0.8, gain: 0.22 * o.gain, from: 3600, to: 7200, q: 0.8 }),
    // a bang made of cotton wool
    bang(band, when, o) {
      band.duck(when, 0.25, 1.2);
      band.boom(when, { gain: 0.6 * o.gain, len: 0.8 });
      band.tap(when, { what: 'cloth', gain: 0.8 * o.gain, size: 2.2 });
      band.whoosh(when + 0.04, { len: 0.6, gain: 0.35 * o.gain, from: 2400, to: 420, q: 0.5 });
    },
    clack: (band, when, o) =>
      [0, 0.05, 0.12, 0.2, 0.25].forEach((t, i) =>
        band.tap(when + t, { what: 'wood', gain: 0.26 * o.gain, size: 0.6 + 0.12 * i }),
      ),
    // Botch, who has a horn somewhere, and Fetch, who has a smaller one
    hello: (band, when, o) =>
      [0, 0.17].forEach((d, i) =>
        band.blown(when + d, {
          hz: hz(i ? 'F4' : 'Bb3') * o.pitch,
          len: 0.1,
          gain: 0.3 * o.gain,
          shape: 'square',
          cut: 1000,
          from: 180,
        }),
      ),
    bark: (band, when, o) =>
      [0, 0.16].forEach((d) =>
        band.blown(when + d, {
          hz: 330 * o.pitch,
          from: 170,
          len: 0.05,
          gain: 0.36 * o.gain,
          shape: 'square',
          cut: 1200,
          breath: 0.4,
          vibrato: 0,
        }),
      ),
  },
};
