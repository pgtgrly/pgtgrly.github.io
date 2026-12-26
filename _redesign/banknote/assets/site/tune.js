/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// A tango for something with eight arms and no intention of being honest: accordion, plucked bass, one sly fiddle. Every side of
// the note has its own players. And the noises of paper, copper, a numbering machine and a bomb.
import { song } from './sound/score.js';
import { hz } from './sound/theory.js';

const [FRONT, STUDIO, LAMP, DARK, SMALL, LAST] = [0, 1, 2, 3, 4, 5];

// whoever has the tune on this side of the note
const leads = {
  [LAMP]: (band, when, n) =>
    band.blown(when, {
      hz: n.hz,
      len: n.len,
      attack: 0.05,
      release: 0.25,
      gain: 0.15 * n.loud,
      shape: 'triangle',
      cut: 2400,
      breath: 0.16,
      vibrato: 18,
    }),
  [DARK]: (band, when, n) =>
    band.blown(when, {
      hz: n.hz,
      len: n.len,
      attack: 0.09,
      release: 0.3,
      gain: 0.15 * n.loud,
      shape: 'sine',
      cut: 3000,
      breath: 0.02,
      vibrato: 34,
    }),
  [SMALL]: (band, when, n) => band.pluck(when, { hz: n.hz, len: 0.5, gain: 0.26 * n.loud, bright: 0.5 }),
};
const accordion = (band, when, n) =>
  band.blown(when, {
    hz: n.hz,
    from: n.hz * 0.95,
    len: n.len * 0.92,
    attack: 0.04,
    release: 0.1,
    gain: 0.13 * n.loud,
    shape: 'sawtooth',
    cut: 2600,
    breath: 0.04,
    vibrato: 26,
  });
const reeds = (band, when, n, len, gain) =>
  n.notes.forEach((h) =>
    band.blown(when, {
      hz: h,
      len,
      attack: 0.012,
      release: 0.06,
      gain,
      shape: 'sawtooth',
      cut: 1500,
      breath: 0.05,
      vibrato: 0,
    }),
  );

export const plan = {
  room: { size: 0.9, wet: 0.14, dull: 0.4 },
  music: song({
    bpm: 116,
    steps: 16,
    bar: 16,
    root: 'A3',
    mode: 'harmonic',
    chords: `0 0 4 4 | 4 4 0 0 | 3 3 0 0 | 5 4 0 0 |
             3 3 0 0 | 4 4 0 0 | 3 3 5 5 | 4 4 0 0`,
    parts: [
      {
        hold: 'x . . . x . . . x . . . x . x .',
        near: 'C4',
        pan: -0.2,
        in: [FRONT, STUDIO, LAST],
        play: (band, when, n) => reeds(band, when, n, 0.08, 0.07 * n.loud),
      },
      // held to a lamp and in the dark, the bellows only breathe
      {
        hold: 'x - - - - - - - - - - - - - . .',
        near: 'C4',
        pan: -0.2,
        in: [LAMP, DARK],
        play: (band, when, n) => reeds(band, when, n, n.len, 0.03),
      },
      {
        bass: 'x - - . . . x - 4 - - . . . 4 -',
        play: (band, when, n) =>
          band.pluck(when, { hz: n.hz, len: 0.7, gain: n.mood === SMALL ? 0.34 : 0.5, bright: 0.2 }),
      },
      {
        tune: `4 - - - - - - - 5 - 4 - 3 - 2 - | 2 - - - - - . . 0 - - . . . . . | 1 - - - - - - - 3 - 4 - 6 - 4 - | 8 - - - 6 - - . . . . . . . . . |
               6 - - - - - - - 4 - 6 - 8 - 6 - | 4 - - - - - . . 3 - - 1 - - . . | 2 - - - - - - - 4 - 2 - 0 - 2 - | 4 - - - - - - - . . . . . . . . |
               7 - - - - - - - 5 - 7 - 10 - 7 - | 5 - - - - - . . 3 - - . . . . . | 9 - - - - - - - 7 - 9 - 7 - 4 - | 2 - - - 4 - - . . . . . . . . . |
               7 - - - 5 - - - 9 - 7 - 5 - 2 - | 6 - - - 4 - - - 1 - - - 3 - - - | 2 - - 0 - - . . . . . . . . . . | . . . . . . . . . . . . . . . . |
               3 - - - 5 - - - 7 - - - 5 - 3 - | 5 - - - - - 4 - 3 - - - . . . . | 4 - - - 2 - - - 0 - - - 2 - 4 - | 7 - - - - - - - 4 - - - . . . . |
               6 - - - 8 - - - 6 - - - 4 - 6 - | 8 - - - - - 7 - 6 - - - . . . . | 7 - - - 4 - - - 2 - - - 4 - 2 - | 0 - - - - - - - . . . . . . . . |
               3 - 5 - 7 - - - 10 - - - 7 - 5 - | 8 - - - 7 - - - 5 - - - . . . . | 5 - 7 - 9 - - - 7 - - - 5 - 7 - | 9 - - - - - 7 - 5 - - - . . . . |
               8 - - - 6 - - - 4 - - - 6 - 8 - | 11 - - - - - 10 - 8 - 6 - 4 - 6 - | 7 - - - - - 4 - 2 - - - 4 - - - | 0 - - - - - - - . . . . . . . .`,
        root: 'A4',
        round: (r) => r % 3 !== 2,
        pan: 0.25,
        play: (band, when, n) => (leads[n.mood] ?? accordion)(band, when, n),
      },
      {
        hits: 'x . . . o . . o x . . . o . o .',
        pan: 0.3,
        in: [FRONT, STUDIO, LAST],
        play: (band, when, n) => band.tap(when, { what: 'wood', size: 0.9, gain: 0.16 * n.loud }),
      },
      // the numbering machine keeps time as well
      {
        hits: '. . o . . . o . . . o . . o x .',
        pan: -0.5,
        in: [STUDIO],
        play: (band, when, n) => band.tap(when, { what: 'metal', size: 0.4, gain: 0.05 * n.loud }),
      },
      // and so does the press
      {
        hits: 'X . . . . . . . . . . . x . . .',
        in: [LAST],
        play: (band, when, n) => band.tap(when, { what: 'skin', size: 2, gain: 0.4 * n.loud }),
      },
    ],
  }),
  effects: {
    // two notes on the accordion, the second a question
    hello: (band, when, o) =>
      ['E5', 'A5'].forEach((n, i) =>
        band.blown(when + i * 0.13, {
          hz: hz(n),
          len: 0.1,
          gain: 0.2 * o.gain,
          shape: 'sawtooth',
          cut: 2200,
        }),
      ),
    // a dog made of paper and reeds
    bark: (band, when, o) =>
      [0, 0.15].forEach((d) => {
        band.tap(when + d, { what: 'paper', size: 0.8, gain: 0.7 * o.gain });
        band.blown(when + d, {
          hz: 390,
          from: 230,
          len: 0.06,
          gain: 0.24 * o.gain,
          shape: 'sawtooth',
          cut: 1400,
          breath: 0.4,
          vibrato: 0,
        });
      }),
    paper: (band, when, o) => {
      for (let i = 0; i < 5; i++)
        band.brush(when + i * 0.04 + band.dice() * 0.04, {
          len: 0.06 + band.dice() * 0.08,
          hz: (2600 + band.dice() * 3400) * o.pitch,
          gain: 0.14 * o.gain,
        });
    },
    air: (band, when, o) => band.whoosh(when, { len: 0.8, from: 380, to: 950, q: 0.8, gain: 0.2 * o.gain }),
    tick: (band, when, o) => band.tap(when, { what: 'metal', size: 0.5 / o.pitch, gain: 0.3 * o.gain }),
    // copper being cut
    cut: (band, when, o) => {
      band.brush(when, { len: 0.34, hz: 3900 * o.pitch, gain: 0.08 * o.gain });
      band.struck(when + 0.3, { hz: 2900 * o.pitch, kind: 'glass', len: 0.16, gain: 0.04 * o.gain });
    },
    // the plate of the numbering machine goes down, and every wheel with it
    press: (band, when, o) => {
      band.tap(when, { what: 'skin', size: 1.7, gain: 0.5 * o.gain });
      band.tap(when + 0.03, { what: 'metal', size: 1.5, gain: 0.24 * o.gain });
      for (let i = 0; i < 6; i++)
        band.tap(when + 0.12 + i * 0.06, { what: 'metal', size: 0.4, gain: 0.08 * o.gain });
    },
    // four turns of the big wheel
    print: (band, when, o) => {
      for (let i = 0; i < 4; i++) {
        band.tap(when + i * 0.42, { what: 'skin', size: 2.4, gain: 0.5 * o.gain });
        band.whoosh(when + i * 0.42, { len: 0.36, from: 340, to: 170, q: 0.7, gain: 0.26 * o.gain });
      }
    },
    fuse: (band, when, o) => {
      band.whoosh(when, { len: 2.1, from: 4200, to: 7200, q: 0.5, gain: 0.2 * o.gain });
      for (let i = 0; i < 18; i++)
        band.tap(when + i * 0.11 + band.dice() * 0.07, { what: 'wood', size: 0.3, gain: 0.07 * o.gain });
    },
    boom: (band, when, o) => {
      band.duck(when, 0.2, 1.4);
      band.boom(when, { gain: 0.75 * o.gain });
      band.brush(when + 0.3, { len: 1.6, hz: 2600, gain: 0.12 * o.gain }); // all that paper
    },
    // a plate pushed back to where it belongs
    clunk: (band, when, o) => {
      band.tap(when, { what: 'metal', size: 2.2, gain: 0.34 * o.gain });
      band.tap(when, { what: 'stone', size: 1.6, gain: 0.4 * o.gain });
    },
    // a medal on its edge, faster and faster, and down
    coin: (band, when, o) => {
      band.struck(when, { hz: 2093, kind: 'bell', len: 0.8, gain: 0.12 * o.gain });
      for (let i = 0; i < 7; i++)
        band.struck(when + 0.16 * (1 - 0.86 ** i) * 7, {
          hz: 1568,
          kind: 'bell',
          len: 0.12,
          gain: 0.05 * o.gain,
        });
    },
    flap: (band, when, o) => {
      for (let i = 0; i < 5; i++) band.tap(when + i * 0.08, { what: 'paper', size: 0.6, gain: 0.3 * o.gain });
    },
    drip: (band, when, o) =>
      [0, 0.14, 0.25].forEach((d, i) => band.drip(when + d, { hz: 420 + i * 130, gain: 0.22 * o.gain })),
    win: (band, when, o) =>
      ['A4', 'C5', 'E5', 'G#5', 'A5'].forEach((n, i) => {
        band.struck(when + i * 0.08, { hz: hz(n), kind: 'bell', len: 0.5, gain: 0.12 * o.gain });
        band.blown(when + i * 0.08, {
          hz: hz(n),
          len: 0.07,
          gain: 0.09 * o.gain,
          shape: 'sawtooth',
          cut: 2400,
        });
      }),
  },
};
