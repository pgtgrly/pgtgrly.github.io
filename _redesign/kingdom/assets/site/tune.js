/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// What the kingdom sounds like: one dance in three, played by whoever lives on the island you are at.
// The city has a recorder, a lute and a tabor, the works hammer it out, the harbour squeezes it, the library winds it up, and at night it is a lute alone.
import { degree, hz } from './sound/theory.js';
import { song } from './sound/score.js';

const ROOT = 'D4';
const MODE = 'mixolydian';
const [CITY, WORKS, HARBOUR, LIBRARY, NIGHT] = [0, 1, 2, 3, 4];
const USUAL = 150;
const PACE = { [HARBOUR]: 141, [LIBRARY]: 129, [NIGHT]: 107 }; // beats a minute, where it is not the usual one

const CHORDS =
  '0 6 0 4 | 3 0 6 0 | 0 6 0 4 | 3 6 0 0 | 3 3 0 0 | 6 6 4 0 | 3 3 0 5 | 1 6 0 0 | 5 5 3 3 | 0 0 6 6 | 5 5 3 3 | 1 6 0 0';
const TUNE = [
  '4 - 2 3 4 - | 3 - 1 2 3 - | 4 - 5 4 2 - | 1 - 2 1 4 -',
  '7 - 5 6 7 - | 4 - 5 4 2 0 | 1 - 3 2 1 - | 0 - - - 2 3',
  '4 - 2 3 4 - | 3 - 1 2 3 - | 4 - 5 4 2 - | 1 - 2 1 4 -',
  '7 - 9 8 7 5 | 6 - 5 4 3 1 | 2 - 1 0 -1 0 | 0 - - 2 4 7',
  '10 - 9 8 7 - | 5 - 7 - 10 - | 9 - 8 9 11 - | 9 - 7 - 8 9',
  '10 - 9 8 6 - | 8 - 6 - 3 - | 4 - 6 5 4 - | 2 - 4 - 7 -',
  '10 - 9 8 7 - | 5 - 7 - 10 - | 9 - 8 9 11 - | 9 - 7 - 5 -',
  '8 - 7 5 3 - | 6 - 5 3 1 - | 2 - 3 2 0 - | 0 - - - . .',
  '5 - - - 7 - | 9 - - 8 7 - | 7 - - - 5 - | 3 - - - - -',
  '4 - - - 7 - | 9 - - 8 7 - | 8 - - - 6 - | 3 - - - 1 3',
  '5 - - - 7 - | 9 - 11 - 9 - | 10 - - 9 7 - | 5 - - - 7 -',
  '8 - - 7 5 - | 6 - - 5 3 1 | 2 - 4 - 2 1 | 0 - - - . .',
].join(' | ');

const LIVELY = [CITY, WORKS, HARBOUR];
const SOFT = [LIBRARY, NIGHT];
const long = (n, band) => n.len > band.step * 1.4; // the soft ones leave the quick notes out

const tune = song({
  bpm: USUAL,
  steps: 8,
  bar: 6,
  root: ROOT,
  mode: MODE,
  chords: CHORDS,
  parts: [
    {
      tune: TUNE,
      in: [CITY],
      play: (band, when, n) =>
        band.blown(when, {
          hz: n.hz * 2,
          len: n.len * 0.82,
          gain: 0.13 * n.loud,
          attack: 0.025,
          release: 0.07,
          breath: 0.24,
          vibrato: 7,
          cut: 4200,
        }),
    },
    {
      tune: TUNE,
      in: [WORKS],
      play: (band, when, n) =>
        band.struck(when, { hz: n.hz, kind: 'marimba', len: 0.9, gain: 0.34 * n.loud }),
    },
    {
      // the two reeds of a concertina, a hair apart
      tune: TUNE,
      in: [HARBOUR],
      play(band, when, n) {
        for (const [times, gain] of [
          [1, 0.06],
          [2, 0.034],
        ])
          band.pad(when, {
            hz: n.hz * times,
            len: n.len * 0.86,
            gain: gain * n.loud,
            attack: 0.03,
            release: 0.06,
            cut: 2100,
            open: 1.2,
            spread: 12,
          });
      },
    },
    {
      tune: TUNE,
      in: [LIBRARY],
      play: (band, when, n) =>
        long(n, band) && band.struck(when, { hz: n.hz * 4, kind: 'musicbox', len: 1.5, gain: 0.15 * n.loud }),
    },
    {
      tune: TUNE,
      in: [NIGHT],
      loose: 0.02,
      play: (band, when, n) =>
        long(n, band) && band.pluck(when, { hz: n.hz, len: 2.6, gain: 0.34 * n.loud, bright: 0.45 }),
    },
    {
      // the lute
      hand: '0 2 1 3 2 1',
      near: 'D4',
      size: 4,
      in: LIVELY,
      pan: -0.3,
      loose: 0.012,
      play: (band, when, n) => band.pluck(when, { hz: n.hz, len: 0.9, gain: 0.17 * n.loud, bright: 0.62 }),
    },
    {
      hand: '0 . 2 . 1 . | 3 . 2 . . .',
      near: 'A3',
      size: 4,
      in: SOFT,
      pan: 0.3,
      loose: 0.018,
      play: (band, when, n) => band.pluck(when, { hz: n.hz, len: 2, gain: 0.14 * n.loud, bright: 0.28 }),
    },
    {
      // a hurdy-gurdy's low strings, which move with the chord
      hold: 'x - - - - -',
      near: 'D3',
      size: 2,
      in: [CITY, HARBOUR, NIGHT],
      loud: (stop) => (stop === NIGHT ? 0.6 : 1),
      play(band, when, n) {
        for (const f of n.notes)
          band.pad(when, {
            hz: f,
            len: n.len,
            gain: 0.034 * n.loud,
            attack: 0.12,
            release: 0.25,
            cut: 760,
            spread: 5,
          });
      },
    },
    {
      hold: 'x - - - - -',
      near: 'D4',
      size: 3,
      in: SOFT,
      play(band, when, n) {
        for (const f of n.notes)
          band.pad(when, {
            hz: f,
            len: n.len,
            gain: 0.03 * n.loud,
            attack: 0.7,
            release: 1,
            cut: 620,
            shape: 'triangle',
          });
      },
    },
    {
      bass: 'x - - . 4 -',
      in: LIVELY,
      play: (band, when, n) => band.bass(when, { hz: n.hz, len: n.len * 0.9, gain: 0.26 * n.loud }),
    },
    {
      bass: 'x - - - - -',
      in: SOFT,
      play: (band, when, n) => band.bass(when, { hz: n.hz, len: n.len, gain: 0.17 * n.loud }),
    },
    {
      // the tabor
      hits: 'X . o x . o | X . o x o o',
      in: [CITY, HARBOUR],
      play: (band, when, n) =>
        band.tap(when, { what: 'skin', gain: 0.2 * n.loud, size: n.loud > 0.9 ? 1.7 : 1.1 }),
    },
    {
      // small bells on somebody's ankle
      hits: '. . . . . . | . . x . . x',
      in: [CITY],
      pan: 0.4,
      play: (band, when, n) => band.struck(when, { hz: 2349, kind: 'bell', len: 0.3, gain: 0.05 * n.loud }),
    },
    {
      // hammer and anvil, and the steam hammer behind them
      hits: 'X . . x . x | . . o x . .',
      in: [WORKS],
      pan: 0.3,
      play: (band, when, n) =>
        band.tap(when, { what: 'metal', gain: 0.11 * n.loud, size: n.loud > 0.9 ? 0.8 : 0.72 }),
    },
    {
      hits: 'X . . . . . | . . . x . .',
      in: [WORKS],
      play: (band, when, n) => band.kick(when, { hz: 46, gain: 0.36 * n.loud, len: 0.24 }),
    },
  ],
});

/* ---- effects ---- */
const step = (n, root = ROOT) => hz(degree(root, MODE, n));
const vary = (band, by = 0.1) => 1 - by / 2 + band.dice() * by;
// things falling over, one after another: how many, how long it takes, and what they are made of
const clatter = (band, when, { n, over, what, gain, size }) => {
  for (let i = 0; i < n; i++)
    band.tap(when + (i / n) ** 0.8 * over + band.dice() * 0.03, {
      what,
      gain: gain * (1 - (0.6 * i) / n),
      size: size * vary(band, 0.7),
    });
};

export const plan = {
  room: { size: 1.3, wet: 0.17 },
  bright: 4,
  places: {
    sea: { what: 'sea', gain: 0.055 },
    forge: { what: 'fire', gain: 0.07 },
    night: { what: 'wind', gain: 0.045 },
  },
  music: { ...tune, bpm: (stop) => PACE[stop] ?? USUAL },
  moved(places, stop, when) {
    places.sea.level(stop === WORKS ? 0.35 : stop === HARBOUR ? 1.5 : 1, when, 1.5);
    places.forge.level(stop === WORKS ? 1 : 0, when, 1.2);
    places.night.level(stop === NIGHT ? 1 : 0, when, 2);
  },
  effects: {
    // two knocks of a mallet, and a note that goes up with every storey
    build(band, when, o) {
      band.tap(when, { what: 'wood', gain: 0.4 * o.gain, size: vary(band) });
      band.tap(when + 0.12, { what: 'wood', gain: 0.32 * o.gain, size: 0.85 * vary(band) });
      band.struck(when + 0.2, {
        hz: step([4, 7, 9, 11, 14][o.i ?? 0] ?? 14),
        kind: 'marimba',
        len: 0.7,
        gain: 0.3 * o.gain,
      });
    },
    storm(band, when, o) {
      band.duck(when + 0.5, 0.5, 1.2);
      band.whoosh(when, { len: 1.9, gain: 0.2 * o.gain, from: 5200, to: 1500, q: 0.4 });
      band.tap(when + 0.62, { what: 'metal', gain: 0.05 * o.gain, size: 0.6 });
      band.boom(when + 0.7, { gain: 0.62 * o.gain, len: 1.9, hz: 38 });
    },
    // the dragon: a long breath in, and fire
    dragon(band, when, o) {
      band.whoosh(when, { len: 0.9, gain: 0.16 * o.gain, from: 260, to: 700, q: 2.4 });
      band.string(when + 0.1, { hz: 73, from: 110, slide: 0.5, len: 1.3, gain: 0.22 * o.gain, bright: 0.8 });
    },
    fire(band, when, o) {
      band.whoosh(when, { len: 1.3, gain: 0.34 * o.gain, from: 1500, to: 240, q: 0.6 });
      clatter(band, when + 0.2, { n: 9, over: 1.2, what: 'wood', gain: 0.12 * o.gain, size: 0.6 });
    },
    fuse(band, when, o) {
      band.whoosh(when, { len: 1.8, gain: 0.13 * o.gain, from: 4200, to: 7800, q: 0.8 });
      for (let i = 0; i < 8; i++) band.hat(when + i * 0.21, { gain: 0.05 * o.gain, len: 0.05, cut: 5200 });
    },
    bang(band, when, o) {
      band.duck(when, 0.3, 1.1);
      band.boom(when, { gain: 0.95 * o.gain, len: 1.6, hz: 41 });
      band.whoosh(when, { len: 0.8, gain: 0.32 * o.gain, from: 3800, to: 180, q: 0.5 });
      clatter(band, when + 0.25, { n: 12, over: 1.6, what: 'stone', gain: 0.3 * o.gain, size: 1 });
    },
    // a letter block set down
    tile(band, when, o) {
      band.tap(when, { what: 'stone', gain: 0.4 * o.gain, size: 0.9 * vary(band) });
      band.struck(when, { hz: step(4 + ((o.i ?? 0) % 8)), kind: 'marimba', len: 0.45, gain: 0.22 * o.gain });
    },
    tumble(band, when, o) {
      clatter(band, when + 0.12, { n: 11, over: 1, what: 'stone', gain: 0.42 * o.gain, size: 0.95 });
      band.kick(when + 0.3, { hz: 58, gain: 0.3 * o.gain, len: 0.2 });
    },
    // a crowd of blocks finding their places
    blocks(band, when, o) {
      for (let i = 0; i < 14; i++)
        band.struck(when + 0.25 + i * 0.07, {
          hz: step(i % 2 ? i + 2 : i),
          kind: 'marimba',
          len: 0.35,
          gain: 0.13 * o.gain,
        });
      band.whoosh(when, { len: 1.1, gain: 0.1 * o.gain, from: 420, to: 1900 });
    },
    lantern: (band, when, o) =>
      band.struck(when, {
        hz: step([7, 9, 11, 14, 16][Math.floor(band.dice() * 5)]) * 2,
        kind: 'glass',
        len: 1.6,
        gain: 0.12 * o.gain,
      }),
    ship(band, when, o) {
      for (const t of [0, 0.34])
        band.struck(when + t, { hz: 784, kind: 'bell', len: 1.4, gain: 0.16 * o.gain });
    },
    // three horns for the king
    king(band, when, o) {
      for (const [t, n, len] of [
        [0, 4, 0.14],
        [0.17, 4, 0.14],
        [0.34, 7, 0.55],
      ])
        for (const up of [0, 2])
          band.pad(when + t, {
            hz: step(n + up),
            len,
            gain: 0.075 * o.gain,
            attack: 0.02,
            release: 0.1,
            cut: 1900,
          });
    },
    // Fetch: a small drawbridge of a bark, twice
    bark(band, when, o) {
      for (const [t, up] of [
        [0, 1],
        [0.17, 1.12],
      ]) {
        band.string(when + t, {
          hz: 392 * up,
          from: 590 * up,
          slide: 0.05,
          len: 0.16,
          gain: 0.26 * o.gain,
          bright: 0.9,
        });
        band.tap(when + t, { what: 'wood', gain: 0.3 * o.gain, size: 0.7 });
      }
    },
    // Botch: the horn on his gate, low and friendly
    hello(band, when, o) {
      for (const [t, n, len] of [
        [0, -3, 0.2],
        [0.26, 0, 0.42],
      ])
        band.blown(when + t, {
          hz: step(n),
          len,
          gain: 0.26 * o.gain,
          attack: 0.03,
          breath: 0.12,
          from: 0.94,
          cut: 1500,
        });
      band.tap(when + 0.05, { what: 'wood', gain: 0.24 * o.gain, size: 1.6 });
    },
  },
};
