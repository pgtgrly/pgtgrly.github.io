/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// A tired electric piano two floors down, and the rain doing what the drummer would have done.
import { song } from './sound/score.js';
import { hz } from './sound/theory.js';

export const plan = {
  room: { size: 1.5, wet: 0.22, dull: 0.72 },
  places: { rain: { what: 'rain', gain: 0.045 }, street: { what: 'room', gain: 0.2 } },
  music: song({
    bpm: 71,
    steps: 16,
    swing: 0.28,
    bar: 16,
    root: 'Eb4',
    mode: 'major',
    chords: '1 4 0 5 | 1 4 2 5 | 3 4 2 5 | 1 4 0 0',
    parts: [
      {
        hold: 'x - - - - - - . . . x - - - - .',
        size: 5,
        near: 'F4',
        loose: 0.03,
        play: (band, when, n) =>
          n.notes.forEach((h, i) =>
            band.keys(when + i * 0.012, { hz: h, len: 1.6, gain: 0.062 * n.loud, bite: 0.8 }),
          ),
      },
      {
        bass: 'x - - - - - - x - - 4 - - - - -',
        play: (band, when, n) => band.bass(when, { hz: n.hz, len: 0.6, gain: 0.34, cut: 260 }),
      },
      {
        tune: `. . 5 - 7 - 8 - - - 7 - 5 - - - | 6 - - - 4 - 3 - - - . . . . . . | . . 4 - 6 - 9 - - - 8 - 7 - - - | 7 - - - 5 - - - 4 - . . . . . . |
               . . 8 - 7 - 5 - - - 3 - 5 - - - | 4 - - - 6 - 8 - - - - - . . . . | . . 8 - 9 - 8 - 6 - - - 4 - - - | 5 - - - - - - - . . . . . . . . |
               . . 7 - 9 - 10 - - - 9 - 7 - - - | 8 - - - 6 - 4 - - - . . . . . . | . . 6 - 8 - 6 - 4 - - - 2 - - - | 4 - - - 2 - 0 - - - . . . . . . |
               . . 1 - 3 - 5 - - - 7 - 5 - - - | 6 - - - 3 - 1 - - - . . . . . . | 2 - - - - - - - . . . . . . . . | . . . . . . . . . . . . . . . .`,
        round: (r) => r % 3 !== 1,
        loose: 0.03,
        play: (band, when, n) => band.keys(when, { hz: n.hz * 2, len: 1.5, gain: 0.15 * n.loud, bite: 1.1 }),
      },
      {
        hits: 'X . . . . . . . . . X . . . . .',
        loud: (stop) => (stop > 0 ? 1 : 0),
        play: (band, when, n) => band.kick(when, { gain: 0.32 * n.loud, hz: 50, snap: 2 }),
      },
      {
        hits: '. . . . x . . o . . . . x . . .',
        loud: (stop) => (stop > 0 ? 1 : 0),
        play: (band, when, n) => band.snare(when, { gain: 0.11 * n.loud, cut: 1200, len: 0.12 }),
      },
      // drops off the gutter
      {
        hits: '. . o . . . . x . . . o . . . . . x . . . . o',
        pan: 0.6,
        play: (band, when, n) =>
          band.drip(when, { hz: 900 + 700 * band.dice(), gain: 0.07 * n.loud, len: 0.06 }),
      },
    ],
  }),
  effects: {
    // a wet fingertip: two notes that slip
    squeak: (band, when, o) =>
      band.blown(when, {
        hz: 1180 + 300 * band.dice(),
        from: 860,
        len: 0.07 + 0.06 * band.dice(),
        gain: 0.05 * o.gain,
        shape: 'triangle',
        cut: 3200,
        breath: 0.7,
        vibrato: 0,
      }),
    squeegee: (band, when, o) => {
      band.whoosh(when, { len: 1.7, gain: 0.1 * o.gain, from: 2400, to: 900, q: 0.8 });
      band.blown(when + 0.2, {
        hz: 640,
        from: 780,
        len: 1.1,
        gain: 0.025 * o.gain,
        shape: 'triangle',
        cut: 1800,
        breath: 0.6,
        vibrato: 30,
      });
    },
    breath: (band, when, o) =>
      band.whoosh(when, { len: 1.3, gain: 0.16 * o.gain, from: 420, to: 900, q: 0.5 }),
    knock: (band, when, o) =>
      [0, 0.13].forEach((d) =>
        band.tap(when + d, { what: 'glass', gain: 0.4 * o.gain, size: 2.2, hard: 0.4 }),
      ),
    peck: (band, when, o) => band.tap(when, { what: 'glass', gain: 0.22 * o.gain, size: 0.9, hard: 0.7 }),
    drop: (band, when, o) => band.drip(when, { hz: 640 * o.pitch, gain: 0.22 * o.gain, len: 0.1 }),
    // the big one drinks a small one, and lets go
    drink: (band, when, o) =>
      band.drip(when, { hz: 260 * o.pitch + 90 * band.dice(), gain: 0.3 * o.gain, len: 0.14 }),
    plop: (band, when, o) => {
      band.drip(when, { hz: 150, gain: 0.5 * o.gain, len: 0.4 });
      band.whoosh(when + 0.1, { len: 1.1, gain: 0.14 * o.gain, from: 900, to: 260, q: 0.7 });
    },
    // the race has a winner
    first: (band, when, o) =>
      ['Eb5', 'G5', 'Bb5'].forEach((n, i) =>
        band.keys(when + i * 0.09, { hz: hz(n), len: 0.7, gain: 0.16 * o.gain }),
      ),
    // the sign: a crack, a deep thud, and the hum of the street running down
    bang: (band, when, o) => {
      band.tap(when, { what: 'metal', gain: 0.3 * o.gain, size: 1.6, hard: 1 });
      band.boom(when, { gain: 0.6 * o.gain, len: 1.2, hz: 46 });
      band.pad(when, { hz: 100, len: 0.9, gain: 0.08 * o.gain, shape: 'sawtooth' });
      band.pad(when + 4.2, { hz: 100, len: 1.8, gain: 0.04 * o.gain, shape: 'sawtooth' });
    },
    thunder: (band, when, o) => {
      band.boom(when, { gain: 0.5 * o.gain, len: 3.2, hz: 38 });
      band.boom(when + 0.7, { gain: 0.3 * o.gain, len: 3.6, hz: 33 });
      band.whoosh(when, { len: 3, gain: 0.12 * o.gain, from: 220, to: 90, q: 0.4 });
    },
    // far away, and it goes further
    siren: (band, when, o) =>
      Array.from({ length: 10 }, (_, i) =>
        band.blown(when + i * 0.85, {
          hz: i % 2 ? 610 : 820,
          len: 0.8,
          gain: 0.02 * o.gain * (1 - Math.abs(i - 4.5) / 6),
          shape: 'triangle',
          cut: 1100,
          breath: 0,
          vibrato: 0,
        }),
      ),
    sash: (band, when, o) => {
      band.whoosh(when, { len: 0.7, gain: 0.16 * o.gain, from: 260, to: 620, q: 0.9 });
      band.tap(when + 0.62, { what: 'wood', gain: 0.4 * o.gain, size: 2, hard: 0.5 });
    },
    wings: (band, when, o) =>
      Array.from({ length: 7 }, (_, i) =>
        band.brush(when + i * 0.055, { gain: 0.09 * o.gain * (1 - i / 8), len: 0.05, hz: 1500 + i * 120 }),
      ),
    chirp: (band, when, o) =>
      [0, 0.11, 0.2].forEach((d, i) =>
        band.chip(when + d, {
          hz: 3300 + 500 * band.dice(),
          len: 0.05,
          gain: 0.03 * o.gain,
          duty: 0.5,
          slide: i ? 0.8 : 1.25,
        }),
      ),
    // Botch says two notes, Fetch says woof
    hello: (band, when, o) =>
      ['Bb5', 'Eb6'].forEach((n, i) =>
        band.keys(when + i * 0.12, { hz: hz(n), len: 0.5, gain: 0.18 * o.gain }),
      ),
    bark: (band, when, o) =>
      [0, 0.15].forEach((d) =>
        band.blown(when + d, {
          hz: 360,
          from: 200,
          len: 0.05,
          gain: 0.3 * o.gain,
          shape: 'sawtooth',
          cut: 800,
          breath: 0.4,
          vibrato: 0,
        }),
      ),
  },
};
