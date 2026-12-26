/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// What the hall sounds like: a slow bossa from speakers in the ceiling, the belt humming under it, and a machine that says yes in two notes.
import { song } from './sound/score.js';
import { hz } from './sound/theory.js';

const [NAME, WORK, TALKS, STUDIO, WRITING, END] = [0, 1, 2, 3, 4, 5]; // the stops
const CHIME = [
  [1, 1, 1],
  [2, 0.18, 0.7],
  [3.01, 0.1, 0.35],
]; // a round, soft bell: pitch, loudness, how long
const two = (band, when, a, b, gain) =>
  [a, b].forEach((n, i) => band.struck(when + i * 0.16, { hz: hz(n), kind: CHIME, len: 1.1, gain }));

export const plan = {
  room: { size: 2.6, wet: 0.36, dull: 0.6 },
  bright: 3,
  places: {
    belt: { what: { kind: 'brown', type: 'bandpass', hz: 130, q: 1.6, sway: [0.8, 14] }, gain: 0.11 },
    hall: { what: 'room', gain: 0.05 },
  },
  music: song({
    bpm: 122,
    steps: 8,
    bar: 8,
    root: 'C4',
    mode: 'major',
    chords: '0 0 1 1 | 1 4 0 0 | 2 5 1 4 | 3 3- 2 5+ | 1 4 0 4',
    parts: [
      // a flute that is in no hurry, and sits out every third time round
      {
        tune: `. . 4 - 6 - 5 4 | - - 2 - - - . . | . . 3 - 5 - 4 3 | - - 1 - - - . . |
               . 1 3 5 7 - 6 - | 5 - - 3 - - . . | 4 - - - - - - - | . . . . 4 - 5 - |
               6 - - 8 - - 6 - | 5 - - - 4# - 4 - | 3 - - 5 - - 7 - | 6 - 5 - 3 - . . |
               7 - - - 5 - 3 - | 5b - - - - - 3 - | 4 - - 6 - - 8 - | 7# - - - - - . . |
               8 - - 7 5 - 3 - | 4 - - 3 1 - -1 - | 0 - - - - - - - | . . . . . . . .`,
        root: 'C5',
        round: (r) => r % 3 !== 2,
        loose: 0.025,
        play: (band, when, n) => band.flute(when, { hz: n.hz, len: n.len * 0.94, gain: 0.13 * n.loud }),
      },
      // the guitar: two soft hands of the chord against a steady thumb
      {
        hold: 'x - . x - . x - | . x - . x - - .',
        size: 4,
        near: 'G3',
        loose: 0.012,
        pan: -0.3,
        play: (band, when, n) =>
          n.notes.forEach((h, i) =>
            band.pluck(when + i * 0.007, { hz: h, len: 0.9, gain: 0.12, bright: 0.28 }),
          ),
      },
      {
        bass: 'x - - 4 4 - - x',
        root: 'C2',
        play: (band, when, n) => band.bass(when, { hz: n.hz, len: n.len * 0.8, gain: 0.3 }),
      },
      // an electric piano answers at the end of a line
      {
        hand: '. . . . . . . . . . . . 3 . 2 1 | . . . . . . . . . . . . . . . .',
        size: 4,
        near: 'E5',
        pan: 0.4,
        in: [WORK, TALKS, WRITING, END],
        loose: 0.02,
        play: (band, when, n) => band.keys(when, { hz: n.hz, len: 1.3, gain: 0.09, bite: 0.8 }),
      },
      {
        hits: 'x o x o x o x o',
        play: (band, when, n) => band.brush(when, { gain: 0.045 * n.loud, len: 0.12 }),
      },
      {
        hits: 'x . . x . . x . | . . x . . x . .',
        in: [NAME, WORK, TALKS, STUDIO, END],
        pan: 0.25,
        play: (band, when, n) => band.tap(when, { what: 'wood', size: 0.55, gain: 0.1 * n.loud, hard: 0.5 }),
      },
    ],
  }),
  moved: (places, stop, when) => {
    places.belt.level([0.7, 0.6, 1.2, 0.8, 0.6, 0.15][stop], when, 1.5);
    places.hall.level(stop === END ? 1.6 : 1, when, 1.5);
  },
  effects: {
    belt: (band, when, o) => {
      band.whoosh(when, { len: 0.9, gain: 0.16 * o.gain, from: 130, to: 320, q: 1.4 });
      for (let i = 0; i < 5; i++)
        band.tap(when + 0.08 + i * 0.11, { what: 'metal', size: 2.6, gain: 0.05 * o.gain, hard: 0.2 });
    },
    touch: (band, when, o) => {
      const metal = [
          'compasses',
          'clock',
          'fork',
          'spoon',
          'keys',
          'coin',
          'clip',
          'torch',
          'tripod',
          'musicbox',
        ].includes(o.what),
        soft = ['shirt', 'trousers', 'socks', 'belt', 'shoe', 'umbrella'].includes(o.what);
      band.tap(when, {
        what: metal ? 'metal' : soft ? 'cloth' : 'plastic',
        size: 0.8 + band.dice() * 0.5,
        gain: 0.26 * o.gain,
      });
      two(band, when + 0.04, 'G5', 'E5', 0.07 * o.gain);
      if (o.what === 'duck')
        band.blown(when, {
          hz: 780,
          from: 520,
          len: 0.16,
          gain: 0.22 * o.gain,
          breath: 0.3,
          cut: 3200,
          vibrato: 0,
        });
      if (o.what === 'musicbox')
        ['E6', 'C6', 'D6', 'G5', 'G5', 'D6', 'E6', 'C6'].forEach((n, i) =>
          band.struck(when + 0.1 + i * 0.2, { hz: hz(n), kind: CHIME, len: 0.7, gain: 0.07 * o.gain }),
        );
    },
    knock: (band, when, o) => band.tap(when, { what: 'plastic', size: 2.1, gain: 0.32 * o.gain, hard: 0.4 }),
    turn: (band, when, o) => band.whoosh(when, { len: 0.26, gain: 0.24 * o.gain, from: 420, to: 260, q: 1 }),
    layer: (band, when, o) =>
      two(
        band,
        when,
        { 0: 'C5', 1: 'E5', 2: 'G5' }[o.which] ?? 'C5',
        { 0: 'E5', 1: 'G5', 2: 'C6' }[o.which] ?? 'G5',
        0.12 * o.gain,
      ),
    spin: (band, when, o) => {
      band.whoosh(when, { len: 0.8, gain: 0.16 * o.gain, from: 300, to: 900, q: 0.9 });
      [0, 0.12, 0.26, 0.44].forEach((d) =>
        band.tap(when + d, { what: 'plastic', size: 1.3, gain: 0.1 * o.gain, hard: 0.6 }),
      );
    },
    page: (band, when, o) => {
      band.tap(when, { what: 'paper', size: 1.2, gain: 0.2 * o.gain, hard: 0.4 });
      band.whoosh(when + 0.05, { len: 0.3, gain: 0.05 * o.gain, from: 1800, to: 3600, q: 0.7 });
    },
    moth: (band, when, o) => {
      for (let i = 0; i < 9; i++)
        band.tap(when + 0.1 + i * 0.055, { what: 'paper', size: 0.4, gain: 0.07 * o.gain, hard: 0.2 });
      two(band, when, 'C5', 'G5', 0.14 * o.gain);
    },
    letter: (band, when, o) => {
      band.tap(when, { what: 'wood', size: 1.1, gain: 0.3 * o.gain, hard: 0.6 });
      band.struck(when, {
        hz: hz('C5') * 2 ** ([0, 4, 7, 9, 12, 16][(o.step ?? 0) % 6] / 12),
        kind: CHIME,
        len: 0.9,
        gain: 0.16 * o.gain,
      });
    },
    fuse: (band, when, o) =>
      band.whoosh(when, { len: 1.5, gain: 0.13 * o.gain, from: 5200, to: 7800, q: 0.7 }),
    bang: (band, when, o) => {
      band.duck(when, 0.3, 1.2);
      band.boom(when, { gain: 0.6 * o.gain, len: 0.9, hz: 52 });
      ['C5', 'E5', 'G5', 'C6', 'E6', 'G6'].forEach((n, i) =>
        band.struck(when + 0.05 + i * 0.07, { hz: hz(n), kind: CHIME, len: 1.2, gain: 0.13 * o.gain }),
      );
      for (let i = 0; i < 14; i++)
        band.tap(when + 0.3 + band.dice() * 1.4, {
          what: 'paper',
          size: 0.5,
          gain: 0.05 * o.gain,
          hard: 0.3,
        });
    },
    hello: (band, when, o) =>
      [
        ['G4', 0],
        ['C5', 0.12],
        ['E5', 0.24],
      ].forEach(([n, d]) =>
        band.keys(when + d, { hz: hz(n), len: 0.35, gain: 0.2 * o.gain, bite: 2.4, ratio: 2 }),
      ),
    bark: (band, when, o) => {
      [0, 0.17].forEach((d) =>
        band.blown(when + d, {
          hz: 330,
          from: 520,
          len: 0.06,
          gain: 0.28 * o.gain,
          breath: 0.5,
          cut: 1500,
          vibrato: 0,
        }),
      );
      // and everything he has eaten rattles
      band.blown(when + 0.32, {
        hz: 820,
        from: 560,
        len: 0.12,
        gain: 0.12 * o.gain,
        breath: 0.3,
        cut: 3000,
        vibrato: 0,
      });
      [0.34, 0.42, 0.55].forEach((d) =>
        band.tap(when + d, { what: 'metal', size: 0.6, gain: 0.09 * o.gain, hard: 0.6 }),
      );
    },
  },
};
