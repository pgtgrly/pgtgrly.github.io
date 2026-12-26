/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// An ordinary Sunday organ in an ordinary room. Stay a while and the notes begin to lean, then lean back almost to where they were.
import { song } from './sound/score.js';
import { hz } from './sound/theory.js';

const LEAN = [0, 0.004, 0.012, 0.022, 0.03, 0.02, 0.008, 0.002]; // how far from in tune, stop by stop
export const plan = {
  room: { size: 1.6, wet: 0.24, dull: 0.5 },
  music: song({
    bpm: 78,
    steps: 16,
    bar: 16,
    root: 'D4',
    mode: 'mixolydian',
    chords: '0 0 6 3 | 0 0 6 3 | 4 3 6 0 | 5 4 0 0',
    parts: [
      {
        hold: 'x - - - - - - - x - - - - - - -',
        near: 'F#4',
        play: (band, when, n) =>
          n.notes.forEach((h, i) => {
            const k = LEAN[Math.min(7, n.mood)] * (i - 1);
            band.pan(i - 1).blown(when, {
              hz: h * (1 + k),
              from: h,
              len: n.len * 0.95,
              attack: 0.05,
              release: 0.3,
              gain: 0.05,
              shape: 'square',
              cut: 900 + 200 * n.mood,
              breath: 0.03,
              vibrato: 6 + 8 * n.mood,
            });
          }),
      },
      {
        hand: '0 . . 2 . . 1 . 3 . . 2 . . 1 .',
        near: 'A4',
        in: [1, 2, 3, 4, 5, 6],
        pan: 0.5,
        play: (band, when, n) => {
          plan.heard?.(); // the room draws a ring on the wallpaper for it
          band.pluck(when, { hz: n.hz, len: 1.6, gain: 0.17 * n.loud, bright: 1 });
          band.pan(-0.8).pluck(when + 0.29, { hz: n.hz, len: 1, gain: 0.05, bright: 0.6 });
        },
      },
      {
        bass: 'x - - - . . 4 - x - - - 4 - 6 -',
        play: (band, when, n) => band.bass(when, { hz: n.hz, len: 0.5, gain: 0.4 }),
      },
      {
        tune: `4 - - - - - 5 - 4 - - - 2 - - - | 0 - - - 1 - 2 - 4 - - - - - . . | 3 - - - - - 1 - 3 - - - 6 - - - | 5 - - - - - - - . . . . . . . . |
               7 - - - - - 8 - 7 - - - 4 - - - | 2 - - - 4 - 5 - 7 - - - - - . . | 8 - - - - - 6 - 8 - - - 10 - - - | 7 - - - 5 - - - . . . . . . . . |
               8 - - - - - 6 - 4 - - - 6 - - - | 7 - - - 5 - 3 - 5 - - - - - . . | 6 - - - - - 3 - 1 - - - 3 - - - | 4 - - - - - - - . . . . . . . . |
               5 - - - - - 7 - 9 - - - 7 - - - | 6 - - - 4 - 1 - 4 - - - - - . . | 2 - - - 1 - - - 0 - - - - - - - | . . . . . . . . . . . . . . . .`,
        round: (r) => r % 2 === 0,
        play: (band, when, n) =>
          band.blown(when, {
            hz: n.hz,
            from: n.hz * (1 - LEAN[Math.min(7, n.mood)] * 4),
            len: n.len * 0.95,
            attack: 0.05,
            release: 0.2,
            gain: 0.13 * n.loud,
            shape: 'triangle',
            cut: 2400,
            breath: 0.1,
            vibrato: 10 + 12 * n.mood,
          }),
      },
      {
        hits: 'x . . . o . x . . . x . o . . .',
        in: [1, 2, 3, 4, 5, 6],
        pan: -0.3,
        play: (band, when, n) => band.tap(when, { what: 'skin', size: 1.3, gain: 0.4 * n.loud }),
      },
    ],
  }),
  effects: {
    touch: (band, when, o) =>
      band.struck(when, { hz: 247 * o.pitch, len: 1.4, gain: 0.24 * o.gain, kind: 'glass' }),
    click: (band, when, o) =>
      [0, 0.05].forEach((d) => band.tap(when + d, { what: 'plastic', size: 0.8, gain: 0.3 * o.gain })),
    // between two channels
    snow: (band, when, o) => {
      band.brush(when, { gain: 0.22 * o.gain, len: 0.45, hz: 2400 });
      band.keys(when + 0.42, { hz: hz('D5'), len: 0.9, gain: 0.14 * o.gain });
      band.keys(when + 0.56, { hz: hz('A5'), len: 1.2, gain: 0.12 * o.gain });
    },
    // a door stop, let go
    boing: (band, when, o) =>
      Array.from({ length: 13 }, (_, i) =>
        band.pluck(when + i * 0.055, {
          hz: 118 * (1 + 0.05 * (i % 2)),
          len: 0.16,
          gain: 0.4 * o.gain * 0.84 ** i,
          bright: 0.9,
        }),
      ),
    fuse: (band, when, o) => band.whoosh(when, { len: 1.15, gain: 0.12 * o.gain, from: 3200, to: 5200 }),
    whoomp: (band, when, o) => {
      band.duck(when, 0.2, 3.4);
      band.boom(when, { gain: 0.6 * o.gain, len: 2.2 });
      band.blown(when, {
        hz: 294,
        from: 73,
        len: 1.9,
        attack: 0.5,
        release: 0.4,
        gain: 0.2 * o.gain,
        breath: 0.2,
        vibrato: 30,
      });
      band.blown(when + 1.9, {
        hz: 73,
        from: 294,
        len: 2.4,
        attack: 0.1,
        release: 1.2,
        gain: 0.2 * o.gain,
        breath: 0.2,
        vibrato: 30,
      });
    },
    hello: (band, when, o) =>
      band.blown(when, {
        hz: hz('A5'),
        from: hz('D5'),
        len: 0.3,
        attack: 0.04,
        gain: 0.2 * o.gain,
        breath: 0.05,
        vibrato: 60,
      }),
    bark: (band, when, o) =>
      [0, 0.18].forEach((d, i) =>
        band.blown(when + d, {
          hz: 300 + i * 80,
          from: 500,
          len: 0.07,
          gain: 0.32 * o.gain,
          shape: 'square',
          cut: 1300,
          vibrato: 0,
        }),
      ),
  },
};
