/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// What the night train sounds like. The joints in the rails are the beat, so the tune goes as fast as the train does; brushes keep it company, and an upright piano plays a few carriages away.
import { song } from './sound/score.js';
import { degree, hz } from './sound/theory.js';

const RAIL = 18; // metres from one joint to the next
const STATION = 2; // the stop where the train stands still
const DAWN = 5;
const MODE = 'major';

export const wheels = { speed: 24 }; // metres in a second: the page keeps this up to date
const rolling = () => Math.min(1, Math.max(0, (wheels.speed - 1.5) / 14));

// a felted hammer on an old string: a soft pluck for the wood, and a round tone under it
function upright(band, when, { hz: note, len = 2, gain = 0.2 }) {
  band.pluck(when, { hz: note, len: Math.min(3, len + 0.8), gain, bright: 0.16 });
  band.keys(when, { hz: note, len: Math.min(2.4, len + 0.4), gain: gain * 0.62, bite: 0.7 });
}
// two axles over one gap
function joint(band, when, gain) {
  const apart = Math.min(0.17, 2.4 / Math.max(8, wheels.speed));
  [0, apart].forEach((t, i) => {
    band.tap(when + t, { what: 'skin', gain: 0.17 * gain * (i ? 0.72 : 1), size: 2.5, hard: 0.3 });
    band.tap(when + t, { what: 'metal', gain: 0.016 * gain, size: 1.7, hard: 0.3 });
  });
}

export const plan = {
  room: { size: 1.5, wet: 0.2, dull: 0.75 },
  musicLevel: 0.55,
  bright: 3,
  places: {
    car: { what: { kind: 'brown', type: 'lowpass', hz: 210, q: 0.3, sway: [0.21, 46] }, gain: 0.085 },
    air: { what: { kind: 'pink', type: 'bandpass', hz: 640, q: 0.35, sway: [0.09, 210] }, gain: 0.022 },
    rain: { what: 'rain', gain: 0.012 },
    sea: { what: 'sea', gain: 0.055 },
  },
  music: song({
    bpm: () => Math.min(108, Math.max(50, (wheels.speed / RAIL) * 60)),
    steps: 8,
    bar: 8,
    swing: 0.18,
    root: 'G3',
    mode: MODE,
    chords: '0 5 1 4 | 0 2 3 4 | 5 3 1 4',
    parts: [
      {
        hits: 'X . x . X . x .',
        play: (band, when, n) =>
          band.mood !== STATION && rolling() > 0.05 && joint(band, when, n.loud * (0.35 + 0.65 * rolling())),
      },
      {
        hits: '. o x . . o x o',
        in: [0, 1, 3, 4],
        loose: 0.012,
        play: (band, when, n) =>
          band.pan(0.22).brush(when, { gain: 0.07 * n.loud, len: n.loud > 0.5 ? 0.24 : 0.12, hz: 3000 }),
      },
      {
        bass: 'x - - - 4 - - .',
        root: 'G2',
        in: [0, 1, 4, 5],
        play: (band, when, n) => band.bass(when, { hz: n.hz, len: 1.1, gain: 0.26, cut: 300 }),
      },
      // the left hand, rolled a little
      {
        hold: 'x - - - - - - -',
        size: 3,
        near: 'B3',
        play: (band, when, n) =>
          n.notes.forEach((h, i) =>
            upright(band.pan(-0.3), when + i * 0.035, { hz: h, len: 2.6, gain: 0.07 }),
          ),
      },
      // the right hand
      {
        tune: `2 - - 3 4 - 2 - | 0 - - - . . -1 0 | 3 - - 2 1 - 0 - | 1 - - - . . . . |
               2 - - 4 7 - 4 - | 6 - 5 - 4 - 2 - | 3 - - 4 5 - 3 - | 4 - - - - - . . |
               7 - - 6 5 - 2 - | 3 - - 2 0 - -2 - | 1 - - 2 3 - 1 - | 1 - - 0 -1 - - -`,
        root: 'G4',
        loose: 0.02,
        round: (r) => r % 3 !== 2,
        play: (band, when, n) =>
          upright(band.pan(-0.22), when, {
            hz: n.hz,
            len: 0.6 + n.len * 0.3,
            gain: n.mood === STATION ? 0.1 : 0.16,
          }),
      },
      // when it gets light, somebody plays along on a horn, very softly
      {
        tune: `. . . . 4 - - - | 2 - - - - - . . | . . . . 5 - - - | 4 - - - - - . . |
               . . . . 7 - - - | 6 - - - - - . . | . . . . 5 - - - | 6 - - - - - . . |
               . . . . 9 - - - | 7 - - - - - . . | . . . . 5 - - - | 4 - - - - - . .`,
        root: 'G4',
        in: [DAWN],
        play: (band, when, n) =>
          band.pan(0.3).blown(when, {
            hz: n.hz,
            len: n.len * 0.34,
            gain: 0.07,
            attack: 0.12,
            release: 0.5,
            breath: 0.25,
            vibrato: 6,
            cut: 1300,
          }),
      },
    ],
  }),
  moved(places, mood, when) {
    places.car.level(mood === STATION ? 0.35 : mood === 1 ? 1.2 : 1, when, 1.5);
    places.air.level(mood === STATION ? 0.5 : 1, when, 1.5);
    places.rain.level(mood === 0 ? 1 : mood === STATION ? 0.7 : 0, when, 2);
    places.sea.level(mood === DAWN ? 1 : 0, when, 3);
  },
  effects: {
    click(band, when, o) {
      band.tap(when, { what: 'plastic', gain: 0.2 * o.gain, size: 0.8, hard: 0.7 });
      band.tap(when + 0.035, { what: 'metal', gain: 0.04 * o.gain, size: 0.6 });
    },
    // the air goes hard, all at once
    tunnel(band, when, o) {
      band.boom(when, { gain: 0.2 * o.gain, len: 0.9, hz: 48 });
      band.whoosh(when, { len: 1.7, gain: 0.16 * o.gain, from: 900, to: 260, q: 0.6 });
    },
    // a train the other way: a wall of air with windows in it
    pass(band, when, o) {
      band.whoosh(when + 0.7, { len: 3.4, gain: 0.15 * o.gain, from: 1200, to: 420, q: 0.5 });
      for (let i = 0; i < 9; i++)
        band
          .pan(0.7 - i * 0.17)
          .tap(when + 1.1 + i * 0.24, { what: 'skin', gain: 0.1 * o.gain, size: 2.8, hard: 0.2 });
    },
    // one that draws level: two far notes of a horn, saying good evening
    company(band, when, o) {
      for (const [i, n] of ['D4', 'B3'].entries())
        band.pan(0.5).horn(when + i * 0.42, {
          hz: hz(n),
          len: i ? 0.9 : 0.3,
          gain: 0.045 * o.gain,
          attack: 0.07,
          release: 0.5,
          bright: 3,
        });
    },
    // two wagons meet, far out, and the shock runs along the train
    couple(band, when, o) {
      for (let i = 0; i < 7; i++)
        band
          .pan(0.1 + i * 0.09)
          .tap(when + i * 0.1, { what: 'metal', gain: (0.1 - i * 0.012) * o.gain, size: 2.2, hard: 0.35 });
      band.tap(when, { what: 'skin', gain: 0.14 * o.gain, size: 2.6, hard: 0.2 });
    },
    creak: (band, when, o) =>
      band.tap(when, { what: 'wood', gain: 0.05 * o.gain, size: 1.8 + band.dice(), hard: 0.2 }),
    // a wagon lights up
    found(band, when, o) {
      const from = (o.i ?? 0) % 6;
      [0, 4].forEach((k, i) =>
        band.pan(0.3).struck(when + i * 0.1, {
          hz: hz(degree('G5', MODE, from + k)),
          kind: 'glass',
          len: 1.1,
          gain: 0.05 * o.gain,
        }),
      );
    },
    // a lamp comes on over a board, or in a house
    lamp(band, when, o) {
      band.tap(when, { what: 'metal', gain: 0.05 * o.gain, size: 0.9, hard: 0.6 });
      band.pan(0.2).struck(when + 0.03, {
        hz: hz(degree('G4', MODE, (o.i ?? 0) * 2)),
        kind: 'kalimba',
        len: 1.2,
        gain: 0.09 * o.gain,
      });
    },
    // a finger on wet glass
    squeak(band, when, o) {
      const f = 1050 * o.pitch;
      band.whoosh(when, { len: 0.16, gain: 0.34 * o.gain, from: f, to: f * 1.35, q: 9 });
    },
    rattle(band, when, o) {
      for (let i = 0; i < 3; i++)
        band.pan(band.dice() - 0.5).tap(when + i * 0.07 + band.dice() * 0.03, {
          what: 'glass',
          gain: 0.035 * o.gain,
          size: 0.9 + 0.5 * band.dice(),
          hard: 0.4,
        });
      band.tap(when, { what: 'wood', gain: 0.05 * o.gain, size: 2, hard: 0.2 });
    },
    hello(band, when, o) {
      [0, 2, 4].forEach((k, i) =>
        band.struck(when + i * 0.09, {
          hz: hz(degree('G5', MODE, k)),
          kind: 'musicbox',
          len: 0.5,
          gain: 0.09 * o.gain,
        }),
      );
    },
    bark(band, when, o) {
      for (const t of [0, 0.17]) {
        band.whoosh(when + t, { len: 0.1, gain: 0.3 * o.gain, from: 900, to: 420, q: 5 });
        band.tap(when + t, { what: 'skin', gain: 0.16 * o.gain, size: 0.7, hard: 0.5 });
      }
    },
    lid: (band, when, o) => band.struck(when, { hz: hz('D6'), kind: 'glass', len: 1.6, gain: 0.08 * o.gain }),
    wick: (band, when, o) =>
      band.whoosh(when, { len: 2.1, gain: 0.12 * o.gain, from: 2600, to: 5400, q: 0.8 }),
    bang(band, when, o) {
      band.duck(when, 0.2, 1.6);
      band.boom(when, { gain: 0.6 * o.gain, len: 1.5, hz: 46 });
      for (let i = 0; i < 12; i++)
        band.pan(band.dice() * 1.4 - 0.7).tap(when + 0.1 + (i / 12) ** 1.4 * 1.2, {
          what: i % 3 ? 'glass' : 'metal',
          gain: (0.09 - i * 0.005) * o.gain,
          size: 0.7 + band.dice() * 0.8,
          hard: 0.5,
        });
    },
    // the napkins come down again, one after another
    letter(band, when, o) {
      for (let i = 0; i < (o.i ?? 1); i++) {
        band.tap(when + i * 0.09, { what: 'cloth', gain: 0.14 * o.gain, size: 1.2, hard: 0.3 });
        band.struck(when + i * 0.09, {
          hz: hz(degree('G4', MODE, i * 2)),
          kind: 'kalimba',
          len: 0.9,
          gain: 0.08 * o.gain,
        });
      }
    },
  },
};
