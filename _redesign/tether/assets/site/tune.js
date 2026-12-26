/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// A slow waltz for a small wind band and plucked strings. It begins with two players; every stop that is put right brings one more.
import { song } from './sound/score.js';
import { degree, hz } from './sound/theory.js';

const ROOT = 'Bb3';
const [NAME, TALKS, WRITING, STUDIO, APPS, END] = [0, 1, 2, 3, 4, 5]; // the stops, as the page counts them
const FULL = [TALKS, STUDIO, APPS, END]; // where the low brass plays; the bridge at night is left to the high ones

const TUNE = `
  4 - 2 - 4 - | 6 - - - 4 - | 5 - 7 - 9 - | 8 - 6 - - . | 7 - 5 - 7 - | 9 - - 7 4 - | 5 - 3 - 5 4 | 4 - - - . .
  4 - 2 - 4 - | 6 - - - 4 - | 5 - 7 - 9 - | 11 - 9 - - . | 10 - 7 - 5 - | 7 - 5b - 3 - | 2 - 4 - 7 - | 7 - - - . .
  . 9 9 7 5 - | 7 - - - . . | . 7 7 5 3 - | 5 - - - . . | . 4 2 4 7 - | 9 - - 8 7 - | 8 - 6 - 4 - | 6 - - - - .
  . 9 9 7 5 - | 6 - - 4 2 - | 3 - 5 - 7 - | 9 - - - 7 - | 8 - 5 - 3 - | 8 - 3# - 5 - | 4 - 6 - 8 - | 10 - 8 - 6 -`;
const UNDER = `
  2 - - - - - | 1 - - - - - | 0 - - - - - | -1 - - - - - | 0 - - - - - | 2 - - - - - | 3 - - - - - | 1 - - - - -
  2 - - - - - | 1 - - - - - | 0 - - - - - | -1 - - - - - | -2 - - - - - | -2b - - - - - | 0 - - - - - | 2 - - - - -
  0 - - - - - | 2 - - - - - | 3 - - - - - | 0 - - - - - | 2 - - - - - | 4 - - - - - | 3 - - - - - | 1 - - - - -
  2 - - - - - | -1 - - - - - | 0 - - - - - | 2 - - - - - | 3 - - - - - | 3# - - - - - | 4 - - - - - | 3 - - - - -`;

/* ---- the players ---- */

const clarinet = (band, when, n, gain) =>
  band.blown(when, {
    hz: n.hz,
    len: n.len * 0.86,
    gain,
    shape: 'square',
    cut: 1500,
    attack: 0.045,
    breath: 0.12,
    vibrato: 7,
  });
const flute = (band, when, n, gain) =>
  band.blown(when, {
    hz: n.hz * 2,
    len: n.len * 0.84,
    gain,
    shape: 'triangle',
    cut: 4200,
    attack: 0.05,
    breath: 0.3,
    vibrato: 16,
  });
const horn = (band, when, hertz, len, gain) =>
  band.blown(when, {
    hz: hertz,
    len,
    gain,
    shape: 'sawtooth',
    cut: 760,
    attack: 0.09,
    release: 0.2,
    breath: 0.05,
    vibrato: 5,
  });
const string = (band, when, hertz, gain) => band.pluck(when, { hz: hertz, len: 0.7, gain, bright: 0.42 });

/** The bells of the last stop are tuned to the waltz. */
const chime = (i) => hz(degree('Bb4', 'major', [0, 2, 4, 7, 9, 11][i % 6]));
const yelp = (band, when, from, to, gain) =>
  band.blown(when, {
    hz: to,
    from,
    len: 0.07,
    gain,
    shape: 'sawtooth',
    cut: 1500,
    breath: 0.45,
    vibrato: 0,
    attack: 0.008,
    release: 0.05,
  });
const beep = (band, when, note, len, gain) =>
  band.blown(when, {
    hz: hz(note),
    len,
    gain,
    shape: 'square',
    cut: 1900,
    breath: 0,
    vibrato: 25,
    attack: 0.012,
    release: 0.05,
  });

export const plan = {
  room: { size: 1.7, wet: 0.2, dull: 0.55 },
  bright: 4,
  musicLevel: 0.8,
  places: {
    wind: { what: 'wind', gain: 0.03 },
    crickets: { what: { kind: 'white', type: 'bandpass', hz: 4700, q: 12, sway: [3.1, 160] }, gain: 0.009 },
  },
  moved: (places, stop, when) => places.crickets.level(stop < STUDIO ? 1 : 0, when, 3), // they stop before it gets light
  music: song({
    bpm: 118,
    steps: 8,
    bar: 6,
    root: ROOT,
    mode: 'major',
    chords: '0 4 5 2 | 3 0 1 4 | 0 4 5 2 | 3 3- 0 0 | 5 5 3 3 | 0 0 4 4 | 5 2 3 0 | 1 1+ 4 4',
    parts: [
      {
        hand: '. . 1 . 2 . | . . 2 . 1 .',
        near: 'F3',
        loose: 0.012,
        pan: -0.35,
        play: (band, when, n) => string(band, when, n.hz, 0.13 * n.loud),
      },
      {
        hand: '0 . . . . .',
        near: 'Bb2',
        pan: -0.2,
        play: (band, when, n) => string(band, when, n.hz, 0.17),
      },
      {
        tune: TUNE,
        in: [NAME, TALKS, STUDIO, END],
        pan: 0.15,
        play: (band, when, n) => clarinet(band, when, n, 0.1),
      },
      {
        bass: 'x - . . . . | 4 - . . . .',
        root: 'Bb1',
        in: FULL,
        loose: 0.01,
        play: (band, when, n) =>
          band.blown(when, {
            hz: n.hz,
            len: n.len * 0.7,
            gain: 0.2,
            shape: 'triangle',
            cut: 620,
            attack: 0.03,
            breath: 0.08,
            vibrato: 0,
          }),
      },
      {
        hold: '. . x . x .',
        near: 'D4',
        size: 3,
        in: FULL,
        loose: 0.012,
        pan: 0.3,
        play: (band, when, n) => n.notes.forEach((h) => horn(band, when, h, 0.11, 0.028)),
      },
      {
        tune: TUNE,
        in: [WRITING, APPS, END],
        pan: 0.25,
        loud: (stop) => (stop === WRITING ? 1 : 0.7),
        play: (band, when, n) => flute(band, when, n, 0.1 * n.loud),
      },
      {
        hand: '. . 4 . 3 . | . . . . 5 .',
        near: 'Bb4',
        in: [WRITING, END],
        pan: 0.45,
        loud: 0.8,
        play: (band, when, n) =>
          band.struck(when, { hz: n.hz * 2, kind: 'glass', len: 1.6, gain: 0.055 * n.loud }),
      },
      {
        tune: UNDER,
        in: [WRITING, STUDIO, APPS, END],
        pan: -0.3,
        play: (band, when, n) => horn(band, when, n.hz, n.len * 0.9, 0.055),
      },
      {
        hits: 'o . x . x o',
        in: [STUDIO, APPS, END],
        pan: -0.1,
        loose: 0.01,
        play: (band, when, n) => band.brush(when, { gain: 0.045 * n.loud, len: 0.16 }),
      },
      {
        hits: 'X . . . . . | . . . . . .',
        in: [APPS, END],
        play: (band, when) => band.kick(when, { hz: 58, gain: 0.2, len: 0.22, snap: 2 }),
      },
    ],
  }),
  effects: {
    hello: (band, when, o) =>
      ['F5', 'Bb5', 'D6'].forEach((n, i) => beep(band, when + i * 0.09, n, 0.05 + i * 0.03, 0.12 * o.gain)),
    bark: (band, when, o) => [0, 0.17].forEach((d) => yelp(band, when + d, 380, 620, 0.26 * o.gain)),
    swap: (band, when, o) => (
      string(band, when, hz('F4'), 0.2 * o.gain),
      string(band, when + 0.06, hz('Bb4'), 0.2 * o.gain)
    ),
    step: (band, when, o) => band.tap(when, { what: 'metal', gain: 0.09 * o.gain, size: 0.7, hard: 0.2 }),
    paw: (band, when, o) => band.tap(when, { what: 'wood', gain: 0.07 * o.gain, size: 0.35, hard: 0.35 }),
    pick: (band, when, o) => string(band, when, hz('D5'), 0.22 * o.gain),
    tape: (band, when, o) =>
      band.whoosh(when, { len: 0.42, gain: 0.16 * o.gain, from: 1500, to: 3600, q: 2.4 }),
    mend: (band, when, o) =>
      ['Bb4', 'D5', 'F5', 'Bb5'].forEach((n, i) =>
        band.struck(when + i * 0.075, { hz: hz(n), kind: 'glass', len: 1.3, gain: 0.13 * o.gain }),
      ),
    block: (band, when, o) => band.tap(when, { what: 'wood', gain: 0.42 * o.gain, size: 1.6, hard: 0.5 }),
    dig: (band, when, o) =>
      [0, 0.1, 0.21].forEach((d) => band.brush(when + d, { gain: 0.16 * o.gain, len: 0.11, hz: 1500 })),
    lift: (band, when, o) =>
      [0, 0.16, 0.32, 0.48].forEach((d, i) =>
        band.tap(when + d, { what: 'wood', gain: 0.17 * o.gain, size: 1.1 - i * 0.12, hard: 0.7 }),
      ),
    haul: (band, when, o) =>
      [0, 0.32, 0.64, 0.96, 1.28].forEach((d, i) =>
        band.tap(when + d, { what: 'wood', gain: 0.15 * o.gain, size: 1.3 - i * 0.1, hard: 0.55 }),
      ),
    fall: (band, when, o) =>
      band.blown(when, { hz: 240, from: 760, len: 0.35, gain: 0.12 * o.gain, breath: 0.4, vibrato: 0 }),
    land: (band, when, o) => band.tap(when, { what: 'wood', gain: 0.24 * o.gain, size: 1.9, hard: 0.15 }),
    fuse: (band, when, o) =>
      band.whoosh(when, { len: 1.1, gain: 0.16 * o.gain, from: 3200, to: 6800, q: 0.8 }),
    bell: (band, when, o) =>
      band.struck(when, { hz: chime(o.pitch), kind: 'bell', len: 2.6, gain: 0.2 * o.gain }),
    reel: (band, when, o) =>
      [0, 0.05, 0.11, 0.18].forEach((d) =>
        band.tap(when + d, { what: 'wood', gain: 0.12 * o.gain, size: 0.3, hard: 0.9 }),
      ),
    bang: (band, when, o) => {
      band.duck(when, 0.2, 1.4);
      band.boom(when, { gain: 0.75 * o.gain, len: 1.5, hz: 46 });
      ['Bb3', 'F4', 'Bb4', 'D5', 'F5'].forEach((n, i) =>
        horn(band, when + 0.5 + i * 0.09, hz(n), 0.7 - i * 0.09, 0.07 * o.gain),
      );
    },
  },
};
