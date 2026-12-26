/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// A slow tune that keeps running down, like sand: every bar somebody lets a handful of notes fall. The chambers play it in their own way:
// 0 the name over the lava, 1 the cold one in glass, 2 the green one on wood and a flute, 3 the dark one nearly alone, 4 all together by the lake.
import { song } from './sound/score.js';

const mostly = (table) => (mood) => table[mood] ?? 0.6;
// who sings: a thumb piano, glass, a flute, a bell by candlelight, and at the lake the first and the third together
const sing = (band, when, n) => {
  const { hz } = n;
  const long = n.len + 0.5;
  const mood = band.mood;
  if (mood === 1) return band.struck(when, { hz: hz * 2, len: long + 0.6, gain: 0.3, kind: 'glass' });
  if (mood === 3) return band.struck(when, { hz, len: long + 1.2, gain: 0.34, kind: 'musicbox' });
  if (mood === 2 || mood === 4)
    band.blown(when, {
      hz,
      len: Math.max(0.2, n.len - 0.06),
      gain: 0.15,
      breath: 0.22,
      vibrato: 11,
      cut: 2200,
    });
  if (mood !== 2) band.struck(when, { hz, len: long + 0.5, gain: 0.5, kind: 'kalimba' });
};

const music = song({
  bpm: 76,
  steps: 16,
  bar: 16,
  swing: 0.08,
  root: 'D4',
  mode: 'mixolydian',
  chords: '0 6 3 0 | 5 3 1 4 | 0 6 3 5 | 1 3 4+ 4+',
  parts: [
    {
      hold: 'x - - - - - - - - - - - - - - -',
      near: 'A3',
      size: 3,
      play: (band, when, n) =>
        n.notes.forEach((hz, i) =>
          band.pan((i - 1) * 0.6).pad(when, {
            hz,
            len: n.len - 0.6,
            gain: [0.075, 0.05, 0.05, 0.07, 0.085][band.mood] ?? 0.07,
            attack: 0.9,
            release: 1.4,
            shape: 'triangle',
            cut: 700,
            spread: 7,
          }),
        ),
    },
    {
      bass: 'x - - - - - . . 4 - - - . . 7 - | x - - - - - 4 - x - - - - - . .',
      in: [0, 1, 2, 4],
      root: 'D2',
      play: (band, when, n) => band.bass(when, { hz: n.hz, len: n.len + 0.1, gain: 0.34, cut: 520 }),
    },
    {
      // the handful that falls: down through the chord, quicker than you can count
      hand: '. . . . . . . . 7 6 5 4 3 2 1 0 | . . . . 9 8 7 6 5 4 3 2 . . . .',
      in: [0, 1, 3, 4],
      near: 'E4',
      size: 5,
      pan: 0.35,
      loose: 0.012,
      loud: mostly([0.8, 0.9, 0.6, 0.45, 0.9]),
      play: (band, when, n) =>
        band.mood === 1
          ? band.struck(when, { hz: n.hz * 2, len: 0.7, gain: 0.16 * n.loud, kind: 'glass' })
          : band.pluck(when, { hz: n.hz, len: 0.8, gain: 0.26 * n.loud, bright: 0.7 }),
    },
    {
      hand: '0 . 2 1 . 3 . 2 4 . 3 . 1 2 . 0',
      in: [2],
      near: 'A3',
      size: 4,
      pan: -0.3,
      play: (band, when, n) => band.struck(when, { hz: n.hz, len: 0.6, gain: 0.5, kind: 'marimba' }),
    },
    {
      // sand in a gourd
      hits: 'x . o o x . o . x . o o x o o .',
      in: [0, 2, 4],
      pan: 0.2,
      loose: 0.01,
      play: (band, when, n) => band.brush(when, { gain: 0.05 * n.loud, len: 0.07, hz: 5200 }),
    },
    {
      hits: 'X . . . . . o . . . X . . . . . | X . . . . . . o . . X . . o . .',
      in: [0, 2, 4],
      play: (band, when, n) => band.tap(when, { what: 'skin', gain: 0.17 * n.loud, size: 1.9 }),
    },
    {
      hits: '. . . . X . . . . . . . X . . o',
      in: [2, 4],
      pan: -0.15,
      play: (band, when, n) => band.tap(when, { what: 'wood', gain: 0.14 * n.loud, size: 0.8 }),
    },
    {
      tune: `4 - - - 7 - - - 6 - 4 - 2 - - - | 1 - - - 6 - - - 8 - 6 - 3 - - - | . . 3 - 5 - 7 - 8 - 7 - 5 - - - | 4 - - - - - - - . . . . . . . .
             5 - - - 9 - - - 7 - 5 - 7 - - - | 5 - - - 7 - - - 5 - 3 - 5 - - - | 3 - - - 5 - - - 8 - 5 - 3 - - - | 1 - - - - - 2 - 4 - - - - - . .
             . . 4 - 7 - 9 - 11 - 9 - 7 - - - | 8 - - - 6 - - - 8 - 6 - 3 - - - | 7 - - - 5 - - - 3 - 5 - 7 - - - | 5 - - - - - - - . . . . . . 7 -
             8 - - - 5 - - - 3 - 5 - 8 - - - | 7 - - - 5 - 3 - 5 - - - - - . . | 8 - - - 4 - - - 1 - 2 - 4 - - - | 4 - - - - - - - . . . . . . . .`,
      pan: -0.1,
      play: sing,
    },
  ],
});

/* ---- what else can be heard ---- */
const tone = (steps, late, play) => steps.forEach((s, i) => play(2 ** (s / 12), i * late));
// a short run of grains: many small ticks, each a little different
const grains = (band, when, { gain, many = 8, over = 0.12, hz = 4600 }) => {
  for (let i = 0; i < many; i++)
    band.brush(when + (i / many) * over + band.dice() * 0.01, {
      gain: gain * (0.5 + band.dice()),
      len: 0.03,
      hz: hz * (0.7 + band.dice() * 0.7),
    });
};

const pours = {
  'pour-sand': (band, when, o) => grains(band, when, { gain: 0.09 * o.gain }),
  'pour-seeds': (band, when, o) => grains(band, when, { gain: 0.12 * o.gain, many: 3, hz: 2600 }),
  'pour-powder': (band, when, o) => grains(band, when, { gain: 0.08 * o.gain, hz: 3000 }),
  'pour-water': (band, when, o) =>
    band.drip(when, { hz: (380 + band.dice() * 520) * o.pitch, gain: 0.13 * o.gain, len: 0.08 }),
  'pour-oil': (band, when, o) =>
    band.drip(when, { hz: 150 + band.dice() * 90, gain: 0.24 * o.gain, len: 0.14 }),
  'pour-lava': (band, when, o) => {
    band.drip(when, { hz: 80 + band.dice() * 50, gain: 0.3 * o.gain, len: 0.2 });
    band.brush(when, { gain: 0.05 * o.gain, len: 0.14, hz: 700 });
  },
  'pour-acid': (band, when, o) => band.brush(when, { gain: 0.08 * o.gain, len: 0.16, hz: 7200 }),
  'pour-fire': (band, when, o) => {
    band.whoosh(when, { len: 0.2, gain: 0.16 * o.gain, from: 300, to: 900, q: 0.6 });
    if (band.dice() < 0.3) band.tap(when, { what: 'wood', gain: 0.1 * o.gain, size: 0.4, hard: 1 });
  },
  'pour-frost': (band, when, o) =>
    band.struck(when, { hz: 2100 * (1 + band.dice() * 0.6), len: 0.3, gain: 0.07 * o.gain, kind: 'glass' }),
  'pour-wind': (band, when, o) =>
    band.whoosh(when, { len: 0.32, gain: 0.16 * o.gain, from: 420, to: 980, q: 0.8 }),
};
// they turn into something: the noise of that thing, and two notes that go up
const turns = Object.fromEntries(
  Object.entries({
    sand: 0,
    water: 5,
    oil: -5,
    lava: -8,
    acid: 3,
    seeds: 7,
    powder: -3,
    fire: 2,
    frost: 12,
  }).map(([k, up]) => [
    `turn-${k}`,
    (band, when, o) => {
      for (let i = 0; i < 4; i++) pours[`pour-${k}`](band, when + i * 0.07, { gain: 1.6 * o.gain, pitch: 1 });
      tone([up, up + 7], 0.11, (r, late) =>
        band.struck(when + 0.04 + late, { hz: 293.7 * r, len: 0.5, gain: 0.3 * o.gain, kind: 'kalimba' }),
      );
    },
  ]),
);

export const effects = {
  ...pours,
  ...turns,
  fuse: (band, when, o) => {
    band.whoosh(when, { len: 0.4, gain: 0.3 * o.gain, from: 2400, to: 5600, q: 0.7 });
    band.tap(when, { what: 'wood', gain: 0.14 * o.gain, size: 0.5 });
  },
  spit: (band, when, o) =>
    band.brush(when, { gain: 0.15 * o.gain, len: 0.05, hz: 4200 + band.dice() * 3000 }),
  bang: (band, when, o) => {
    band.duck(when, 0.1, 1.3);
    band.boom(when, { gain: 0.8 * o.gain, len: 1.3, hz: 44 });
    band.snare(when, { gain: 0.4 * o.gain, len: 0.32, hz: 130, cut: 640 });
    grains(band, when + 0.3, { gain: 0.12 * o.gain, many: 26, over: 1.5, hz: 3600 }); // and then it all comes down again
  },
  pop: (band, when, o) => {
    band.boom(when, { gain: 0.35 * o.gain, len: 0.4, hz: 90 });
    grains(band, when + 0.1, { gain: 0.1 * o.gain, many: 12, over: 0.5 });
  },
  whoosh: (band, when, o) => band.whoosh(when, { len: 0.6, gain: 0.3 * o.gain, from: 420, to: 1700, q: 0.8 }),
  dig: (band, when, o) => band.brush(when, { gain: 0.14 * o.gain, len: 0.07, hz: 1500 + band.dice() * 700 }),
  crack: (band, when, o) => {
    band.tap(when, { what: 'glass', gain: 0.24 * o.gain, size: 0.8, hard: 0.9 });
    band.tap(when + 0.06, { what: 'glass', gain: 0.18 * o.gain, size: 1.2, hard: 0.7 });
    grains(band, when + 0.05, { gain: 0.09 * o.gain, many: 9, over: 0.3, hz: 6000 });
  },
  'pour-out': (band, when, o) => grains(band, when, { gain: 0.13 * o.gain, many: 22, over: 0.6, hz: 2600 }),
  grains: (band, when, o) => grains(band, when, { gain: 0.09 * o.gain, many: 5, over: 0.08, hz: 4000 }),
  hop: (band, when, o) => band.drip(when, { hz: 330 * o.pitch, gain: 0.3 * o.gain, len: 0.12 }),
  land: (band, when, o) => {
    band.tap(when, { what: 'stone', gain: 0.4 * o.gain, size: 1.5, hard: 0.5 });
    band.struck(when, {
      hz: 293.7 * 2 ** ([0, 4, 7, 10, 12, 16, 19, 22][o.step ?? 0] / 12),
      len: 0.5,
      gain: 0.2 * o.gain,
      kind: 'kalimba',
    });
  },
  chime: (band, when, o) =>
    tone([0, 4, 7, 10, 12, 16, 19, 24].slice(0, o.count ?? 3), 0.07, (r, late) =>
      band.struck(when + late, { hz: 587.3 * r, len: 1, gain: 0.32 * o.gain, kind: 'glass' }),
    ),
  // the two of them: Botch is a thumb piano that asks something, Fetch two short puffs over a bottle
  hello: (band, when, o) =>
    tone([0, 4, 2, 9], 0.085, (r, late) =>
      band.struck(when + late, { hz: 370 * r * o.pitch, len: 0.4, gain: 0.44 * o.gain, kind: 'kalimba' }),
    ),
  bark: (band, when, o) =>
    [0, 0.14].forEach((late, i) =>
      band.blown(when + late, {
        hz: (300 + i * 40) * o.pitch,
        from: 560 * o.pitch,
        len: 0.05,
        release: 0.08,
        gain: 0.36 * o.gain,
        shape: 'square',
        breath: 0.5,
        vibrato: 0,
        cut: 1500,
      }),
    ),
};

export const plan = {
  room: { size: 2.2, wet: 0.3 },
  bright: 4,
  places: {
    lava: { what: 'fire', gain: 0.07 },
    cold: { what: 'wind', gain: 0.045 },
    rain: { what: 'rain', gain: 0.012 },
    lake: { what: 'sea', gain: 0.05 },
  },
  moved: (places, at, when) =>
    [0, 1, 2, 4].forEach((stop, i) =>
      places[['lava', 'cold', 'rain', 'lake'][i]].level(at === stop ? 1 : 0, when),
    ),
  music,
  effects,
};
