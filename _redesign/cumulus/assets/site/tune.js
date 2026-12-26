/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Slow music for a window seat: strings as wide as the sky, a harp, one flute that never hurries. The higher we get, the fewer play.
import { song } from './sound/score.js';
import { hz } from './sound/theory.js';

const [NAME, JOB, TALKS, WRITING, STUDIO, APPS, END] = [0, 1, 2, 3, 4, 5, 6]; // the stops, as the page counts them

const TUNE = `
  7 - - - 5 - - - | 9 - - 8 7 - - - | 7 - - - - - 5 - | 6 - - - 4 - - - | 5 - 7 - 10 - - - | 8 - - - 6 - 8 - | 9 - - - - - 7 - | 5 - - - - - . .
  10 - - - 9 - 7 - | 9 - - - 7 - - - | 8 - - - 10 - 8 - | 9 - - - - - 7 - | 5 - - - 7 - 10 - | 8 - - - - - 6 - | 7 - - - - - - - | - - . . . . . .`;
const HIGH = `
  . . . . 12 - - - | . . . . 11 - - - | . . . . 14 - - - | . . . . 13 - - - | . . . . 12 - - - | . . . . 13 - - - | . . . . 14 - - - | . . . . . . . .`;

const flute = (band, when, n, gain) =>
  band.blown(when, {
    hz: n.hz,
    len: n.len * 0.92,
    gain,
    shape: 'triangle',
    cut: 2600,
    attack: 0.16,
    release: 0.4,
    breath: 0.34,
    vibrato: 11,
  });
const glass = (band, when, hertz, gain, len = 2.6) =>
  band.struck(when, { hz: hertz, kind: 'glass', len, gain });
const call = (band, when, note, len, gain) =>
  band.blown(when, {
    hz: hz(note),
    len,
    gain,
    shape: 'sine',
    cut: 2400,
    breath: 0.25,
    vibrato: 14,
    attack: 0.03,
    release: 0.09,
  });

export const plan = {
  room: { size: 3.6, wet: 0.36, dull: 0.4 },
  bright: 3,
  musicLevel: 0.75,
  places: {
    wind: { what: 'wind', gain: 0.055 },
    thin: { what: { kind: 'pink', type: 'bandpass', hz: 900, q: 0.7, sway: [0.09, 420] }, gain: 0.012 },
  },
  moved: (places, stop, when) => {
    places.wind.level(stop === STUDIO || stop === APPS ? 0.5 : 1, when, 3);
    places.thin.level(stop >= WRITING ? 1.6 : 0.8, when, 3);
  },
  music: song({
    bpm: 72,
    steps: 8,
    bar: 8,
    root: 'Eb4',
    mode: 'major',
    chords: '3 0 5 2 | 3 4 5 5 | 3 0 1 5 | 3 4 0 0',
    parts: [
      {
        hold: 'x - - - - - - -',
        near: 'Bb3',
        size: 4,
        loose: 0.05,
        loud: (stop) => [1, 1, 0.85, 0.7, 0.6, 0.6, 0.85][stop] ?? 0.8,
        play: (band, when, n) =>
          n.notes.forEach((h, i) =>
            band.pad(when, {
              hz: h,
              len: n.len * 0.94,
              gain: 0.032 * n.loud,
              attack: 1.1,
              release: 1.7,
              cut: 620 + i * 160,
              open: 1.8,
              spread: 8,
            }),
          ),
      },
      {
        hand: '0 . 1 2 . 3 . 2 | 0 . 2 1 . 3 . 4',
        near: 'G3',
        in: [NAME, JOB, WRITING, STUDIO, APPS, END],
        pan: -0.3,
        loose: 0.03,
        loud: (stop) => (stop === STUDIO || stop === APPS ? 1 : 0.8),
        play: (band, when, n) => band.pluck(when, { hz: n.hz, len: 2.4, gain: 0.105 * n.loud, bright: 0.3 }),
      },
      {
        tune: TUNE,
        in: [NAME, JOB, WRITING, END],
        pan: 0.16,
        loose: 0.03,
        play: (band, when, n) => flute(band, when, n, 0.1),
      },
      {
        bass: 'x - - - - - - -',
        root: 'Eb2',
        in: [NAME, JOB, TALKS, STUDIO, APPS],
        loud: (stop) => (stop === TALKS ? 1.3 : 1),
        play: (band, when, n) =>
          band.blown(when, {
            hz: n.hz,
            len: n.len * 0.9,
            gain: 0.13 * n.loud,
            shape: 'triangle',
            cut: 420,
            attack: 0.25,
            release: 0.6,
            breath: 0.05,
            vibrato: 0,
          }),
      },
      {
        tune: HIGH,
        in: [TALKS, WRITING, APPS, END],
        pan: 0.4,
        loose: 0.05,
        play: (band, when, n) => glass(band, when, n.hz, 0.05),
      },
      {
        hand: '. 3 . . 4 . . 5 | . . 4 . . 3 . .',
        near: 'Eb4',
        in: [STUDIO, APPS],
        pan: 0.28,
        loose: 0.02,
        play: (band, when, n) => band.pluck(when, { hz: n.hz * 2, len: 1.1, gain: 0.05, bright: 0.5 }),
      },
    ],
  }),
  effects: {
    thunder: (band, when, o) => {
      band.boom(when, { gain: 0.13 * o.gain, len: 3.4, hz: 34 });
      band.boom(when + 0.7, { gain: 0.07 * o.gain, len: 2.8, hz: 29 });
    },
    puff: (band, when, o) =>
      band.whoosh(when, { len: 0.55, gain: 0.1 * o.gain, from: 520, to: 1500, q: 0.7 }),
    turn: (band, when, o) =>
      band.whoosh(when, { len: 1.1, gain: 0.12 * o.gain, from: 1700, to: 420, q: 0.8 }),
    throw: (band, when, o) =>
      band.whoosh(when, { len: 0.42, gain: 0.13 * o.gain, from: 420, to: 1900, q: 1 }),
    catch: (band, when, o) => band.tap(when, { what: 'cloth', gain: 0.28 * o.gain, size: 1.2, hard: 0.1 }),
    gone: (band, when, o) =>
      [0, 0.16].forEach((d, i) => call(band, when + d, ['G5', 'Eb5'][i], 0.12, 0.09 * o.gain)),
    hello: (band, when, o) =>
      ['Eb5', 'G5', 'Bb5'].forEach((n, i) => call(band, when + i * 0.11, n, 0.09, 0.12 * o.gain)),
    bark: (band, when, o) =>
      [0, 0.18].forEach((d) =>
        band.blown(when + d, {
          hz: 560,
          from: 330,
          len: 0.07,
          gain: 0.22 * o.gain,
          shape: 'sawtooth',
          cut: 1300,
          breath: 0.5,
          vibrato: 0,
          attack: 0.008,
          release: 0.06,
        }),
      ),
    dream: (band, when, o) =>
      ['Bb4', 'Eb5', 'G5', 'D6'].forEach((n, i) => glass(band, when + i * 0.21, hz(n), 0.075 * o.gain, 2.2)),
    fuse: (band, when, o) =>
      band.whoosh(when, { len: 1.25, gain: 0.14 * o.gain, from: 2600, to: 6200, q: 0.8 }),
    bang: (band, when, o) => {
      band.duck(when, 0.25, 1.8);
      band.boom(when, { gain: 0.6 * o.gain, len: 2, hz: 44 });
      band.whoosh(when + 0.08, { len: 1.8, gain: 0.16 * o.gain, from: 1400, to: 260, q: 0.6 });
      ['Eb4', 'Bb4', 'G5', 'D6'].forEach((n, i) =>
        glass(band, when + 0.9 + i * 0.16, hz(n), 0.08 * o.gain, 2.4),
      );
    },
  },
};
