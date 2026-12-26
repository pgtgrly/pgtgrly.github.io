/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// What a quiet library sounds like when somebody plays in the next room: a lute, a wooden flute and two viols, and long rests between them.
// Under it the noises of the work itself: a burin in copper, tissue being lifted, a cloth that takes the ink away.
//
// The tune is a slow dance in four phrases. The flute has it the first time round. The second time it is silent, and the viol
// answers with a line of its own over the same chords, so two minutes go by before anything is heard again.
import { song } from './sound/score.js';
import { degree, hz } from './sound/theory.js';

const HOME = 'G4';
const MODE = 'dorian';
const SEA = 1; // the long animal: the lute is put down there, and the viols hold their notes
const first = (r) => r % 2 === 0;
const second = (r) => r % 2 === 1;
const dry = [0, 2, 3, 4, 5];
const bow = (band, when, n, gain, cut) =>
  band.blown(when, {
    hz: n.hz,
    len: n.len * 0.94,
    gain: gain * n.loud,
    shape: 'sawtooth',
    attack: Math.min(0.28, n.len * 0.3),
    release: 0.34,
    breath: 0.05,
    vibrato: 7,
    cut,
  });
const lute = (band, when, freq, gain, len = 2.6) =>
  band.string(when, { hz: freq, len, gain, buzz: 0.12, bright: 0.56 });
const noteOf = (step) => hz(degree(HOME, MODE, step));

export const plan = {
  room: { size: 2.2, wet: 0.26, dull: 0.62 },
  bright: 4,
  music: song({
    bpm: 66,
    steps: 8,
    bar: 8,
    root: HOME,
    mode: MODE,
    chords: '0 6 2 4+ | 0 3 4+ 0 | 0 4- | 2 6 3 6 | 0 3 4+ 0 | 0 0',
    parts: [
      {
        tune: `4 - - - 2 - 3 -  1 - - - . . 1 2  2 - - 3 4 - - -  1 - - - - - . .
               2 - - 1 0 - 1 -  3 - 4 - 5 - 3 -  1 - - 0 -1# - - -  0 - - - - - . .
               . . . . . . . .  . . . . . . . .
               . . 4 - 6 - 4 -  6 - - - 3 - - -  . . 5 - 7 - 5 -  6 - - 5 6 - - .
               7 - - 6 4 - - -  5 - 4 - 3 - 2 -  1 - - 2 1 - -1# -  0 - - - - - - .
               . . . . . . . .  . . . . . . . .`,
        round: first,
        pan: 0.24,
        play: (band, when, n) =>
          band.flute(when, {
            hz: n.hz,
            len: n.len * 0.96,
            gain: 0.125 * n.loud,
            slide: 0.05,
            sway: 9,
            breath: 0.42,
          }),
      },
      // the viol, an octave and more below, when the flute has nothing to say
      {
        tune: `0 - - - - - - -  -1 - - - 1 - - -  -3 - - - - - -1 -  -3 - - - . . . .
               . . 0 - 2 - 1 -  0 - - - -2 - - -  -3 - - - -1# - - -  0 - - - - - . .
               . . . . . . . .  . . . . . . . .
               4 - - - 2 - - -  3 - - 2 1 - - -  0 - - - -2 - 0 -  1 - - - . . . .
               . . 2 - 0 - -3 -  -2 - - - 0 - - -  1 - - 0 -1# - - -  0 - - - - - - .
               . . . . . . . .  . . . . . . . .`,
        root: 'G3',
        round: second,
        pan: -0.3,
        play: (band, when, n) => bow(band, when, n, 0.105, 1500),
      },
      // the big viol, which only ever holds
      {
        bass: `x - - - - - - -  x - - - - - . .  x - - - - - - -  x - - - . . . .
               x - - - - - - -  x - - - - - . .  x - - - - - - -  x - - - - - . .
               . . . . . . . .  x - - - - - . .`,
        root: 'G2',
        pan: -0.12,
        play: (band, when, n) => bow(band, when, n, n.mood === SEA ? 0.2 : 0.165, 620),
      },
      {
        hold: 'x - - - - - - -',
        size: 3,
        near: 'D4',
        in: [SEA],
        play: (band, when, n) =>
          n.notes.forEach((h) =>
            band.pad(when, {
              hz: h,
              len: n.len,
              gain: 0.045,
              attack: 1.4,
              release: 1.8,
              shape: 'triangle',
              cut: 900,
              spread: 4,
            }),
          ),
      },
      // the lute: a chord let fall, then a few notes of it, then nothing
      {
        hand: `0 1 2 3 . . 2 .  0 . 2 . 3 . . .  0 1 2 3 . 2 . .  0 1 2 4 3 2 1 .
               0 1 2 3 . . . .  0 . 2 . 3 . 4 .  0 1 2 3 . 2 . 1  0 1 2 3 . . . .
               . . . . 3 2 1 .  0 . . . . . . .
               0 . 2 . 3 . . .  0 1 2 3 . . . .  0 . 2 . 3 . . .  0 1 2 4 3 2 1 .
               0 1 2 3 . . 2 .  0 . 2 . 3 . 4 .  0 1 2 3 . 2 . .  0 1 2 3 5 . . .
               . . . . 3 2 1 .  0 . . . . . . .`,
        size: 4,
        near: 'A3',
        in: dry,
        loose: 0.018,
        pan: -0.28,
        play: (band, when, n) => lute(band, when, n.hz, (n.step % 8 ? 0.105 : 0.15) * n.loud, 2.8),
      },
    ],
  }),
  effects: {
    // every creature has a note of the scale, and it is the lute that says it
    note(band, when, o) {
      const f = noteOf(o.step ?? 0);
      lute(band, when, f, 0.3 * o.gain, 3);
      lute(band, when + 0.02, f / 2, 0.13 * o.gain, 3);
    },
    // Botch: a finger on the lute and a small brass wheel answering
    hello(band, when, o) {
      lute(band, when, hz('D5') * o.pitch, 0.28 * o.gain, 1.2);
      lute(band, when + 0.13, hz('A5') * o.pitch, 0.26 * o.gain, 1.6);
      for (let i = 0; i < 5; i++)
        band.tap(when + 0.24 + i * 0.045, { what: 'metal', gain: 0.07 * o.gain, size: 0.4, hard: 0.8 });
    },
    // Fetch: two short strokes on a viol, close to the bridge
    bark(band, when, o) {
      for (const [t, f] of [
        [0, 392],
        [0.18, 440],
      ])
        band.blown(when + t, {
          hz: f * o.pitch,
          from: f * 0.6,
          len: 0.06,
          attack: 0.008,
          release: 0.08,
          gain: 0.32 * o.gain,
          shape: 'sawtooth',
          breath: 0.5,
          vibrato: 0,
          cut: 1700,
        });
    },
    // the burin: one short push through copper
    burin: (band, when, o) =>
      band.whoosh(when, {
        len: 0.07 + 0.09 * band.dice(),
        gain: 0.17 * o.gain,
        from: 3400 + 1500 * band.dice(),
        to: 5200 + 1200 * band.dice(),
        q: 3.4,
      }),
    // thin paper lifted, or a heavy sheet that leaves its copper
    leaf(band, when, o) {
      band.whoosh(when, { len: 0.34, gain: 0.085 * o.gain, from: 1500, to: 3600, q: 0.7 });
      for (let i = 0; i < 5; i++)
        band.brush(when + 0.05 + band.dice() * 0.3, {
          gain: 0.045 * o.gain,
          len: 0.04,
          hz: 3600 + 2200 * band.dice(),
        });
    },
    // a creature turned round: a pin in a cork
    turn: (band, when, o) =>
      band.tap(when, { what: 'wood', gain: 0.05 * o.gain, size: 0.35 + 0.15 * band.dice(), hard: 0.9 }),
    // a cloth on copper
    rub: (band, when, o) =>
      band.whoosh(when, { len: 0.17, gain: 0.1 * o.gain, from: 700, to: 1700 + 500 * band.dice(), q: 0.8 }),
    // small feet on paper
    scurry(band, when, o) {
      for (let i = 0; i < 16; i++)
        band.tap(when + i * 0.052 + band.dice() * 0.012, {
          what: 'wood',
          gain: 0.09 * o.gain * (1 - i / 20),
          size: 0.28 + 0.1 * (i % 2),
          hard: 0.7,
        });
    },
    // a stylus through a bath
    swirl: (band, when, o) =>
      band.drip(when, { hz: 260 + 220 * band.dice(), gain: 0.07 * o.gain, len: 0.12 }),
    // the stalk burns down and the rind gets tight
    fuse(band, when, o) {
      band.whoosh(when, { len: 0.85, gain: 0.14 * o.gain, from: 2600, to: 6800, q: 0.9 });
      for (let i = 0; i < 7; i++)
        band.tap(when + 0.85 * (1 - Math.pow(1 - i / 7, 1.8)), {
          what: 'wood',
          gain: 0.1 * o.gain * (0.5 + i / 9),
          size: 0.9 - i * 0.07,
        });
    },
    burst(band, when, o) {
      band.duck(when, 0.3, 1.1);
      band.boom(when, { gain: 0.62 * o.gain, len: 0.9, hz: 58 });
      band.whoosh(when, { len: 0.42, gain: 0.3 * o.gain, from: 2400, to: 320, q: 0.7 });
      for (let i = 0; i < 12; i++)
        band.pan(band.dice() * 1.4 - 0.7).drip(when + 0.03 + band.dice() * 0.4, {
          hz: 300 + band.dice() * 500,
          gain: 0.11 * o.gain,
          len: 0.08,
        });
    },
    // a seed comes down: a tap, and its letter's note
    land(band, when, o) {
      band.tap(when, { what: 'wood', gain: 0.22 * o.gain, size: 0.6 });
      lute(band, when, noteOf([0, 2, 4, 5, 7, 9, 11, 12][(o.step ?? 0) % 8]), 0.17 * o.gain, 1.6);
    },
    // one shell slides into another
    shell(band, when, o) {
      for (let i = 0; i < 8; i++)
        lute(band, when + i * 0.11, noteOf([0, 2, 4, 7, 9, 11, 14, 11][i]) / 2, 0.075 * o.gain, 2.2);
      band.whoosh(when, { len: 1.1, gain: 0.05 * o.gain, from: 500, to: 1500, q: 1 });
    },
    // wings that open
    wings(band, when, o) {
      for (let i = 0; i < 4; i++)
        band.brush(when + i * 0.1, { gain: 0.07 * o.gain, len: 0.07, hz: 2600 + i * 500 });
      lute(band, when + 0.32, noteOf(o.step ?? 4), 0.13 * o.gain, 2.4);
    },
  },
};
