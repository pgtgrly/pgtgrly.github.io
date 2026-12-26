/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// A fairground organ driving a plaster wheel: quick two in a bar, and every picture gets its own pipe. The roll it plays from is fixed to
// the disc in front, so the music runs as fast as the disc does, stops with it, and goes backwards when the disc does.
import { song } from './sound/score.js';
import { hz } from './sound/theory.js';

export const roll = { speed: 1 }; // how fast the disc in front is turning: 1 is just right
const BPM = 146,
  SLOWEST = 0.35, // the organ wheezes no slower than this, and below STOPPED it says nothing
  FASTEST = 1.9,
  STOPPED = 0.12;

const tune = song({
  bpm: BPM,
  steps: 16,
  bar: 8,
  root: 'C4',
  mode: 'major',
  chords: '0 0 4 4 | 4 4 0 0 | 3 3 0 0 | 1 4 0 0 | 5 5 2 2 | 3 3 0 0 | 1 1 4 4 | 0 4 0 0',
  parts: [
    {
      tune: `4 - 2 4 7 - 4 - | 9 - 7 - 4 - . . | 8 - 6 8 11 - 8 - | 6 - 4 - . . . . |
             8 - 6 4 6 - 8 - | 10 - 8 - 6 - . . | 9 - 7 4 7 - 9 - | 7 - - - . . . . |
             7 - 5 7 10 - 7 - | 5 - 3 - . . . . | 9 - 7 9 11 - 9 - | 7 - 4 - . . . . |
             8 - 5 8 10 - 8 - | 6 - 4 - 3 - 1 - | 0 - 2 4 7 - 4 - | 7 - - - . . . . |
             5 - 4 5 7 - 5 - | 9 - 7 - . . . . | 4 - 2 4 6 - 4 - | 8 - 6 - . . . . |
             5 - 3 5 7 - 5 - | 10 - 7 - . . . . | 9 - 7 4 2 - 4 - | 7 - 4 - . . . . |
             3 - 1 3 5 - 3 - | 8 - 5 - . . . . | 6 - 4 6 8 - 6 - | 11 - 8 - . . . . |
             9 - 7 4 7 - 9 - | 8 - 6 - 4 - 1 - | 0 - 4 - 7 - . . | 0 - . . . . . .`,
      round: (r) => r % 3 !== 1,
      play: (band, when, n) =>
        band.blown(when, {
          hz: n.hz,
          len: n.len * 0.75,
          attack: 0.012,
          release: 0.04,
          gain: 0.11 * n.loud,
          shape: 'square',
          cut: 2600,
          breath: 0.15,
          vibrato: 0,
        }),
    },
    {
      hold: '. . x . . . x .',
      near: 'E4',
      play: (band, when, n) =>
        n.notes.forEach((h) =>
          band.blown(when, {
            hz: h,
            len: 0.07,
            attack: 0.01,
            release: 0.03,
            gain: 0.05,
            shape: 'square',
            cut: 1500,
            breath: 0.1,
            vibrato: 0,
          }),
        ),
    },
    {
      bass: 'x - . . 4 - . .',
      play: (band, when, n) =>
        band.blown(when, {
          hz: n.hz,
          len: 0.12,
          attack: 0.012,
          release: 0.05,
          gain: 0.2,
          shape: 'square',
          cut: 500,
          breath: 0.1,
          vibrato: 0,
        }),
    },
    {
      hand: '. 3 . 4 . 5 . 4',
      near: 'E5',
      in: [1, 3, 5],
      pan: 0.4,
      play: (band, when, n) => band.struck(when, { hz: n.hz, kind: 'musicbox', len: 0.35, gain: 0.07 }),
    },
    {
      hits: 'X . . . x . . . | X . . . x . x .',
      play: (band, when, n) =>
        n.loud > 0.8
          ? band.kick(when, { gain: 0.3, hz: 62, len: 0.16 })
          : band.snare(when, { gain: 0.1, len: 0.09 }),
    },
  ],
});

const LONG = tune.long * 60; // where the roll begins again: after every way round there is
let at = -1;
const organ = {
  ...tune,
  bpm: () => BPM * Math.min(FASTEST, Math.max(SLOWEST, Math.abs(roll.speed))),
  play(step, when, band) {
    if (Math.abs(roll.speed) < STOPPED) return;
    at = (at + Math.sign(roll.speed) + LONG) % LONG;
    tune.play(at, when, band);
  },
};

const pipes = (band, when, notes, gap, gain, len = 0.07) =>
  notes.forEach((n, i) => band.blown(when + i * gap, { hz: hz(n), len, gain, shape: 'square', cut: 2200 }));

export const plan = {
  room: { size: 0.8, wet: 0.12, dull: 0.4 },
  music: organ,
  effects: {
    // the strobe, once for every picture
    tick: (band, when, o) =>
      band.tap(when, { what: 'plastic', gain: 0.1 * o.gain, size: 0.5 / o.pitch, hard: 0.9 }),
    switch: (band, when, o) => band.tap(when, { what: 'metal', gain: 0.22 * o.gain, size: 0.6 }),
    spin: (band, when, o) => band.whoosh(when, { len: 1.1, gain: 0.3 * o.gain, from: 260, to: 1500, q: 1.6 }),
    bang: (band, when, o) => {
      band.duck(when, 0.25, 0.9);
      band.boom(when, { gain: 0.7 * o.gain, len: 1.1, hz: 52 });
      [0.05, 0.13, 0.2, 0.31].forEach((d, i) =>
        band.tap(when + d, { what: 'stone', gain: 0.3, size: 1.3 - i * 0.2 }),
      );
      [2.05, 2.2, 2.31, 2.48, 2.6].forEach((d, i) =>
        band.tap(when + d, { what: 'stone', gain: 0.2, size: 0.8 + (i % 3) * 0.2 }),
      );
    },
    // what each disc says when it is tapped
    letters: (band, when, o) => pipes(band, when, ['C5', 'E5', 'G5', 'C6'], 0.07, 0.15 * o.gain),
    hooves: (band, when, o) =>
      [0, 0.1, 0.2, 0.42, 0.52, 0.62].forEach((d, i) =>
        band.tap(when + d, {
          what: 'wood',
          gain: (i % 3 === 2 ? 0.4 : 0.25) * o.gain,
          size: 0.9 + (i % 3) * 0.15,
        }),
      ),
    // Botch says hello, and Fetch, who has his mouth full, barks all the same
    hello: (band, when, o) => {
      pipes(band, when, ['G4', 'C5', 'E5'], 0.09, 0.18 * o.gain);
      [0.42, 0.56].forEach((d) =>
        band.blown(when + d, {
          hz: 262,
          from: 392,
          len: 0.05,
          gain: 0.3 * o.gain,
          shape: 'square',
          cut: 1500,
          vibrato: 0,
        }),
      );
    },
    coins: (band, when, o) =>
      [0, 0.08, 0.15, 0.26].forEach((d, i) =>
        band.struck(when + d, {
          hz: hz(['E6', 'B6', 'G6', 'E7'][i]),
          kind: 'musicbox',
          len: 0.4,
          gain: 0.1 * o.gain,
        }),
      ),
    splash: (band, when, o) => {
      band.whoosh(when, { len: 0.3, gain: 0.16 * o.gain, from: 2600, to: 700, q: 0.8 });
      [0.1, 0.19, 0.3, 0.38].forEach((d, i) =>
        band.drip(when + d, { hz: 520 + 170 * ((i * 2) % 3), gain: 0.2 * o.gain }),
      );
    },
    petals: (band, when, o) => pipes(band, when, ['A4', 'C5', 'E5', 'A5', 'C6'], 0.11, 0.08 * o.gain, 0.16),
  },
};
