/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// What the tomb sounds like: mostly the flame. A lyre somewhere behind the walls plays a slow tune in fives, a reed pipe answers it now and then, and there is a lot of nothing in between.
import { song } from './sound/score.js';
import { degree, hz } from './sound/theory.js';

const MODE = 'phrygian';
const OUT = 6; // the last stop: morning, wind, no walls

export const plan = {
  room: { size: 3.4, wet: 0.42, dull: 0.8 },
  musicLevel: 0.42,
  bright: 3,
  places: {
    flame: { what: { kind: 'pink', type: 'bandpass', hz: 420, q: 0.45, sway: [2.3, 190] }, gain: 0.06 },
    air: { what: { kind: 'pink', type: 'lowpass', hz: 150, q: 0.3, sway: [0.07, 40] }, gain: 0.05 },
    wind: { what: 'wind', gain: 0.05 },
  },
  // five slow beats to a bar, in halves
  music: song({
    bpm: 60,
    steps: 8,
    bar: 10,
    root: 'E3',
    mode: MODE,
    chords: '0 5 1 0 | 3 5 6 0 | 0 2 1 0',
    parts: [
      {
        bass: 'x - - - - - 4 - - -',
        root: 'E2',
        play: (band, when, n) =>
          band.pluck(when, { hz: n.hz, len: 3, gain: 0.3 * (n.mood >= OUT ? 0.7 : 1), bright: 0.16 }),
      },
      {
        hold: 'x - - - - - - - - -',
        size: 3,
        near: 'B3',
        in: [2, 3, 4, 5, 6],
        play: (band, when, n) =>
          n.notes.forEach((h) =>
            band.pad(when, {
              hz: h,
              len: n.len,
              gain: n.mood >= OUT ? 0.05 : 0.026,
              attack: 1.4,
              release: 2,
              cut: 420,
              open: 1.3,
            }),
          ),
      },
      // the lyre
      {
        tune: `4 - . 5 4 - 3 - . . | 2 - . 3 2 - 0 - . . | 1 - . 2 3 - 1 - . . | 0 - - - . . . . . . |
               3 - . 4 5 - 3 - . . | 7 - . 6 7 - 5 - . . | 6 - . 5 4 - 3 - 1 - | 0 - - - . . 4 - . . |
               4 - . 5 7 - 4 - . . | 6 - . 5 4 - 2 - . . | 1 - . 3 2 - 1 - . . | 0 - - - . . . . . .`,
        root: 'E4',
        loose: 0.03,
        round: (r) => r % 3 !== 2,
        play: (band, when, n) => band.pan(-0.25).pluck(when, { hz: n.hz, len: 2.6, gain: 0.2, bright: 0.34 }),
      },
      // and the reed pipe, from another room
      {
        tune: `. . . . . . . . . . | . . . . . . . . . . | . . . . . . . . . . | . . . . 4 - 6 - 4 - |
               . . . . . . . . . . | . . . . . . . . . . | . . . . . . . . . . | . . . . 7 - 6 - 4 - |
               . . . . . . . . . . | . . . . . . . . . . | . . . . . . . . . . | . . . . 3 - 2 - 0 -`,
        root: 'E4',
        in: [1, 2, 3, 6],
        play: (band, when, n) =>
          band.pan(0.4).blown(when, {
            hz: n.hz,
            len: n.len * 0.5 - 0.1,
            gain: 0.085,
            attack: 0.14,
            release: 0.3,
            breath: 0.4,
            vibrato: 9,
            cut: 1500,
          }),
      },
      // a frame drum, four rooms down
      {
        hits: 'x . . . . . o . . .',
        in: [3, 4, 5],
        play: (band, when, n) => band.kick(when, { hz: 52, gain: 0.09 * n.loud, len: 0.35, snap: 1.4 }),
      },
    ],
  }),
  moved(places, mood, when) {
    const out = mood >= OUT;
    places.flame.level(out ? 0 : 1, when, 2);
    places.air.level(out ? 0 : 1, when, 2);
    places.wind.level(out ? 1 : 0, when, 3);
  },
  effects: {
    // boots on sand over stone
    step(band, when, o) {
      band.tap(when, { what: 'stone', gain: 0.1 * o.gain, size: 2.2 * o.pitch, hard: 0.2 });
      band.whoosh(when + 0.02, { len: 0.16, gain: 0.07 * o.gain, from: 1900 * o.pitch, to: 900, q: 0.7 });
    },
    // somebody without boots
    bare: (band, when, o) => band.tap(when, { what: 'cloth', gain: 0.16 * o.gain, size: 1.9, hard: 0.1 }),
    // the torch swung fast
    swing: (band, when, o) =>
      band.whoosh(when, { len: 0.42, gain: 0.13 * o.gain, from: 260, to: 720, q: 0.7 }),
    spit: (band, when, o) =>
      band.tap(when, { what: 'wood', gain: 0.09 * o.gain, size: 0.35 + 0.4 * band.dice(), hard: 0.9 }),
    drip: (band, when, o) => band.drip(when, { hz: 700 * o.pitch, gain: 0.07 * o.gain, len: 0.09 }),
    lamp(band, when, o) {
      band.whoosh(when, { len: 0.5, gain: 0.15 * o.gain, from: 300, to: 1300, q: 0.6 });
      band.struck(when + 0.12, { hz: hz('B4'), kind: 'glass', len: 1.6, gain: 0.05 * o.gain });
    },
    // the wall answers: three small notes that go away along it
    answer(band, when, o) {
      const from = (o.i ?? 0) % 5;
      [0, 2, 4].forEach((k, i) =>
        band.pan(-0.5 + i * 0.5).struck(when + i * 0.13, {
          hz: hz(degree('E5', MODE, from + k)),
          kind: 'musicbox',
          len: 1.3,
          gain: (0.12 - i * 0.03) * o.gain,
        }),
      );
    },
    along(band, when, o) {
      band.whoosh(when, { len: 1.1, gain: 0.12 * o.gain, from: 240, to: 620, q: 0.6 });
      for (let i = 0; i < 3; i++)
        band.tap(when + 0.25 + i * 0.42, { what: 'stone', gain: 0.09 * o.gain, size: 2.2, hard: 0.2 });
    },
    wick: (band, when, o) =>
      band.whoosh(when, { len: 2.3, gain: 0.14 * o.gain, from: 2600, to: 5200, q: 0.8 }),
    bang(band, when, o) {
      band.duck(when, 0.2, 1.8);
      band.boom(when, { gain: 0.62 * o.gain, len: 1.8, hz: 44 });
      for (let i = 0; i < 16; i++)
        band.pan(band.dice() * 1.4 - 0.7).tap(when + 0.18 + (i / 16) ** 1.5 * 1.5, {
          what: 'stone',
          gain: (0.3 - i * 0.015) * o.gain,
          size: 0.8 + band.dice() * 1.8,
          hard: 0.6,
        });
    },
    letter: (band, when, o) =>
      band.struck(when, {
        hz: hz(degree('E5', MODE, o.i ?? 0)),
        kind: 'glass',
        len: 1.2,
        gain: 0.16 * o.gain,
      }),
    // a clay whistle, two notes up: Botch
    hello(band, when, o) {
      band.blown(when, {
        hz: hz('B4') * o.pitch,
        len: 0.1,
        gain: 0.16 * o.gain,
        breath: 0.45,
        vibrato: 0,
        cut: 1900,
      });
      band.blown(when + 0.14, {
        hz: hz('E5') * o.pitch,
        len: 0.22,
        gain: 0.17 * o.gain,
        breath: 0.45,
        vibrato: 20,
        cut: 1900,
      });
    },
    // and a small clay drum with a voice in it: Fetch
    bark(band, when, o) {
      for (const [t, f] of [
        [0, 360],
        [0.18, 410],
      ]) {
        band.blown(when + t, {
          hz: f * o.pitch,
          from: f * 0.55,
          len: 0.05,
          release: 0.07,
          attack: 0.008,
          gain: 0.26 * o.gain,
          shape: 'sawtooth',
          breath: 0.5,
          vibrato: 0,
          cut: 1100,
        });
        band.tap(when + t, { what: 'skin', gain: 0.14 * o.gain, size: 0.8 });
      }
    },
    // the flame goes down for a moment
    hush: (band, when, o) => band.whoosh(when, { len: 1.5, gain: 0.16 * o.gain, from: 900, to: 180, q: 0.5 }),
  },
};
