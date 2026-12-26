/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// A reed, a frame drum and finger bells behind a lit cloth, in sevens: three, two, two.
import { song } from './sound/score.js';
import { hz } from './sound/theory.js';

export const BPM = 108;
export const STROKES = 'X . o x . x . | X . o x o x o'; // X is the deep hand, the others the light one: drum.js shows the same line

export const plan = {
  room: { size: 1.1, wet: 0.16, dull: 0.7 },
  places: { lamp: { what: 'fire', gain: 0.04 } },
  music: song({
    bpm: BPM,
    steps: 8,
    bar: 7,
    root: 'D4',
    mode: 'hijaz',
    chords: '0 0 1 0 | 3 3 1 0 | 0 6 3 0 | 3 1 1 0',
    parts: [
      {
        tune: `4 - - 5 4 3 2 | 2 - - 3 2 1 0 | 1 - 2 3 - 5 3 | 2 - - - - . . |
               3 - 4 5 - 7 5 | 7 - - 8 7 5 3 | 5 - 3 1 - 3 5 | 4 - - - - . . |
               7 - - 4 - 5 4 | 6 - 5 3 - 1 3 | 5 - - 3 - 5 7 | 4 - - 2 - - . |
               7 - 5 3 - 4 5 | 3 - - 5 - 3 1 | 1 - 3 1 - 0 -1 | 0 - - - - . .`,
        round: (r) => r % 3 !== 2,
        loose: 0.02,
        play: (band, when, n) =>
          band.blown(when, {
            hz: n.hz,
            len: n.len * 0.92,
            gain: 0.13 * n.loud,
            shape: 'square',
            cut: 1500,
            breath: 0.1,
            vibrato: 18,
            from: n.hz * 0.94,
          }),
      },
      {
        hold: 'x - - - - - -',
        near: 'D3',
        play: (band, when, n) =>
          n.notes.forEach((h) =>
            band.pad(when, {
              hz: h,
              len: n.len * 0.8,
              attack: 0.15,
              release: 0.3,
              gain: 0.05,
              shape: 'square',
              cut: 500,
              open: 1.4,
            }),
          ),
      },
      {
        bass: 'x . . 4 . x .',
        in: [1, 2, 4],
        play: (band, when, n) => band.pluck(when, { hz: n.hz, len: 1.2, gain: 0.34, bright: 0.2 }),
      },
      {
        hits: STROKES,
        play: (band, when, n) => {
          band.tap(when, { what: 'skin', size: 1.6, gain: 0.5 * n.loud });
          if (n.loud > 0.8) band.kick(when, { hz: 70, gain: 0.35, len: 0.22, snap: 1.6 });
        },
      },
      {
        hits: '. . . . . . . | . . . . . x .',
        in: [0, 3, 4],
        pan: 0.5,
        play: (band, when) => band.struck(when, { hz: 2350, kind: 'glass', len: 0.9, gain: 0.07 }),
      },
      {
        hits: '. . x . x . . | . . x . . x .', // for the bow, the house claps along
        in: [4],
        pan: -0.3,
        play: (band, when) => band.clap(when, { gain: 0.16, hands: 5 }),
      },
    ],
  }),
  effects: {
    // the man behind the cloth speaks for all of them, through a reed
    hello: (band, when, o) =>
      [
        ['D5', 0.09, 0.8],
        ['A5', 0.2, 1.12],
      ].forEach(([note, len, bend], i) =>
        band.blown(when + i * 0.15, {
          hz: hz(note) * o.pitch,
          from: hz(note) * bend,
          len,
          gain: 0.16 * o.gain,
          shape: 'square',
          cut: 1900,
          breath: 0.12,
        }),
      ),
    bark: (band, when, o) =>
      [0, 0.17].forEach((d) => {
        band.blown(when + d, {
          hz: 196,
          from: 330,
          len: 0.08,
          gain: 0.2 * o.gain,
          shape: 'sawtooth',
          cut: 1100,
          breath: 0.4,
        });
        band.tap(when + d, { what: 'cloth', size: 0.7, gain: 0.5 * o.gain });
      }),
    hammer: (band, when, o) => {
      band.tap(when, { what: 'metal', size: 0.8, gain: 0.3 * o.gain });
      band.tap(when, { what: 'skin', size: 2.2, gain: 0.35 * o.gain });
    },
    letter: (band, when, o) => {
      band.tap(when, { what: 'wood', gain: 0.32 * o.gain });
      band.struck(when, { hz: hz('D6') * o.pitch, kind: 'glass', len: 0.6, gain: 0.05 * o.gain });
    },
    torch: (band, when, o) => band.whoosh(when, { len: 0.5, gain: 0.2 * o.gain, from: 300, to: 1500 }),
    // it burns faster and faster
    fuse: (band, when, o) => {
      for (let i = 0; i < 22; i++)
        band.brush(when + 1.95 * (1 - (1 - i / 22) ** 1.6), {
          gain: (0.05 + i * 0.006) * o.gain,
          len: 0.12,
          hz: 3800 + i * 90,
        });
    },
    bang: (band, when, o) => {
      band.duck(when, 0.15, 1.1);
      band.boom(when, { gain: 0.8 * o.gain, len: 1.6, hz: 46 });
      band.tap(when, { what: 'skin', size: 2.6, gain: 0.9 * o.gain });
      band.snare(when, { gain: 0.3 * o.gain, len: 0.35, hz: 160 });
      // what is left of him comes down on the boards
      [0.7, 0.86, 1.05, 1.3, 1.42].forEach((d, i) =>
        band.pan(i * 0.3 - 0.6).tap(when + d, { what: 'wood', size: 1 + i * 0.1, gain: 0.3 * o.gain }),
      );
    },
    hoist: (band, when, o) => {
      band.whoosh(when, { len: 0.6, gain: 0.14 * o.gain, from: 900, to: 260 });
      [0, 0.09, 0.2, 0.34].forEach((d) =>
        band.tap(when + d, { what: 'wood', size: 0.7, gain: 0.16 * o.gain }),
      );
      band.tap(when + 0.62, { what: 'skin', size: 1.8, gain: 0.4 * o.gain });
    },
    thud: (band, when, o) => {
      band.boom(when, { gain: 0.5 * o.gain, len: 0.7, hz: 50 });
      band.tap(when, { what: 'stone', size: 1.5, gain: 0.5 * o.gain });
    },
    scratch: (band, when, o) =>
      [0, 0.08, 0.15].forEach((d) => band.tap(when + d, { what: 'paper', gain: 0.12 * o.gain })),
    puff: (band, when, o) => band.whoosh(when, { len: 0.35, gain: 0.22 * o.gain, from: 1600, to: 240 }),
  },
};
