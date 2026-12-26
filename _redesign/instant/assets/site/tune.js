/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// One second of an orchestra, held for a minute. You can hear the chord turn over in the light.
import { song } from './sound/score.js';
import { hz } from './sound/theory.js';

export const plan = {
  room: { size: 5, wet: 0.46, dull: 0.3 },
  music: song({
    bpm: 60,
    steps: 4,
    bar: 8,
    root: 'Bb3',
    mode: 'lydian',
    chords: '0 1 5 4 | 2 1 0 0',
    parts: [
      {
        hold: 'x - - - - - - -',
        size: 5,
        near: 'F4',
        play: (band, when, n) =>
          n.notes.forEach((h, i) =>
            band.pan(i * 0.4 - 0.8).pad(when + i * 0.8, {
              hz: h * (i > 2 ? 2 : 1),
              len: n.len - i * 0.7,
              gain: 0.036,
              attack: 2.4,
              release: 3.4,
              cut: 900 + i * 300,
              open: 2,
              spread: 7,
            }),
          ),
      },
      {
        bass: 'x - - - - - - -',
        play: (band, when, n) =>
          band.pad(when, { hz: n.hz, len: n.len * 0.9, gain: 0.12, attack: 1.6, release: 3, cut: 220 }),
      },
      // splinters, each on its own way out
      {
        hand: '. 5 . . 7 . . . 6 . . . 8 . . 5 . . . . 9 . .',
        near: 'F5',
        play: (band, when, n) =>
          band.pan(band.dice() * 1.8 - 0.9).struck(when + band.dice() * 0.7, {
            hz: n.hz,
            kind: 'glass',
            len: 2.8,
            gain: 0.09,
            attack: 0.004,
          }),
      },
      {
        hits: 'x . . . . . . .',
        play: (band, when) => band.kick(when, { hz: 38, gain: 0.24, len: 1.1, snap: 1.6 }),
      },
    ],
  }),
  effects: {
    hello: (band, when, o) =>
      ['F6', 'Bb6'].forEach((n, i) =>
        band.struck(when + i * 0.14, { hz: hz(n), kind: 'glass', len: 0.9, gain: 0.22 * o.gain }),
      ),
    bark: (band, when, o) =>
      [0, 0.15].forEach((d) => band.tap(when + d, { what: 'glass', size: 1.9, gain: 0.4 * o.gain })),
  },
};
