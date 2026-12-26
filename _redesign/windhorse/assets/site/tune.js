/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// What the painting sounds like: a bowed fiddle over a plucked lute at a horse's pace, and long low horns under them.
// The gorge has a flute and the horns, the lake the lute alone, the meadow a hand drum, and the pass the fiddle again, slowly.
import { degree, hz } from './sound/theory.js';
import { song } from './sound/score.js';

const ROOT = 'D4';
const MODE = 'major'; // the tunes keep to five of its notes
const [NAME, TALKS, WRITING, STUDIO, END] = [0, 1, 2, 3, 4];
const PACE = [92, 72, 76, 100, 70]; // beats a minute at each stop

const CHORDS = '0 0 5 5 | 3 3 4 4 | 0 0 5 5 | 3 4 0 0 | 3 3 0 0 | 5 5 4 4 | 3 3 1 1 | 3 4 0 0';
const TUNE = [
  '4 - 5 7 - - | 5 - 4 2 - - | 2 - 4 5 - 7 | 5 - - - . .',
  '7 - 8 7 - 5 | 5 - 7 5 - 4 | 4 - 5 4 - 1 | 1 - - - . .',
  '4 - 5 7 - 8 | 9 - - 7 - - | 9 - 8 7 - 5 | 5 - - - - .',
  '7 - 5 7 - 5 | 8 - 7 4 - 1 | 2 - 4 5 - 8 | 7 - - - . .',
  '12 - - 11 - 9 | 7 - - - . . | 11 - 9 7 - 9 | 7 - - - . .',
  '9 - 8 7 - 5 | 5 - 4 2 - - | 4 - 5 4 - 1 | 4 - - - . .',
  '5 - 7 5 - 4 | 7 - 5 7 - - | 8 - 7 5 - 4 | 5 - - 1 - -',
  '5 - 4 5 - 7 | 8 - - 4 - - | 7 - - - - - | - - - - . .',
].join(' | ');
// the gorge has a tune of its own, with more air in it
const GORGE = [
  '4 - - - 5 4 | 2 - - - - . | 5 - - 7 - 5 | 9 - - - - .',
  '7 - - - 8 7 | 5 - - - 4 5 | 4 - - - 2 1 | 4 - - - - .',
  '7 - - 9 - 7 | 4 - - - - . | 7 - 8 9 - 7 | 5 - - - - .',
  '7 - - 5 - - | 8 - - 4 - - | 7 - - - - - | . . . . . .',
  '12 - - - 11 9 | 7 - - - - . | 9 - - - 8 7 | 4 - - - - .',
  '7 - - 9 - - | 12 - - - 11 9 | 11 - - - 9 8 | 8 - - - - .',
  '7 - - - 5 7 | 5 - - - - . | 8 - - 7 - 5 | 5 - - 4 - .',
  '5 - - 7 - - | 4 - - 1 - - | 0 - - - - - | . . . . . .',
].join(' | ');

const fiddle = (band, when, n, gain) => {
  const len = n.len * 0.96;
  band.blown(when, {
    hz: n.hz,
    from: n.hz * 0.95,
    len,
    gain,
    shape: 'sawtooth',
    breath: 0.05,
    vibrato: 24,
    cut: 1900,
    attack: 0.09,
    release: 0.16,
  });
  band.blown(when + 0.012, {
    hz: n.hz * 1.003,
    len,
    gain: gain * 0.45,
    shape: 'triangle',
    breath: 0.12,
    vibrato: 18,
    attack: 0.12,
    release: 0.2,
  });
};

const tune = song({
  bpm: PACE[0],
  steps: 8,
  bar: 6,
  root: ROOT,
  mode: MODE,
  chords: CHORDS,
  parts: [
    {
      tune: TUNE,
      in: [NAME, WRITING, STUDIO, END],
      loud: (stop) => (stop === STUDIO ? 0.8 : 1),
      play(band, when, n) {
        if (n.mood === WRITING) band.pluck(when, { hz: n.hz, len: 2.4, gain: 0.3 * n.loud, bright: 0.45 });
        else fiddle(band, when, n, 0.15 * n.loud);
      },
    },
    {
      tune: GORGE,
      in: [TALKS],
      play: (band, when, n) =>
        band.blown(when, {
          hz: n.hz,
          from: n.hz * 0.95,
          len: n.len * 0.94,
          gain: 0.17 * n.loud,
          breath: 0.45,
          vibrato: 16,
          attack: 0.08,
        }),
    },
    {
      // the lute, at a canter
      hand: '0 . 2 3 . 2 | 1 . 2 3 2 1',
      near: 'D3',
      size: 4,
      in: [NAME, STUDIO],
      pan: -0.35,
      loose: 0.012,
      play: (band, when, n) => band.pluck(when, { hz: n.hz, len: 1.3, gain: 0.2 * n.loud, bright: 0.55 }),
    },
    {
      hand: '0 - 2 - 3 - | 1 - 3 - 2 -',
      near: 'A3',
      size: 4,
      in: [WRITING, END, TALKS],
      pan: 0.35,
      loose: 0.03,
      loud: (stop) => (stop === WRITING ? 0.8 : 0.6),
      play: (band, when, n) =>
        band.struck(when, { hz: n.hz, kind: 'kalimba', len: 1.7, gain: 0.13 * n.loud }),
    },
    {
      hold: 'x - - - - - - - - - - -',
      near: 'A3',
      size: 3,
      play(band, when, n) {
        for (const f of n.notes)
          band.pad(when, { hz: f, len: n.len, gain: 0.032 * n.loud, attack: 0.9, release: 1.2, cut: 620 });
      },
    },
    {
      // long horns: so low that they are felt more than heard
      bass: 'x - - - - - - - - - . .',
      in: [NAME, TALKS, END],
      play(band, when, n) {
        band.blown(when, {
          hz: n.hz,
          from: n.hz * 0.9,
          len: n.len,
          gain: 0.2 * n.loud,
          shape: 'sawtooth',
          breath: 0.16,
          vibrato: 7,
          cut: 420,
          attack: 0.5,
          release: 0.7,
        });
        band.blown(when, {
          hz: n.hz * 2,
          len: n.len,
          gain: 0.07 * n.loud,
          shape: 'triangle',
          breath: 0.1,
          vibrato: 6,
          attack: 0.6,
          release: 0.7,
        });
      },
    },
    {
      bass: 'x - . 4 - .',
      in: [WRITING, STUDIO],
      loud: (stop) => (stop === STUDIO ? 1 : 0.7),
      play: (band, when, n) => band.bass(when, { hz: n.hz, len: n.len * 0.95, gain: 0.3 * n.loud }),
    },
    {
      hits: 'x . o x . o',
      in: [STUDIO],
      play: (band, when, n) =>
        band.tap(when, { what: 'skin', size: n.loud > 0.5 ? 1.7 : 1, gain: 0.2 * n.loud }),
    },
    {
      // small hand cymbals, now and then
      hits: '. . . . . . . . . . . . . . . . . . x . . . . .',
      in: [NAME, STUDIO, END],
      pan: 0.45,
      play: (band, when, n) => chime(band, when, 0.1 * n.loud),
    },
  ],
});
function chime(band, when, gain, hz0 = 2217) {
  band.struck(when, { hz: hz0, kind: 'bell', len: 2.4, gain });
  band.struck(when + 0.004, { hz: hz0 * 1.006, kind: 'bell', len: 2.2, gain: gain * 0.8 });
}

/* ---- effects ---- */
const FIVE = [0, 1, 2, 4, 5, 7, 8, 9, 11, 12]; // the five notes, going up
const step = (n, root = ROOT) => hz(degree(root, MODE, FIVE[((n % 10) + 10) % 10]));
const vary = (band, by = 0.08) => 1 - by / 2 + band.dice() * by;

export const plan = {
  room: { size: 2.6, wet: 0.26 },
  bright: 4,
  places: {
    wind: { what: 'wind', gain: 0.06 },
    water: { what: { kind: 'pink', type: 'bandpass', hz: 900, q: 0.5, sway: [0.21, 160] }, gain: 0.07 },
  },
  music: { ...tune, bpm: (stop) => PACE[stop] ?? PACE[0] },
  moved(places, stop, when) {
    places.wind.level([0.7, 0.3, 0.2, 0.3, 1][stop] ?? 0.4, when, 2);
    places.water.level([0, 1, 0.5, 0, 0][stop] ?? 0, when, 2);
  },
  effects: {
    hoof: (band, when, o) =>
      band.tap(when, { what: 'wood', gain: 0.1 * o.gain, size: 1.9 * vary(band, 0.3), hard: 0.3 }),
    // a whinny: a reed that shakes as it falls
    neigh(band, when, o) {
      for (let i = 0; i < 9; i++)
        band.blown(when + i * 0.075, {
          hz: (980 - i * 62) * vary(band),
          from: 1180 - i * 60,
          len: 0.05,
          gain: 0.13 * o.gain * (1 - i * 0.07),
          shape: 'sawtooth',
          breath: 0.5,
          vibrato: 60,
          cut: 3200,
          attack: 0.012,
          release: 0.03,
        });
      band.whoosh(when + 0.72, { len: 0.35, gain: 0.16 * o.gain, from: 900, to: 380 });
    },
    gust: (band, when, o) => band.whoosh(when, { len: 1.1, gain: 0.26 * o.gain, from: 320, to: 1300 }),
    // Fetch: two barks, high and round
    bark(band, when, o) {
      for (const t of [0, 0.17]) {
        band.blown(when + t, {
          hz: 330 * vary(band),
          from: 620,
          len: 0.09,
          gain: 0.34 * o.gain,
          shape: 'sawtooth',
          breath: 0.5,
          vibrato: 0,
          cut: 1900,
          attack: 0.008,
          release: 0.05,
        });
        band.tap(when + t, { what: 'skin', size: 0.8, gain: 0.12 * o.gain });
      }
    },
    // Botch: three notes on the lute, going up, and a drop of tea
    hello(band, when, o) {
      [2, 4, 5].forEach((n, i) =>
        band.pluck(when + i * 0.13, { hz: step(n), len: 1.1, gain: 0.25 * o.gain, bright: 0.7 }),
      );
      band.drip(when + 0.5, { hz: 700, gain: 0.2 * o.gain });
    },
    pearl(band, when, o) {
      const i = o.i ?? 0;
      [0, 2, 4].forEach((n, k) =>
        band.struck(when + k * 0.09, { hz: step(5 + i + n), kind: 'glass', len: 1.6, gain: 0.17 * o.gain }),
      );
      band.whoosh(when, { len: 0.7, gain: 0.1 * o.gain, from: 700, to: 2600 });
    },
    leaf(band, when, o) {
      band.whoosh(when, { len: 0.24, gain: 0.16 * o.gain, from: 1500, to: 3400 });
      band.tap(when + 0.06, { what: 'paper', gain: 0.3 * o.gain, size: vary(band, 0.4) });
    },
    splash(band, when, o) {
      band.whoosh(when, { len: 0.35, gain: (o.quiet ? 0.07 : 0.18) * o.gain, from: 2200, to: 600 });
      for (let i = 0; i < 4; i++)
        band.drip(when + 0.05 + i * 0.09, {
          hz: 480 + band.dice() * 600,
          gain: (o.quiet ? 0.06 : 0.15) * o.gain,
        });
    },
    crane(band, when, o) {
      for (const t of [0, 0.3])
        band.blown(when + t, {
          hz: 880,
          from: 660,
          len: 0.2,
          gain: 0.16 * o.gain,
          breath: 0.3,
          vibrato: 40,
          shape: 'square',
          cut: 2300,
        });
      for (let i = 0; i < 5; i++)
        band.tap(when + 0.1 + i * 0.13, { what: 'cloth', gain: 0.18 * o.gain, size: 1.4 });
    },
    flag(band, when, o) {
      for (let i = 0; i < 4; i++)
        band.tap(when + i * 0.075 + band.dice() * 0.02, {
          what: 'cloth',
          gain: (0.34 - i * 0.06) * o.gain,
          size: 1.2 + band.dice() * 0.5,
        });
      band.pluck(when, { hz: step(o.i ?? 0), len: 1.2, gain: 0.16 * o.gain, bright: 0.5 });
    },
    home(band, when, o) {
      [5, 4, 2, 0].forEach((n, i) =>
        band.pluck(when + i * 0.16, { hz: step(n), len: 1.6, gain: 0.2 * o.gain, bright: 0.45 }),
      );
      band.tap(when, { what: 'cloth', gain: 0.4 * o.gain, size: 1.9 });
    },
    ball: (band, when, o) =>
      band.tap(when, { what: 'skin', gain: (o.quiet ? 0.06 : 0.25) * o.gain, size: 1.1 * vary(band, 0.3) }),
    brush(band, when, o) {
      for (let i = 0; i < 6; i++)
        band.brush(when + 0.05 + i * 0.2, { gain: 0.15 * o.gain, len: 0.17, hz: 2300 + band.dice() * 1700 });
      band.drip(when + 0.2, { hz: 560, gain: 0.12 * o.gain });
    },
    fuse: (band, when, o) =>
      band.whoosh(when, { len: 1.7, gain: 0.16 * o.gain, from: 3600, to: 7200, q: 0.8 }),
    bang(band, when, o) {
      band.duck(when, 0.2, 1.4);
      band.boom(when, { gain: 0.65 * o.gain, len: 1.6 });
      band.struck(when + 0.02, { hz: 110, kind: 'gong', len: 3, gain: 0.3 * o.gain });
      band.whoosh(when + 0.05, { len: 1.3, gain: 0.3 * o.gain, from: 1400, to: 240 });
    },
    block(band, when, o) {
      band.tap(when, { what: 'wood', gain: 0.4 * o.gain, size: 1.5 });
      band.pluck(when, { hz: step(o.i ?? 0, 'D3'), len: 1, gain: 0.2 * o.gain, bright: 0.5 });
    },
  },
};
