/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// What the card sounds like: paper on paper, glue that lets go with a tick, and a coil that rings when it is struck, low if it is large.
// The music is a music box and a thumb piano in nine: each phrase turns round one note, tighter and tighter, and then opens.
import { degree, hz } from './sound/theory.js';
import { song } from './sound/score.js';

const ROOT = 'Ab4';
const MODE = 'lydian';
const [NAME, JOB, TALKS, WRITING, STUDIO, END] = [0, 1, 2, 3, 4, 5];
const PACE = [92, 88, 98, 84, 112, 70]; // beats a minute at each stop

const CHORDS = '0 0 1 1 | 5 5 4 4 | 2 2 5 5 | 1 1 0 0';
const TUNE = [
  '4 - 5 4 - 2 4 - - | 7 - - 6 - 4 2 - .',
  '5 - 6 5 - 3 5 - - | 8 - - 7 - 5 3 - .',
  '9 - 8 9 - 7 5 - - | 7 - - 5 - 4 2 - .',
  '8 - 7 8 - 6 4 - - | 6 - - - - - . . .',
  '4 - 5 4 - 6 8 - - | 11 - - 9 - 8 6 - .',
  '9 - 10 9 - 7 5 - - | 7 - - 5 - 4 5 - .',
  '5 4 3 5 4 3 5 - 8 | 10 - 8 7 - 5 3 - .',
  '4 5 4 2 4 2 0 - - | 7 - - - - - . . .',
].join(' | ');
// for the flowers: slower, and it climbs like something that grows
const GROW = [
  '0 - - - 2 - 4 - - | 7 - - - - - 9 - -',
  '3 - - - 5 - 8 - - | 7 - - - - - 5 - -',
  '5 - - - 7 - 9 - - | 11 - - - - - 9 - -',
  '8 - - - 6 - 4 - - | 6 - - - - - . . .',
].join(' | ');
// for the two in the studio: she runs, he winds
const CHASE = [
  '4 . 5 4 . 2 4 5 6 | 7 . . 2 . . 4 . .',
  '5 . 6 5 . 3 5 6 7 | 8 . . 3 . . 5 . .',
  '9 . 7 9 . 7 5 7 9 | 7 . . 5 . . 2 . .',
  '8 7 6 8 7 6 4 5 6 | 8 . . 6 . . 4 . .',
].join(' | ');

const box = (band, when, n, gain, len = 1.6) =>
  band.struck(when, { hz: n.hz * 2, kind: 'musicbox', len, gain: gain * n.loud });
const thumb = (band, when, n, gain, len = 0.9) =>
  band.struck(when, { hz: n.hz, kind: 'kalimba', len, gain: gain * n.loud });
const paper = (band, when, gain, size = 0.8) => band.tap(when, { what: 'paper', size, gain, hard: 0.7 });

const tune = song({
  bpm: PACE[0],
  steps: 8,
  bar: 9,
  root: ROOT,
  mode: MODE,
  chords: CHORDS,
  parts: [
    {
      tune: TUNE,
      in: [NAME, TALKS, JOB],
      pan: 0.12,
      loose: 0.008,
      loud: (s) => (s === JOB ? 0.6 : 1),
      play: (band, when, n) => box(band, when, n, 0.15),
    },
    {
      tune: GROW,
      in: [WRITING, END],
      pan: 0.1,
      loose: 0.01,
      loud: (s) => (s === END ? 0.8 : 1),
      play: (band, when, n) => box(band, when, n, 0.15, 2.4),
    },
    { tune: CHASE, in: [STUDIO], loose: 0.004, play: (band, when, n) => thumb(band, when, n, 0.3, 0.45) },
    // the thumbs: a pattern of seven against bars of nine, so it winds round the tune
    {
      hand: '0 2 3 1 4 3 2',
      near: 'Eb4',
      size: 4,
      in: [NAME, JOB, TALKS, WRITING],
      pan: -0.3,
      loose: 0.01,
      loud: (s) => [0.8, 1, 0.9, 0.7][s],
      play: (band, when, n) => thumb(band, when, n, 0.18),
    },
    // the tail opens: a slow fan of notes
    {
      hand: '. . . . . . . . . . . . 0 1 2 3 4 5',
      near: 'Ab4',
      size: 4,
      in: [JOB],
      pan: 0.35,
      play: (band, when, n) => band.pluck(when, { hz: n.hz, len: 1.3, gain: 0.13 * n.loud, bright: 0.55 }),
    },
    {
      bass: 'x - - - 4 - x - -',
      in: [NAME, JOB, TALKS],
      play: (band, when, n) => band.pluck(when, { hz: n.hz, len: 1.7, gain: 0.3 * n.loud, bright: 0.18 }),
    },
    {
      bass: 'x . 4 . x . 2 . 4',
      in: [STUDIO],
      play: (band, when, n) => band.pluck(when, { hz: n.hz, len: 0.4, gain: 0.36 * n.loud, bright: 0.3 }),
    },
    {
      hold: 'x - - - - - - - - - - - - - - - - -',
      near: 'C4',
      size: 3,
      in: [WRITING, END, NAME],
      loud: (s) => (s === NAME ? 0.55 : 1),
      play(band, when, n) {
        for (const f of n.notes)
          band.pad(when, { hz: f, len: n.len, gain: 0.032 * n.loud, attack: 1.1, release: 1.6, cut: 760 });
      },
    },
    // paper keeps time: a fold, and a strip drawn between two fingers
    {
      hits: 'x . o . o . x . o',
      in: [NAME, TALKS, STUDIO, JOB],
      pan: 0.25,
      loose: 0.006,
      play: (band, when, n) => paper(band, when, 0.12 * n.loud, n.loud > 0.5 ? 1.1 : 0.7),
    },
    {
      hits: '. . . . . . x - -',
      in: [TALKS, STUDIO],
      pan: -0.25,
      play: (band, when, n) => band.brush(when, { len: 0.16, hz: 3300, gain: 0.07 * n.loud }),
    },
  ],
});

/* ---- effects ---- */
const step = (n) => hz(degree(ROOT, MODE, n));
const some = (band, low, high) => low + band.dice() * (high - low);
// the notes that sound well over every chord here
const GOOD = [0, 1, 2, 4, 5];
const note = (k) => step(GOOD[((k % 5) + 5) % 5] + 7 * Math.floor(k / 5));
const tick = (band, when, gain) => band.tap(when, { what: 'wood', size: 0.35, gain, hard: 0.9 });
const rustle = (band, when, gain, len = 0.12, pitch = 1) =>
  band.brush(when, { len, hz: some(band, 2200, 3800) * pitch, gain });
const flutter = (band, when, many, long, gain) => {
  for (let i = 0; i < many; i++) {
    const at = when + (i / many) ** 0.7 * long;
    if (i % 2) rustle(band, at, gain * some(band, 0.4, 1), some(band, 0.06, 0.2));
    else paper(band, at, gain * some(band, 0.5, 1.2), some(band, 0.5, 1.3));
  }
};

export const plan = {
  room: { size: 1.3, wet: 0.2 }, // a small room, a wooden table
  bright: 4.4,
  places: { air: { what: 'room', gain: 0.045 } },
  music: { ...tune, bpm: (stop) => PACE[stop] ?? PACE[0] },
  musicLevel: 0.6,
  effects: {
    // size: how large the coil is, on a card made for a small window
    coil(band, when, { size = 10, gain, at = 0 }) {
      const k = Math.round(9 - 3.4 * Math.log2(Math.max(2.5, size) / 6)) + at;
      const loud = Math.min(1, 0.25 + gain);
      band.struck(when, { hz: note(Math.max(-4, k)), kind: 'kalimba', len: 0.5 + size * 0.02, gain: 0.17 * loud });
      paper(band, when, 0.05 * loud, 0.6);
    },
    lay: (band, when, { gain, speed = 300 }) => rustle(band, when, gain * Math.min(0.17, 0.035 + speed * 0.00003), 0.1, 0.8),
    press(band, when, { gain }) {
      for (let i = 0; i < 5; i++) paper(band, when + i * 0.055, 0.1 * gain, 1.1 - i * 0.12);
      band.whoosh(when, { len: 0.34, gain: 0.07 * gain, from: 700, to: 1900 });
    },
    sigh(band, when, { gain }) {
      band.whoosh(when, { len: 0.5, gain: 0.12 * gain, from: 2100, to: 500 });
      [5, 7, 8].forEach((k, i) => band.struck(when + 0.03 + i * 0.05, { hz: note(k), kind: 'kalimba', len: 0.8, gain: 0.13 * gain }));
    },
    found(band, when, { gain }) {
      [7, 9, 12].forEach((k, i) => band.struck(when + i * 0.11, { hz: note(k), kind: 'musicbox', len: 1.6, gain: 0.2 * gain }));
      flutter(band, when, 12, 0.7, 0.07 * gain);
    },
    roll(band, when, { gain }) {
      for (let i = 0; i < 9; i++) band.struck(when + i * 0.042, { hz: note(9 - i), kind: 'kalimba', len: 0.3, gain: 0.09 * gain });
      for (let i = 0; i < 6; i++) band.struck(when + 0.56 + i * 0.06, { hz: note(3 + i * 2), kind: 'kalimba', len: 0.6, gain: 0.1 * gain });
      flutter(band, when, 14, 1, 0.06 * gain);
    },
    hiss(band, when, { gain }) {
      band.whoosh(when, { len: 1.7, gain: 0.17 * gain, from: 3000, to: 7400, q: 0.8 });
      for (let i = 0; i < 18; i++) tick(band, when + (i / 18) ** 0.75 * 1.65, some(band, 0.05, 0.12) * gain);
    },
    // every glue spot lets go; then all of it comes down as streamers
    bang(band, when, { gain }) {
      band.duck(when, 0.12, 1.8);
      band.boom(when, { gain: 0.62 * gain, len: 1, hz: 62 });
      for (let i = 0; i < 30; i++) tick(band, when + band.dice() ** 2 * 0.5, some(band, 0.08, 0.24) * gain);
      for (let i = 0; i < 15; i++) band.struck(when + 0.02 + band.dice() * 0.5, { hz: note(Math.floor(some(band, -2, 14))), kind: 'kalimba', len: 0.7, gain: 0.1 * gain });
      flutter(band, when + 0.1, 38, 1.7, 0.12 * gain);
    },
    gather(band, when, { gain }) {
      for (let i = 0; i < 16; i++) band.struck(when + (i / 16) ** 0.8 * 1.5, { hz: note(i - 2), kind: 'kalimba', len: 0.4, gain: 0.1 * gain });
      flutter(band, when, 24, 1.5, 0.07 * gain);
      band.struck(when + 1.62, { hz: note(14), kind: 'musicbox', len: 1.8, gain: 0.2 * gain });
      tick(band, when + 1.62, 0.3 * gain);
    },
    flood(band, when, { gain }) {
      for (let i = 0; i < 20; i++) band.struck(when + (i / 20) ** 0.85 * 2.3, { hz: note(i - 3), kind: i % 3 ? 'kalimba' : 'musicbox', len: 1.4, gain: (0.09 + i * 0.004) * gain });
      band.whoosh(when, { len: 2.4, gain: 0.1 * gain, from: 400, to: 2600, q: 0.5 });
    },
    wind(band, when, { gain }) {
      for (let i = 0; i < 26; i++) tick(band, when + i * 0.07, 0.1 * gain);
      band.whoosh(when, { len: 2, gain: 0.08 * gain, from: 700, to: 2300 });
    },
    // Botch: three folds of paper, each a little higher, and a wheeze through the last one
    hello(band, when, { gain }) {
      [0, 2, 5].forEach((k, i) => {
        paper(band, when + i * 0.13, 0.3 * gain, 1.4 - i * 0.3);
        band.struck(when + i * 0.13, { hz: note(k) / 2, kind: 'marimba', len: 0.4, gain: 0.3 * gain });
      });
      band.blown(when + 0.4, { hz: note(7) / 2, from: note(5) / 2, len: 0.26, gain: 0.13 * gain, shape: 'triangle', breath: 0.7, vibrato: 14, cut: 1500, attack: 0.03, release: 0.09 });
    },
    // Fetch barks through a rolled up tube
    bark(band, when, { gain }) {
      for (const [t, f] of [[0, 520], [0.17, 610], [0.44, 570]]) {
        band.blown(when + t, { hz: f * some(band, 0.97, 1.03), from: f * 1.7, len: 0.06, gain: 0.32 * gain, shape: 'triangle', breath: 0.8, vibrato: 0, cut: 2600, attack: 0.005, release: 0.045 });
        paper(band, when + t, 0.16 * gain, 1.2);
      }
    },
  },
}; // prettier-ignore
