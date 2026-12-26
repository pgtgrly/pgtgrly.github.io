/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Wet fingers on the rims of three glasses. Slow beats between them, like light through a wave.
import { song } from './sound/score.js';
import { hz } from './sound/theory.js';

const rim = (band, when, hertz, len, gain) =>
  [
    [1, 1],
    [1.003, 0.8],
    [2.01, 0.12],
  ].forEach(([k, g]) =>
    band.blown(when, {
      hz: hertz * k,
      len,
      attack: 0.6,
      release: 1.4,
      gain: gain * g,
      shape: 'sine',
      cut: 6000,
      breath: 0.04,
      vibrato: 0,
    }),
  );
const chime = (band, when, note, gain, len) =>
  band.struck(when, { hz: hz(note), kind: 'glass', len, gain, attack: 0.003 });

export const plan = {
  room: { size: 3.2, wet: 0.36, dull: 0.35 },
  music: song({
    bpm: 52,
    steps: 8,
    bar: 8,
    root: 'A4',
    mode: 'lydian',
    chords: '0 1 0 2 | 5 1 4 1 | 0 6 5 1 | 0 1 0 0',
    parts: [
      {
        hand: '0 - - - 2 - - -',
        near: 'E4',
        pan: -0.5,
        play: (band, when, n) => rim(band, when, n.hz, n.len, 0.085),
      },
      {
        hand: '. . 1 - - - 3 -',
        near: 'A4',
        pan: 0.5,
        in: [1, 2, 3, 4, 5],
        play: (band, when, n) => rim(band, when, n.hz, n.len, 0.06),
      },
      {
        bass: 'x - - - - - - -',
        play: (band, when, n) =>
          band.pad(when, {
            hz: n.hz,
            len: n.len * 0.9,
            gain: 0.1,
            attack: 1.4,
            release: 2,
            cut: 320,
            shape: 'triangle',
          }),
      },
      {
        tune: `4 - - 6 7 - 9 - | 8 - - - 5 - - . | 4 - - 2 4 - 7 - | 6 - - - - - . . |
               5 - - 7 9 - 7 - | 8 - - - 10 - - . | 6 - - 8 6 - 4 - | 5 - - - 3 - . . |
               9 - - 7 4 - 7 - | 8 - - - 6 - - . | 7 - - 9 7 - 5 - | 5 - - - 1 - . . |
               2 - - 4 7 - 4 - | 3 - - - 1 - - . | 0 - - - - - - - | . . . . . . . .`,
        round: (r) => r % 2 === 0,
        loose: 0.04,
        play: (band, when, n) =>
          band.struck(when, { hz: n.hz * 2, kind: 'glass', len: 2.2, gain: 0.13 * n.loud, attack: 0.006 }),
      },
    ],
  }),
  effects: {
    // what the two of them say, on glass
    hello: (band, when, o) =>
      ['E6', 'A6', 'C#7'].forEach((n, i) => chime(band, when + i * 0.12, n, 0.2 * o.gain, 1)),
    bark: (band, when, o) =>
      [0, 0.15].forEach((d) => {
        band.tap(when + d, { what: 'glass', size: 1.6, gain: 0.5 * o.gain });
        chime(band, when + d, d ? 'B4' : 'E5', 0.2 * o.gain, 0.22);
      }),
    happy: (band, when, o) =>
      ['B5', 'C#6', 'E6', 'C#6', 'E6'].forEach((n, i) =>
        chime(band, when + i * 0.065, n, 0.13 * o.gain, 0.3),
      ),
    purr: (band, when, o) =>
      ['A4', 'E5', 'A5'].forEach((n, i) => rim(band, when + i * 0.09, hz(n), 0.7, 0.07 * o.gain)),
    paw: (band, when, o) => band.tap(when, { what: 'glass', gain: 0.1 * o.gain, size: 0.7, hard: 0.2 }),
    // hands on the glass
    ting: (band, when, o) => chime(band, when, o.note ?? 'A5', 0.3 * o.gain, 2.6),
    clink: (band, when, o) =>
      [0, 0.11, 0.19].forEach((d, i) =>
        band.tap(when + d, { what: 'glass', gain: 0.2 * o.gain, size: 0.6 - i * 0.12, hard: 0.8 }),
      ),
    stir: (band, when, o) =>
      ['A4', 'C#5', 'E5', 'G#5', 'B5'].forEach((n, i) =>
        rim(band, when + i * 0.07, hz(n), 0.9, 0.06 * o.gain),
      ),
    gather: (band, when, o) => band.whoosh(when, { len: 0.7, gain: 0.2 * o.gain, from: 500, to: 2400 }),
    pass: (band, when, o) => band.whoosh(when, { len: 1.3, gain: 0.16 * o.gain, from: 420, to: 1500 }),
    burn: (band, when, o) => band.whoosh(when, { len: 0.16, gain: 0.18 * o.gain, from: 5200, to: 3400 }),
    // the studio
    fuse: (band, when, { gain = 1, len = 2.6 }) => {
      band.whoosh(when, { len: 0.4, gain: 0.2 * gain, from: 1600, to: 4200 });
      for (let t = 0; t < len; t += 0.05)
        band.tap(when + t + band.dice() * 0.02, {
          what: 'metal',
          gain: (0.03 + band.dice() * 0.05) * gain,
          size: 0.3,
        });
    },
    slosh: (band, when, o) => {
      band.whoosh(when, { len: 0.9, gain: 0.2 * o.gain, from: 340, to: 1300 });
      band.drip(when + 0.22, { hz: 760, gain: 0.16 * o.gain });
      band.drip(when + 0.4, { hz: 1010, gain: 0.12 * o.gain });
    },
    // ice, cracking, and all its splinters
    bang: (band, when, o) => {
      band.duck(when, 0.2, 1.6);
      band.boom(when, { gain: 0.8 * o.gain, len: 1.2 });
      for (let i = 0; i < 16; i++)
        band.tap(when + band.dice() ** 2 * 0.8, {
          what: 'glass',
          gain: (0.12 + band.dice() * 0.24) * o.gain,
          size: 0.4 + band.dice() * 1.3,
          hard: 0.9,
        });
    },
  },
};
