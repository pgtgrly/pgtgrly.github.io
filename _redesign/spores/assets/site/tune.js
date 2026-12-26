/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// What the sea sounds like: a slow shanty for a still ship, glass spores ticking, and vines that creak when water falls.
import { song } from './sound/score.js';
import { degree, hz } from './sound/theory.js';

const MODE = 'dorian';
const STILL = 4; // the last stop: the air has stopped, and so has most of the music
const sailing = [0, 1, 2, 3];

export const plan = {
  room: { size: 2.6, wet: 0.3, dull: 0.6 },
  places: {
    sea: { what: { kind: 'pink', type: 'bandpass', hz: 900, q: 0.4, sway: [0.13, 420] }, gain: 0.05 }, // dry: grains, not water
    wind: { what: 'wind', gain: 0.05 },
  },
  music: song({
    bpm: 96,
    steps: 8,
    bar: 6,
    root: 'D3',
    mode: MODE,
    // the second time round it ends open, so the loop never quite lands
    chords: '0 3 0 4 | 5 3 1 4 | 0 3 0 4 | 5 2 3 6',
    parts: [
      {
        hold: 'x - - - - -',
        size: 4,
        near: 'A3',
        play: (band, when, n) =>
          n.notes.forEach((h) =>
            band.pad(when, {
              hz: h,
              len: n.len,
              gain: n.mood >= STILL ? 0.05 : 0.075,
              attack: 0.7,
              release: 1.4,
              cut: 520,
              open: 1.9,
            }),
          ),
      },
      {
        bass: 'x - - - - -',
        root: 'D2',
        play: (band, when, n) =>
          band.bass(when, { hz: n.hz, len: n.len * 0.9, gain: n.mood >= STILL ? 0.16 : 0.32 }),
      },
      // a hammered harp that rocks like a hull
      {
        hand: '0 2 3 1 3 2',
        size: 4,
        near: 'A3',
        in: sailing,
        play: (band, when, n) =>
          band
            .pan(n.step % 2 ? 0.35 : -0.35)
            .pluck(when, { hz: n.hz, len: 2.2, gain: n.step % 6 ? 0.13 : 0.19, bright: 0.45 }),
      },
      // the whistle rests every third time round, and leaves the harp alone
      {
        tune: `4 . 5 7 . 5 | 4 . 2 3 . . | 4 . 5 7 . 9 | 8 . 7 5 . . |
               7 . 9 10 . 9 | 7 . 5 3 . . | 2 . 3 4 . 5 | 4 . . . . . |
               . . . 4 . 5 | 7 . . 5 . 3 | 4 . . 2 . 4 | 1 . . . . . |
               5 . 7 9 . 7 | 6 . . 4 . . | 3 . 5 7 . 5 | 6 . . . . .`,
        root: 'D4',
        in: sailing,
        round: (r) => r % 3 !== 2,
        play: (band, when, n) => band.blown(when, { hz: n.hz, len: 0.4, gain: 0.17, breath: 0.22 }),
      },
      {
        hits: 'x . . o . .',
        in: [1, 2, 3],
        play: (band, when, n) => band.kick(when, { hz: 58, gain: 0.17 * n.loud, len: 0.2, snap: 1.8 }),
      },
    ],
  }),
  moved(places, mood, when) {
    places.wind.level(mood >= STILL ? 0.1 : 1, when, 3);
    places.sea.level(mood >= STILL ? 0.15 : 1, when, 3);
  },
  effects: {
    drop: (band, when, o) => band.drip(when, { hz: 540 * o.pitch, gain: 0.4 * o.gain }),
    // spores going off in the wet: a dozen dry cracks, getting slower, and the wood of the vine under them
    vine(band, when, o) {
      for (let i = 0; i < 12; i++)
        band.tap(when + (i / 12) ** 1.7 * 0.9, {
          what: i % 3 ? 'wood' : 'glass',
          gain: 0.3 * o.gain * (1 - i / 16),
          size: 0.6 + band.dice() * 1.4,
        });
      band.blown(when, {
        hz: 74,
        from: 52,
        len: 0.7,
        gain: 0.22 * o.gain,
        shape: 'sawtooth',
        breath: 0.4,
        cut: 420,
      });
    },
    fuse: (band, when, o) =>
      band.whoosh(when, { len: 1.4, gain: 0.16 * o.gain, from: 3200, to: 6800, q: 0.8 }),
    bang(band, when, o) {
      band.duck(when, 0.25, 1.4);
      band.boom(when, { gain: 0.8 * o.gain, len: 2 });
    },
    letter: (band, when, o) =>
      band.struck(when, {
        hz: hz(degree('D5', MODE, o.i ?? 0)),
        kind: 'glass',
        len: 1.4,
        gain: 0.3 * o.gain,
      }),
    rain(band, when, o) {
      for (let i = 0; i < 26; i++)
        band
          .pan(band.dice() * 1.6 - 0.8)
          .drip(when + band.dice() * 1.6, { hz: 480 + band.dice() * 900, gain: 0.13 * o.gain, len: 0.07 });
    },
    // two notes on a tin whistle, going up: that is Botch saying hello
    hello(band, when, o) {
      band.blown(when, { hz: hz('A5') * o.pitch, len: 0.09, gain: 0.2 * o.gain, breath: 0.3, vibrato: 0 });
      band.blown(when + 0.13, {
        hz: hz('D6') * o.pitch,
        len: 0.2,
        gain: 0.22 * o.gain,
        breath: 0.3,
        vibrato: 30,
      });
    },
    // Fetch, through a brass bell
    bark(band, when, o) {
      for (const [t, f] of [
        [0, 420],
        [0.17, 470],
      ])
        band.blown(when + t, {
          hz: f * o.pitch,
          from: f * 0.55,
          len: 0.05,
          release: 0.07,
          attack: 0.008,
          gain: 0.34 * o.gain,
          shape: 'sawtooth',
          breath: 0.5,
          vibrato: 0,
          cut: 1500,
        });
      band.struck(when + 0.3, { hz: 1980, kind: 'bell', len: 0.7, gain: 0.06 * o.gain });
    },
    lantern: (band, when, o) =>
      band.struck(when, {
        hz: hz(degree('D6', MODE, o.i ?? 2)),
        kind: 'musicbox',
        len: 0.9,
        gain: 0.14 * o.gain,
      }),
  },
};
