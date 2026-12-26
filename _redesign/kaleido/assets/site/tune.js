/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Every bar reads the same forwards and backwards, because that is what mirrors do.
import { song } from './sound/score.js';
import { hz } from './sound/theory.js';

const CHIMES = ['E6', 'F#6', 'A6', 'B6', 'C#7', 'D7'];

export const plan = {
  room: { size: 1.7, wet: 0.24, dull: 0.35 },
  music: song({
    bpm: 94,
    steps: 12,
    bar: 12,
    root: 'D4',
    mode: 'lydian',
    chords: '0 2 1 2 | 0 5 1 5 | 4 2 6 2 | 0 1 0 1',
    parts: [
      {
        hand: '0 1 2 3 4 5 5 4 3 2 1 0',
        near: 'A3',
        pan: -0.4,
        play: (band, when, n) =>
          band.struck(when, { hz: n.hz, kind: 'musicbox', len: 0.8, gain: 0.13 * n.loud }),
      },
      {
        hand: '5 . 4 . 3 . . 3 . 4 . 5',
        near: 'A4',
        pan: 0.4,
        in: [1, 2, 3, 4, 5],
        play: (band, when, n) =>
          band.struck(when, { hz: n.hz, kind: 'glass', len: 0.9, gain: 0.09 * n.loud }),
      },
      {
        tune: `4 - - 7 - 9 9 - 7 - - 4 | 6 - - 4 - 8 8 - 4 - - 6 | 5 - - 8 - 10 10 - 8 - - 5 | 9 - - 6 - 4 4 - 6 - - 9 |
               7 - - 4 - 2 2 - 4 - - 7 | 7 - - 9 - 5 5 - 9 - - 7 | 8 - - 5 - 3 3 - 5 - - 8 | 5 - - 9 - 7 7 - 9 - - 5 |
               8 - - 6 - 4 4 - 6 - - 8 | 4 - - 6 - 9 9 - 6 - - 4 | 6 - - 8 - 10 10 - 8 - - 6 | 11 - - 9 - 6 6 - 9 - - 11 |
               9 - - 7 - 4 4 - 7 - - 9 | 8 - - 5 - 3 3 - 5 - - 8 | 7 - - 4 - 2 2 - 4 - - 7 | 5 - - 3 - 1 1 - 3 - - 5`,
        round: (r) => r % 3 !== 2,
        play: (band, when, n) =>
          band.struck(when, { hz: n.hz, kind: 'kalimba', len: 1.2, gain: 0.26 * n.loud }),
      },
      {
        bass: 'x - - - - - - - - - - -',
        play: (band, when, n) =>
          band.pad(when, {
            hz: n.hz,
            len: n.len * 0.8,
            gain: 0.1,
            attack: 0.3,
            release: 0.8,
            cut: 380,
            shape: 'triangle',
          }),
      },
      {
        hits: 'x . o . . . . . . o . x',
        pan: 0.1,
        play: (band, when, n) => band.tap(when, { what: 'glass', size: 0.6, gain: 0.05 * n.loud }),
      },
    ],
  }),
  effects: {
    /* glass in oil: short, dull chimes, from the notes of the tune */
    chime: (band, when, o) =>
      band.struck(when, {
        hz: hz(CHIMES[Math.floor(Math.random() * CHIMES.length)]),
        kind: 'glass',
        len: 0.34,
        gain: 0.13 * o.gain,
      }),
    turn: (band, when, o) =>
      [0, 0.06, 0.1, 0.17, 0.22, 0.31, 0.4].forEach((d, i) =>
        band.tap(when + d, {
          what: 'glass',
          size: 0.6 + ((i * 37) % 10) / 12,
          gain: 0.13 * o.gain,
          hard: 0.3,
        }),
      ),
    fuse: (band, when, o) => band.whoosh(when, { len: 2.5, gain: 0.05 * o.gain, from: 2600, to: 4200, q: 2 }),
    bang: (band, when, o) => {
      band.duck(when, 0.25, 0.9);
      band.boom(when, { gain: 0.8 * o.gain, len: 1, hz: 44 });
      for (let i = 0; i < 12; i++)
        band.struck(when + 0.08 + i * 0.06, {
          hz: hz(CHIMES[(i * 5) % CHIMES.length]) * (i % 3 ? 1 : 2),
          kind: 'glass',
          len: 0.4,
          gain: 0.1 * o.gain,
        });
    },
    /* Botch is a music box, Fetch is thin gold on glass */
    hello: (band, when, o) =>
      ['A5', 'D6', 'A5'].forEach((n, i) =>
        band.struck(when + i * 0.1, { hz: hz(n), kind: 'musicbox', len: 0.5, gain: 0.22 * o.gain }),
      ),
    bark: (band, when, o) =>
      [0, 0.14].forEach((d) => band.tap(when + d, { what: 'glass', size: 1.1, gain: 0.4 * o.gain })),
    take: (band, when, o) => band.tap(when, { what: 'glass', size: 0.8, gain: 0.16 * o.gain }),
    set: (band, when, o) =>
      ['D5', 'A5', 'E6'].forEach((n, i) =>
        band.struck(when + i * 0.07, { hz: hz(n), kind: 'glass', len: 0.9, gain: 0.15 * o.gain }),
      ),
  },
};
