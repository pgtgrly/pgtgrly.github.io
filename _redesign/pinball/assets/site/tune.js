/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// A small band in the next room: upright bass, brushes, an organ, a vibraphone. While somebody plays, the vibraphone player goes and the machine's own chimes take the tune.
import { song } from './sound/score.js';
import { hz } from './sound/theory.js';

const [NAME, JOB, TALKS, WRITING, STUDIO, HOME, PLAY] = [0, 1, 2, 3, 4, 5, 6];
const level =
  (...by) =>
  (mood) =>
    by[Math.min(by.length - 1, mood)];

const VIBES = `4 - . 2 - . 4 . 5 - 4 - 2 - . . | 0 - . 2 - . 4 - - - - - . . . . | 5 - . 4 - . 5 . 7 - 5 - 4 - . . | 4 - . 2 - . 0 - - - - - . . 1 2 |
  4 - . 4 5 . 6 - 5 - 4 - 1 - . . | 3 - . 5 - . 7 - 5 - 3 - . . . . | 4 - 2 - 0 - 2 - 4 - - - 5 - 4 - | 1 - - - . . 4 - 5 - 6 - . . . . |
  7 - . 6 - . 7 . 9 - 7 - 6 - . . | 4 - . 6 - . 7 - - - - - . . . . | 8 - . 7 - . 5 . 3 - 5 - 7 - . . | 6 - - - 4 - - - 2 - - - . . . . |
  5 - . 5 4 . 3 - 5 - 7 - 8 - . . | 4 - . 2 - . 0 - 2 - 4 - . . . . | 1 - 3 - 4 - 6 - 8 - 6 - 4 - 3 - | 0 - - - - - . . . . . . . . . . |
  5 - - . 7 - 9 - - - 8 - 7 - . . | 5 - 4 - 2 - - - - - . . . . . . | 3 - - . 5 - 7 - - - 8 - 7 - . . | 5 - 3 - 5 - - - - - . . . . . . |
  1 - 3 - 5 - . 3 5 - 8 - 7 - . . | 8 - 7 - 5 - 3 - - - . . . . . . | 4 - 6 - 8 - 6 - 4 - 6 - 8 - . . | 6 - - - 4 - . . 1 - 2 - 4 - . .`;

const music = song({
  bpm: 112,
  steps: 16,
  bar: 16,
  swing: 0.2,
  root: 'G4',
  mode: 'mixolydian',
  chords: '0 0 3 0 4 3 0 4 | 0 0 3 3 3 0 4 0 | 5 5 3 3 1 1 4 4',
  parts: [
    {
      tune: VIBES,
      in: [TALKS, WRITING, STUDIO, HOME],
      loud: level(0, 0, 1, 0.8, 0.9, 0.9, 0),
      pan: 0.25,
      loose: 0.008,
      play: (band, when, n) => {
        band.keys(when, { hz: n.hz, len: 0.5 + n.len, gain: 0.15 * n.loud, bite: 1.1, ratio: 4 });
        band.keys(when, { hz: n.hz * 2, len: 0.35, gain: 0.03 * n.loud, bite: 0.5 });
      },
    },
    {
      bass: 'X - . . 4 - . . X . 5 - 4 - . . | X - . . 2 - . . 4 - . 2 1 - . .',
      root: 'G2',
      loud: level(0.85, 0.7, 1, 0.9, 1, 0.8, 1),
      loose: 0.006,
      play: (band, when, n) => {
        band.pluck(when, { hz: n.hz, len: 0.9, gain: 0.36 * n.loud, bright: 0.28 });
        band.bass(when, { hz: n.hz, len: n.len * 0.9, gain: 0.16 * n.loud, cut: 340 });
      },
    },
    // the organ only ever says yes
    {
      hold: '. . . x - . . . . . x - . . . . | . . . x - . . . . . . . x - x -',
      near: 'D4',
      size: 4,
      in: [NAME, TALKS, STUDIO, PLAY],
      loud: level(0.7, 0, 0.8, 0, 1, 0, 0.9),
      pan: -0.35,
      play: (band, when, n) =>
        n.notes.forEach((h) =>
          band.pad(when, {
            hz: h,
            len: n.len * 0.8,
            gain: 0.034 * n.loud,
            attack: 0.008,
            release: 0.05,
            cut: 2200,
            open: 1.2,
            spread: 3,
          }),
        ),
    },
    {
      hits: 'x . o . X . o x x . o . X . o . | x . o . X . o x x . o x X . x o',
      in: [NAME, TALKS, WRITING, STUDIO, HOME, PLAY],
      loud: level(0.7, 0, 0.8, 0.7, 1, 0.5, 1),
      pan: 0.3,
      play: (band, when, n) =>
        band.brush(when, { gain: 0.09 * n.loud, len: n.loud > 0.9 ? 0.16 : 0.07, hz: 4200 }),
    },
    {
      hits: 'X . . . . . o . X . . x . . . . | X . . . . . o . X . x . . . . .',
      in: [TALKS, STUDIO, PLAY],
      loud: level(0, 0, 0.7, 0, 0.9, 0, 1),
      play: (band, when, n) => band.kick(when, { gain: 0.34 * n.loud, len: 0.2, hz: 52 }),
    },
    {
      hits: '. . . . X . . . . . . . X . . o',
      in: [STUDIO, PLAY],
      play: (band, when, n) => band.snare(when, { gain: 0.11 * n.loud, len: 0.1, hz: 210 }),
    },
    // while somebody looks for the lamp, the clockwork is all there is
    {
      hits: 'x . . . o . . . x . . . o . . .',
      in: [JOB],
      pan: 0.2,
      play: (band, when, n) => band.tap(when, { what: 'metal', gain: 0.05 * n.loud, size: 0.5 }),
    },
    {
      hand: '. . 0 . . . 2 . . . 1 . . . 3 .',
      near: 'G4',
      size: 4,
      in: [JOB],
      pan: -0.2,
      play: (band, when, n) =>
        band.keys(when, { hz: n.hz, len: 0.7, gain: 0.07 * n.loud, bite: 0.8, ratio: 4 }),
    },
  ],
});

// three bars of steel with a hammer each. What they play is always a note of the chord that the band is on, so every ball plays along
const ORDER = [0, 2, 1, 3, 2, 4, 3, 5, 4, 2, 3, 1];
let turn = 0;
const note = (band, up = 0) => {
  const chord = music.chordAt(band.owner.step ?? 0);
  const k = ORDER[turn++ % ORDER.length];
  return 440 * 2 ** ((chord[k % 4] + 12 * Math.floor(k / 4) + 12 * up - 69) / 12);
};
const bar = (band, when, f, gain) => {
  band.struck(when, { hz: f, kind: 'bell', len: 1.5, gain: gain * 0.6 });
  band.keys(when, { hz: f, len: 1.1, gain: gain * 0.5, bite: 1.4, ratio: 3 });
  band.tap(when, { what: 'metal', gain: gain * 0.2, size: 0.6 });
};
// a coil that throws an iron bar: a knock in the wood, and a click
const coil = (band, when, gain, size = 1.6) => {
  band.tap(when, { what: 'wood', gain, size, hard: 0.9 });
  band.tap(when + 0.012, { what: 'metal', gain: gain * 0.22, size: 1.1, hard: 1 });
  band.boom(when, { gain: gain * 0.32, len: 0.12, hz: 78 });
};

export const plan = {
  room: { size: 0.9, wet: 0.16, dull: 0.62 },
  bright: 4,
  places: { hum: { what: 'room', gain: 0.03 } },
  music,
  moved: (places, mood, when) => places.hum.level(mood === PLAY ? 1.4 : 1, when, 1),
  effects: {
    pop: (band, when, o) => {
      coil(band, when, 0.34 * o.gain);
      bar(band, when + 0.02, note(band), 0.2 * o.gain);
    },
    sling: (band, when, o) => {
      coil(band, when, 0.3 * o.gain, 1.2);
      bar(band, when + 0.02, note(band, -1), 0.1 * o.gain);
    },
    chime: (band, when, o) => bar(band, when, note(band, o.up ?? 0), 0.22 * o.gain),
    bat: (band, when, o) => coil(band, when, 0.26 * o.gain, 1.9),
    fall: (band, when, o) => {
      band.tap(when, { what: 'plastic', gain: 0.3 * o.gain, size: 1.3, hard: 1 });
      band.tap(when + 0.05, { what: 'wood', gain: 0.2 * o.gain, size: 1.1 });
      bar(band, when + 0.03, note(band), 0.16 * o.gain);
    },
    // the bank comes up again, all five at once
    bank: (band, when, o) => {
      coil(band, when, 0.4 * o.gain, 2.2);
      [0, 1, 2, 3].forEach((i) => bar(band, when + 0.1 + i * 0.08, note(band, 1), 0.13 * o.gain));
    },
    wood: (band, when, o) => band.tap(when, { what: 'wood', gain: 0.3 * o.gain, size: 0.9, hard: 0.7 }),
    steel: (band, when, o) => band.tap(when, { what: 'metal', gain: 0.12 * o.gain, size: 1.2, hard: 0.6 }),
    rubber: (band, when, o) => band.tap(when, { what: 'skin', gain: 0.2 * o.gain, size: 0.8, hard: 0.4 }),
    click: (band, when, o) => band.tap(when, { what: 'metal', gain: 0.1 * o.gain, size: 0.45, hard: 1 }),
    // steel on varnished wood
    roll: (band, when, o) =>
      band.whoosh(when, { len: 0.34, gain: 0.09 * o.gain, from: 160 * o.pitch, to: 150 * o.pitch, q: 0.9 }),
    wire: (band, when, o) => {
      band.whoosh(when, { len: 1.3, gain: 0.08 * o.gain, from: 900, to: 1700, q: 5 });
      for (let i = 0; i < 7; i++)
        band.tap(when + i * 0.17, { what: 'metal', gain: 0.045 * o.gain, size: 0.7 });
    },
    ramp: (band, when, o) => {
      band.whoosh(when, { len: 0.5, gain: 0.16 * o.gain, from: 220, to: 900, q: 1.4 });
      bar(band, when + 0.42, note(band, 1), 0.2 * o.gain);
    },
    magnet: (band, when, o) => {
      band.tap(when, { what: 'metal', gain: 0.2 * o.gain, size: 1.6, hard: 0.7 });
      band.bass(when, { hz: 98, len: 0.35, gain: 0.08 * o.gain, cut: 500, shape: 'sawtooth' });
    },
    launch: (band, when, o) => {
      band.tap(when, { what: 'metal', gain: 0.24 * o.gain, size: 1.9, hard: 1 });
      band.whoosh(when, { len: 0.9, gain: 0.14 * o.gain, from: 200, to: 700, q: 1 });
    },
    sign: (band, when, o) => coil(band, when, 0.13 * o.gain, 1.3),
    drain: (band, when, o) => {
      band.tap(when, { what: 'wood', gain: 0.3 * o.gain, size: 2.4 });
      band.tap(when + 0.16, { what: 'metal', gain: 0.16 * o.gain, size: 1.8 });
    },
    found: (band, when, o) =>
      [0, 1, 2].forEach((i) => bar(band, when + i * 0.1, hz(['G5', 'B5', 'D6'][i]), 0.18 * o.gain)),
    spin: (band, when, o) => {
      for (let i = 0, t = 0; i < 12; i++, t += 0.04 + i * 0.006)
        band.tap(when + t, { what: 'metal', gain: 0.07 * o.gain * (1 - i / 14), size: 0.5, hard: 1 });
    },
    // the wooden hammer in the back box: loud on purpose
    knocker: (band, when, o) => {
      band.tap(when, { what: 'wood', gain: 0.8 * o.gain, size: 2.6, hard: 1 });
      band.boom(when, { gain: 0.3 * o.gain, len: 0.16, hz: 90 });
    },
    beep: (band, when, o) =>
      ['B5', 'G6'].forEach((n, i) =>
        band.chip(when + i * 0.09, { hz: hz(n), len: 0.08, gain: 0.09 * o.gain, duty: 0.5, slide: 1.03 }),
      ),
    bark: (band, when, o) =>
      [0, 0.15].forEach((d, i) =>
        band.blown(when + d, {
          hz: 300 + i * 45,
          from: 480,
          len: 0.07,
          gain: 0.28 * o.gain,
          shape: 'square',
          cut: 1500,
          breath: 0.25,
          vibrato: 0,
        }),
      ),
    peep: (band, when, o) =>
      band.blown(when, { hz: 1050, from: 760, len: 0.12, gain: 0.16 * o.gain, breath: 0.2, vibrato: 0 }),
    thud: (band, when, o) => {
      coil(band, when, 0.5 * o.gain, 2.4);
      band.boom(when, { gain: 0.4 * o.gain, len: 0.4, hz: 58 });
    },
    // the third hit
    bang: (band, when, o) => {
      band.duck(when, 0.15, 1.1);
      band.boom(when, { gain: 0.85 * o.gain, len: 1.3, hz: 44 });
      band.tap(when, { what: 'stone', gain: 0.5 * o.gain, size: 2, hard: 1 });
      band.whoosh(when, { len: 0.8, gain: 0.3 * o.gain, from: 1800, to: 260, q: 0.7 });
      ['G4', 'B4', 'D5', 'F5', 'G5', 'B5', 'D6'].forEach((n, i) =>
        bar(band, when + 0.5 + i * 0.08, hz(n), 0.15 * o.gain),
      );
    },
    tilt: (band, when, o) => {
      band.tap(when, { what: 'metal', gain: 0.3 * o.gain, size: 2.4, hard: 1 });
      band.bass(when, { hz: 82, len: 0.9, gain: 0.3 * o.gain, cut: 420, shape: 'sawtooth' });
    },
  },
};
