/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// It doubles. One note a bar in the clean dish, then two, four, eight, sixteen.
import { song } from './sound/score.js';

const GROWTH = [
  '0 . . . . . . . . . . . . . . .',
  '0 . . . . . . . 2 . . . . . . .',
  '0 . . . 2 . . . 1 . . . 3 . . .',
  '0 . 2 . 1 . 3 . 2 . 4 . 1 . 3 .',
  '0 3 2 4 1 3 2 5 0 4 2 3 1 5 2 4',
];
export const plan = {
  room: { size: 1.2, wet: 0.2, dull: 0.4 },
  bright: 11, // a soft, low tune: lift the top so a small speaker has something to play
  places: {
    hood: { what: { kind: 'pink', type: 'bandpass', hz: 320, q: 1.2, sway: [0.06, 30] }, gain: 0.05 },
  },
  music: song({
    bpm: 102,
    steps: 16,
    bar: 16,
    root: 'C4',
    mode: 'dorian',
    chords: '0 0 3 3 | 2 2 6 6 | 0 0 3 3 | 5 4- 0 0',
    parts: [
      ...GROWTH.map((hand, i) => ({
        hand,
        near: 'G4',
        in: i === 4 ? [4, 5, 6] : [i],
        play: (band, when, n) =>
          band
            .pan(band.dice() * 1.4 - 0.7)
            .drip(when, { hz: n.hz, len: 0.1 + 0.05 * (4 - i), gain: 0.32 * n.loud * (1 - i * 0.1) }),
      })),
      {
        bass: 'x - - - - - . . . . x - 4 - . .',
        loud: (stop) => 0.5 + Math.min(stop, 4) * 0.12,
        play: (band, when, n) => band.bass(when, { hz: n.hz, len: 0.34, gain: 0.46 * n.loud, cut: 300 }),
      },
      {
        hold: 'x - - - - - - - - - - - - - - -',
        near: 'Eb4',
        in: [1, 2, 3, 4, 5, 6],
        play: (band, when, n) =>
          n.notes.forEach((h) =>
            band.pad(when, {
              hz: h,
              len: n.len * 0.85,
              gain: 0.032,
              attack: 0.9,
              release: 1.2,
              cut: 800,
              shape: 'triangle',
            }),
          ),
      },
      {
        tune: `. . . . . . . . 7 - - - 9 - - - | 11 - - - - - 9 - 7 - - - . . . . | . . . . . . . . 7 - - - 8 - - - | 10 - - - - - 7 - 5 - - - . . . . |
               . . . . . . . . 9 - - - 8 - - - | 6 - - - - - 8 - 9 - - - . . . . | . . . . . . . . 8 - - - 6 - - - | 10 - - - - - 8 - 6 - - - . . . . |
               . . . . . . . . 4 - - - 7 - - - | 9 - - - - - 7 - 4 - - - . . . . | . . . . . . . . 5 - - - 7 - - - | 10 - - - - - 9 - 7 - - - . . . . |
               . . . . . . . . 9 - - - 7 - - - | 8 - - - - - 6 - 4 - - - . . . . | 7 - - - - - - - - - - - . . . . | . . . . . . . . . . . . . . . .`,
        in: [2, 3, 4, 5, 6],
        round: (r) => r % 2 === 0,
        play: (band, when, n) => band.keys(when, { hz: n.hz, len: 1.1, gain: 0.13 * n.loud, bite: 1.2 }),
      },
      {
        hits: 'x . . . . . . o x . . . . . . .',
        in: [3, 4, 5, 6],
        play: (band, when, n) => band.kick(when, { gain: 0.36 * n.loud, len: 0.2 }),
      },
    ],
  }),
  effects: {
    hello: (band, when, o) =>
      [600, 800, 1080].forEach((f, i) =>
        band.drip(when + i * 0.09, { hz: f, gain: 0.34 * o.gain, len: 0.08 }),
      ),
    bark: (band, when, o) =>
      [0, 0.14].forEach((d) => band.drip(when + d, { hz: 240, gain: 0.7 * o.gain, len: 0.07 })),
  },
};
