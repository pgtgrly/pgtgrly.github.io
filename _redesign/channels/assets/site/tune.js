/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// One late-night tune for the whole evening, played by whoever is on: a lounge trio, a toy band for the puppets, something slow under the sea.
import { song } from './sound/score.js';
import { hz } from './sound/theory.js';

const NAME = 0,
  PUPPETS = 2,
  SEA = 3,
  SNOW = 6;
const LOUNGE = [NAME, 1, 4, 5, 7];

// thirty-two bars: a theme, the same again higher up, a middle, and a way home
const TUNE = `4 - - 5 4 - 2 - 0 - - - . . 2 4 | 5 - - 4 5 - 7 - 4 - 2 - . . . . |
              3 - - 4 5 - 3 - 1 - - - . . 3 5 | 4 - - 3 1 - 3 - 4 - - - - - . . |
              6 - - 7 6 - 4 - 2 - - - . . 4 6 | 7 - - 6 5 - 4 - 2 - 5 - . . . . |
              5 - - 7 5 - 3 - 1 - - - 3 - - - | 4 - - 3 1 - -1 - 1 - - - . . . . |
              7 - - 6 4 - 2 - 4 - - - . . 4 6 | 7 - - 5 4 - 5 - 2 - - - . . 2 4 |
              5 - 3 - 1 - 3 - 5 - - - . . 7 5 | 6 - - 4 3 - 1 - 4 - - - . . . . |
              4 - - 6 8 - 6 - 4 - - - . . 4 6 | 7 - 5 - 4 - 2 - 5 - - - . . 5 7 |
              8 - - 7 5 - 3 - 5 - 3 - 1 - 3 - | 2 - - - 0 - 2 - 0 - - - - - . . |
              5 - - - 7 - 5 - 3 - - - . . 3 5 | 6 - - - 8 - 6 - 4 - - - . . 4 6 |
              8 - - 6 4 - 6 - 8 - - - 6 - 4 - | 5 - - - 7 - 4 - 5 - - - . . . . |
              7 - 5 - 3 - 5 - 1 - - - . . 1 3 | 4 - 3 - 1 - 3 - 6 - - - . . 6 4 |
              2 - - - 4 - 2 - 0 - - - . . 2 0 | 4 - - - - - 2 - 4 - - - . . . . |
              7 - - - 5 - 3 - 5 - - - . . 5 7 | 8 - - - 6 - 4 - 6 - - - . . 6 8 |
              6 - 4 - 2 - 4 - 6 - - - 8 - 6 - | 9 - - - 7 - 5 - 7 - - - . . . . |
              5 - - 7 8 - 7 - 5 - 3 - 1 - - - | 3 - - - 5 - 3 - 1 - - - . . . . |
              1 - 3 - 4 - 3 - 1 - -1 - 1 - - - | 4 - - - - - - - . . . . . . . .`;

export const plan = {
  room: { size: 0.9, wet: 0.14, dull: 0.7 },
  bright: 4,
  places: {
    snow: { what: { kind: 'white', type: 'bandpass', hz: 2600, q: 0.3, sway: [0.3, 500] }, gain: 0.05 },
    street: { what: 'rain', gain: 0.018 },
    sea: { what: 'underwater', gain: 0.12 },
  },
  moved(places, stop, when) {
    places.snow.level(stop === SNOW ? 1 : 0, when, 0.15);
    places.street.level(stop === SNOW ? 0.4 : 1, when, 1);
    places.sea.level(stop === SEA ? 1 : 0, when, 0.6);
  },
  music: song({
    bpm: 96,
    steps: 16,
    bar: 16,
    swing: 0.12,
    root: 'F4',
    mode: 'major',
    chords: '0 5 1 4 | 2 5 1 4 | 0 5 1 4 | 2 5 1 0 | 3 4 2 5 | 1 4 0 0 | 3 4 2 5 | 1 1 4 4',
    parts: [
      {
        tune: TUNE,
        in: LOUNGE,
        play: (band, when, n) =>
          band.struck(when, { hz: n.hz, kind: 'marimba', len: 1.5, gain: 0.3 * n.loud, attack: 0.004 }),
      },
      {
        hold: 'x - - - . . x - - - - . . . x -',
        size: 4,
        near: 'C4',
        in: LOUNGE,
        play: (band, when, n) =>
          n.notes.forEach((f) => band.keys(when, { hz: f, len: 0.9, gain: 0.07 * n.loud, bite: 1.2 })),
      },
      {
        hand: '0 . 1 . 2 . 3 . 2 . 1 . 2 . . .',
        size: 4,
        near: 'F5',
        in: [PUPPETS],
        play: (band, when, n) =>
          band.struck(when, { hz: n.hz, kind: 'musicbox', len: 0.7, gain: 0.26 * n.loud }),
      },
      {
        hits: '. . . . x . . . . . . . x . o .',
        in: [PUPPETS],
        play: (band, when, n) => band.tap(when, { what: 'wood', size: 0.8, gain: 0.26 * n.loud, hard: 0.7 }),
      },
      {
        hand: '. . . . 1 . . . . . . . 2 . . .',
        size: 3,
        near: 'A3',
        in: [PUPPETS],
        play: (band, when, n) => band.pluck(when, { hz: n.hz, len: 0.35, gain: 0.3, bright: 0.7 }),
      },
      {
        bass: 'x - - . . . 4 - x - - . . . 4 -',
        in: [NAME, 1, PUPPETS, 4, 5, 7],
        play: (band, when, n) => band.bass(when, { hz: n.hz, len: 0.42, gain: 0.32 }),
      },
      {
        hits: '. . o . x . o . . . o . x . o o',
        in: [NAME, 1, 4, 5, 7],
        play: (band, when, n) => band.brush(when, { gain: 0.09 * n.loud, len: 0.16, hz: 3400 }),
      },
      {
        hold: 'x - - - - - - - - - - - - - - -',
        size: 4,
        near: 'F3',
        in: [SEA],
        play: (band, when, n) =>
          n.notes.forEach((f, i) =>
            band
              .pan(i / 1.5 - 1)
              .pad(when, { hz: f, len: 2.4, gain: 0.055, shape: 'triangle', attack: 0.7, release: 1.4 }),
          ),
      },
    ],
  }),
  effects: {
    // a heavy switch, and a breath of nothing between two stations
    channel(band, when, o) {
      band.tap(when, { what: 'metal', size: 2.2, gain: 0.3 * o.gain, hard: 0.5 });
      band.tap(when + 0.03, { what: 'wood', size: 1.6, gain: 0.3 * o.gain, hard: 0.6 });
      band.whoosh(when + 0.03, { len: 0.34, gain: 0.2 * o.gain, from: 5200, to: 2600, q: 0.4 });
    },
    // a flat hand on the cabinet
    thump(band, when, o) {
      band.boom(when, { gain: 0.5 * o.gain, len: 0.35, hz: 72 });
      band.tap(when, { what: 'wood', size: 3, gain: 0.5 * o.gain, hard: 0.3 });
      band.tap(when + 0.07, { what: 'metal', size: 1.4, gain: 0.1 * o.gain, hard: 0.9 });
    },
    degauss(band, when, o) {
      band.pad(when, {
        hz: 58,
        len: 0.5,
        gain: 0.34 * o.gain,
        shape: 'sawtooth',
        attack: 0.01,
        release: 0.6,
      });
      band.tap(when + 0.04, { what: 'metal', size: 3, gain: 0.3 * o.gain, hard: 0.4 });
    },
    lamp(band, when, o) {
      band.tap(when, { what: 'metal', size: 0.7, gain: 0.2 * o.gain, hard: 1 });
      band.tap(when + 0.05, { what: 'wood', size: 0.6, gain: 0.14 * o.gain, hard: 1 });
    },
    // one programme pushes the other out: a run up the glockenspiel
    wipe(band, when, o) {
      band.whoosh(when, { len: 0.9, gain: 0.12 * o.gain, from: 500, to: 3000, q: 0.8 });
      ['F5', 'G5', 'A5', 'C6', 'D6', 'F6'].forEach((n, i) =>
        band.struck(when + i * 0.075, { hz: hz(n), kind: 'musicbox', len: 0.7, gain: 0.17 * o.gain }),
      );
    },
    // a wooden block comes down on the desk
    block: (band, when, o) => band.tap(when, { what: 'wood', size: 1.2, gain: 0.42 * o.gain, hard: 0.6 }),
    fuse: (band, when, o) =>
      band.whoosh(when, { len: o.long || 3, gain: 0.24 * o.gain, from: 4800, to: 7000, q: 0.8 }),
    count: (band, when, o) =>
      band.chip(when, { hz: hz('F5') * o.pitch, len: 0.07, gain: 0.1 * o.gain, duty: 0.5 }),
    bang(band, when, o) {
      band.duck(when, 0.08, 3);
      band.boom(when, { gain: 0.95 * o.gain, len: 1.5, hz: 44 });
      band.tap(when, { what: 'cloth', size: 3, gain: 0.5 * o.gain });
      // paper, blocks and one bell come down again
      [0.24, 0.35, 0.52, 0.78].forEach((d, i) =>
        band
          .pan((i % 2) - 0.5)
          .tap(when + d, { what: 'wood', size: 1 + i * 0.3, gain: 0.22 * o.gain, hard: 0.6 }),
      );
      band.struck(when + 1, { hz: hz('C6'), kind: 'glass', len: 1, gain: 0.12 * o.gain });
    },
    // the tape loses its speed
    slip: (band, when, o) =>
      band.blown(when, {
        ...{ hz: hz('F3') * o.pitch, from: hz('C4'), len: 1, gain: 0.15 * o.gain },
        ...{ shape: 'triangle', breath: 0.6, vibrato: 60 },
      }),
    // three polite notes while you wait
    standby: (band, when, o) =>
      ['C5', 'A4', 'F4'].forEach((n, i) =>
        band.struck(when + i * 0.24, { hz: hz(n), kind: 'marimba', len: 1.2, gain: 0.34 * o.gain }),
      ),
    whole: (band, when, o) =>
      ['F5', 'A5', 'C6', 'F6'].forEach((n, i) =>
        band.struck(when + i * 0.08, { hz: hz(n), kind: 'musicbox', len: 1.1, gain: 0.26 * o.gain }),
      ),
    // Botch talks through felt
    hello: (band, when, o) =>
      [
        [0, 'C4', 'F4'],
        [0.17, 'F4', 'A4'],
        [0.32, 'A4', 'F4'],
      ].forEach(([d, a, b]) =>
        band.blown(when + d, {
          ...{ hz: hz(b), from: hz(a), len: 0.14, gain: 0.36 * o.gain },
          ...{ shape: 'square', breath: 0.25, vibrato: 0 },
        }),
      ),
    // Fetch is a sock with somebody's voice in it
    bark: (band, when, o) => {
      for (let i = 0; i < (o.times || 2); i++) {
        band.blown(when + i * 0.26, {
          ...{ hz: 300, from: 520, len: 0.09, gain: 0.5 * o.gain },
          ...{ shape: 'sawtooth', breath: 0.6, vibrato: 0 },
        });
        band.tap(when + i * 0.26, { what: 'cloth', size: 1, gain: 0.3 * o.gain, hard: 0.8 });
      }
    },
    // the real one, stroked: two small falling notes and a tail against the cabinet
    sigh(band, when, o) {
      band.blown(when, {
        ...{ hz: hz('F4'), from: hz('C5'), len: 0.5, gain: 0.2 * o.gain },
        ...{ shape: 'triangle', breath: 0.4, vibrato: 20 },
      });
      for (let i = 0; i < 5; i++)
        band.tap(when + 0.3 + i * 0.17, { what: 'wood', size: 1.9, gain: 0.16 * o.gain, hard: 0.35 });
    },
    whale: (band, when, o) =>
      [
        [0, 'A3', 'F3', 1.2],
        [1.1, 'F3', 'C4', 1.5],
      ].forEach(([d, a, b, len]) =>
        band.blown(when + d, {
          ...{ hz: hz(b), from: hz(a), len, gain: 0.32 * o.gain },
          ...{ shape: 'triangle', breath: 0.15, vibrato: 30 },
        }),
      ),
    // the clock on the last card
    chime: (band, when, o) =>
      ['F5', 'C5'].forEach((n, i) =>
        band.struck(when + i * 0.5, { hz: hz(n), kind: 'bell', len: 2, gain: 0.3 * o.gain }),
      ),
  },
};
