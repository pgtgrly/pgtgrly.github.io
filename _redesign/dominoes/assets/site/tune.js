/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// What the hall sounds like. Every stone that falls is one small click, and thousands of them are a rush like rain.
// The music is made in the same way: two pairs of hands on wooden bars play one pattern, one of them a step shorter, so that a wave runs through it.
import { degree, hz } from './sound/theory.js';
import { song } from './sound/score.js';

const ROOT = 'G4';
const MODE = 'mixolydian';
const [NAME, TALKS, JOB, WRITING, STUDIO, END] = [0, 1, 2, 3, 4, 5];
const PACE = [124, 124, 132, 116, 138, 92]; // beats a minute at each stop

const CHORDS = '0 0 6 6 | 3 3 0 0 | 5 5 6 6 | 3 3 0 0';
const TUNE = [
  '4 - - 5 - 4 2 - - - . . | 4 - - 7 - - 5 - 4 - - .',
  '6 - - 5 - 3 1 - - - . . | 3 - - 1 - - 3 - - 6 - -',
  '5 - - 7 - 5 3 - - - . . | 5 - - 3 - - 5 - - 7 - -',
  '9 - - 8 - 7 4 - - - - - | 4 - - - . . . . . . . .',
  '9 - - 7 - 9 5 - - - . . | 7 - - 9 - - 8 - 7 - - .',
  '8 - - 6 - 8 3 - - - . . | 6 - - 8 - - 10 - 8 - - .',
  '10 - - 9 - 7 5 - - - . . | 7 - - 5 - - 3 - 5 - - .',
  '4 - - 2 - 4 7 - - - - - | 7 - - - - - . . . . . .',
].join(' | ');
// the studio's own: short breath and big feet
const FEET = [
  '0 . 2 . 0 . 2 . . 4 . . | 2 . 0 . . . -1 . 0 . . .',
  '1 . 3 . 1 . 3 . . 6 . . | 3 . 1 . . . -1 . 1 . . .',
  '3 . 5 . 3 . 5 . . 7 . . | 5 . 3 . . . 2 . 3 . . .',
  '4 . . 2 . . 0 . . 2 . . | 4 . 7 . . . . . . . . .',
].join(' | ');
const HANDS = '0 2 3 . 2 4 . 3 2 . 3 1'; // the pattern; the second pair of hands leaves out its last step

const bars = (band, when, n, gain) =>
  band.struck(when, { hz: n.hz, kind: 'marimba', len: 0.75, gain: gain * n.loud });
const reed = (band, when, n, gain, more) =>
  band.blown(when, {
    hz: n.hz,
    len: n.len * 0.94,
    gain: gain * n.loud,
    shape: 'square',
    breath: 0.12,
    vibrato: 9,
    cut: 1500,
    attack: 0.05,
    release: 0.12,
    ...more,
  });

const tune = song({
  bpm: PACE[0],
  steps: 8,
  bar: 12,
  root: ROOT,
  mode: MODE,
  chords: CHORDS,
  parts: [
    {
      hand: HANDS,
      near: 'G3',
      size: 3,
      pan: -0.42,
      loose: 0.006,
      loud: (s) => [1, 1, 1, 0.75, 0.7, 0.5][s] ?? 1,
      play: (band, when, n) => bars(band, when, n, 0.24),
    },
    {
      hand: HANDS.slice(0, -2),
      near: 'D4',
      size: 3,
      pan: 0.42,
      in: [NAME, TALKS, JOB, WRITING],
      loose: 0.006,
      loud: (s) => [0.8, 0.9, 1, 0.5][s] ?? 1,
      play: (band, when, n) => bars(band, when, n, 0.18),
    },
    {
      tune: TUNE,
      in: [NAME, TALKS, WRITING, END],
      play(band, when, n) {
        if (n.mood === WRITING) band.keys(when, { hz: n.hz, len: 1.5, gain: 0.17 * n.loud, bite: 0.9 });
        else reed(band, when, n, n.mood === END ? 0.1 : 0.12);
      },
    },
    // looking for the way: up and down the chord, always a little further, and now and then a note that rings because it is the right one
    {
      hand: '0 1 2 3 2 1 2 3 4 3 2 3 4 5 4 3 4 5 6 5 4 5 6 7 6 5',
      near: 'D4',
      size: 3,
      in: [JOB],
      pan: 0.1,
      loud: 0.8,
      play: (band, when, n) => band.pluck(when, { hz: n.hz, len: 0.35, gain: 0.17 * n.loud, bright: 0.7 }),
    },
    {
      hand: '. . . . . . . . . . . . . . . . . . 7 - - - - -',
      near: 'G4',
      size: 4,
      in: [JOB, TALKS],
      pan: 0.3,
      play: (band, when, n) =>
        band.struck(when, { hz: n.hz, kind: 'musicbox', len: 2.2, gain: 0.1 * n.loud }),
    },
    {
      tune: FEET,
      in: [STUDIO],
      play: (band, when, n) =>
        reed(band, when, { ...n, hz: n.hz / 2, len: 0.17 }, 0.2, {
          cut: 900,
          breath: 0.2,
          vibrato: 0,
          from: n.hz * 0.47,
          release: 0.05,
        }),
    },
    {
      bass: 'x - - 4 - - x - - 2 - 4',
      in: [STUDIO],
      play: (band, when, n) => band.bass(when, { hz: n.hz, len: 0.26, gain: 0.34 * n.loud }),
    },
    {
      bass: 'x - - - - - 4 - - - - -',
      in: [NAME, TALKS, JOB],
      loud: (s) => (s === JOB ? 0.7 : 1),
      play: (band, when, n) => band.pluck(when, { hz: n.hz, len: 1.6, gain: 0.34 * n.loud, bright: 0.25 }),
    },
    {
      hold: 'x - - - - - - - - - - - - - - - - - - - - - - -',
      near: 'B3',
      size: 3,
      in: [WRITING, END, TALKS],
      loud: (s) => (s === TALKS ? 0.5 : 1),
      play(band, when, n) {
        for (const f of n.notes)
          band.pad(when, { hz: f, len: n.len, gain: 0.03 * n.loud, attack: 0.8, release: 1.4, cut: 900 });
      },
    },
    // the stones keep time
    {
      hits: 'x . o o . o x . o . o o',
      in: [NAME, TALKS, JOB, STUDIO],
      pan: 0.2,
      loose: 0.004,
      play: (band, when, n) =>
        band.tap(when, { what: 'plastic', size: n.loud > 0.5 ? 0.9 : 0.62, gain: 0.085 * n.loud, hard: 0.7 }),
    },
    {
      hits: '. . . . . . x . . . . .',
      in: [STUDIO],
      play: (band, when, n) => band.clap(when, { gain: 0.13 * n.loud, hands: 4, loose: 0.014 }),
    },
    // at the end somebody very large walks up from far away
    {
      hits: 'x . . . . . x . . . . .',
      in: [END],
      play: (band, when, n) => band.tap(when, { what: 'skin', size: 2.6, gain: 0.2 * n.loud }),
    },
  ],
});

/* ---- effects ---- */
const step = (n) => hz(degree(ROOT, MODE, n));
const some = (band, low, high) => low + band.dice() * (high - low);
const click = (band, when, gain, size) => band.tap(when, { what: 'plastic', gain, size, hard: 0.8 });
// many stones at once. speed: how many a second
function rush(band, when, { gain, speed = 40 }, soft) {
  const few = Math.min(3, Math.ceil(speed / 90));
  for (let i = 0; i < few; i++)
    click(band, when + band.dice() * 0.035, gain * soft * some(band, 0.05, 0.11), some(band, 0.5, 0.95));
  if (speed > 160)
    band.brush(when, {
      len: 0.09,
      hz: some(band, 2600, 3900),
      gain: gain * soft * Math.min(0.16, 0.02 * Math.log2(speed / 80)),
    });
}

export const plan = {
  room: { size: 2.9, wet: 0.3 }, // brick, glass and a polished floor
  bright: 4,
  places: { air: { what: 'room', gain: 0.05 } },
  music: { ...tune, bpm: (stop) => PACE[stop] ?? PACE[0] },
  musicLevel: 0.55,
  effects: {
    tick: (band, when, o) => click(band, when, 0.34 * o.gain, some(band, 0.75, 0.95)),
    fall: (band, when, o) => rush(band, when, o, 1),
    rise: (band, when, o) => rush(band, when, o, 0.6),
    lift(band, when, o) {
      click(band, when, 0.2 * o.gain, 0.7);
      band.whoosh(when, { len: 0.16, gain: 0.1 * o.gain, from: 900, to: 2400 });
    },
    // a wall comes down like a curtain
    clatter(band, when, o) {
      for (let i = 0; i < 5; i++)
        band.tap(when + band.dice() * 0.08, {
          what: 'plastic',
          gain: some(band, 0.08, 0.2) * o.gain,
          size: some(band, 0.6, 1.4),
          hard: 0.9,
        });
      band.brush(when, { len: 0.16, hz: 2100, gain: 0.15 * o.gain });
    },
    pop(band, when, o) {
      band.tap(when, { what: 'skin', size: 0.55 / o.pitch, gain: 0.5 * o.gain, hard: 1 });
      band.whoosh(when, { len: 0.07, gain: 0.5 * o.gain, from: 3200, to: 500 });
    },
    // the big ones: wood, larger each time
    knock: (band, when, o) =>
      band.tap(when, { what: 'wood', size: 1.5 / o.pitch, gain: 0.42 * o.gain, hard: 0.7 }),
    boom(band, when, o) {
      band.duck(when, 0.1, 2.2);
      band.boom(when, { gain: 0.8 * o.gain, len: 2.2, hz: 46 });
      band.tap(when, { what: 'wood', size: 3.4, gain: 0.7 * o.gain, hard: 1 });
      for (let i = 0; i < 7; i++)
        click(
          band,
          when + 0.12 + 0.07 * i + band.dice() * 0.05,
          0.12 * o.gain * (1 - i / 8),
          some(band, 0.6, 1),
        );
    },
    rush(band, when, o) {
      for (let i = 0; i < 34; i++)
        click(band, when + (i / 34) ** 0.8 * 1.2, some(band, 0.05, 0.12) * o.gain, some(band, 0.5, 1));
      band.whoosh(when, { len: 1.2, gain: 0.16 * o.gain, from: 2600, to: 1400, q: 0.5 });
    },
    // the other way round: they get up, quietly, and the last one is a click
    setup(band, when, o) {
      for (let i = 0; i < 26; i++)
        click(band, when + 1.25 * (i / 26) ** 0.6, some(band, 0.03, 0.07) * o.gain, 0.95 - i * 0.015);
      band.whoosh(when, { len: 1.3, gain: 0.13 * o.gain, from: 900, to: 3400, q: 0.6 });
      click(band, when + 1.34, 0.22 * o.gain, 0.6);
    },
    fuse: (band, when, o) =>
      band.whoosh(when, { len: 1.35, gain: 0.2 * o.gain, from: 3400, to: 7600, q: 0.7 }),
    bang(band, when, o) {
      band.duck(when, 0.15, 1.3);
      band.boom(when, { gain: 0.7 * o.gain, len: 1.3, hz: 56 });
      for (let i = 0; i < 26; i++)
        click(band, when + 0.05 + band.dice() * 0.8, some(band, 0.05, 0.16) * o.gain, some(band, 0.5, 1.2));
      [7, 9, 11, 14].forEach((n, i) =>
        band.struck(when + 0.16 + i * 0.07, { hz: step(n), kind: 'marimba', len: 0.7, gain: 0.2 * o.gain }),
      );
    },
    // Botch puts a stone down three times, each time a little higher, and is content
    hello(band, when, o) {
      [4, 5, 7].forEach((n, i) => {
        band.struck(when + i * 0.14, { hz: step(n), kind: 'marimba', len: 0.6, gain: 0.34 * o.gain });
        click(band, when + i * 0.14, 0.16 * o.gain, 0.8);
      });
      reed(band, when + 0.46, { hz: step(9) / 2, len: 0.22, loud: 1 }, 0.16 * o.gain, { from: step(7) / 2 });
    },
    // Fetch: two short ones, and the hall answers
    bark(band, when, o) {
      for (const [t, f] of [
        [0, 410],
        [0.21, 460],
      ]) {
        band.blown(when + t, {
          hz: f * some(band, 0.96, 1.04),
          from: 760,
          len: 0.075,
          gain: 0.36 * o.gain,
          shape: 'sawtooth',
          breath: 0.6,
          vibrato: 0,
          cut: 2300,
          attack: 0.006,
          release: 0.05,
        });
        band.tap(when + t, { what: 'wood', size: 1.2, gain: 0.12 * o.gain });
      }
    },
  },
};
