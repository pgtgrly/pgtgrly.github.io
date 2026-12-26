/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// A cheap sound card doing its best: two square voices, an electric piano with too much bite, a round bass and a box of clicks.
// A sneaking tune that is really in a good mood. At the end it is in a jar, and somebody plays it on glass.
import { song } from './sound/score.js';
import { degree, hz } from './sound/theory.js';

const MODE = 'dorian';
const [NAME, JOB, TALKS, FILES, STUDIO, JAR] = [0, 1, 2, 3, 4, 5];
const up = (d, root = 'E5') => hz(degree(root, MODE, d));

const LEAD = `4 - . 4 7 - 4 - 2 - 4 - . . 0 - | 2 - - - 4 - 2 - 0 - - - . . . .
              5 - . 5 7 - 5 - 3 - 5 - . . 3 - | 5 - - - 7 - 5 - 3 - - - . . . .
              6 - . 6 8 - 6 - 3 - 6 - . . 8 - | 10 - - - 8 - 6 - 8 - - - . . 6 -
              7 - - - 4 - 2 - 4 - - - 2 - 1 - | 1 - - - 4 - 6 - 4 - - - . . . .
              4 - . 4 7 - 4 - 2 - 4 - . . 0 - | 2 - - - 4 - 7 - 9 - - - . . . .
              10 - . 10 9 - 7 - 5 - 7 - . . 5 - | 3 - - - 5 - 7 - 5 - - - . . . .
              8 - . 8 6 - 3 - 6 - 8 - . . 6 - | 4 - - - 6 - 4 - 1 - - - 2 - 3 -
              4 - - - 2 - 4 - 7 - - - - - - - | . . . . . . . . . . . . . . . .
              9 - - - - - 11 - 9 - 6 - 4 - - - | 8 - - - - - 10 - 8 - 6 - 3 - - -
              7 - - - - - 5 - 7 - 10 - 7 - - - | 9 - - - 7 - - - 4 - - - . . . .
              9 - - - - - 11 - 9 - 6 - 4 - - - | 8 - - - 6 - - - 10 - - - 8 - 6 -
              7 - - - 5 - 7 - 10 - - - - - 9 - | 8 - - - 6# - - - 4 - - - . . . .`;

// the same bars, for something small that has been caught
const LULLABY = `4 - - - 7 - - - 4 - - - - - - - | 2 - - - - - 4 - 0 - - - - - . .
                 5 - - - 7 - - - 5 - - - - - - - | 3 - - - - - 5 - 3 - - - - - . .
                 6 - - - 8 - - - 6 - - - - - - - | 10 - - - - - 8 - 6 - - - - - . .
                 7 - - - 4 - - - 2 - - - - - - - | 1 - - - - - 4 - - - - - . . . .
                 4 - - - 7 - - - 9 - - - - - - - | 7 - - - - - 4 - 2 - - - - - . .
                 5 - - - 7 - - - 10 - - - - - - - | 9 - - - - - 7 - 5 - - - - - . .
                 8 - - - 6 - - - 3 - - - - - - - | 4 - - - - - 1 - 4 - - - - - . .
                 2 - - - 4 - - - 7 - - - - - - - | . . . . . . . . . . . . . . . .
                 9 - - - - - - - 11 - - - 9 - - - | 8 - - - - - - - 6 - - - - - . .
                 7 - - - - - - - 10 - - - 7 - - - | 9 - - - - - - - 7 - - - - - . .
                 9 - - - - - - - 6 - - - 4 - - - | 8 - - - - - - - 10 - - - - - . .
                 7 - - - 5 - - - 3 - - - - - - - | 4 - - - - - 6# - 8 - - - - - . .`;

export const plan = {
  room: { size: 0.7, wet: 0.13 },
  bright: 2,
  musicLevel: 0.5,
  places: {
    tube: { what: { kind: 'brown', type: 'bandpass', hz: 118, q: 3, sway: [0.07, 6] }, gain: 0.09 }, // the hum of the monitor
    fan: { what: { kind: 'pink', type: 'lowpass', hz: 520, q: 0.4, sway: [0.05, 40] }, gain: 0.022 },
  },
  music: song({
    bpm: 117,
    steps: 16,
    bar: 16,
    root: 'E4',
    mode: MODE,
    chords: '0 0 3 3 | 6 6 0 4 | 0 0 3 3 | 6 4 0 0 | 2 6 3 0 | 2 6 3 4+',
    parts: [
      {
        tune: LEAD,
        in: [NAME, JOB, TALKS, FILES, STUDIO],
        round: (r) => r % 4 !== 3,
        loud: (stop) => (stop === FILES ? 0.6 : 1),
        play(band, when, n) {
          const len = Math.min(n.len * 0.86, 0.5);
          band.pan(-0.12).chip(when, { hz: n.hz, len, gain: 0.085 * n.loud, duty: 0.25 });
          band
            .pan(0.3)
            .chip(when + band.step * 3, { hz: n.hz, len: len * 0.7, gain: 0.02 * n.loud, duty: 0.125 }); // its own echo, three steps late
        },
      },
      {
        tune: LULLABY,
        root: 'E5',
        in: [JAR],
        play: (band, when, n) =>
          band.struck(when, { hz: n.hz, len: 1.5, gain: 0.13 * n.loud, kind: 'glass' }),
      },
      // the piano answers after the beat
      {
        hold: '. . . . x - . . . . . x - . . . | . . . . x - . . . . x - . . x -',
        near: 'E4',
        size: 4,
        in: [NAME, JOB, TALKS, STUDIO],
        play: (band, when, n) =>
          n.notes.forEach((h, i) =>
            band.pan(0.28 - i * 0.14).keys(when + i * 0.006, {
              hz: h,
              len: Math.min(0.55, n.len * 2.4),
              gain: 0.05 * n.loud,
              bite: 2.4,
              ratio: 2,
            }),
          ),
      },
      {
        hold: 'x - - - - - - - - - - - - - - -',
        near: 'B3',
        size: 3,
        in: [TALKS, JAR],
        play: (band, when, n) =>
          n.notes.forEach((h) =>
            band.pad(when, {
              hz: h,
              len: n.len,
              gain: 0.028,
              attack: 0.3,
              release: 0.8,
              cut: 900,
              open: 1.2,
            }),
          ),
      },
      // the disk never stops thinking: seven notes against sixteen, so it never lands the same way twice
      {
        hand: '0 . 2 . 1 3 .',
        near: 'E5',
        size: 4,
        in: [JOB, FILES, STUDIO],
        loud: (stop) => (stop === FILES ? 1.3 : 0.8),
        play: (band, when, n) =>
          band
            .pan(Math.sin(n.step * 0.7) * 0.5)
            .chip(when, { hz: n.hz, len: 0.05, gain: 0.024 * n.loud, duty: 0.125 }),
      },
      {
        bass: 'x - . x . . 4 . x - . . 4 . 7 . | x - . x . . 4 . x - 2 . 4 . 2 .',
        root: 'E2',
        in: [NAME, JOB, STUDIO],
        play: (band, when, n) =>
          band.bass(when, {
            hz: n.hz,
            len: Math.min(0.26, n.len),
            gain: 0.34 * n.loud,
            cut: 520,
            shape: 'square',
          }),
      },
      {
        bass: 'x - - - - - - . 4 - - - x - - .',
        root: 'E2',
        in: [TALKS, FILES, JAR],
        loud: (stop) => (stop === JAR ? 0.55 : 0.9),
        play: (band, when, n) =>
          band.bass(when, { hz: n.hz, len: n.len * 0.8, gain: 0.32 * n.loud, cut: 380 }),
      },
      {
        hits: 'X . . . . . x . X . . . . . . . | X . . x . . x . X . . . . . o .',
        in: [NAME, JOB, STUDIO],
        play: (band, when, n) => band.kick(when, { hz: 52, gain: 0.44 * n.loud, len: 0.16, snap: 4 }),
      },
      {
        hits: '. . . . X . . . . . . . X . . o',
        in: [NAME, JOB, STUDIO],
        play: (band, when, n) => band.snare(when, { gain: 0.15 * n.loud, len: 0.09, hz: 230, cut: 2600 }),
      },
      // a mouse button for a hat
      {
        hits: 'x . o . x . o o x . o . x o o .',
        in: [NAME, JOB, FILES, STUDIO],
        loud: (stop) => (stop === FILES ? 1.4 : 1),
        play: (band, when, n) =>
          band.pan(0.35).tap(when, { what: 'plastic', gain: 0.09 * n.loud, size: 0.35 + band.dice() * 0.08 }),
      },
    ],
  }),
  moved(places, mood, when) {
    places.tube.level(mood === JAR ? 0.35 : 1, when, 1.2);
  },
  effects: {
    // windows: a clack of plastic with a click inside it
    land(band, when, o) {
      band.tap(when, { what: 'plastic', gain: 0.5 * o.gain, size: 1.5 + band.dice() * 0.3 });
      band.tap(when + 0.045, { what: 'plastic', gain: 0.18 * o.gain, size: 1.1 });
    },
    grab: (band, when, o) => band.tap(when, { what: 'plastic', gain: 0.26 * o.gain, size: 0.6 }),
    drop: (band, when, o) =>
      band.tap(when, { what: 'plastic', gain: 0.34 * o.gain, size: 1 + band.dice() * 0.4 }),
    open(band, when, o) {
      band.chip(when, {
        hz: up(Math.round(o.pitch * 9), 'E5'),
        len: 0.035,
        gain: 0.032 * o.gain,
        duty: 0.125,
      });
      band.tap(when, { what: 'plastic', gain: 0.12 * o.gain, size: 0.5 });
    },
    close(band, when, o) {
      band.tap(when, { what: 'plastic', gain: 0.32 * o.gain, size: 0.6 });
      band.chip(when, { hz: 620, len: 0.09, gain: 0.06 * o.gain, duty: 0.25, slide: 0.5 });
      band.chip(when + 0.1, { hz: 520, len: 0.07, gain: 0.05 * o.gain, duty: 0.25, slide: 1.7 });
      band.chip(when + 0.15, { hz: 590, len: 0.07, gain: 0.05 * o.gain, duty: 0.25, slide: 1.7 });
    },
    // the disk, reading: a few dry ticks
    write(band, when, o) {
      for (let i = 0; i < 6; i++)
        band.tap(when + i * 0.05 + band.dice() * 0.02, {
          what: 'metal',
          gain: 0.05 * o.gain,
          size: 0.22 + band.dice() * 0.1,
        });
    },
    key: (band, when, o) =>
      band.tap(when, { what: 'plastic', gain: 0.17 * o.gain, size: 0.55 + band.dice() * 0.25 }),
    splash(band, when, o) {
      for (let i = 0; i < 5; i++)
        band.tap(when + i * 0.028 + band.dice() * 0.03, {
          what: 'plastic',
          gain: 0.1 * o.gain,
          size: 0.3 + band.dice() * 0.3,
        });
      band.drip(when, { hz: 420 + band.dice() * 260, gain: 0.07 * o.gain });
    },
    gulp: (band, when, o) => band.drip(when, { hz: 170 + band.dice() * 50, gain: 0.2 * o.gain, len: 0.09 }),
    dig: (band, when, o) => band.tap(when, { what: 'paper', gain: 0.3 * o.gain, size: 0.7 }),
    sweep: (band, when, o) =>
      band.whoosh(when, { len: 0.42, gain: 0.13 * o.gain, from: 700, to: 2400, q: 1 }),
    slip(band, when, o) {
      band.chip(when, { hz: 760, len: 0.4, gain: 0.07 * o.gain, duty: 0.5, slide: 0.24 });
      band.tap(when + 0.44, { what: 'plastic', gain: 0.4 * o.gain, size: 2 });
      band.tap(when + 0.56, { what: 'wood', gain: 0.24 * o.gain, size: 0.8 });
    },
    fuse: (band, when, o) =>
      band.whoosh(when, { len: 0.95, gain: 0.12 * o.gain, from: 2800, to: 6800, q: 0.8 }),
    // a boom, and then a cupboard full of windows
    bang(band, when, o) {
      band.duck(when, 0.2, 2.2);
      band.boom(when, { gain: 0.8 * o.gain, len: 1.6, hz: 46 });
      for (let i = 0; i < 18; i++)
        band.pan(band.dice() * 1.6 - 0.8).tap(when + 0.25 + band.dice() * 1.3, {
          what: i % 4 ? 'plastic' : 'glass',
          gain: 0.24 * o.gain * (0.4 + band.dice() * 0.6),
          size: 0.6 + band.dice() * 1.4,
        });
      for (let i = 0; i < 8; i++)
        band.chip(when + 0.1 + i * 0.06, { hz: up(9 - i, 'E5'), len: 0.05, gain: 0.04 * o.gain, duty: 0.25 });
    },
    climb(band, when, o) {
      for (let i = 0; i < 6; i++)
        band.chip(when + i * 0.17, { hz: up(i, 'E4'), len: 0.06, gain: 0.055 * o.gain, duty: 0.5 });
    },
    lid(band, when, o) {
      band.tap(when, { what: 'metal', gain: 0.24 * o.gain, size: 0.9 });
      band.tap(when + 0.02, { what: 'glass', gain: 0.22 * o.gain, size: 1.3 });
      band.struck(when + 0.03, { hz: up(4, 'E5'), len: 1, gain: 0.07 * o.gain, kind: 'glass' });
    },
    pop(band, when, o) {
      band.drip(when, { hz: 300, gain: 0.34 * o.gain, len: 0.07 });
      band.tap(when + 0.01, { what: 'glass', gain: 0.24 * o.gain, size: 1.2 });
      band.whoosh(when + 0.2, { len: 0.7, gain: 0.12 * o.gain, from: 500, to: 2600 });
    },
    // the robot, through the machine's small speaker
    hello(band, when, o) {
      band.chip(when, { hz: up(4) * 0.5, len: 0.08, gain: 0.085 * o.gain, duty: 0.5 });
      band.chip(when + 0.11, { hz: up(7) * 0.5, len: 0.13, gain: 0.085 * o.gain, duty: 0.5, slide: 1.08 });
    },
    // the dog: two short square barks
    bark(band, when, o) {
      for (const [t, f] of [
        [0, 470],
        [0.13, 520],
      ]) {
        band.chip(when + t, {
          hz: f * (0.96 + band.dice() * 0.08),
          len: 0.07,
          gain: 0.1 * o.gain,
          duty: 0.5,
          slide: 0.62,
        });
        band.tap(when + t, { what: 'plastic', gain: 0.1 * o.gain, size: 0.6 });
      }
    },
  },
};
