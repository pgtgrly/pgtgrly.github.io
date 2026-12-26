/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Nothing you could hum. A room tone, a string pulled too slowly, and a music box in another room that has lost one tooth.
import { song } from './sound/score.js';
import { hz } from './sound/theory.js';

export const plan = {
  room: { size: 3.8, wet: 0.45, dull: 0.75 },
  bright: 11, // a soft, low tune: lift the top so a small speaker has something to play
  places: {
    room: { what: 'room', gain: 0.3 },
    vent: { what: { kind: 'pink', type: 'bandpass', hz: 180, q: 4, sway: [0.05, 40] }, gain: 0.06 },
  },
  music: song({
    bpm: 40,
    steps: 8,
    bar: 16,
    root: 'C4',
    mode: 'harmonic',
    chords: '0 0 1 0 | 5 0 4 0',
    parts: [
      {
        hold: 'x - - - - - - - - - - - . . . .',
        near: 'C3',
        size: 3,
        play: (band, when, n) =>
          n.notes.forEach((h, i) =>
            band.pan(i - 1).pad(when + i * 0.7, {
              hz: h * (1 + i * 0.004),
              len: n.len * 0.7,
              gain: 0.05,
              attack: 5,
              release: 4,
              cut: 260,
              open: 2.2,
              spread: 22,
            }),
          ),
      },
      {
        tune: `. . . . . . . . . . . . . . . . | . . . . 7 . 9 . 11 . 9 . 7 . . . | . . . . . . . . . . . . . . . . | . . . . . . . . . . . . . . . . |
               . . . . 12 . 11 . 9 . 7 . . . . . | . . . . . . . . . . . . . . . . | . . . . . . 7 . 9 . 11 . 11# . . . | . . . . . . . . . . . . . . . .`,
        free: true,
        round: (r) => r % 2 === 0,
        pan: -0.8,
        loose: 0.12,
        play: (band, when, n) =>
          band.struck(when, { hz: n.hz * 0.985, kind: 'musicbox', len: 1.6, gain: 0.07 * n.loud }),
      },
      {
        hits: '. . . . . . . . . . . . . . . . . . . . . . o . . . . . . . . . . . . . . . . . . . . . . . . . . . . x . .',
        pan: 0.7,
        play: (band, when, n) => band.tap(when, { what: 'wood', size: 3.2, gain: 0.3 * n.loud, hard: 0.1 }),
      },
      {
        hits: '. . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . x . . . . . . . . .',
        play: (band, when) => band.whoosh(when, { from: 160, to: 90, len: 3.4, gain: 0.3, q: 2 }),
      },
    ],
  }),
  effects: {
    hello: (band, when, o) =>
      band.struck(when, { hz: hz('C5') * 0.985, kind: 'musicbox', len: 1.4, gain: 0.16 * o.gain }),
    bark: (band, when, o) =>
      band.blown(when, {
        hz: 180,
        from: 240,
        len: 0.09,
        gain: 0.24 * o.gain,
        shape: 'sawtooth',
        cut: 600,
        breath: 0.6,
        vibrato: 0,
      }),
  },
};
