/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Almost nothing: a warm wire humming one chord, and the chord drifting the way heat does.
import { song } from './sound/score.js';
import { hz } from './sound/theory.js';

export const plan = {
  room: { size: 4, wet: 0.42, dull: 0.45 },
  bright: 11, // a soft, low tune: lift the top so a small speaker has something to play
  places: {
    air: { what: { kind: 'pink', type: 'bandpass', hz: 700, q: 0.5, sway: [0.05, 380] }, gain: 0.05 },
  },
  music: song({
    bpm: 36,
    steps: 4,
    bar: 4,
    root: 'D4',
    mode: 'major',
    chords: '0 5 3 0 | 2 5 1 4 | 3 1 5 4 | 3 0 1 0',
    parts: [
      {
        hold: 'x - - -',
        size: 4,
        near: 'A4',
        play: (band, when, n) =>
          n.notes.forEach((h, i) =>
            band.pan(i * 0.5 - 0.75).blown(when + i * 0.55, {
              hz: h,
              len: n.len * 0.8,
              attack: 2.2,
              release: 3,
              gain: 0.05,
              shape: 'sine',
              cut: 5000,
              breath: 0.15,
              vibrato: 5,
            }),
          ),
      },
      {
        bass: 'x - - -',
        play: (band, when, n) =>
          band.pad(when, {
            hz: n.hz,
            len: n.len * 0.8,
            attack: 2,
            release: 2.6,
            gain: 0.09,
            shape: 'triangle',
            cut: 500,
          }),
      },
      {
        tune: '. 4 - - | . . 7 - | . 9 - - | . . . . | . 8 - - | . . 9 - | . 10 - - | . 8 - - | . 7 - - | . . 5 - | . 4 - - | . . . . | . 5 - - | . . 4 - | . 3 - - | . 2 - -',
        round: (r) => r % 2 === 1,
        play: (band, when, n) =>
          band.struck(when, { hz: n.hz * 2, kind: 'glass', len: 3.4, gain: 0.07, attack: 0.09 }),
      },
    ],
  }),
  effects: {
    hello: (band, when, o) =>
      band.blown(when, {
        hz: hz('A5'),
        from: hz('F#5'),
        len: 0.24,
        attack: 0.05,
        gain: 0.2 * o.gain,
        shape: 'sine',
        breath: 0.8,
      }),
    bark: (band, when, o) =>
      [0, 0.18].forEach((d) =>
        band.whoosh(when + d, { from: 700, to: 320, len: 0.09, gain: 1.2 * o.gain, q: 1.5 }),
      ),
  },
};
