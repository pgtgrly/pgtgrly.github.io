/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Very low, very slow, and mostly waiting. Something large calls; much later, something larger answers.
import { song } from './sound/score.js';
import { hz } from './sound/theory.js';

export const plan = {
  room: { size: 5, wet: 0.5, dull: 0.7 },
  bright: 11, // a soft, low tune: lift the top so a small speaker has something to play
  places: { deep: { what: 'underwater', gain: 0.34 } },
  music: song({
    bpm: 42,
    steps: 8,
    bar: 16,
    root: 'F4',
    mode: 'minor',
    chords: '0 0 5 5 | 3 3 0 0',
    parts: [
      {
        hold: 'x - - - - - - - - - - - - - - -',
        near: 'F2',
        play: (band, when, n) =>
          n.notes.forEach((h, i) =>
            band.pan(i * 0.7 - 0.7).pad(when + i * 0.6, {
              hz: h,
              len: n.len * 0.8,
              gain: 0.08,
              attack: 4.5,
              release: 4,
              cut: 240,
              open: 2.6,
              shape: 'triangle',
            }),
          ),
      },
      // small cold lights
      {
        hand: '. . 3 . . . . 5 . . . . . 4 . . . . . 6 . . . . . . . 7 . . .',
        near: 'F5',
        pan: 0.5,
        play: (band, when, n) =>
          band.struck(when, { hz: n.hz, kind: 'glass', len: 2.6, gain: 0.07 * n.loud, attack: 0.02 }),
      },
      {
        tune: '. . . . 4 - - - - - 3 - - - . . | . . . . . . . . . . . . . . . . | . . . . . . 5 - - - - - . . . . | . . . . . . . . . . . . . . . . | . . 7 - - - - - 5 - - - . . . . | . . . . . . . . . . . . . . . . | . . . . 2 - - - - - - - . . . . | . . . . . . . . . . . . . . . .',
        root: 'F3',
        free: true,
        pan: -0.5,
        play: (band, when, n) =>
          band.blown(when, {
            hz: n.hz,
            from: n.hz * 1.35,
            len: n.len,
            attack: 0.5,
            release: 1.4,
            gain: 0.17,
            shape: 'triangle',
            cut: 900,
            breath: 0.1,
            vibrato: 45,
          }),
      },
      {
        tune: '. . . . . . . . . . . . . . . . | . . . . . . 0 - - - - - - - . . | . . . . . . . . . . . . . . . . | . . . . . . 2 - - - - - - - . .',
        root: 'F2',
        free: true,
        in: [2, 3, 4, 5],
        pan: 0.4,
        play: (band, when, n) =>
          band.blown(when, {
            hz: n.hz,
            from: n.hz * 0.66,
            len: n.len,
            attack: 1.2,
            release: 2,
            gain: 0.3,
            shape: 'triangle',
            cut: 420,
            breath: 0.12,
            vibrato: 60,
          }),
      },
    ],
  }),
  moved: (places, mood, when) => places.deep.level(0.5 + mood * 0.12, when, 3),
  effects: {
    hello: (band, when, o) =>
      band.struck(when, { hz: hz('C6'), kind: 'glass', len: 2, gain: 0.26 * o.gain, attack: 0.03 }),
    bark: (band, when, o) =>
      [0, 0.24].forEach((d) =>
        band.blown(when + d, {
          hz: 190,
          from: 320,
          len: 0.09,
          gain: 0.34 * o.gain,
          breath: 0.3,
          cut: 600,
          vibrato: 0,
        }),
      ),
  },
};
