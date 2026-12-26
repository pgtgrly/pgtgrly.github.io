/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Five beats to a bar, because a marble never arrives when you expect. Everything here is something a marble could hit.
import { song } from './sound/score.js';
import { hz } from './sound/theory.js';

export const plan = {
  room: { size: 0.7, wet: 0.1, dull: 0.4 },
  music: song({
    bpm: 152,
    steps: 8,
    bar: 10,
    root: 'F4',
    mode: 'major',
    chords: '0 5 3 4 | 0 2 5 4 | 3 4 5 5 | 1 4 0 0',
    parts: [
      {
        tune: `4 . 4 5 . 4 . 2 . . | 5 . 4 2 . 0 . 2 . . | 3 . 5 7 . 5 . 3 . . | 4 - . 1 . 3 . 4 . . |
               4 . 4 5 . 7 . 9 . . | 8 . 6 4 . 2 . 4 . . | 5 . 7 5 . 4 . 2 . . | 1 - . 4 . 3 . 1 . . |
               5 . 7 9 . 7 . 5 . . | 6 . 8 6 . 4 . 6 . . | 7 . 9 7 . 5 . 7 . . | 9 - . 7 . 5 . 4 . . |
               3 . 1 3 . 5 . 8 . . | 6 . 4 3 . 1 . -1 . . | 0 . 2 4 . 7 . 4 . . | 7 - - - . . . . . .`,
        round: (r) => r % 3 !== 1,
        play: (band, when, n) =>
          band.struck(when, { hz: n.hz, kind: 'marimba', len: 0.9, gain: 0.4 * n.loud }),
      },
      {
        hand: '. . 0 . 1 . . 2 . 1',
        near: 'A4',
        pan: 0.45,
        play: (band, when, n) => band.struck(when, { hz: n.hz * 2, kind: 'glass', len: 0.5, gain: 0.08 }),
      },
      {
        bass: 'x - . x . . 4 - . 2',
        play: (band, when, n) => band.bass(when, { hz: n.hz, len: 0.26, gain: 0.42 }),
      },
      { hits: 'X . . . . . X . . .', play: (band, when) => band.kick(when, { gain: 0.42, len: 0.2 }) },
      {
        hits: '. . . X . . . . X .',
        in: [1, 2, 3, 4, 5],
        play: (band, when) => band.tap(when, { what: 'metal', size: 1.8, gain: 0.12 }),
      },
      {
        hits: 'o . x o . x o . x o',
        pan: -0.4,
        play: (band, when, n) => band.tap(when, { what: 'wood', size: 0.6, gain: 0.16 * n.loud }),
      },
    ],
  }),
  effects: {
    /* the machine */
    bell: (band, when, o) => band.struck(when, { hz: o.hz, kind: 'bell', len: 1.5, gain: 0.13 * o.gain }),
    beam: (band, when, o) => band.struck(when, { hz: o.hz, kind: 'marimba', len: 0.4, gain: 0.3 * o.gain }),
    cup: (band, when, o) => band.tap(when, { what: 'metal', size: 1.3, gain: 0.12 * o.gain, hard: 0.3 }),
    gate: (band, when, o) => {
      band.tap(when, { what: 'metal', size: 2.2 / o.pitch, gain: 0.4 * o.gain });
      band.tap(when + 0.05, { what: 'wood', size: 1.4, gain: 0.3 * o.gain });
    },
    /* glass */
    click: (band, when, o) => band.tap(when, { what: 'glass', size: 0.7, gain: 0.2 * o.gain }),
    dimple: (band, when, o) => band.tap(when, { what: 'glass', size: 0.45, gain: 0.13 * o.gain, hard: 0.3 }),
    spill: (band, when, o) =>
      [0, 0.05, 0.12, 0.17].forEach((d, i) =>
        band.tap(when + d, { what: 'glass', size: 0.6 + i * 0.12, gain: 0.16 * o.gain }),
      ),
    board: (band, when, o) =>
      ['C5', 'F5'].forEach((n, i) =>
        band.struck(when + i * 0.09, { hz: hz(n), kind: 'glass', len: 0.5, gain: 0.2 * o.gain }),
      ),
    /* the studio */
    tile: (band, when, o) => band.tap(when, { what: 'wood', size: 1.1 / o.pitch, gain: 0.34 * o.gain }),
    plate: (band, when, o) => {
      band.tap(when, { what: 'metal', size: 2.6, gain: 0.16 * o.gain, hard: 0.2 });
      band.tap(when + 0.36, { what: 'metal', size: 3, gain: 0.24 * o.gain, hard: 0.3 });
    },
    drop: (band, when, o) => {
      band.tap(when, { what: 'metal', size: 3.2, gain: 0.45 * o.gain });
      band.tap(when, { what: 'wood', size: 2.4, gain: 0.35 * o.gain });
    },
    fuse: (band, when, o) => band.whoosh(when, { len: 6, gain: 0.05 * o.gain, from: 2600, to: 4200, q: 2 }),
    bang: (band, when, o) => {
      band.duck(when, 0.25, 0.9);
      band.boom(when, { gain: 0.8 * o.gain, len: 1.1, hz: 46 });
      band.snare(when, { gain: 0.3 * o.gain, len: 0.3, hz: 120, cut: 900 });
      for (let i = 0; i < 9; i++)
        band.tap(when + 0.25 + i * 0.07 + Math.random() * 0.05, {
          what: 'glass',
          size: 0.6 + Math.random() * 0.4,
          gain: 0.14 * o.gain,
        });
    },
    /* Botch is brass and boxwood, and rattles. Fetch squeaks */
    hello: (band, when, o) =>
      [0, 0.08, 0.16].forEach((d, i) =>
        band.struck(when + d, {
          hz: hz(['F5', 'A5', 'C6'][i]),
          kind: 'marimba',
          len: 0.4,
          gain: 0.4 * o.gain,
        }),
      ),
    bark: (band, when, o) =>
      [0, 0.14].forEach((d) => {
        band.tap(when + d, { what: 'metal', size: 2.6, gain: 0.26 * o.gain });
        band.chip(when + d, { hz: 470, slide: 1.7, len: 0.07, duty: 0.3, gain: 0.07 * o.gain });
      }),
    hat: (band, when, o) =>
      [0, 0.13, 0.24, 0.33, 0.4].forEach((d, i) =>
        band.tap(when + d, { what: 'metal', size: 1.7 - i * 0.12, gain: 0.13 * o.gain, hard: 0.3 }),
      ),
    chute: (band, when, o) =>
      band.tap(when, { what: 'metal', size: 1.9 / o.pitch, gain: 0.17 * o.gain, hard: 0.3 }),
    tock: (band, when, o) => band.tap(when, { what: 'wood', size: 0.9, gain: 0.2 * o.gain }),
    snap: (band, when, o) => band.tap(when, { what: 'wood', size: 0.55, gain: 0.26 * o.gain, hard: 0.8 }),
    fling: (band, when, o) => band.whoosh(when, { len: 0.22, gain: 0.07 * o.gain, from: 500, to: 1500 }),
  },
};
