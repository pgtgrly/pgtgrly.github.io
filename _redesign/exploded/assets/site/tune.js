/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Every wheel in the watch is a loop with its own number of teeth: five, seven, eight, twelve. They all start together and take minutes to meet again.
// Five beats a second, like the real thing.
import { song } from './sound/score.js';
import { hz } from './sound/theory.js';

export const plan = {
  room: { size: 1.4, wet: 0.2, dull: 0.35 },
  music: song({
    bpm: 75,
    steps: 16,
    bar: 40,
    root: 'D4',
    mode: 'major',
    chords: '0 3 5 1 | 4 2 3 4',
    parts: [
      {
        hits: 'x o',
        play: (band, when, n) =>
          band.tap(when, { what: 'metal', size: n.loud > 0.6 ? 0.42 : 0.5, gain: 0.05, hard: 0.2 }),
      },
      {
        hand: '0 . 2 . 1',
        near: 'A4',
        pan: -0.6,
        play: (band, when, n) =>
          band.struck(when, { hz: n.hz, kind: 'marimba', len: 0.6, gain: 0.26 * n.loud }),
      },
      {
        hand: '2 . . 1 . 0 .',
        near: 'D5',
        pan: 0.6,
        in: [1, 2, 3, 4, 5, 6, 7],
        play: (band, when, n) =>
          band.struck(when, { hz: n.hz, kind: 'marimba', len: 0.5, gain: 0.2 * n.loud }),
      },
      {
        hand: '3 . . . 4 . . .',
        near: 'D5',
        pan: 0.2,
        in: [2, 3, 4, 5, 6, 7],
        play: (band, when, n) => band.struck(when, { hz: n.hz, kind: 'glass', len: 1.2, gain: 0.12 }),
      },
      {
        hand: '0 - - - - . 1 - - - - .',
        near: 'D3',
        pan: -0.2,
        in: [3, 4, 5, 6, 7],
        play: (band, when, n) => band.pluck(when, { hz: n.hz, len: 1.4, gain: 0.24, bright: 0.4 }),
      },
      {
        bass: 'x - - - - - - - - - - - - - - - - - - - 4 - - - - - - - - - - - - - - - - - - -',
        play: (band, when, n) =>
          band.pad(when, { hz: n.hz, len: n.len * 0.9, gain: 0.13, attack: 0.5, release: 1.2, cut: 300 }),
      },
      {
        hold: 'x - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - -',
        near: 'F#4',
        in: [4, 5, 6, 7],
        play: (band, when, n) =>
          n.notes.forEach((h) =>
            band.pad(when, { hz: h, len: n.len * 0.8, gain: 0.026, attack: 2.4, release: 2.4, cut: 1100 }),
          ),
      },
    ],
  }),
  effects: {
    // one beat of the balance: tick, then tock
    tick: (band, when, o) =>
      band.tap(when, { what: 'metal', size: o.pitch > 1 ? 0.42 : 0.5, hard: 0.9, gain: 0.15 * o.gain }),
    take: (band, when, o) => {
      band.tap(when, { what: 'metal', size: 0.6, gain: 0.26 * o.gain });
      band.struck(when + 0.02, { hz: hz('A5'), kind: 'glass', len: 0.9, gain: 0.1 * o.gain });
    },
    put: (band, when, o) => {
      band.tap(when + 0.62, { what: 'metal', size: 1.5, gain: 0.32 * o.gain });
      band.tap(when + 0.64, { what: 'glass', size: 1.4, gain: 0.12 * o.gain });
    },
    clink: (band, when, o) =>
      band.struck(when, { hz: hz('D5'), kind: 'bell', len: 0.5, gain: 0.16 * o.gain }),
    // the ratchet, when the letter disc turns over
    ratchet: (band, when, o) => {
      for (let i = 0; i < 15; i++)
        band.tap(when + 1.4 * (0.5 - Math.cos((i / 14) * Math.PI) / 2), {
          what: 'metal',
          size: 0.42,
          gain: 0.15 * o.gain,
        });
      band.tap(when + 1.46, { what: 'metal', size: 1.3, gain: 0.3 * o.gain });
    },
    spark: (band, when, o) => band.brush(when, { gain: 0.09 * o.gain, len: 0.12, hz: 4200 * o.pitch }),
    bang: (band, when, o) => {
      band.duck(when, 0.12, 2.4);
      band.boom(when, { gain: 0.8 * o.gain, len: 1.6, hz: 48 });
      band.snare(when, { gain: 0.32 * o.gain, len: 0.35, hz: 170 });
      ['D4', 'A4', 'E5', 'B5'].forEach((n, i) =>
        band.struck(when + i * 0.012, { hz: hz(n), kind: 'bell', len: 1.8, gain: 0.1 * o.gain }),
      );
      // two hundred parts find their places again: a few at first, then all at once
      for (let i = 0; i < 26; i++)
        band.pan(Math.sin(i * 2.4) * 0.8).tap(when + 2.9 + 2.5 * (i / 26) ** 0.7, {
          what: i % 4 ? 'metal' : 'glass',
          size: 0.5 + ((i * 7) % 10) / 9,
          gain: (0.1 + i * 0.006) * o.gain,
        });
      band.tap(when + 5.6, { what: 'metal', size: 1.8, gain: 0.42 * o.gain });
    },
    // a small bell, struck twice: the hour, for somebody he likes
    hello: (band, when, o) =>
      ['A5', 'D6'].forEach((n, i) =>
        band.struck(when + i * 0.13, { hz: hz(n), kind: 'bell', len: 0.7, gain: 0.42 * o.gain }),
      ),
    // a dog wound up with a key
    bark: (band, when, o) =>
      [0, 0.15].forEach((d) => {
        band.blown(when + d, {
          hz: 380,
          from: 620,
          len: 0.07,
          gain: 0.17 * o.gain,
          shape: 'square',
          cut: 1700,
          breath: 0.2,
        });
        band.tap(when + d, { what: 'metal', size: 1.2, gain: 0.22 * o.gain });
      }),
  },
};
