/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Slow strings for a sky going dark. Each chord leans into the next the way the flock leans.
import { song } from './sound/score.js';

export const plan = {
  room: { size: 3.4, wet: 0.38, dull: 0.5 },
  places: { marsh: { what: 'wind', gain: 0.06 } },
  music: song({
    bpm: 50,
    steps: 8,
    bar: 12,
    root: 'D4',
    mode: 'major',
    chords: '0 5 3 1 | 2 5 1 4',
    parts: [
      {
        hold: 'x - - - - - - - - - - -',
        size: 4,
        near: 'F#3',
        play: (band, when, n) =>
          n.notes.forEach((h, i) =>
            band.pan(i / 2 - 0.75).pad(when + i * 0.12, {
              hz: h,
              len: n.len - 1,
              gain: 0.05,
              attack: 2.2,
              release: 2.6,
              cut: 700,
              open: 2.4,
            }),
          ),
      },
      {
        bass: 'x - - - - - - - 4 - - -',
        play: (band, when, n) =>
          band.pad(when, { hz: n.hz, len: n.len * 0.8, gain: 0.12, attack: 0.9, release: 1.6, cut: 260 }),
      },
      {
        tune: `4 - - - - - 2 - 4 - 6 - | 7 - - - - - 4 - 2 - - - | 5 - - - - - 7 - 9 - 7 - | 8 - - - - - 5 - 3 - - - |
               4 - - - 6 - 8 - - - 6 - | 7 - - - - - 9 - 7 - 4 - | 5 - - - 3 - 1 - - - 3 - | 4 - - - - - 1 - - - . .`,
        round: (r) => r % 2 === 0,
        loose: 0.06,
        play: (band, when, n) =>
          band.blown(when, {
            hz: n.hz * 2,
            len: n.len * 0.98,
            gain: 0.09,
            attack: 0.18,
            release: 0.4,
            shape: 'sawtooth',
            cut: 2200,
            breath: 0.06,
            vibrato: 16,
          }),
      },
      // a few birds that did not hear
      {
        hand: '. . . 5 . . . . . . . . . 7 . . . . . . . 6 . . . . . . . .',
        near: 'A5',
        pan: 0.6,
        play: (band, when, n) =>
          band.blown(when, {
            hz: n.hz * 2,
            from: n.hz * 2.4,
            len: 0.05,
            gain: 0.03,
            shape: 'sine',
            breath: 0.8,
          }),
      },
    ],
  }),
  effects: {
    // twenty thousand wings, going over
    wings: (band, when, o) => {
      band.pan(o.pan).whoosh(when, { from: 320, to: 1500, len: 1.1, gain: 0.2 * o.gain, q: 0.7 });
      band
        .pan(-o.pan * 0.6)
        .whoosh(when + 0.22, { from: 900, to: 380, len: 1.3, gain: 0.14 * o.gain, q: 0.6 });
    },
    turn: (band, when, o) => {
      band.whoosh(when, { from: 500, to: 2100, len: 0.7, gain: 0.16 * o.gain, q: 0.8 });
      band.whoosh(when + 0.35, { from: 1500, to: 420, len: 0.9, gain: 0.12 * o.gain, q: 0.7 });
    },
    // the flock says it back: the same bark, high, out of tune, and from everywhere
    mimic: (band, when, o) => {
      band.whoosh(when, { from: 420, to: 1300, len: 1.0, gain: 0.1 * o.gain, q: 0.7 });
      for (let i = 0; i < 16; i++)
        band.pan(band.dice() * 1.8 - 0.9).blown(when + (i % 2) * 0.19 + band.dice() * 0.12, {
          hz: 1500 + band.dice() * 900,
          from: 2500 + band.dice() * 700,
          len: 0.05,
          gain: 0.035 * o.gain,
          shape: 'triangle',
          breath: 0.5,
        });
    },
    fuse: (band, when, o) => {
      band.brush(when, { hz: 3200, len: 0.3, gain: 0.26 * o.gain });
      for (let i = 0; i < 26; i++)
        band.tap(when + 0.12 + i * 0.053, {
          what: 'paper',
          size: 0.4 + band.dice() * 0.4,
          gain: 0.12 * o.gain,
        });
    },
    bang: (band, when, o) => {
      band.duck(when, 0.15, 2);
      band.boom(when, { gain: 0.85 * o.gain, len: 1.8, hz: 46 });
      band.whoosh(when + 0.05, { from: 300, to: 2400, len: 1.6, gain: 0.3 * o.gain, q: 0.6 });
    },
    // a letter on the boards
    tile: (band, when, o) =>
      band
        .pan(o.pan)
        .tap(when, { what: 'wood', size: 0.9 + band.dice() * 0.3, hard: 0.6, gain: 0.5 * o.gain }),
    // the sun goes into the water
    drop: (band, when, o) => {
      band.drip(when, { hz: 210, len: 0.3, gain: 0.5 * o.gain });
      band.whoosh(when, { from: 2400, to: 500, len: 1.1, gain: 0.14 * o.gain, q: 0.5 });
      [0.16, 0.27, 0.41].forEach((d) =>
        band.drip(when + d, { hz: 480 + band.dice() * 420, len: 0.09, gain: 0.16 * o.gain }),
      );
    },
    sniff: (band, when, o) =>
      [0, 0.16].forEach((d) =>
        band.whoosh(when + d, { from: 1900, to: 2600, len: 0.09, gain: 0.12 * o.gain, q: 2 }),
      ),
    hello: (band, when, o) =>
      [0, 0.12, 0.22].forEach((d, i) =>
        band.blown(when + d, {
          hz: 1800 + 350 * i,
          from: 1400,
          len: 0.06,
          gain: 0.12 * o.gain,
          shape: 'sine',
          breath: 0.4,
        }),
      ),
    bark: (band, when, o) =>
      [0, 0.18].forEach((d) =>
        band.blown(when + d, {
          hz: 620,
          from: 900,
          len: 0.07,
          gain: 0.2 * o.gain,
          shape: 'sawtooth',
          cut: 1900,
          breath: 0.6,
        }),
      ),
  },
};
