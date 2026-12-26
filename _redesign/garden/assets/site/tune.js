/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// A long zither, a breath of bamboo and a great deal of nothing. The bamboo spout in the pond keeps its own time.
import { song } from './sound/score.js';
import { hz } from './sound/theory.js';

export const plan = {
  room: { size: 2.4, wet: 0.28, dull: 0.6 },
  places: {
    leaves: { what: 'wind', gain: 0.05 },
    brook: { what: { kind: 'white', type: 'bandpass', hz: 1300, q: 0.5, sway: [0.7, 500] }, gain: 0.03 },
  },
  moved: (steady, stop) => steady.brook.level(stop === 1 ? 1 : 0),
  music: song({
    bpm: 46,
    steps: 8,
    bar: 8,
    root: 'D4',
    mode: 'hirajoshi',
    chords: '0 0 3 0 | 0 3 3 0 | 0 0 3 0 | 3 0 0 0',
    parts: [
      {
        tune: `3 - - 4 3 2 - - | 0 - - - - - . . | 3 - 5 - - 4 3 - | 2 - - - . . . . |
               5 - - 7 5 4 - - | 3 - - - - - . . | 5 4 3 - 2 - 0 - | -1 - - - . . . . |
               0 - 2 3 - - 2 - | 3 - - - - - . . | 7 - - 5 4 - 3 - | 2 - - - . . . . |
               3 - 2 - 0 - -1 - | -2 - - - 0 - - - | 0 - - - - - - - | . . . . . . . .`,
        free: true,
        loose: 0.08,
        play: (band, when, n) => {
          band.pluck(when, { hz: n.hz, len: 2.8, gain: 0.34 * n.loud, bright: 0.7 });
          if (n.len > 3) band.pan(0.3).pluck(when + 0.09, { hz: n.hz / 2, len: 3, gain: 0.16, bright: 0.5 });
        },
      },
      {
        tune: `. . . . . . . . | . . 5 - - - 4 - | . . . . . . . . | . . 3 - - - - - | . . . . . . . . | . . 7 - - 8 7 - | . . . . . . . . | . . 5 - - - - - |
               . . . . . . . . | . . . . . . . . | . . . . . . . . | . . 4 - - 3 - - | . . . . . . . . | . . . . . . . . | . . 3 - - - - - | - - - - . . . .`,
        free: true,
        round: (r) => r % 2 === 1,
        pan: -0.3,
        play: (band, when, n) =>
          band.blown(when, {
            hz: n.hz,
            from: n.hz * 0.92,
            len: n.len,
            attack: 0.25,
            release: 0.7,
            gain: 0.13,
            shape: 'sine',
            breath: 1.1,
            vibrato: 34,
          }),
      },
      {
        hits: '. . . . . . . . . . . . . . . . . . . . . x . . . . . . . . . . . . . . . . .',
        pan: 0.6,
        play: (band, when) => band.tap(when, { what: 'wood', size: 1.7, gain: 0.32, hard: 1 }),
      },
    ],
  }),
  effects: {
    hello: (band, when, o) =>
      [0, 0.12].forEach((d, i) =>
        band.pluck(when + d, { hz: hz(i ? 'A5' : 'D5'), len: 0.9, gain: 0.3 * o.gain, bright: 0.8 }),
      ),
    bark: (band, when, o) =>
      [0, 0.16].forEach((d) => band.tap(when + d, { what: 'wood', size: 1.2, gain: 0.5 * o.gain, hard: 1 })),
    rake: (band, when, o) =>
      band.brush(when, { gain: 0.07 * o.gain, len: 0.2, hz: 3000 + band.dice() * 900 }),
    paws: (band, when, o) => {
      band.brush(when, { gain: 0.1 * o.gain, len: 0.07, hz: 1500 });
      band.brush(when + 0.07, { gain: 0.07 * o.gain, len: 0.06, hz: 1900 });
    },
    // sand flying, leaves flying
    gust: (band, when, o) =>
      band.whoosh(when, { len: 1.1, gain: 0.2 * o.gain, from: 900, to: 3800 * o.pitch, q: 0.6 }),
    plop: (band, when, o) => band.drip(when, { hz: 420 * o.pitch, gain: 0.2 * o.gain, len: 0.1 }),
    splash: (band, when, o) => {
      band.whoosh(when, { len: 0.7, gain: 0.34 * o.gain, from: 2600, to: 700, q: 0.5 });
      for (let i = 0; i < 9; i++)
        band.drip(when + 0.15 + band.dice() * 0.7, {
          hz: 480 + band.dice() * 900,
          gain: 0.07 * o.gain,
          len: 0.08,
        });
    },
    shake: (band, when, o) => {
      for (let i = 0; i < 12; i++)
        band.brush(when + i * 0.075, {
          gain: 0.1 * o.gain * (1 - i / 14),
          len: 0.05,
          hz: 1200 + (i % 2) * 700,
        });
    },
    wing: (band, when, o) =>
      [0, 0.17, 0.33].forEach((d) => band.brush(when + d, { gain: 0.09 * o.gain, len: 0.12, hz: 900 })),
    knock: (band, when, o) => band.tap(when, { what: 'stone', size: 1.8, gain: 0.55 * o.gain, hard: 1 }),
    bang: (band, when, o) => {
      band.duck(when, 0.3, 1.6);
      band.boom(when, { gain: 0.7 * o.gain, len: 1.3, hz: 44 });
      band.whoosh(when + 0.05, { len: 1.8, gain: 0.26 * o.gain, from: 3400, to: 400, q: 0.5 });
    },
    click: (band, when, o) => band.tap(when, { what: 'stone', size: 0.6, gain: 0.3 * o.gain }),
    snow: (band, when, o) => band.brush(when, { gain: 0.08 * o.gain, len: 0.16, hz: 1100 }),
    chime: (band, when, o) =>
      band.pluck(when, { hz: hz('A5') * o.pitch, len: 1.4, gain: 0.2 * o.gain, bright: 0.9 }),
  },
};
