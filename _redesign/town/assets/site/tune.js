/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Somebody whistling on the way to the shop, a double bass behind them, and a broom.
import { song } from './sound/score.js';
import { hz } from './sound/theory.js';

export const plan = {
  room: { size: 0.9, wet: 0.12, dull: 0.5 },
  places: {
    street: { what: { kind: 'brown', type: 'lowpass', hz: 260, q: 0.4, sway: [0.13, 90] }, gain: 0.16 },
    rain: { what: 'rain', gain: 0.09 },
  },
  // it rains when it rains: see town/sound.js
  moved: (places, stop, when) => stop < 0 || places.rain.level(0, when, 0.1),
  music: song({
    bpm: 105,
    steps: 8,
    swing: 0.32,
    bar: 8,
    root: 'C4',
    mode: 'major',
    chords: '0 5 1 4 | 0 5 3 4 | 2 5 1 4 | 3 1 4 0',
    parts: [
      {
        tune: `4 - 5 4 2 - 0 - | 2 - 4 - 5 - - . | 3 - 5 3 1 - 3 - | 4 - - 3 4 - . . |
               7 - 6 4 2 - 4 - | 5 - 4 2 0 - - . | 3 - 5 7 - 5 3 - | 4 - 3 1 - - . . |
               4 - 6 4 2 - 4 - | 7 - 5 - 2 - - . | 5 - 3 1 3 - 5 - | 6 - - 4 6 - . . |
               7 - 5 3 5 - 7 - | 8 - 5 - 3 - 1 - | 4 - 3 - 1 - -1 - | 0 - - - - . . .`,
        round: (r) => r % 3 !== 2,
        play: (band, when, n) =>
          band.blown(when, {
            hz: n.hz * 2,
            len: n.len * 0.9,
            gain: 0.11 * n.loud,
            shape: 'sine',
            breath: 0.5,
            vibrato: 26,
            from: n.hz * 1.9,
          }),
      },
      {
        bass: 'x - . . 4 - . . | x - . . 4 - 2 .',
        play: (band, when, n) => band.pluck(when, { hz: n.hz, len: 0.8, gain: 0.5, bright: 0.12 }),
      },
      {
        hold: '. . x . . . x .',
        near: 'E4',
        pan: -0.35,
        play: (band, when, n) =>
          n.notes.forEach((h, i) =>
            band.pluck(when + i * 0.008, { hz: h, len: 0.35, gain: 0.13, bright: 0.4 }),
          ),
      },
      {
        hits: 'x . x o x . x o',
        pan: 0.3,
        play: (band, when, n) => band.brush(when, { gain: 0.08 * n.loud, len: 0.16 }),
      },
    ],
  }),
  effects: {
    hello: (band, when, o) =>
      [0, 0.16].forEach((d, i) =>
        band.blown(when + d, {
          hz: hz(i ? 'C6' : 'G5'),
          len: 0.12,
          gain: 0.14 * o.gain,
          shape: 'sine',
          breath: 0.6,
        }),
      ),
    bark: (band, when, o) =>
      [0, 0.17].forEach((d) =>
        band.blown(when + d, {
          hz: 520,
          from: 300,
          len: 0.05,
          gain: 0.3 * o.gain,
          shape: 'sawtooth',
          cut: 1700,
          breath: 0.3,
          vibrato: 0,
        }),
      ),
    // two notes of a rubber horn
    honk: (band, when, o) => {
      const f = 392 * (0.9 + band.dice() * 0.3) * o.pitch;
      [0, 0.17].forEach((d, i) => band.horn(when + d, { hz: f, len: i ? 0.2 : 0.1, gain: 0.2 * o.gain }));
    },
    // the train's
    horn: (band, when, o) => {
      for (const f of ['D#4', 'F#4', 'A4']) band.horn(when, { hz: hz(f), len: 1, gain: 0.12 * o.gain });
    },
    moo: (band, when, { size = 1, gain }) => {
      const k = 1 / Math.sqrt(size);
      band.blown(when, {
        hz: 118 * k,
        from: 165 * k,
        len: 1 * Math.sqrt(size),
        gain: 0.34 * gain,
        shape: 'sawtooth',
        cut: 700,
        breath: 0.25,
        vibrato: 9,
      });
    },
    crow: (band, when, o) => {
      for (const d of [0, 0.27, 0.54])
        band.blown(when + d, {
          hz: 640,
          from: 900,
          len: 0.14,
          gain: 0.09 * o.gain,
          shape: 'sawtooth',
          cut: 2400,
          breath: 0.7,
          vibrato: 0,
        });
    },
    // a letter comes to rest
    tick: (band, when, o) => band.tap(when, { what: 'plastic', gain: 0.34 * o.gain, size: 1.3 * o.pitch }),
    clank: (band, when, o) => {
      band.tap(when, { what: 'metal', gain: 0.3 * o.gain, size: 3.2 });
      band.tap(when + 0.05, { what: 'wood', gain: 0.4 * o.gain, size: 2.4 });
    },
    // a roof comes off
    lid: (band, when, o) => {
      band.whoosh(when, { len: 0.45, gain: 0.2 * o.gain, from: 400, to: 1900 });
      band.tap(when + 0.02, { what: 'stone', gain: 0.24 * o.gain, size: 1.4 });
    },
    lever: (band, when, o) =>
      [0, 0.09, 0.18, 0.27].forEach((d, i) =>
        band.tap(when + d, { what: 'metal', gain: 0.16 * o.gain, size: 1.8 - i * 0.2 }),
      ),
    fuse: (band, when, o) =>
      band.whoosh(when, { len: 1.4, gain: 0.3 * o.gain, from: 3800, to: 8200, q: 0.6 }),
    bang: (band, when, o) => {
      band.duck(when, 0.25, 1.4);
      band.boom(when, { gain: 0.85 * o.gain, len: 1.6 });
      [0.5, 0.74, 1.1, 1.25].forEach((d) =>
        band.tap(when + d, { what: 'metal', gain: 0.12 * o.gain, size: 1.2 + d }),
      );
    },
    // the whole word is up: the first notes of the tune, all at once
    spelt: (band, when, o) =>
      ['C5', 'E5', 'G5', 'C6', 'E6'].forEach((n, i) =>
        band.struck(when + i * 0.09, { hz: hz(n), kind: 'musicbox', len: 0.9, gain: 0.2 * o.gain }),
      ),
    crack: (band, when, o) => band.tap(when, { what: 'wood', gain: 0.5 * o.gain, size: 0.8, hard: 1 }),
    bell: (band, when, o) => band.struck(when, { hz: hz('D5'), kind: 'bell', len: 3, gain: 0.3 * o.gain }),
    beat: (band, when, o) => band.drum(when, { hz: 98, kind: 'ring', gain: 0.4 * o.gain }),
  },
};
