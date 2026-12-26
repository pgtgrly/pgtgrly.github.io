/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Four strings on a small guitar and a whistle through the teeth, with a pencil keeping time on the desk. And every noise there is.
import { song } from './sound/score.js';
import { hz } from './sound/theory.js';

// who is there to play: the whistle is Botch's own
export const who = { whistles: true };
const STAIRS = [0, 2, 4, 7, 9, 12, 14, 16];

export const plan = {
  room: { size: 0.5, wet: 0.08, dull: 0.5 },
  music: song({
    bpm: 126,
    steps: 16,
    swing: 0.16,
    bar: 16,
    root: 'G4',
    mode: 'major',
    chords: '0 4 5 3 | 0 4 3 0 | 5 2 3 0 | 1 4 0 0',
    parts: [
      {
        hold: 'x . . . x . x . . . x . x . x .',
        near: 'B4',
        play: (band, when, n) =>
          n.notes.forEach((h, i) =>
            band.pluck(when + (n.step % 4 ? 2 - i : i) * 0.011, {
              hz: h,
              len: 0.45,
              gain: 0.15 * n.loud,
              bright: 0.6,
            }),
          ),
      },
      {
        tune: `4 - - . 4 - 5 - 7 - - - 4 - - - | 6 - - - 4 - - - 1 - - - . . . . | 2 - - . 2 - 4 - 5 - - - 7 - - - | 5 - - - 3 - - - . . . . . . . . |
               7 - - . 7 - 9 - 7 - - - 4 - - - | 8 - - - 6 - - - 4 - - - . . . . | 5 - - . 3 - 5 - 7 - - - 5 - - - | 4 - - - 2 - - - . . . . . . . . |
               9 - - . 7 - 5 - 7 - - - 9 - - - | 6 - - - 4 - - - 2 - - - . . . . | 5 - - . 5 - 7 - 10 - - - 7 - - - | 9 - - - 7 - - - . . . . . . . . |
               5 - - . 3 - 1 - 3 - - - 5 - - - | 6 - - - 4 - 3 - 1 - - - . . . . | 0 - - - - - - - . . . . 4 - 5 - | 7 - - - . . . . . . . . . . . .`,
        root: 'G5',
        round: (r) => r % 3 !== 1,
        pan: 0.15,
        play: (band, when, n) =>
          who.whistles &&
          band.blown(when, {
            hz: n.hz,
            from: n.hz * 0.94,
            len: n.len * 0.85,
            attack: 0.03,
            gain: 0.08 * n.loud,
            shape: 'sine',
            breath: 0.7,
            vibrato: 24,
          }),
      },
      {
        bass: 'x - - - . . x - 4 - - - . . 4 .',
        root: 'G2',
        play: (band, when, n) => band.pluck(when, { hz: n.hz, len: 0.7, gain: 0.36, bright: 0.2 }),
      },
      {
        hits: '. . . . x . . o . . . . x . o .',
        pan: -0.35,
        play: (band, when, n) => band.tap(when, { what: 'wood', size: 0.5, gain: 0.24 * n.loud }),
      },
      {
        hits: 'o . x . o . x . o . x . o . x .',
        in: [1, 2, 3, 4, 5, 6, 7],
        pan: 0.45,
        play: (band, when, n) => band.brush(when, { gain: 0.07 * n.loud, len: 0.07, hz: 5200 }),
      },
    ],
  }),
  effects: {
    // Botch: a pencil line that jumps, lands and runs
    jump: (band, when, o) =>
      band.blown(when, {
        hz: 780 * o.pitch,
        from: 390 * o.pitch,
        len: 0.09,
        gain: 0.2 * o.gain,
        breath: 0.5,
        vibrato: 0,
      }),
    step: (band, when, o) => band.tap(when, { what: 'paper', size: 1.3 / o.pitch, gain: 0.3 * o.gain }),
    rung: (band, when, o) => band.tap(when, { what: 'wood', size: 0.55 / o.pitch, gain: 0.16 * o.gain }),
    key: (band, when, o) => {
      band.tap(when, { what: 'plastic', size: 0.9 / o.pitch, gain: 0.26 * o.gain });
      band.tap(when + 0.055, { what: 'plastic', size: 0.7 / o.pitch, gain: 0.1 * o.gain });
    },
    glass: (band, when, o) => band.tap(when, { what: 'glass', size: 1.6 / o.pitch, gain: 0.1 * o.gain }),
    fall: (band, when, o) =>
      band.blown(when, { hz: 230, from: 1250, len: 0.75, gain: 0.2 * o.gain, breath: 0.4, vibrato: 0 }),
    hello: (band, when, o) =>
      ['D5', 'G5', 'B5'].forEach((n, i) =>
        band.pluck(when + i * 0.05, { hz: hz(n), len: 0.5, gain: 0.3 * o.gain, bright: 0.7 }),
      ),
    // Fetch, his pencil, and the eraser they have to live with
    bark: (band, when, o) =>
      [0, 0.13].forEach((d) => band.brush(when + d, { gain: 0.8 * o.gain, len: 0.07, hz: 1500 * o.pitch })),
    pencil: (band, when, o) => band.brush(when, { hz: 3100 * o.pitch, len: 0.12, gain: 0.24 * o.gain }),
    rub: (band, when, o) => {
      band.brush(when, { hz: 760 * o.pitch, len: 0.24, gain: 0.34 * o.gain });
      band.blown(when + 0.05, {
        hz: 1240 * o.pitch,
        from: 980 * o.pitch,
        len: 0.07,
        gain: 0.03 * o.gain,
        breath: 0.2,
        vibrato: 0,
      });
    },
    // a sheet comes off the pad, is crumpled, bounces, and is kicked off the desk
    tear: (band, when, o) => {
      for (let i = 0; i < 9; i++)
        band.brush(when + i * 0.034, { hz: 1700 + i * 420, len: 0.06, gain: (0.16 + i * 0.03) * o.gain });
    },
    crumple: (band, when, o) => {
      for (let i = 0; i < 14; i++)
        band.tap(when + i * 0.028 + 0.012 * Math.sin(i * 7), {
          what: 'paper',
          size: 0.6 + 0.35 * Math.abs(Math.sin(i * 3.1)),
          gain: (0.4 - i * 0.018) * o.gain,
        });
    },
    bounce: (band, when, o) => band.tap(when, { what: 'paper', size: 2.4 / o.pitch, gain: 0.42 * o.gain }),
    kick: (band, when, o) => {
      band.tap(when, { what: 'cloth', size: 1.4, gain: 0.4 * o.gain });
      band.whoosh(when + 0.02, { len: 0.45, from: 420, to: 1700, gain: 0.3 * o.gain });
    },
    // the studio's part: letters that land one after the other, and a fuse
    letter: (band, when, o) => {
      band.tap(when, { what: 'wood', size: 1.1, gain: 0.3 * o.gain });
      band.pluck(when, { hz: hz('G4') * 2 ** (STAIRS[(o.n ?? 0) % 8] / 12), len: 0.5, gain: 0.26 * o.gain });
    },
    fuse: (band, when, o) => band.brush(when, { hz: 5600, len: 1.35, gain: 0.18 * o.gain }),
    burst: (band, when, o) => {
      band.duck(when);
      band.boom(when, { gain: 0.55 * o.gain, len: 0.9 });
      [0.2, 0.32, 0.41, 0.6].forEach((d) =>
        band.tap(when + d, { what: 'wood', size: 0.5, gain: 0.24 * o.gain }),
      );
    },
  },
};
