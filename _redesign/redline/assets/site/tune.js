/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Hollow square waves in a very large dark room. The tune is on the left; the room says it again, later and softer, on the right. Under it a deep bass, and the hum of the mirror, which sinks when the mirror slows down (scene.js does that).
import { song } from './sound/score.js';
import { hz } from './sound/theory.js';

const [NAME, JOB, TALKS, WRITING, STUDIO, APPS, END] = [0, 1, 2, 3, 4, 5, 6]; // the stops, as the page counts them
const LATER = 3; // steps until the room answers
const FAR = 0.8; // how far to the sides the two voices are

const TUNE = `
  4 - - - - - 2 - 0 - - - - - 2 - | 5 - - - - - 4 - 2 - - - . . . . | 4 - - - - - 6 - 9 - - - 6 - - - | 8 - - - - - 6 - - - - - . . . .
  7 - - - - - 5 - 3 - - - - - 5 - | 4 - - - - - 2 - 0 - - - . . . . | 2 - - - - - 3 - 5 - - - 7 - - - | 6# - - - - - - - - - - - . . . .
  7 - - - - - 9 - 11 - - - - - 9 - | 9 - - - - - 7 - 5 - - - . . . . | 9 - - - - - 8 - 6 - - - 4 - - - | 6 - - - - - 8 - - - - - . . . .
  7 - - - - - 5 - 10 - - - 9 - 7 - | 9 - - - - - - - 7 - 5 - 4 - 2 - | 4 - - - - - 6# - 8 - - - 6# - - - | 7 - - - - - - - - - - - . . . .`;
const steps = TUNE.replaceAll('|', ' ').trim().split(/\s+/);
const AGAIN = [...steps.slice(-LATER), ...steps.slice(0, -LATER)].join(' ');

/** Our one instrument: a square wave with its corners rubbed off, dead straight, no breath. */
const hollow = (band, when, { hz: hertz, len }, gain, cut = 3600) =>
  band.blown(when, {
    hz: hertz,
    len: len * 0.86,
    gain,
    shape: 'square',
    cut,
    attack: 0.02,
    release: 0.14,
    breath: 0,
    vibrato: 5,
  });
const blip = (band, when, note, len, gain, slide = 1) =>
  band.chip(when, { hz: hz(note), len, gain, duty: 0.5, slide });

export const plan = {
  room: { size: 3.2, wet: 0.3, dull: 0.35 },
  bright: 1.5, // square waves have enough of their own
  musicLevel: 0.7,
  places: {
    hum: { what: { kind: 'brown', type: 'bandpass', hz: 100, q: 9, sway: [0.21, 2] }, gain: 0.5 },
  },
  music: song({
    bpm: 84,
    steps: 16,
    bar: 16,
    root: 'C#4',
    mode: 'minor',
    chords: '0 5 2 6 | 3 0 5 4+ | 0 5 2 6 | 3 5 4+ 0',
    parts: [
      {
        tune: TUNE,
        in: [NAME, JOB, WRITING, APPS, END],
        pan: -FAR,
        play: (band, when, n) => hollow(band, when, n, 0.085),
      },
      {
        tune: AGAIN,
        in: [NAME, JOB, WRITING, APPS, END],
        pan: FAR,
        loud: (stop) => (stop === END ? 0.9 : 0.6),
        play: (band, when, n) => hollow(band, when, n, 0.07 * n.loud, 1900),
      },
      {
        // two hands that pass the chord from one ear to the other
        hand: '0 . . . 2 . . . 1 . . . 3 . . .',
        near: 'G#4',
        in: [NAME, JOB, TALKS, STUDIO, APPS],
        pan: -FAR,
        loud: (stop) => (stop === TALKS ? 1.25 : 0.8),
        play: (band, when, n) => band.chip(when, { hz: n.hz, len: 0.11, gain: 0.06 * n.loud, duty: 0.25 }),
      },
      {
        hand: '. . 1 . . . 3 . . . 2 . . . 4 .',
        near: 'G#4',
        in: [NAME, JOB, TALKS, STUDIO, APPS],
        pan: FAR,
        loud: (stop) => (stop === TALKS ? 1.25 : 0.8),
        play: (band, when, n) => band.chip(when, { hz: n.hz, len: 0.11, gain: 0.06 * n.loud, duty: 0.25 }),
      },
      {
        // the two on the platform: one asks, the other barks
        hand: '0 . 1 2 . . . . . . . . . . . . | . . . . . . . . 4 . 4 . . . 3 .',
        near: 'C#5',
        in: [STUDIO],
        pan: 0.2,
        play: (band, when, n) => band.chip(when, { hz: n.hz, len: 0.09, gain: 0.07, duty: 0.5, slide: 1.04 }),
      },
      {
        bass: 'x - - - - - . x . . x - - - . .',
        root: 'C#2',
        in: [NAME, JOB, STUDIO, APPS, END],
        loud: (stop) => (stop === END ? 0.6 : 1),
        play: (band, when, n) =>
          band.bass(when, { hz: n.hz, len: n.len * 0.9, gain: 0.3 * n.loud, cut: 480, shape: 'square' }),
      },
      {
        bass: 'x - - - - - - - - - - - - - - -',
        root: 'C#2',
        in: [TALKS, WRITING],
        play: (band, when, n) =>
          band.bass(when, { hz: n.hz, len: n.len * 0.9, gain: 0.26, cut: 420, shape: 'square' }),
      },
      {
        hold: 'x - - - - - - - - - - - - - - -',
        near: 'G#3',
        size: 3,
        in: [TALKS, WRITING, END],
        play: (band, when, n) =>
          n.notes.forEach((h, i) =>
            band.pad(when, {
              hz: h,
              len: n.len * 0.9,
              gain: 0.02,
              shape: 'square',
              attack: 0.9,
              release: 1.3,
              cut: 620 + i * 120,
              open: 1.7,
              spread: 6,
            }),
          ),
      },
    ],
  }),
  effects: {
    card: (band, when, o) => {
      ['C#5', 'G#5', 'C#6'].forEach((n, i) => blip(band, when + i * 0.07, n, 0.07, 0.09 * o.gain));
      band.whoosh(when + 0.3, { len: 1.6, gain: 0.07 * o.gain, from: 260, to: 1100, q: 1.4 });
    },
    page: (band, when, o) =>
      band.whoosh(when, { len: 0.9, gain: 0.09 * o.gain, from: 1300, to: 380, q: 1.1 }),
    turn: (band, when, o) => {
      band.whoosh(when, { len: 1, gain: 0.08 * o.gain, from: 300, to: 760, q: 2 });
      blip(band, when + 0.95, 'G#3', 0.05, 0.12 * o.gain);
    },
    fetch: (band, when, o) => {
      blip(band, when, 'E4', 0.07, 0.17 * o.gain, 1.7);
      blip(band, when + 0.17, 'G#4', 0.08, 0.17 * o.gain, 1.6);
      band.whoosh(when + 0.3, { len: 1.5, gain: 0.08 * o.gain, from: 240, to: 900, q: 1.2 });
    },
    botch: (band, when, o) => {
      for (let i = 0; i < 9; i++) blip(band, when + i * i * 0.022, 'C#4', 0.03, 0.09 * o.gain, 1.3);
      blip(band, when + 1.85, 'C#5', 0.12, 0.12 * o.gain, 1.5);
    },
    look: (band, when, o) =>
      ['G#4', 'C#5'].forEach((n, i) => blip(band, when + i * 0.13, n, 0.1, 0.08 * o.gain)),
    fuse: (band, when, o) => {
      band.whoosh(when, { len: 2.1, gain: 0.13 * o.gain, from: 2200, to: 5200, q: 0.9 });
      for (let i = 0; i < 14; i++) blip(band, when + i * 0.15, 'C#6', 0.02, 0.035 * o.gain, 0.8);
    },
    // past both ears, one after the other, and then the new word from behind
    bang: (band, when, o) => {
      band.duck(when, 0.15, 2.6);
      band.boom(when, { gain: 0.6 * o.gain, len: 2.4, hz: 38 });
      [-1, 1, -0.9, 0.95].forEach((side, i) =>
        band
          .pan(side)
          .whoosh(when + 0.35 + i * 0.27, { len: 0.8, gain: 0.2 * o.gain, from: 300, to: 1900 - i * 260 }),
      );
      ['C#4', 'G#4', 'E5', 'C#6'].forEach((n, i) =>
        hollow(band, when + 2 + i * 0.12, { hz: hz(n), len: 0.9 }, 0.05 * o.gain),
      );
    },
  },
};
