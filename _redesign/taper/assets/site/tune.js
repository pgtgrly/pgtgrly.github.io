/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The sound of a quiet room with candles in it: wicks that tick, now and then a drop, and somebody next door who practises a slow line on a cello.
import { song } from './sound/score.js';
import { degree, hz } from './sound/theory.js';

const MODE = 'dorian';
const [NAME, TALKS, JOB, WRITING, STUDIO, APPS, END] = [0, 1, 2, 3, 4, 5, 6];
const ALL = [NAME, TALKS, JOB, WRITING, STUDIO, APPS, END];
const TICKS = [1, 0.7, 0.5, 0.6, 0.9, 0.5, 0.2]; // how lively the wicks are at each stop
const up = (d, root = 'D4') => hz(degree(root, MODE, d));

const CELLO = `4 - - - 2 3 | 0 - - - - - | 3 - - - 1 2 | -1 - - - . .
               2 - - - 4 5 | 7 - - 6 - 5 | 4 - - - 1 - | 0 - - - . .`;
// what a second one adds, later in the night
const UNDER = `. . 0 - - - | 2 - - - . . | . . 5 - - - | 1 - - - . .
               . . 0 - - - | 3 - - - . . | . . 2 - - 3 | 4 - - - . .`;

// a bow on a thick string: it takes a moment until the note is there, and it leans over from the last one
function bow(band, when, n, { gain, pan, memory }) {
  const last = band.memory[memory];
  band.memory[memory] = n.hz;
  const near = last && Math.abs(last / n.hz - 1) < 0.2;
  const how = {
    hz: n.hz,
    len: Math.max(0.4, n.len * 0.98),
    attack: 0.2,
    release: 0.45,
    vibrato: n.len > 1 ? 13 : 5,
    from: near ? last : 0,
  };
  const b = band.pan(pan);
  b.blown(when, { ...how, shape: 'sawtooth', gain, breath: 0.05, cut: 1250 + n.hz * 2.6 });
  b.blown(when, { ...how, shape: 'triangle', gain: gain * 0.8, breath: 0, cut: 900 });
}
const tick = (band, when, gain) =>
  band
    .pan(band.dice() * 1.2 - 0.6)
    .tap(when, { what: 'paper', gain, size: 0.18 + 0.2 * band.dice(), hard: 0.9 });

export const plan = {
  room: { size: 3.2, wet: 0.3, dull: 0.66 },
  bright: 5,
  musicLevel: 0.62,
  effectLevel: 0.85,
  places: {
    room: { what: { kind: 'brown', type: 'lowpass', hz: 210, q: 0.4, sway: [0.2, 11] }, gain: 0.05 },
    flames: { what: { kind: 'pink', type: 'bandpass', hz: 620, q: 0.6, sway: [0.5, 2.3] }, gain: 0.011 },
    // the hiss of a wick that is a little damp
    hiss: { what: { kind: 'white', type: 'bandpass', hz: 4300, q: 0.7, sway: [0.6, 3.1] }, gain: 0.004 },
    morning: { what: { kind: 'pink', type: 'bandpass', hz: 1500, q: 0.5, sway: [0.4, 7] }, gain: 0.012 },
  },
  music: song({
    bpm: 54,
    steps: 8,
    bar: 6,
    root: 'D3',
    mode: MODE,
    chords: '0 5 3 6 | 0 3 4- 0',
    parts: [
      {
        tune: CELLO,
        in: ALL,
        round: (r) => r % 3 !== 2,
        loose: 0.03,
        play: (band, when, n) => bow(band, when, n, { gain: 0.12, pan: 0.2, memory: 'one' }),
      },
      {
        tune: UNDER,
        root: 'D3',
        in: [JOB, WRITING, STUDIO, APPS, END],
        round: (r) => r % 2 === 1,
        loose: 0.04,
        play: (band, when, n) => bow(band, when, n, { gain: 0.07, pan: -0.3, memory: 'two' }),
      },
      // plucked, once a bar
      {
        bass: '. . . . . . | x - - . . .',
        root: 'D2',
        in: [WRITING, STUDIO, APPS],
        play: (band, when, n) => band.pan(-0.2).pluck(when, { hz: n.hz, len: 2.2, gain: 0.2, bright: 0.14 }),
      },
      // the edge of a brass dish, very far away
      {
        hand: '. . . . 4 . | . . . . . . | . . . 5 . . | . . . . . .',
        near: 'D5',
        size: 6,
        in: [TALKS, JOB, APPS, END],
        play: (band, when, n) => band.pan(0.5).struck(when, { hz: n.hz, len: 3, gain: 0.034, kind: 'glass' }),
      },
      // the wicks, and the wax that drips
      {
        hits: 'o . . x . . . o . . . . . x . . o . . . . o . . .',
        in: ALL,
        play(band, when, n) {
          const much = TICKS[band.mood] ?? 0.5;
          if (band.dice() < 0.75) tick(band, when + band.dice() * 0.3, 0.17 * n.loud * much);
          if (band.dice() < 0.25) tick(band, when + 0.3 + band.dice() * 0.1, 0.12 * much);
          if (band.dice() < 0.12)
            band.pan(band.dice() - 0.5).drip(when + 0.2, { hz: 330 + band.dice() * 160, gain: 0.05 });
        },
      },
    ],
  }),
  moved(places, mood, when) {
    places.room.level(mood === END ? 0.5 : 1, when, 2);
    places.flames.level(TICKS[mood] ?? 0.5, when, 2);
    places.hiss.level(TICKS[mood] ?? 0.5, when, 2);
    places.morning.level([0, 0, 0, 0, 0.1, 0.4, 1][mood] ?? 0, when, 3);
  },
  effects: {
    // breath, and then nothing
    puff(band, when, o) {
      band.whoosh(when, { len: 0.22, gain: 0.16 * o.gain, from: 900, to: 300, q: 0.7 });
      band.tap(when + 0.04, { what: 'cloth', gain: 0.12 * o.gain, size: 0.7 });
    },
    // a flame that jumps to a wick
    catch(band, when, o) {
      band.whoosh(when, { len: 0.34, gain: 0.09 * o.gain, from: 420, to: 1500, q: 0.9 });
      for (let i = 0; i < 4; i++) tick(band, when + 0.06 + i * 0.05 * (1 + band.dice()), 0.13 * o.gain);
    },
    // brass into soft wax
    press(band, when, o) {
      band.tap(when, { what: 'cloth', gain: 0.4 * o.gain, size: 1.3 });
      band.tap(when + 0.01, { what: 'wood', gain: 0.12 * o.gain, size: 1.7 });
      band.struck(when + 0.02, { hz: 1180, len: 0.3, gain: 0.02 * o.gain, kind: 'bell' });
    },
    crack(band, when, o) {
      band.tap(when, { what: 'plastic', gain: 0.22 * o.gain, size: 1.3, hard: 0.9 });
      band.tap(when + 0.035, { what: 'paper', gain: 0.2 * o.gain, size: 0.8 });
    },
    print: (band, when, o) => band.tap(when, { what: 'cloth', gain: 0.24 * o.gain, size: 0.6 }),
    // the light goes from cell to cell
    search(band, when, o) {
      for (let i = 0; i < 11; i++)
        band.pan((i % 2 ? 0.1 : -0.1) * i).struck(when + i * 0.085, {
          hz: up([0, 2, 4, 6, 7, 9, 11][(i * 3) % 7], 'D5'),
          len: 0.7,
          gain: 0.05 * o.gain * 0.92 ** i,
          kind: 'musicbox',
        });
    },
    found(band, when, o) {
      band.struck(when, { hz: up(7), len: 3, gain: 0.13 * o.gain, kind: 'bell' });
      band.struck(when + 0.12, { hz: up(11), len: 3, gain: 0.1 * o.gain, kind: 'bell' });
    },
    fuse(band, when, o) {
      for (let i = 0; i < 34; i++) tick(band, when + 0.55 + i * 0.034, (0.07 + 0.005 * i) * o.gain);
      band.whoosh(when + 0.5, { len: 1.25, gain: 0.07 * o.gain, from: 1800, to: 5200, q: 1.4 });
    },
    bang(band, when, o) {
      band.duck(when, 0.02, 1.6);
      band.boom(when, { gain: 0.7 * o.gain, len: 1.1, hz: 48 });
      band.whoosh(when, { len: 0.5, gain: 0.28 * o.gain, from: 1400, to: 160, q: 0.6 });
      for (let i = 0; i < 16; i++)
        band.pan(band.dice() * 1.6 - 0.8).tap(when + 0.5 + band.dice() ** 2 * 0.9, {
          what: 'cloth',
          gain: 0.17 * o.gain,
          size: 0.4 + 0.5 * band.dice(),
        });
    },
    botch(band, when, o) {
      band.keys(when, { hz: up(4), len: 0.16, gain: 0.1 * o.gain, bite: 2.4, ratio: 2 });
      band.keys(when + 0.13, { hz: up(8), len: 0.28, gain: 0.1 * o.gain, bite: 2.4, ratio: 2 });
    },
    bark(band, when, o) {
      for (const wait of [0, 0.2]) {
        band.blown(when + wait, {
          hz: 392,
          from: 262,
          len: 0.09,
          attack: 0.008,
          release: 0.05,
          gain: 0.13 * o.gain,
          breath: 0.3,
          shape: 'sawtooth',
          cut: 1700,
          vibrato: 0,
        });
        band.tap(when + wait, { what: 'skin', gain: 0.09 * o.gain, size: 0.6 });
      }
    },
    // two halves of iron
    shut(band, when, o) {
      band.tap(when, { what: 'metal', gain: 0.34 * o.gain, size: 2.3 });
      band.tap(when, { what: 'stone', gain: 0.28 * o.gain, size: 1.6 });
    },
    pour: (band, when, o) => {
      band.whoosh(when + 0.05, { len: 0.95, gain: 0.08 * o.gain, from: 420, to: 1250, q: 3.2 });
      for (let i = 0; i < 7; i++) band.drip(when + 0.1 + i * 0.12, { hz: 280 + i * 46, gain: 0.05 * o.gain });
    },
    open(band, when, o) {
      band.tap(when, { what: 'metal', gain: 0.2 * o.gain, size: 1.7 });
      band.whoosh(when + 0.05, { len: 0.5, gain: 0.05 * o.gain, from: 700, to: 380, q: 5 });
    },
  },
};
