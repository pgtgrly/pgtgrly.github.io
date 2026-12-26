/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The closer you fall, the slower it plays. The tempo really does drop at every stop, and the last chord takes most of a minute.
import { song } from './sound/score.js';
import { hz } from './sound/theory.js';

const FALL = [54, 48, 42, 36, 30, 25, 22];
export const plan = {
  room: { size: 6, wet: 0.5, dull: 0.6 },
  places: { deep: { what: 'room', gain: 0.4 } },
  music: song({
    bpm: (stop) => FALL[Math.min(FALL.length - 1, stop)],
    steps: 4,
    bar: 4,
    root: 'C4',
    mode: 'lydian',
    chords: '0 1 0 6 | 5 1 2 1 | 4 1 5 4 | 1 0 0 0',
    parts: [
      {
        hold: 'x - - -',
        size: 4,
        near: 'G3',
        play: (band, when, n) =>
          n.notes.forEach((h, i) =>
            band.pan(i * 0.6 - 0.9).pad(when + i * 0.3, {
              hz: h,
              len: n.len * 0.9,
              gain: 0.05,
              attack: 1.8,
              release: 3,
              cut: 420 - n.mood * 30,
              open: 2.6,
              spread: 11,
            }),
          ),
      },
      {
        bass: 'x - - -',
        play: (band, when, n) => {
          band.pad(when, { hz: n.hz, len: n.len * 0.95, gain: 0.06, attack: 1, release: 2.4, cut: 200 });
          band.pad(when, {
            hz: n.hz / 2,
            len: n.len * 0.95,
            gain: 0.04,
            attack: 1,
            release: 2.4,
            cut: 130,
            shape: 'triangle',
          });
        },
      },
      {
        tune: `4 - 7 6 | 8 - - - | 9 - 7 4 | 8 - - - | 7 - 9 11 | 10 - 8 - | 6 - 4 6 | 5 - - - | 8 - 11 - | 10 - 8 5 | 7 - 9 - | 8 - 6 4 | 5 - 3 - | 4 - - - | 0 - - - | . . . .`,
        play: (band, when, n) =>
          band.struck(when, {
            hz: n.hz * (n.mood > 3 ? 1 : 2),
            kind: 'glass',
            len: 3.6,
            gain: 0.12 * n.loud,
            attack: 0.03,
          }),
      },
      {
        hits: 'x . . . . . . . . . . . . . . .',
        play: (band, when) => band.struck(when, { hz: 65.4, kind: 'gong', len: 8, gain: 0.34, attack: 0.05 }),
      },
    ],
  }),
  effects: {
    // a letter, or an app's picture, comes round from behind
    ping: (band, when, o) =>
      band.struck(when, { hz: 1320 * o.pitch, kind: 'glass', len: 2.4, gain: 0.16 * o.gain }),
    mark: (band, when, o) => {
      band.pan(-0.6).whoosh(when, { from: 240, to: 1300, len: 0.7, gain: 0.2 * o.gain });
      band.pan(0.5).whoosh(when + 0.45, { from: 1300, to: 380, len: 0.9, gain: 0.18 * o.gain });
      band.struck(when + 1.2, { hz: hz('G5'), kind: 'glass', len: 2, gain: 0.14 * o.gain });
    },
    back: (band, when, o) => band.whoosh(when, { from: 900, to: 260, len: 0.8, gain: 0.2 * o.gain }),
    // the bomb is let go
    drop: (band, when, o) => {
      band.tap(when, { what: 'metal', size: 1.6, gain: 0.2 * o.gain });
      band.blown(when + 0.05, {
        hz: 90,
        from: 700,
        len: 2.4,
        gain: 0.13 * o.gain,
        shape: 'sine',
        cut: 1800,
        breath: 0.2,
        vibrato: 30,
      });
    },
    // its clock: every second longer and lower than the one before, like its light
    tick: (band, when, o) => {
      band.tap(when, { what: 'metal', size: 0.5 / o.pitch, hard: 0.8, gain: 0.13 * o.gain });
      band.struck(when, { hz: 1046 * o.pitch, kind: 'glass', len: 0.4 / o.pitch, gain: 0.05 * o.gain });
    },
    // the dog is off, and then he is all round it
    off: (band, when, o) => {
      band.whoosh(when, { from: 380, to: 1800, len: 0.55, gain: 0.16 * o.gain });
      [0, 0.09, 0.18].forEach((d) => band.tap(when + d, { what: 'metal', size: 0.7, gain: 0.08 * o.gain }));
    },
    ring: (band, when, o) =>
      ['C5', 'G5', 'D6', 'E6', 'B6', 'G6', 'D6'].forEach((n, i) =>
        band.pan(Math.sin(i * 0.95) * 0.9).struck(when + i * 0.16, {
          hz: hz(n),
          kind: 'glass',
          len: 2.6,
          gain: 0.075 * o.gain,
          attack: 0.05,
        }),
      ),
    // the hole takes the letters, and pulls at the line until it goes
    taken: (band, when, o) => {
      band.blown(when, {
        hz: 49,
        from: 196,
        len: 4.2,
        gain: 0.16 * o.gain,
        shape: 'sine',
        cut: 900,
        breath: 0.4,
        vibrato: 8,
      });
      band.boom(when + 3.6, { gain: 0.3 * o.gain, len: 2.2, hz: 34 });
    },
    'let go': (band, when, o) => {
      band.string(when, {
        hz: 98,
        from: 196,
        slide: 0.3,
        len: 1.6,
        gain: 0.26 * o.gain,
        bright: 0.6,
        buzz: 0.4,
      });
      band.whoosh(when + 0.05, { from: 1500, to: 300, len: 0.7, gain: 0.14 * o.gain });
    },
    // the places on the way
    land: (band, when, o) => {
      band.brush(when, { hz: 1400, len: 0.5, gain: 0.12 * o.gain });
      band.boom(when, { gain: 0.24 * o.gain, len: 0.6, hz: 52 });
    },
    crack: (band, when, o) => {
      [0, 0.12, 0.31, 0.38, 0.7, 1.1].forEach((d, i) =>
        band
          .pan(Math.sin(i * 2.3) * 0.8)
          .tap(when + d, { what: 'glass', size: 1.4 + (i % 3) * 0.6, hard: 0.9, gain: 0.2 * o.gain }),
      );
      band.boom(when + 0.1, { gain: 0.45 * o.gain, len: 2.4, hz: 38 });
    },
    edge: (band, when, o) => {
      band.duck(when, 0.15, 2.5);
      band.boom(when, { gain: 0.5 * o.gain, len: 2.8, hz: 32 });
      [0.5, 1.05, 1.6].forEach((d, i) => {
        band.pan(i * 0.7 - 0.7).boom(when + d, { gain: 0.22 * o.gain, len: 0.7, hz: 80 - i * 12 });
        band.pan(i * 0.7 - 0.7).brush(when + d + 0.08, { hz: 4200, len: 0.9, gain: 0.08 * o.gain });
      });
    },
    through: (band, when, o) => {
      band.whoosh(when, { from: 200, to: 5200, len: 2.4, gain: 0.2 * o.gain });
      ['C6', 'G6', 'B6'].forEach((n, i) =>
        band.struck(when + 1.4 + i * 0.12, { hz: hz(n), kind: 'glass', len: 3, gain: 0.08 * o.gain }),
      );
    },
    // the two voices: his comes out of a helmet, the dog's too
    hello: (band, when, o) =>
      ['G5', 'C6'].forEach((n, i) =>
        band.keys(when + i * 0.18, { hz: hz(n), len: 1.2, gain: 0.2 * o.gain, bite: 0.8 }),
      ),
    bark: (band, when, o) =>
      [0, 0.2].forEach((d) =>
        band.blown(when + d, {
          hz: 220,
          from: 330,
          len: 0.08,
          gain: 0.34 * o.gain,
          shape: 'square',
          cut: 900,
          vibrato: 0,
        }),
      ),
  },
};
