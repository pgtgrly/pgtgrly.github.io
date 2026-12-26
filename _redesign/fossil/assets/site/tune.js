/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Late sun and a dry riverbed: a slide on one low string, and a xylophone that might be somebody's ribs.
import { song } from './sound/score.js';
import { hz } from './sound/theory.js';

export const plan = {
  room: { size: 1.9, wet: 0.2, dull: 0.45 },
  places: {
    heat: { what: 'wind', gain: 0.05 },
    sweep: { what: { kind: 'white', type: 'bandpass', hz: 2700, q: 0.7, sway: [0.7, 500] }, gain: 0.12 },
    breath: { what: { kind: 'pink', type: 'bandpass', hz: 620, q: 0.8, sway: [0.4, 140] }, gain: 0.3 },
  },
  // the brush and the bellows are only heard while they are used: see fossil/sound.js
  moved: (places) => {
    places.sweep.level(0);
    places.breath.level(0);
  },
  music: song({
    bpm: 69,
    steps: 12,
    bar: 12,
    root: 'A3',
    mode: 'mixolydian',
    chords: '0 0 3 0 | 3 3 0 0 | 4- 3 0 0 | 6 3 0 0',
    parts: [
      {
        tune: `4 - - - - - 2 - 1 0 - - | . . . . . . . . . . . . | 5 - - 3 - 5 7 - - 5 - - | 4 - - - - - . . . . . . |
               7 - - 5 - 3 5 - - - - - | 3 - 5 7 - - 5 - - . . . | 4 - - 2 - 4 6 - - 4 - - | 2 - - - - - . . . . . . |
               8 - - 6b - - 4 - - 8 - - | 7 - - 5 - 3 - - . . . . | 4 - 2 0 - - 2 - 1 0 - - | 0 - - - - - . . . . . . |
               6 - - 8 - - 6 - - 3 - - | 5 - - 3 - 5 7 - - 5 - 3 | 2 - - 0 - - - - - - - - | . . . . . . . . . . . .`,
        round: (r) => r % 2 === 0,
        loose: 0.03,
        play: (band, when, n) =>
          band.blown(when, {
            hz: n.hz,
            from: n.hz * 0.89,
            len: n.len,
            attack: 0.02,
            release: 0.35,
            gain: 0.15 * n.loud,
            shape: 'sawtooth',
            cut: 1500,
            breath: 0,
            vibrato: 24,
          }),
      },
      {
        hand: '0 . 1 2 . 1 3 . 2 1 . 2',
        size: 4,
        near: 'A4',
        in: [1, 2, 3, 4, 5],
        pan: 0.4,
        play: (band, when, n) => {
          band.struck(when, { hz: n.hz, kind: 'marimba', len: 0.22, gain: 0.18 * n.loud });
          band.tap(when, { what: 'wood', size: 0.5, gain: 0.05 });
        },
      },
      {
        bass: 'x - - - - . x - 4 - - .',
        play: (band, when, n) => band.pluck(when, { hz: n.hz, len: 1.8, gain: 0.44, bright: 0.25 }),
      },
      {
        hits: 'x . . . . . X . . . . o',
        play: (band, when, n) => band.tap(when, { what: 'stone', size: 1.8, gain: 0.4 * n.loud }),
      },
      {
        hits: 'o . x o . x o . x o . x',
        in: [2, 3, 4, 5],
        pan: -0.4,
        play: (band, when, n) => band.hat(when, { gain: 0.05 * n.loud, len: 0.07, cut: 5200 }),
      },
    ],
  }),
  effects: {
    // a slide on the string, up to where he wanted to be
    hello: (band, when, o) =>
      band.blown(when, {
        hz: hz('A4'),
        from: hz('E4'),
        len: 0.24,
        gain: 0.24 * o.gain,
        shape: 'sawtooth',
        cut: 1500,
        breath: 0,
      }),
    // a dog without lungs: two bones, and a little wind through the ribs
    bark: (band, when, o) =>
      [0, 0.15].forEach((d) => {
        band.struck(when + d, { hz: hz('E4'), kind: 'marimba', len: 0.1, gain: 0.3 * o.gain });
        band.blown(when + d, {
          hz: 430,
          from: 250,
          len: 0.05,
          gain: 0.2 * o.gain,
          shape: 'sawtooth',
          cut: 1500,
          breath: 0.5,
          vibrato: 0,
        });
      }),
    dig: (band, when, o) => {
      band.whoosh(when, { len: 0.17, from: 700, to: 1500, q: 0.8, gain: 0.26 * o.gain });
      band.tap(when, { what: 'skin', size: 0.8, gain: 0.16 * o.gain });
    },
    step: (band, when, o) => {
      band.tap(when, { what: 'skin', size: 1.9, gain: 0.55 * o.gain });
      band.tap(when + 0.03, { what: 'stone', size: 1.2, gain: 0.3 * o.gain });
    },
    // a hammer on an old bomb. It should not be done
    tap: (band, when, o) => band.tap(when, { what: 'metal', size: 0.7, gain: 0.16 * o.gain }),
    // every bone in turn
    rattle: (band, when, o) => {
      for (let i = 0; i < 13; i++)
        band.struck(when + i * 0.05 + band.dice() * 0.03, {
          hz: 380 + band.dice() * 900,
          kind: 'marimba',
          len: 0.09,
          gain: 0.17 * o.gain,
        });
    },
    fuse: (band, when, o) => {
      band.whoosh(when, { len: 1.85, from: 3800, to: 6400, q: 0.5, gain: 0.2 * o.gain });
      for (let i = 0; i < 16; i++)
        band.tap(when + i * 0.11 + band.dice() * 0.07, { what: 'wood', size: 0.3, gain: 0.07 * o.gain });
    },
    boom: (band, when, o) => {
      band.duck(when, 0.2, 1.4);
      band.boom(when, { gain: 0.75 * o.gain });
      band.brush(when + 0.35, { len: 2.2, hz: 1900, gain: 0.16 * o.gain }); // the sand comes down again
    },
    knock: (band, when, o) => {
      band.struck(when, { hz: 520 * o.pitch, kind: 'marimba', len: 0.16, gain: 0.3 * o.gain });
      band.tap(when, { what: 'stone', size: 0.7, gain: 0.2 * o.gain });
    },
    win: (band, when, o) =>
      ['A4', 'C#5', 'E5', 'G5', 'A5'].forEach((n, i) =>
        band.struck(when + i * 0.085, { hz: hz(n), kind: 'marimba', len: 0.5, gain: 0.26 * o.gain }),
      ),
  },
};
