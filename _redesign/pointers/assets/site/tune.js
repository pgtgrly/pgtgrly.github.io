/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The kind of music they put under films about wading birds: a harp being careful, strings a long way off, the tide.
import { song } from './sound/score.js';
import { hz } from './sound/theory.js';

export const plan = {
  room: { size: 2.8, wet: 0.32, dull: 0.45 },
  places: { tide: { what: 'sea', gain: 0.11 }, wind: { what: 'wind', gain: 0.05 } },
  music: song({
    bpm: 58,
    steps: 8,
    bar: 8,
    root: 'E4',
    mode: 'major',
    chords: '0 2 5 3 | 0 4 3 3 | 1 5 3 4 | 3 4 0 0',
    parts: [
      {
        hand: '0 . 2 . 3 . . 4',
        near: 'G#4',
        loose: 0.03,
        pan: -0.3,
        play: (band, when, n) => band.pluck(when, { hz: n.hz, len: 2.2, gain: 0.2 * n.loud, bright: 0.45 }),
      },
      {
        hold: 'x - - - - - - -',
        size: 4,
        near: 'B3',
        play: (band, when, n) =>
          n.notes.forEach((h, i) =>
            band.pan(i * 0.5 - 0.75).pad(when, {
              hz: h,
              len: n.len * 0.8,
              gain: 0.034,
              attack: 1.4,
              release: 2,
              cut: 800,
              open: 1.8,
            }),
          ),
      },
      {
        bass: 'x - - - - - - -',
        play: (band, when, n) =>
          band.pad(when, { hz: n.hz, len: n.len * 0.8, gain: 0.1, attack: 0.8, release: 1.6, cut: 280 }),
      },
      {
        tune: `. . 7 - - 9 11 - | - - 9 - - - . . | . . 9 - - 7 5 - | - - 7 - - - . . | . . 11 - - 9 7 - | - - 8 - - - . . | . . 10 - - 7 5 - | - - 3 - - - . . |
               . . 8 - - 10 12 - | - - 9 - - - . . | . . 10 - - 9 7 - | - - 6 - - - . . | . . 5 - - 7 10 - | - - 8 - - - . . | . . 7 - - - - - | - - . . . . . .`,
        free: true,
        round: (r) => r % 2 === 1,
        in: [1, 2, 3, 4, 5],
        play: (band, when, n) =>
          band.blown(when, {
            hz: n.hz,
            from: n.hz * 0.94,
            len: n.len,
            attack: 0.12,
            release: 0.5,
            gain: 0.1 * n.loud,
            shape: 'triangle',
            cut: 3200,
            breath: 0.2,
            vibrato: 16,
          }),
      },
      {
        hits: '. . . . . . . . . . . . . x . . o . . . . . . . . . . . . . . . . . . . . x . o . . .',
        pan: 0.7,
        play: (band, when, n) =>
          band.blown(when, {
            hz: 1900,
            from: 2500,
            len: 0.05,
            gain: 0.05 * n.loud,
            shape: 'sine',
            breath: 0.5,
            vibrato: 0,
          }),
      },
    ],
  }),
  moved: (places, mood, when) => places.tide.level([1.5, 0.8, 0.6, 0.6, 0.8, 1][Math.min(5, mood)], when, 3),
  // what the visitor does, and the noise it makes (see sound/along.js)
  on: {
    '[data-light][data-pattern]': ['click', ['flock', { wait: 0.065 }]],
    '[data-light]:not([data-pattern])': ['fuse', ['burst', { wait: 2 }]],
    scene: 'click',
    stop: 'flock',
    app: 'flock',
  },
  effects: {
    click: (band, when, o) => {
      band.tap(when, { what: 'plastic', size: 0.55, gain: 0.36 * o.gain });
      band.tap(when + 0.07, { what: 'plastic', size: 0.7, gain: 0.24 * o.gain });
      band.drip(when + 0.1, { hz: 700, gain: 0.12 * o.gain });
    },
    flock: (band, when, o) => {
      band.whoosh(when, { from: 700, to: 1700, len: 0.9, gain: 0.2 * o.gain });
      for (let i = 0; i < 7; i++)
        band.tap(when + 0.1 + i * 0.07 + band.dice() * 0.04, {
          what: 'plastic',
          size: 0.4,
          gain: 0.1 * o.gain,
        });
    },
    fuse: (band, when, o) => band.brush(when, { hz: 5600, len: 1.9, gain: 0.16 * o.gain }),
    burst: (band, when, o) => {
      band.duck(when);
      band.boom(when, { gain: 0.5 * o.gain, len: 1.2 });
      band.whoosh(when + 0.2, { from: 500, to: 2200, len: 1.3, gain: 0.24 * o.gain });
    },
    hello: (band, when, o) =>
      ['B5', 'E6'].forEach((n, i) =>
        band.pluck(when + i * 0.1, { hz: hz(n), len: 0.6, gain: 0.3 * o.gain, bright: 0.6 }),
      ),
    bark: (band, when, o) =>
      [0, 0.15].forEach((d) => band.tap(when + d, { what: 'plastic', size: 0.8, gain: 0.8 * o.gain })),
  },
};
