/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// What the room sounds like: a drum a long way off, a lute that leaves its notes alone, breath through bamboo, and mostly nothing.
import { song } from './sound/score.js';

const WORKSHOP = 4;
const MORNING = 5;

export const plan = {
  room: { size: 3, wet: 0.36, dull: 0.62 },
  places: { night: { what: 'wind', gain: 0.022 } },
  music: song({
    bpm: 50,
    steps: 8,
    bar: 8,
    root: 'D4',
    mode: 'insen',
    chords: '0 0 2 0 | 2 0 3 1 | 0 0 2 3',
    parts: [
      // the lute: short phrases, and time to hear them stop
      {
        tune: `-2 - . . 0 - - - | 1 0 . . -2 - - - | . . . . -3 - -2 - | 0 - - - . . . . |
               2 - 3 - . . 2 1 | 0 - - - . . . . | . . 5 - 4 3 . . | 2 - 1 - 0 - - - |
               . . . . . . -2 -1 | 0 - 1 - 0 - - - | 3 - . 2 1 . 0 - | -2 - - - . . . .`,
        loose: 0.03,
        pan: -0.25,
        play(band, when, n) {
          band.pluck(when, { hz: n.hz, len: 2.6, gain: 0.34 * n.loud, bright: 0.62 });
          band.tap(when, { what: 'wood', gain: 0.05, size: 0.7 }); // the plectrum meets the wood as well
        },
      },
      // the bamboo comes in late and leaves early
      {
        tune: `. . . . . . . . | . . . . . . . . | . . . . 3 - - - | - - 4 - 5 - - - |
               - - - - . . . . | . . . . 6 - 5 - | 4 - - - 3 - - - | . . . . . . . . |
               5 - - - - - 4 - | 3 - - - - - . . | . . 2 - 1 - - - | 0 - - - - - - .`,
        in: [1, 2, 3, 5],
        round: (r) => r % 3 !== 2,
        pan: 0.3,
        play: (band, when, n) =>
          band.blown(when, {
            hz: n.hz,
            len: n.len * 0.92,
            attack: 0.16,
            release: 0.5,
            gain: 0.13,
            breath: 0.5,
            vibrato: 7,
          }),
      },
      // the drum, in another building
      {
        hits: 'X . . . . . . . . . . . . . . . . . . . . . x . . . . . . . . .',
        pan: 0.1,
        play: (band, when, n) => band.tap(when, { what: 'skin', size: 2.6, gain: 0.5 * n.loud }),
      },
      {
        bass: 'x - - - - - - -',
        play: (band, when, n) =>
          band.pad(when, {
            hz: n.hz,
            len: n.len,
            gain: n.mood === MORNING ? 0.1 : 0.06,
            attack: 1.4,
            release: 2,
            cut: 300,
            shape: 'triangle',
          }),
      },
      // somebody is at work
      {
        hits: '. . o . . . x . . o . . . . . .',
        in: [WORKSHOP],
        pan: -0.4,
        loose: 0.03,
        play: (band, when, n) => band.tap(when, { what: 'metal', size: 0.8, gain: 0.07 * n.loud }),
      },
      // it gets light: the chord that was missing all night
      {
        hold: 'x - - - - - - -',
        size: 3,
        near: 'A4',
        in: [MORNING],
        play: (band, when, n) =>
          n.notes.forEach((hz) =>
            band.pad(when, { hz, len: n.len, gain: 0.045, attack: 1.6, release: 2.4, cut: 900 }),
          ),
      },
    ],
  }),
  effects: {
    // silk pulled through a hole, and drawn tight again
    loose: (band, when, o) =>
      band.whoosh(when, { from: 900 * o.pitch, to: 2600, len: 0.32, gain: 0.16 * o.gain, q: 1.6 }),
    draw(band, when, o) {
      band.whoosh(when, { from: 3000, to: 1100, len: 0.24, gain: 0.2 * o.gain, q: 2 });
      band.tap(when + 0.2, { what: 'cloth', gain: 0.5 * o.gain, size: 0.7 });
      band.pluck(when + 0.21, { hz: 146.8 * o.pitch, len: 0.5, gain: 0.12 * o.gain, bright: 0.3 });
    },
    breath: (band, when, o) =>
      band.whoosh(when, { from: 420, to: 260, len: 0.9, gain: 0.12 * o.gain, q: 0.7 }),
    // iron teeth, meeting
    clack(band, when, o) {
      [0, 0.055].forEach((d, i) =>
        band.tap(when + d, {
          what: i ? 'metal' : 'wood',
          gain: (i ? 0.16 : 0.5) * o.gain,
          size: 1.1 / o.pitch,
        }),
      );
    },
    rattle(band, when, o) {
      for (let i = 0; i < 6; i++)
        band.tap(when + i * 0.045 + band.dice() * 0.02, {
          what: i % 2 ? 'plastic' : 'metal',
          gain: 0.16 * o.gain * (1 - i / 8),
          size: 0.6 + band.dice() * 0.5,
        });
      band.struck(when, { hz: 520 * o.pitch, kind: 'bell', len: 0.7, gain: 0.06 * o.gain });
    },
    unhook: (band, when, o) =>
      [0, 0.07].forEach((d, i) =>
        band.tap(when + d, { what: 'metal', gain: 0.2 * o.gain, size: 0.7 + i * 0.3 }),
      ),
    hook(band, when, o) {
      band.tap(when, { what: 'metal', gain: 0.34 * o.gain, size: 1.1 });
      band.struck(when, { hz: 293.7 * o.pitch, kind: 'bell', len: 1.3, gain: 0.09 * o.gain });
    },
    tag(band, when, o) {
      band.tap(when, { what: 'wood', gain: 0.42 * o.gain, size: 0.7 / o.pitch });
      band.tap(when + 0.07, { what: 'wood', gain: 0.16 * o.gain, size: 0.5 / o.pitch });
    },
    // Botch talks through the mask; Fetch wears a bell
    hello: (band, when, o) =>
      [220, 277, 247].forEach((hz, i) =>
        band.blown(when + i * 0.13, {
          hz: hz * o.pitch,
          len: 0.09,
          attack: 0.012,
          release: 0.05,
          gain: 0.3 * o.gain,
          breath: 0.2,
          shape: 'triangle',
        }),
      ),
    bark(band, when, o) {
      [0, 0.17].forEach((d) => {
        band.tap(when + d, { what: 'skin', size: 0.7, gain: 0.7 * o.gain });
        band.blown(when + d, {
          hz: 330 * o.pitch,
          len: 0.05,
          attack: 0.006,
          release: 0.04,
          gain: 0.3 * o.gain,
          breath: 0.4,
          shape: 'triangle',
        });
      });
      band.struck(when + 0.03, { hz: 1760, kind: 'bell', len: 0.5, gain: 0.05 * o.gain });
    },
    fuse(band, when, o) {
      for (let i = 0; i < 30; i++)
        band.tap(when + i * 0.05 + band.dice() * 0.03, {
          what: 'paper',
          gain: (0.08 + 0.006 * i) * o.gain,
          size: 0.3 + band.dice() * 0.4,
        });
      band.whoosh(when, { from: 2200, to: 5200, len: 1.5, gain: 0.07 * o.gain, q: 0.8 });
    },
    bang(band, when, o) {
      band.duck(when, 0.2, 1.6);
      band.boom(when, { gain: 0.9 * o.gain, len: 1.9, hz: 46 });
      band.tap(when, { what: 'skin', size: 2.4, gain: 0.9 * o.gain });
      // leaf coming down
      for (let i = 0; i < 9; i++)
        band.struck(when + 0.5 + i * 0.21 + band.dice() * 0.1, {
          hz: 1174.7 * [1, 1.067, 1.335, 1.5, 1.78][i % 5],
          kind: 'glass',
          len: 0.6,
          gain: 0.03 * o.gain,
        });
    },
    blow: (band, when, o) =>
      band.whoosh(when, { from: 1400, to: 500, len: 0.34, gain: 0.34 * o.gain, q: 0.6 }),
    light(band, when, o) {
      band.tap(when, { what: 'stone', gain: 0.4 * o.gain, size: 0.6 });
      band.whoosh(when + 0.05, { from: 300, to: 1500, len: 0.5, gain: 0.1 * o.gain, q: 0.7 });
    },
    // the whole suit moves, for the first time in a long time
    nod(band, when, o) {
      for (let i = 0; i < 11; i++)
        band.tap(when + i * 0.06 + band.dice() * 0.04, {
          what: ['plastic', 'cloth', 'metal'][i % 3],
          gain: 0.17 * o.gain * (1 - i / 14),
          size: 0.8 + band.dice(),
        });
      band.tap(when, { what: 'skin', size: 2.6, gain: 0.45 * o.gain });
    },
  },
};
