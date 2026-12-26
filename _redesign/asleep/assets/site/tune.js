/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// A lullaby at the speed of something very large breathing. In for two bars, out for two.
import { song } from './sound/score.js';
import { hz } from './sound/theory.js';

export const plan = {
  room: { size: 2.0, wet: 0.24, dull: 0.72 },
  places: { night: { what: 'room', gain: 0.14 } },
  music: song({
    bpm: 84,
    steps: 8,
    bar: 6,
    root: 'Eb4',
    mode: 'major',
    chords: '0 0 3 3 | 0 0 4 4 | 5 5 3 3 | 1 4 0 0',
    parts: [
      // the breath
      {
        hits: 'x - - - - - - - - - - - . . . . . . . . . . . .',
        play: (band, when) => {
          band.whoosh(when, { from: 170, to: 420, len: 3.4, gain: 0.42, q: 0.8 });
          band.whoosh(when + 4.1, { from: 380, to: 130, len: 3.9, gain: 0.5, q: 0.8 });
        },
      },
      {
        hold: 'x - - - - - - - - - - -',
        near: 'G3',
        play: (band, when, n) =>
          n.notes.forEach((h) =>
            band.pad(when, {
              hz: h,
              len: n.len * 0.7,
              gain: 0.05,
              attack: 1.8,
              release: 2.2,
              cut: 420,
              shape: 'triangle',
            }),
          ),
      },
      {
        tune: `4 - - - 2 - | 4 - - - - - | 5 - - - 3 - | 5 - - - - - | 4 - - - 7 - | 4 - - - 2 - | 1 - - - - - | . . . . . . |
               2 - - - 5 - | 7 - - - - - | 5 - - - 3 - | 3 - - - - - | 5 - - - 3 - | 1 - - - 3 - | 0 - - - - - | . . . . . .`,
        round: (r) => r % 3 !== 2,
        loose: 0.03,
        loud: (stop) => (stop >= 5 ? 0.6 : 1),
        play: (band, when, n) =>
          band.struck(when, { hz: n.hz * 2, kind: 'musicbox', len: 2, gain: 0.16 * n.loud }),
      },
      {
        hand: '0 - 1 - 2 - | . . 1 - . .',
        near: 'Bb3',
        loose: 0.03,
        play: (band, when, n) => band.pluck(when, { hz: n.hz, len: 1.8, gain: 0.15, bright: 0.2 }),
      },
      {
        bass: 'x - - - - -',
        play: (band, when, n) => band.pluck(when, { hz: n.hz, len: 2.4, gain: 0.24, bright: 0.1 }),
      },
    ],
  }),
  // what the visitor does, and the noise it makes (see sound/along.js)
  on: {
    '[data-light]': ['fuse', ['burst', { wait: 2 }]],
    scene: 'stroke',
    stroke: 'stroke',
    stop: 'sigh',
    app: 'sigh',
  },
  effects: {
    stroke: (band, when, o) => band.brush(when, { hz: 800, len: 0.34, gain: 0.3 * o.gain }),
    sigh: (band, when, o) => band.whoosh(when, { from: 260, to: 520, len: 1.8, gain: 0.3 * o.gain }),
    fuse: (band, when, o) => band.brush(when, { hz: 4200, len: 1.9, gain: 0.1 * o.gain }),
    burst: (band, when, o) => {
      band.tap(when, { what: 'cloth', size: 2, gain: 0.7 * o.gain });
      band.whoosh(when, { from: 900, to: 300, len: 0.8, gain: 0.2 * o.gain });
    }, // a very soft bang: nobody wants to wake it
    hello: (band, when, o) =>
      ['Bb5', 'Eb6'].forEach((n, i) =>
        band.struck(when + i * 0.18, { hz: hz(n), kind: 'musicbox', len: 0.9, gain: 0.16 * o.gain }),
      ),
    bark: (band, when, o) =>
      band.blown(when, {
        hz: 300,
        from: 210,
        len: 0.07,
        gain: 0.16 * o.gain,
        breath: 0.8,
        cut: 700,
        vibrato: 0,
      }),
  },
};
