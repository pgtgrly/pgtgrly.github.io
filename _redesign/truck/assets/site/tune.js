/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Road music from a cab with a cracked speaker: a one-string twang, a big two-headed drum and a reed over the top.
import { song } from './sound/score.js';
import { hz } from './sound/theory.js';

// Lorry horns play tunes. These are short ones made up for this page: half steps up from the lowest reed, and how long each is held.
const HORNS = [
  '0:1 4:1 7:1 12:2 7:1 12:3',
  '12:1 11:1 12:1 7:2 4:1 7:1 0:3',
  '0:1 0:1 7:1 7:1 9:1 7:2 5:1 4:1 0:3',
  '7:1 8:1 11:1 12:2 11:1 8:1 7:1 5:1 4:3',
].map((line) => line.split(' ').map((note) => note.split(':').map(Number)));
const REEDS = [0, 4, 0.12]; // two brass reeds a third apart, and one a little out of tune

// how wet it is, and how fast the air goes by, at each truck: name, work, posts, studio, links
const WET = [0, 0, 1, 0, 0];

export const plan = {
  room: { size: 0.5, wet: 0.1, dull: 0.5 },
  places: {
    road: { what: 'room', gain: 0.3 },
    air: { what: 'wind', gain: 0.05 },
    rain: { what: 'rain', gain: 0.05 },
  },
  moved(places, mood, when) {
    places.rain.level(WET[mood] ?? 0, when, 1.5);
    places.air.level(WET[mood] ? 0.6 : 1, when, 1.5);
  },
  music: song({
    bpm: 98,
    steps: 16,
    swing: 0.2,
    bar: 16,
    root: 'G4',
    mode: 'mixolydian',
    chords: '0 0 0 6 | 0 0 3 0 | 6 6 0 0 | 3 6 0 0',
    parts: [
      {
        hits: 'X . . o x . x . X . o . x . x o',
        play: (band, when, n) => {
          if (n.loud > 0.8) band.kick(when, { hz: 62, gain: 0.5, len: 0.26, snap: 2 });
          else band.tap(when, { what: 'cloth', size: 0.9, gain: 0.5 * n.loud });
        },
      },
      {
        hits: '. . x . . x . . . . x . . x . .',
        pan: 0.4,
        play: (band, when, n) => band.tap(when, { what: 'wood', size: 0.7, gain: 0.18 * n.loud }),
      },
      {
        hand: '0 . 0 0 . 0 1 . 0 . 0 0 . 2 1 .',
        near: 'G4',
        pan: -0.35,
        play: (band, when, n) => band.pluck(when, { hz: n.hz, len: 0.4, gain: 0.22 * n.loud, bright: 1 }),
      },
      {
        tune: `4 - - - 5 - 4 - 3 - 4 - 2 - - - | 0 - - - - - . . . . 1 - 2 - 3 - | 4 - - - 7 - 5 - 4 - 3 - 4 - - - | 3 - - - 1 - - - . . . . . . . . |
               7 - - - 8 - 7 - 5 - 7 - 4 - - - | 2 - - - 4 - - - . . 4 - 5 - 7 - | 5 - - - 7 - 5 - 3 - 5 - 3 - - - | 4 - - - - - - - . . . . . . . . |
               6 - - - 8 - 6 - 3 - 6 - 8 - - - | 10 - 8 - 6 - - - . . . . . . . . | 9 - - - 7 - 9 - 7 - 5 - 4 - - - | 2 - 3 - 4 - - - . . . . . . . . |
               5 - - - 3 - 5 - 7 - 5 - 3 - - - | 1 - - - 3 - 1 - -1 - - - 1 - - - | 0 - - - - - - - . . . . . . . . | . . . . . . . . . . . . . . . .`,
        round: (r) => r % 2 === 0,
        play: (band, when, n) =>
          band.blown(when, {
            hz: n.hz,
            from: n.hz * 0.94,
            len: n.len * 0.9,
            attack: 0.025,
            release: 0.08,
            gain: 0.12 * n.loud,
            shape: 'sawtooth',
            cut: 2300,
            breath: 0.12,
            vibrato: 30,
          }),
      },
      {
        bass: 'x - - - . . x - . . 4 - x - . .',
        play: (band, when, n) => band.bass(when, { hz: n.hz, len: 0.3, gain: 0.36 }),
      },
    ],
  }),
  effects: {
    // which: the horns take turns
    horn: (band, when, o) => {
      let at = when;
      for (const [step, long] of HORNS[(o.which ?? 0) % HORNS.length]) {
        const len = long * 0.115;
        REEDS.forEach((up, i) =>
          band.blown(at, {
            hz: 311 * 2 ** ((step + up) / 12),
            from: 302 * 2 ** ((step + up) / 12),
            len: len * 0.86,
            attack: 0.012,
            release: 0.03,
            gain: (i ? 0.1 : 0.15) * o.gain,
            shape: 'sawtooth',
            cut: 2600,
            breath: 0,
            vibrato: 0,
          }),
        );
        at += len;
      }
    },
    // a truck goes by, a hand's width away
    past: (band, when, o) => {
      band.whoosh(when, { len: 1.6, gain: 0.3 * o.gain, from: 260, to: 1100, q: 0.8 });
      band.blown(when, {
        hz: 74,
        from: 88,
        len: 1.5,
        attack: 0.4,
        release: 0.7,
        gain: 0.24 * o.gain,
        shape: 'sawtooth',
        cut: 420,
        breath: 0.5,
        vibrato: 30,
      });
    },
    boom: (band, when, o) => {
      band.duck(when, 0.3, 1.2);
      band.boom(when, { gain: 0.8 * o.gain, len: 1.4 });
    },
    latch: (band, when, o) => {
      band.tap(when, { what: 'metal', size: 1.6, gain: 0.3 * o.gain });
      band.tap(when + 0.07, { what: 'metal', size: 0.9, gain: 0.18 * o.gain });
    },
    // the plank lands on its chains, then slides away under the floor
    drop: (band, when, o) => {
      band.tap(when, { what: 'wood', size: 2.6, gain: 0.5 * o.gain, hard: 0.7 });
      [0.02, 0.06, 0.13, 0.22].forEach((d) =>
        band.tap(when + d, { what: 'metal', size: 0.6 + band.dice() * 0.4, gain: 0.13 * o.gain }),
      );
      band.whoosh(when + 0.3, { len: 0.45, gain: 0.12 * o.gain, from: 500, to: 220, q: 1.2 });
      band.tap(when + 0.78, { what: 'wood', size: 1.8, gain: 0.25 * o.gain });
    },
    letters: (band, when, o) =>
      [0, 0.09, 0.17, 0.24].forEach((d) =>
        band.tap(when + d, { what: 'wood', size: 0.8 + band.dice() * 0.5, gain: 0.2 * o.gain }),
      ),
    chain: (band, when, o) =>
      [0, 0.05, 0.12].forEach((d) =>
        band.tap(when + d, { what: 'metal', size: 0.7 + band.dice() * 0.3, gain: 0.14 * o.gain }),
      ),
    gear: (band, when, o) => {
      band.tap(when, { what: 'metal', size: 2.8, gain: 0.3 * o.gain });
      band.blown(when + 0.1, {
        hz: 96,
        from: 62,
        len: 0.9,
        gain: 0.2 * o.gain,
        shape: 'sawtooth',
        cut: 700,
        breath: 0.4,
        vibrato: 40,
      });
    },
    indicator: (band, when, o) =>
      [0, 0.34, 0.68].forEach((d, i) =>
        band.tap(when + d, { what: 'plastic', size: i % 2 ? 0.9 : 0.7, gain: 0.3 * o.gain }),
      ),
    hello: (band, when, o) =>
      ['G4', 'B4', 'D5', 'B4', 'G5'].forEach((n, i) =>
        band.blown(when + i * 0.1, {
          hz: hz(n) * o.pitch,
          len: 0.07,
          gain: 0.16 * o.gain,
          shape: 'sawtooth',
          cut: 2400,
          breath: 0,
          vibrato: 0,
        }),
      ),
    bark: (band, when, o) =>
      [0, 0.18].forEach((d) =>
        band.blown(when + d, {
          hz: 330 * o.pitch,
          len: 0.09,
          gain: 0.3 * o.gain,
          shape: 'sawtooth',
          cut: 1500,
          breath: 0.1,
          vibrato: 0,
        }),
      ),
  },
};
