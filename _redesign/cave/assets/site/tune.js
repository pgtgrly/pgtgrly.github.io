/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// What the cave sounds like: a flute of bone, a skin drum that is also the feet of the animals, stones struck together, and
// dripstone that rings when it is touched. Water falls somewhere far in, and every sound is followed by a long echo.
import { degree, hz } from './sound/theory.js';
import { song } from './sound/score.js';

const ROOT = 'D4';
const MODE = 'dorian';
const [NAME, STUDIO, JOB, TALKS, WRITING, END] = [0, 1, 2, 3, 4, 5];
const PACE = [76, 96, 88, 80, 66, 60]; // beats a minute at each stop

const CHORDS = '0 0 3 0 | 0 0 6 0 | 3 3 0 0 | 6 6 3 0 | 2 2 3 3 | 0 6 0 0';
const TUNE = [
  '4 - - - 3 4 | 7 - - - - - | 6 - 4 3 - - | 4 - - - - .',
  '4 - - 7 - 8 | 9 - - 8 7 - | 8 - - 6 - 4 | 4 - - - - .',
  '7 - 8 7 - 5 | 3 - - - - - | 4 - 3 2 - 0 | 0 - - - - .',
  '6 - - 8 - 6 | 4 - - - 3 1 | 3 - 5 7 - - | 4 - - - - .',
  '9 - - - 8 7 | 4 - - - - - | 5 - 7 5 - 3 | 3 - - - - .',
  '4 - 3 2 - 0 | 1 - - -1 - - | 0 - - - - - | . . . . . .',
].join(' | ');
// for the clay: long lines that go up and down like a hand
const DRAW = [
  '0 - 2 4 - - | 7 - - 4 - - | 5 - 7 10 - - | 7 - - - - -',
  '4 - 7 9 - - | 7 - - 4 - - | 6 - 8 10 - - | 7 - - - - -',
  '3 - 5 7 - - | 10 - - 7 - - | 4 - 7 9 - - | 7 - - - - -',
  '6 - 8 10 - - | 8 - - 6 - - | 7 - 5 3 - - | 4 - - - - -',
  '6 - 4 2 - - | 4 - - 6 - - | 7 - 5 3 - - | 5 - - - - -',
  '4 - 7 9 - - | 8 - - 6 - - | 7 - 4 2 - - | 0 - - - - -',
].join(' | ');
// for the two in the studio: short calls, one answers the other
const CALLS = [
  '4 4 . 7 . . | . . 2 . 4 . | 5 5 . 7 . . | . . 2 . 4 .',
  '4 4 . 7 . 9 | . . 4 . 2 . | 8 8 . 6 . . | . . 4 . 2 .',
  '7 7 . 5 . 3 | . . 3 . 5 . | 4 4 . 7 . . | . . 2 . 4 .',
  '8 8 . 6 . 4 | . . 3 . 1 . | 7 . 5 . 3 . | 4 . 2 . 0 .',
  '6 6 . 4 . 2 | . . 4 . 6 . | 5 5 . 7 . . | . . 5 . 3 .',
  '4 4 . 7 . . | 8 . 6 . 4 . | 7 . 4 . 2 . | 0 . . . . .',
].join(' | ');

const bone = (band, when, n, gain, breath = 0.55) =>
  band.flute(when, { hz: n.hz, len: n.len * 0.97, gain: gain * n.loud, breath, slide: 0.13, sway: 11 });
const skin = (band, when, gain, size) => band.tap(when, { what: 'skin', size, gain, hard: 0.35 });
const chime = (band, when, hz_, gain, len = 2.4) => band.struck(when, { hz: hz_, kind: 'glass', len, gain });

const tune = song({
  bpm: PACE[NAME],
  steps: 8,
  bar: 6,
  root: ROOT,
  mode: MODE,
  chords: CHORDS,
  parts: [
    {
      tune: TUNE,
      in: [NAME, JOB, TALKS, END],
      pan: -0.15,
      loose: 0.015,
      loud: (s) => [1, 1, 0.75, 0.8, 1, 0.85][s],
      play: (band, when, n) => bone(band, when, n, 0.13),
    },
    {
      tune: DRAW,
      in: [WRITING],
      pan: 0.1,
      loose: 0.02,
      play: (band, when, n) => bone(band, when, n, 0.12, 0.7),
    },
    {
      tune: CALLS,
      in: [STUDIO],
      loose: 0.006,
      play: (band, when, n) => chime(band, when, n.hz * 2, 0.11 * n.loud, 0.9),
    },
    // dripstone: a slow pattern of five against bars of six
    {
      hand: '0 . 2 . 1',
      near: 'A4',
      size: 3,
      in: [NAME, WRITING, END],
      pan: 0.4,
      loose: 0.02,
      loud: (s) => (s === NAME ? 0.7 : 1),
      play: (band, when, n) => chime(band, when, n.hz * 2, 0.05 * n.loud),
    },
    {
      hold: 'x - - - - - - - - - - -',
      near: 'D3',
      size: 2,
      in: [NAME, JOB, TALKS, WRITING, END],
      play(band, when, n) {
        for (const f of n.notes)
          band.pad(when, { hz: f, len: n.len, gain: 0.034, attack: 1.4, release: 2, cut: 420 });
      },
    },
    {
      bass: 'x - - - . .',
      in: [STUDIO, JOB],
      play: (band, when, n) => band.bass(when, { hz: n.hz, len: 0.5, gain: 0.2 * n.loud, cut: 300 }),
    },
    // the drum with a slack skin, and two stones
    {
      hits: 'X . o x . o',
      in: [STUDIO, JOB],
      loose: 0.008,
      loud: (s) => (s === JOB ? 1 : 0.8),
      play: (band, when, n) => skin(band, when, 0.34 * n.loud, n.loud === 1 ? 2.1 : 1.4),
    },
    {
      hits: 'x . . . . .',
      in: [NAME, TALKS],
      loose: 0.01,
      play: (band, when, n) => skin(band, when, 0.2 * n.loud, 2.3),
    },
    {
      hits: '. . x . x . . . x . . o',
      in: [STUDIO, TALKS],
      pan: 0.3,
      loose: 0.01,
      play: (band, when, n) => band.tap(when, { what: 'stone', size: 0.6, gain: 0.12 * n.loud, hard: 0.8 }),
    },
    // water that falls whenever it likes
    {
      hits: 'o . . . . . . . . . . . . . . . . . x . . . . . . . . . . . . . . . . . . . o',
      pan: 0.55,
      loose: 0.4,
      play: (band, when, n) =>
        band.drip(when, { hz: 520 + band.dice() * 380, len: 0.07 + band.dice() * 0.05, gain: 0.17 * n.loud }),
    },
  ],
});

/* ---- effects ---- */
const step = (n) => hz(degree(ROOT, MODE, n));
const some = (band, low, high) => low + band.dice() * (high - low);
const GOOD = [0, 1, 3, 4, 6]; // these sound well over everything here
const note = (k) => step(GOOD[((k % 5) + 5) % 5] + 7 * Math.floor(k / 5));
const breath = (band, when, { len, gain, from, to }) => band.whoosh(when, { len, gain, from, to, q: 0.7 });
const herd = (band, when, long, gain) => {
  for (let t = 0, i = 0; t < long; i++) {
    const far = 1 - t / long;
    skin(band, when + t, gain * some(band, 0.35, 0.8) * (0.3 + far * 0.7), some(band, 1.1, 2));
    t += i % 3 === 2 ? 0.17 : some(band, 0.07, 0.11);
  }
};

export const plan = {
  room: { size: 4.6, wet: 0.36, dull: 0.6 },
  bright: 3.4,
  places: { air: { what: 'room', gain: 0.05 }, flame: { what: 'fire', gain: 0.016 }, camp: { what: 'fire', gain: 0.09 }, day: { what: 'wind', gain: 0.03 } },
  moved(p, stop, when) {
    p.camp.level(stop === TALKS ? 1 : 0, when);
    p.flame.level(stop === END ? 0 : 1, when, 3);
    p.day.level(stop === END ? 1 : 0, when, 8);
  },
  music: { ...tune, bpm: (stop) => PACE[stop] ?? PACE[0] },
  musicLevel: 0.62,
  effects: {
    hoof: (band, when, { gain }) => {
      skin(band, when, 0.3 * gain, 1.5 + (1 - gain) * 0.6);
      band.tap(when, { what: 'cloth', size: 1.2, gain: 0.1 * gain, hard: 0.6 });
    },
    // a mouthful of earth
    blow(band, when, { gain }) {
      for (let i = 0; i < 3; i++) breath(band, when + i * 0.24, { len: 0.26, gain: 0.2 * gain * (1 - i * 0.2), from: 2400, to: 900 });
    },
    water(band, when, { gain }) {
      breath(band, when, { len: 1.1, gain: 0.1 * gain, from: 900, to: 2600 });
      for (let i = 0; i < 14; i++) band.drip(when + (i / 14) ** 0.8 * 1.1, { hz: some(band, 420, 1300), len: some(band, 0.04, 0.1), gain: some(band, 0.05, 0.15) * gain });
    },
    bang(band, when, { gain }) {
      band.duck(when, 0.15, 2);
      band.boom(when, { gain: 0.72 * gain, len: 2.2, hz: 46 });
      breath(band, when, { len: 0.5, gain: 0.3 * gain, from: 3000, to: 500 });
      for (let i = 0; i < 16; i++) band.tap(when + 0.12 + band.dice() ** 1.6 * 1.5, { what: 'stone', size: some(band, 0.35, 1.3), gain: some(band, 0.05, 0.2) * gain, hard: 0.7 });
      [0, 3, 5, 8].forEach((k, i) => chime(band, when + 0.25 + i * 0.11, note(k + 5), 0.08 * gain, 3));
    },
    herd: (band, when, { gain }) => herd(band, when, 2.4, 0.34 * gain),
    clay: (band, when, { gain }) => band.brush(when, { len: 0.13, hz: some(band, 420, 760), gain: 0.16 * gain }),
    shadow(band, when, { gain, kind = 0 }) {
      band.brush(when, { len: 0.2, hz: 900, gain: 0.06 * gain });
      [[2, 4], [7, 9, 8], [1, 5], [6, 7]][kind % 4].forEach((k, i) => bone(band, when + 0.08 + i * 0.16, { hz: note(k + 3), len: 0.14, loud: 1 }, 0.12 * gain, 0.8));
    },
    // the lamp goes out: a last flutter, and a thread of smoke
    out(band, when, { gain }) {
      for (let i = 0; i < 5; i++) band.brush(when - 0 + i * 0.07, { len: 0.06, hz: 700 - i * 60, gain: 0.12 * gain * (1 - i * 0.12) });
      breath(band, when + 0.36, { len: 1.2, gain: 0.05 * gain, from: 3200, to: 5200 });
    },
    // Botch: a wooden body knocked three times, and a hum through a hollow bone
    hello(band, when, { gain }) {
      [0, 2, 4].forEach((k, i) => {
        band.tap(when + i * 0.14, { what: 'wood', size: 1.5 - i * 0.25, gain: 0.3 * gain, hard: 0.6 });
        band.struck(when + i * 0.14, { hz: note(k), kind: 'marimba', len: 0.5, gain: 0.26 * gain });
      });
      bone(band, when + 0.46, { hz: note(7), len: 0.34, loud: 1 }, 0.17 * gain, 0.9);
    },
    // Fetch barks, and the cave barks back
    bark(band, when, { gain }) {
      for (const [t, f, g] of [[0, 430, 1], [0.19, 510, 1], [0.86, 420, 0.22], [1.06, 495, 0.18]])
        band.blown(when + t, { hz: f * some(band, 0.97, 1.03), from: f * 1.8, len: 0.07, gain: 0.34 * g * gain, shape: 'sawtooth', breath: 0.8, vibrato: 0, cut: 1700, attack: 0.004, release: 0.06 });
    },
  },
}; // prettier-ignore
