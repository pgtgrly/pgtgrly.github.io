/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// What the stall sounds like: a quick tune on a banjo-like lute with wood blocks under it, over a pan that really hisses.
// The hiss and the spitting follow the heat in the picture (see sizzle in scene.js); everything else happens when something is touched.
import { song } from './sound/score.js';
import { degree, hz } from './sound/theory.js';

const ROOT = 'G4',
  MODE = 'major';
// the stops: the name, the egg, the plate, the toss, the studio, the talks, the writing, the end
const [NAME, EGG, PLATE, TOSS, STUDIO, TALKS, WRITING, END] = [0, 1, 2, 3, 4, 5, 6, 7];
const LIVELY = [NAME, TOSS, STUDIO, WRITING];
const CALM = [EGG, PLATE, TALKS, END];

// a string with a skin under it: the pluck, and the knock of the plectrum
const lute = (band, when, n, gain) => {
  band.pluck(when, { hz: n.hz, len: 0.9, gain, bright: 0.72 });
  band.tap(when, { what: 'skin', gain: gain * 0.28, size: 0.55 });
};

export const plan = {
  room: { size: 1.1, wet: 0.16, dull: 0.6 },
  bright: 4,
  level: 0.95,
  places: {
    sizzle: { what: { kind: 'white', type: 'bandpass', hz: 5200, q: 0.35, sway: [0.7, 900] }, gain: 0.045 },
    fire: { what: 'fire', gain: 0.16 },
    street: { what: 'room', gain: 0.07 },
  },
  music: song({
    bpm: 128,
    steps: 8,
    bar: 8,
    swing: 0.16,
    root: ROOT,
    mode: MODE,
    chords: `0 5 3 4 | 0 5 1 4 | 0 5 3 4 | 0 5 4 0 |
             3 3 0 0 | 1 1 4 4 | 0 5 3 4 | 0 5 4 0`,
    parts: [
      {
        tune: `4 . 4 5 4 . 2 . | 2 - 1 . 0 . . . | 5 . 5 7 5 . 3 . | 4 - 2 . 1 . . . |
               4 . 4 5 7 . 5 . | 7 - 5 . 2 . . . | 3 . 3 5 3 . 1 . | 1 - 2 . 1 . . . |
               7 . 7 8 7 . 4 . | 7 - 5 . 2 . . . | 5 . 7 5 3 . 5 . | 4 - 6 . 8 . . . |
               9 . 9 8 7 . 4 . | 7 - 5 . 2 . . . | 4 . 4 5 4 . 1 . | 0 - - - . . . . |
               5 - - 7 - - 5 . | 3 - - 5 . . . . | 4 - - 7 - - 4 . | 2 - - 4 . . . . |
               3 - - 5 - - 3 . | 1 - - 3 . . . . | 4 - 5 . 6 . 8 . | 8 - - - . . . . |
               . . 4 . 7 . 4 . | . . 5 . 9 . 7 . | . . 5 . 7 . 10 . | 8 - 6 . 4 . . . |
               4 . 4 5 4 . 2 . | 2 - 0 . 2 . . . | 4 . 5 4 1 . 4 . | 0 - - - . . . .`,
        root: 'G4',
        pan: -0.15,
        loose: 0.008,
        play(band, when, n) {
          if (CALM.includes(n.mood)) band.struck(when, { hz: n.hz, kind: 'marimba', len: 0.8, gain: 0.23 });
          else lute(band, when, n, 0.3);
        },
      },
      // somebody else at the stall answers on a small flute, every other time round
      {
        tune: `. . . . . . . . | . . . . 7 . 9 . | . . . . . . . . | . . . . 6 . 8 . |
               . . . . . . . . | . . . . 7 . 9 . | . . . . . . . . | . . . . 4 6 8 . |`,
        root: 'G4',
        in: [NAME, TOSS, WRITING, TALKS],
        round: (r) => r % 2 === 1,
        pan: 0.4,
        play: (band, when, n) =>
          band.blown(when, { hz: n.hz, len: 0.16, gain: 0.07, breath: 0.35, vibrato: 14 }),
      },
      {
        hand: '0 . 2 1 . 2 3 .',
        size: 3,
        near: 'D4',
        pan: 0.25,
        loud: (m) => ({ [STUDIO]: 1.2, [END]: 0.7, [EGG]: 0.8 })[m] ?? 1,
        play: (band, when, n) =>
          band.struck(when, { hz: n.hz, kind: 'marimba', len: 0.45, gain: 0.1 * n.loud }),
      },
      {
        hold: 'x - - - - - - -',
        size: 4,
        near: 'B3',
        in: CALM,
        play: (band, when, n) =>
          n.notes.forEach((h) => band.keys(when, { hz: h, len: n.len * 0.95, gain: 0.05, bite: 0.8 })),
      },
      {
        bass: 'x . . x 4 . x .',
        root: 'G2',
        loud: (m) => (CALM.includes(m) ? 0.75 : 1),
        play: (band, when, n) => band.bass(when, { hz: n.hz, len: 0.26, gain: 0.27 * n.loud, cut: 620 }),
      },
      {
        hits: 'X . . . x . . .',
        in: LIVELY,
        play: (band, when, n) => band.kick(when, { hz: 56, gain: 0.34 * n.loud, len: 0.18, snap: 2 }),
      },
      {
        hits: '. . x . . . x o',
        in: LIVELY,
        pan: 0.3,
        play: (band, when, n) => band.tap(when, { what: 'wood', gain: 0.22 * n.loud, size: 0.7 }),
      },
      {
        hits: 'o x o x o x o x',
        in: [TOSS, STUDIO],
        pan: -0.35,
        play: (band, when, n) => band.hat(when, { gain: 0.05 * n.loud }),
      },
      // the lid of a pot, once every four bars
      {
        hits: '. . . . . . . . . . . . . . . . . . . . . . . . . . . . . . x o',
        in: [NAME, TOSS],
        pan: 0.5,
        play: (band, when, n) => band.tap(when, { what: 'metal', gain: 0.09 * n.loud, size: 1.3 }),
      },
    ],
  }),
  // what is on the fire at each stop. In the picture the hiss is set more finely than this
  moved(places, mood, when) {
    places.sizzle.level([0.55, 1, 0.04, 0.8, 0.3, 0.02, 0.02, 0][mood] ?? 0, when, 0.6);
    places.fire.level([0.9, 0.7, 0.15, 1, 0.25, 0.15, 0.8, 0.05][mood] ?? 0, when, 0.8);
  },
  effects: {
    spit: (band, when, o) => band.tap(when, { what: 'paper', gain: 0.1 * o.gain, size: 0.4 / o.pitch }),
    dough(band, when, o) {
      band.whoosh(when, { len: 0.7, gain: 0.12 * o.gain, from: 260, to: 700, q: 0.8 });
      band.tap(when, { what: 'cloth', gain: 0.4 * o.gain, size: 1.6 });
    },
    // the rope of dough hits the board and is folded
    slap(band, when, o) {
      band.tap(when, { what: 'cloth', gain: 0.6 * o.gain, size: 1.3 });
      band.tap(when, { what: 'skin', gain: 0.3 * o.gain, size: 1.5 });
      band.whoosh(when + 0.12, { len: 0.42, gain: 0.12 * o.gain, from: 350, to: 1100 });
    },
    throw: (band, when, o) =>
      band.whoosh(when, { len: 0.9, gain: 0.3 * o.gain, from: 300, to: 2600, q: 0.8 }),
    // a shell against iron, a second crack, and what was in it
    crack(band, when, o) {
      for (const [t, g] of [
        [0, 1],
        [0.05, 0.5],
        [0.24, 0.8],
        [0.27, 0.6],
      ])
        band.tap(when + t, { what: 'plastic', gain: 0.3 * g * o.gain, size: 0.5 });
      band.tap(when + 0.42, { what: 'cloth', gain: 0.35 * o.gain, size: 0.9 });
      band.brush(when + 0.44, { gain: 0.3 * o.gain, len: 1.5, hz: 5600 });
    },
    cut(band, when, o) {
      band.whoosh(when, { len: 0.28, gain: 0.14 * o.gain, from: 1800, to: 3600, q: 2 });
      band.tap(when + 0.26, { what: 'cloth', gain: 0.3 * o.gain, size: 1.2 });
    },
    // the ladle scrapes, the pan knocks the ring, and it all goes up
    toss(band, when, o) {
      band.whoosh(when, { len: 0.16, gain: 0.2 * o.gain, from: 3000, to: 4200, q: 4 });
      band.tap(when + 0.12, { what: 'metal', gain: 0.24 * o.gain, size: 2.4 });
      band.whoosh(when + 0.12, { len: 0.8, gain: 0.3 * o.gain, from: 280, to: 1900, q: 0.7 });
    },
    land(band, when, o) {
      band.tap(when, { what: 'metal', gain: 0.2 * o.gain, size: 2.8 });
      band.tap(when + 0.02, { what: 'cloth', gain: 0.45 * o.gain, size: 1.5 });
      band.brush(when + 0.03, { gain: 0.42 * o.gain, len: 1.7, hz: 5200 });
    },
    flare(band, when, o) {
      band.whoosh(when, { len: 1.3, gain: 0.34 * o.gain, from: 160, to: 620, q: 0.5 });
      band.boom(when + 0.08, { gain: 0.22 * o.gain, len: 0.7 });
    },
    fuse: (band, when, o) =>
      band.whoosh(when, { len: 1.8, gain: 0.24 * o.gain, from: 3600, to: 7200, q: 0.8 }),
    // less a bang than a sneeze
    bang(band, when, o) {
      band.duck(when, 0.2, 1.5);
      band.boom(when, { gain: 0.7 * o.gain, len: 1 });
      band.whoosh(when, { len: 0.5, gain: 0.5 * o.gain, from: 3800, to: 900, q: 0.5 });
      band.struck(when + 1.1, { hz: hz('D6'), kind: 'glass', len: 1.6, gain: 0.05 * o.gain });
    },
    // bamboo lids coming down one after another
    lids(band, when, o) {
      for (let i = 0; i < 11; i++)
        band.pan(band.dice() * 1.4 - 0.7).tap(when + (i / 11) ** 1.4 * 1.6, {
          what: 'wood',
          gain: 0.24 * o.gain * (1 - i / 16),
          size: 0.8 + band.dice() * 0.6,
        });
    },
    letter: (band, when, o) =>
      band.struck(when, {
        hz: hz(degree('G5', MODE, [0, 2, 4, 7, 9, 11, 14, 16][(o.i ?? 0) % 8])),
        kind: 'marimba',
        len: 0.9,
        gain: 0.26 * o.gain,
      }),
    knock: (band, when, o) => band.tap(when, { what: 'wood', gain: 0.3 * o.gain, size: 1.5 / o.pitch }),
    slurp(band, when, o) {
      band.whoosh(when, { len: 0.42, gain: 0.26 * o.gain, from: 700, to: 3800, q: 3.4 });
      band.drip(when + 0.4, { hz: 900, gain: 0.14 * o.gain, len: 0.05 });
    },
    // Botch taps himself: two notes on a good tin mug
    hello(band, when, o) {
      for (const [t, n] of [
        [0, 'D5'],
        [0.12, 'G5'],
        [0.24, 'B5'],
      ]) {
        band.struck(when + t, { hz: hz(n) * o.pitch, kind: 'kalimba', len: 0.5, gain: 0.24 * o.gain });
        band.tap(when + t, { what: 'metal', gain: 0.05 * o.gain, size: 0.8 });
      }
    },
    // Fetch, down his own spout
    bark(band, when, o) {
      for (const [t, f] of [
        [0, 460],
        [0.16, 540],
      ]) {
        band.blown(when + t, {
          hz: f * o.pitch,
          from: f * 0.6,
          len: 0.05,
          release: 0.06,
          attack: 0.006,
          gain: 0.17 * o.gain,
          shape: 'square',
          breath: 0.4,
          vibrato: 0,
          cut: 1900,
        });
        band.tap(when + t, { what: 'metal', gain: 0.06 * o.gain, size: 1.1 });
      }
    },
  },
};
