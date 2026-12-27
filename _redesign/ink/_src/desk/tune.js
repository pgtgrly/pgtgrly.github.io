/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// A slow low string that slides, a bowed one that answers, and water. The rests are the white of the paper.
import { song } from './sound/score.js';
import { hz } from './sound/theory.js';

export const plan = {
  room: { size: 2.9, wet: 0.32, dull: 0.68 },
  places: { water: { what: 'underwater', gain: 0.08 } },
  music: song({
    bpm: 44,
    steps: 8,
    bar: 8,
    root: 'G3',
    mode: 'minorPentatonic',
    chords: '0 0 2 0 | 3 2 0 0 | 0 2 3 3 | 2 0 0 0',
    parts: [
      {
        tune: `0 - - - 2 - 3 - | 4 - - - . . . . | 6 - 4 - 2 - - - | 0 - - - . . . . |
               3 - - 5 - - 3 - | 2 - - - 4 - . . | 5 - 4 - 2 - 0 - | -1 - 0 - . . . . |
               4 - - - 5 - 4 - | 4 - 6 - - - . . | 8 - 5 - 3 - - - | 1 - 3 - . . . . |
               4 - - 2 - - 1 - | 0 - - - - - . . | -1 - 0 - - - - - | . . . . . . . .`,
        free: true,
        loose: 0.1,
        play: (band, when, n) => {
          band.pluck(when, { hz: n.hz / 2, len: 3.6, gain: 0.5 * n.loud, bright: 0.28 });
          if (n.len > 1.3)
            band.blown(when + 0.1, {
              hz: n.hz / 2,
              from: n.hz * 0.47,
              len: 0.7,
              attack: 0.2,
              release: 0.6,
              gain: 0.05,
              shape: 'triangle',
              cut: 700,
              breath: 0.2,
              vibrato: 40,
            });
        },
      },
      {
        tune: `. . . . . . . . | . . 7 - - - 5 - | . . . . . . . . | . . 5 - - 7 - - | . . . . . . . . | . . 9 - - - 7 - | . . . . . . . . | . . 5 - - - - - |
               . . . . . . . . | . . . . 9 - 11 - | 10 - - - 8 - - - | . . . . . . . . | . . . . . . . . | . . 7 - - 5 - - | 5 - - - - - - - | . . . . . . . .`,
        free: true,
        in: [1, 2, 3, 4, 5],
        round: (r) => r % 2 === 0,
        pan: 0.35,
        play: (band, when, n) =>
          band.blown(when, {
            hz: n.hz,
            from: n.hz * 0.9,
            len: n.len,
            attack: 0.3,
            release: 0.6,
            gain: 0.1,
            shape: 'sawtooth',
            cut: 1500,
            breath: 0.08,
            vibrato: 36,
          }),
      },
      {
        hits: '. . . . . x . . . . . . . . . . . . o . . . . . . . . . . . . . . o . .',
        pan: -0.5,
        play: (band, when, n) =>
          band.drip(when, { hz: 420 + 300 * band.dice(), gain: 0.16 * n.loud, len: 0.2 }),
      },
    ],
  }),
  // what the visitor does, and the noise it makes (see sound/along.js)
  on: {
    '[data-do="bomb"]': 'burst',
    '[data-do="fresh"]': 'wash',
    '[data-do="keep"]': 'sheet',
    '[data-do="now"]': 'stamp',
    '[data-ink]': 'dip',
    scene: 'drop',
    stroke: 'brush',
    stop: 'wash',
    app: 'sheet',
  },
  effects: {
    drop: (band, when, o) => band.drip(when, { hz: 520 + band.dice() * 220, len: 0.14, gain: 0.34 * o.gain }),
    dip: (band, when, o) => {
      band.tap(when, { what: 'stone', size: 0.7, gain: 0.2 * o.gain });
      band.drip(when + 0.08, { hz: 420, gain: 0.24 * o.gain });
    },
    brush: (band, when, o) => band.brush(when, { hz: 1300, len: 0.2, gain: 0.2 * o.gain }),
    wash: (band, when, o) => {
      band.whoosh(when, { from: 1800, to: 500, len: 1.1, gain: 0.2 * o.gain });
      [0.4, 0.7, 0.95].forEach((d) =>
        band.drip(when + d, { hz: 600 + band.dice() * 300, gain: 0.16 * o.gain }),
      );
    },
    stamp: (band, when, o) => band.tap(when, { what: 'wood', size: 1.6, gain: 0.4 * o.gain }),
    sheet: (band, when, o) => {
      band.brush(when, { hz: 2600, len: 0.34, gain: 0.24 * o.gain });
      band.tap(when + 0.3, { what: 'paper', gain: 0.3 * o.gain });
    },
    burst: (band, when, o) => {
      band.duck(when);
      band.boom(when, { gain: 0.5 * o.gain, len: 1.6, hz: 38 });
      band.whoosh(when + 0.1, { from: 1500, to: 260, len: 1.6, gain: 0.24 * o.gain });
    },
    hello: (band, when, o) =>
      band.blown(when, {
        hz: hz('D5'),
        from: hz('G4'),
        len: 0.24,
        attack: 0.05,
        gain: 0.2 * o.gain,
        shape: 'sawtooth',
        cut: 1500,
        breath: 0.1,
        vibrato: 30,
      }),
    bark: (band, when, o) =>
      [0, 0.18].forEach((d) => band.brush(when + d, { gain: 0.8 * o.gain, len: 0.12, hz: 900 })),
  },
};
