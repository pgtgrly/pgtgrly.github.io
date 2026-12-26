/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// A slow waltz on wine glasses while the bath fills. The letters of the name are glasses from the same set.
import { song } from './sound/score.js';

const STEPS = [0, 2, 4, 6, 7, 9, 11]; // the lydian scale, in semitones above E

export const plan = {
  room: { size: 2.2, wet: 0.32, dull: 0.3 },
  places: { tap: { what: 'underwater', gain: 0.05 } },
  music: song({
    bpm: 87,
    steps: 8,
    bar: 6,
    root: 'E4',
    mode: 'lydian',
    chords: '0 2 1 0 | 5 1 4 1 | 0 2 5 1 | 6 1 0 0',
    parts: [
      {
        tune: `4 - - - 6 - | 8 - - - 6 - | 5 - - - 3 - | 4 - - - - . | 7 - - - 9 - | 8 - - - 10 - | 8 - - - 6 - | 5 - - - - . |
               9 - - - 7 - | 6 - - - 4 - | 5 - - - 7 - | 8 - - - - . | 6 - - - 8 - | 5 - - - 3 - | 2 - - - 4 - | 0 - - - - .`,
        round: (r) => r % 3 !== 2,
        loose: 0.03,
        play: (band, when, n) =>
          [
            [1, 1],
            [2.32, 0.12],
          ].forEach(([k, g]) =>
            band.blown(when, {
              hz: n.hz * 2 * k,
              len: n.len * 0.8,
              attack: 0.09,
              release: 0.6,
              gain: 0.1 * g * n.loud,
              shape: 'sine',
              cut: 8000,
              breath: 0.05,
              vibrato: 6,
            }),
          ),
      },
      {
        hand: '. . 1 - 2 -',
        near: 'B4',
        loose: 0.02,
        pan: -0.3,
        play: (band, when, n) =>
          band.struck(when, { hz: n.hz, kind: 'glass', len: 1.1, gain: 0.12 * n.loud }),
      },
      {
        bass: 'x - - - - -',
        play: (band, when, n) =>
          band.pad(when, {
            hz: n.hz,
            len: n.len * 0.7,
            gain: 0.11,
            attack: 0.25,
            release: 0.9,
            cut: 360,
            shape: 'triangle',
          }),
      },
      {
        hits: '. . . . . x . . . . . . . . o . . . . . . . . . . x . . . .',
        pan: 0.6,
        play: (band, when, n) =>
          band.drip(when, { hz: 800 + 600 * band.dice(), gain: 0.12 * n.loud, len: 0.08 }),
      },
    ],
  }),
  effects: {
    // Botch: two drops into a copper boiler, the second one higher
    hello(band, when, o) {
      [349, 523].forEach((hz, i) => {
        band.drip(when + i * 0.15, { hz: hz * o.pitch, gain: 0.36 * o.gain, len: 0.12 });
        band.struck(when + i * 0.15, { hz: hz * 2 * o.pitch, kind: 'glass', len: 0.5, gain: 0.07 * o.gain });
      });
      band.tap(when + 0.34, { what: 'metal', gain: 0.1 * o.gain, size: 0.6, hard: 0.5 });
    },
    // Fetch: two barks from under a head of foam
    bark(band, when, o) {
      [0, 0.17].forEach((d, i) => {
        band.blown(when + d, {
          hz: (330 + i * 40) * o.pitch,
          from: 190,
          len: 0.055,
          attack: 0.008,
          release: 0.07,
          gain: 0.3 * o.gain,
          shape: 'sawtooth',
          breath: 0.6,
          vibrato: 0,
          cut: 1300,
        });
        band.drip(when + d + 0.05, { hz: 640 + i * 200, gain: 0.2 * o.gain, len: 0.07 });
      });
    },
    breath: (band, when, o) =>
      band.whoosh(when, { len: 0.3, gain: 0.07 * o.gain, from: 560 + 80 * band.dice(), to: 700, q: 0.9 }),
    // a film that bursts: a tick of spray and a small round note, lower for a big one
    pop(band, when, o) {
      const k = o.size ?? 0.5;
      band.brush(when, { gain: 0.16 * o.gain, len: 0.025 + k * 0.05, hz: 5200 - k * 2600 });
      band.drip(when + 0.004, { hz: (980 - k * 560) * o.pitch, gain: 0.26 * o.gain, len: 0.05 + k * 0.05 });
    },
    // a bubble that comes loose
    free: (band, when, o) =>
      band.drip(when, { hz: Math.max(260, 760 - (o.size ?? 30) * 4), gain: 0.2 * o.gain, len: 0.14 }),
    join: (band, when, o) => band.drip(when, { hz: 560 + 120 * band.dice(), gain: 0.08 * o.gain, len: 0.05 }),
    // each letter of the name is a wine glass of its own
    glass(band, when, o) {
      const hz =
        329.63 * 2 ** (STEPS[(o.step ?? 0) % STEPS.length] / 12 + Math.floor((o.step ?? 0) / STEPS.length));
      band.struck(when, { hz, kind: 'glass', len: 2.2, gain: 0.2 * o.gain });
      band.blown(when + 0.02, {
        hz,
        len: 0.5,
        attack: 0.12,
        release: 0.9,
        gain: 0.06 * o.gain,
        shape: 'sine',
        cut: 6000,
        breath: 0.04,
        vibrato: 5,
      });
    },
    // something the size of a dog goes under, or comes up
    splash(band, when, o) {
      band.whoosh(when, { len: 0.34, gain: 0.16 * o.gain, from: 1500, to: 480, q: 0.6 });
      for (let i = 0; i < 9; i++)
        band.drip(when + 0.05 + band.dice() * 0.42, {
          hz: 420 + 900 * band.dice(),
          gain: 0.12 * o.gain,
          len: 0.05,
        });
    },
    // a bath bomb: it fizzes, faster and faster
    fuse(band, when, o) {
      for (let i = 0; i < 34; i++)
        band.brush(when + 1.85 * (1 - (1 - i / 34) ** 1.5), {
          gain: (0.05 + 0.08 * (i / 34)) * o.gain,
          len: 0.05,
          hz: 4200 + 3000 * band.dice(),
        });
    },
    bang(band, when, o) {
      band.duck(when, 0.25, 1);
      band.boom(when, { gain: 0.62 * o.gain, len: 1.1, hz: 52 });
      band.whoosh(when + 0.03, { len: 0.7, gain: 0.26 * o.gain, from: 900, to: 240, q: 0.5 });
      for (let i = 0; i < 20; i++)
        band.drip(when + 0.2 + band.dice() * 1.1, {
          hz: 480 + 1000 * band.dice(),
          gain: 0.13 * o.gain,
          len: 0.06,
        });
    },
    // the word comes right
    spelt: (band, when, o) =>
      [4, 6, 8, 11].forEach((d, i) =>
        band.struck(when + i * 0.13, {
          hz: 329.63 * 2 ** (STEPS[d % 7] / 12 + Math.floor(d / 7)),
          kind: 'glass',
          len: 1.3,
          gain: 0.16 * o.gain,
        }),
      ),
    // two louvred shutters on old hinges
    shutters(band, when, o) {
      for (let i = 0; i < 5; i++)
        band.tap(when + i * 0.12 + band.dice() * 0.03, {
          what: 'wood',
          gain: 0.12 * o.gain,
          size: 0.9,
          hard: 0.35,
        });
      band.whoosh(when + 0.1, { len: 1.3, gain: 0.07 * o.gain, from: 380, to: 900, q: 0.7 });
    },
  },
};
