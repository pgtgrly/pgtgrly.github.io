/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Heavy and fast, in five: one beat for every asterisk in a line of cron. A muted guitar, a bass under it, a lead that climbs and
// falls back. Standing in front of a sign the guitars stop, and an organ holds the chords while you read.
import { song } from './sound/score.js';
import { degree, hz } from './sound/theory.js';

const MODE = 'dorian';
export const READING = 10; // moods from here on: standing still at a sign
const loud = (n) => n.mood < READING;
const TITLE = 0;
const END = 5;

// two strings a fifth apart, pushed until they buzz
let bend = null;
function crunch(band, when, { hz: f, len, gain, mute = false }) {
  const { ctx, bus } = band;
  bend ??= Float32Array.from({ length: 257 }, (_, i) => Math.tanh((i / 128 - 1) * 6));
  const drive = ctx.createWaveShaper();
  const cut = ctx.createBiquadFilter();
  const out = ctx.createGain();
  const stop = when + (mute ? 0.09 : len);
  drive.curve = bend;
  cut.type = 'lowpass';
  cut.frequency.setValueAtTime(mute ? 1500 : 3200, when);
  cut.frequency.exponentialRampToValueAtTime(mute ? 380 : 1500, stop);
  cut.Q.value = 1.1;
  out.gain.setValueAtTime(0.0001, when);
  out.gain.exponentialRampToValueAtTime(gain, when + 0.004);
  out.gain.setValueAtTime(gain * 0.85, Math.max(when + 0.005, stop - 0.03));
  out.gain.linearRampToValueAtTime(0.0001, stop + 0.03);
  for (const [ratio, level] of [
    [1, 0.5],
    [1.4983, 0.3],
    [2.004, 0.18],
  ]) {
    const o = ctx.createOscillator();
    const g = ctx.createGain();
    o.type = 'sawtooth';
    o.frequency.value = f * ratio;
    g.gain.value = level;
    o.connect(g).connect(drive);
    o.start(when);
    o.stop(stop + 0.05);
  }
  drive.connect(cut).connect(out).connect(bus);
}

export const plan = {
  room: { size: 1.1, wet: 0.14 },
  bright: 2,
  musicLevel: 0.5,
  places: {
    hum: { what: { kind: 'brown', type: 'lowpass', hz: 130, q: 0.8, sway: [0.09, 40] }, gain: 0.1 }, // machines, a floor below
  },
  music: song({
    bpm: 142,
    steps: 16,
    bar: 20,
    root: 'F#3',
    mode: MODE,
    chords: '0 0 3 0 | 0 0 5 6 | 2 2 6 3 | 0 0 3 0 | 5 5 2 3 | 4 4 5 6',
    parts: [
      {
        // three, two, three, two
        bass: 'x . 0 4 . 0 . 0 x . | 0 . 6 . 5 . 4 . 0 .',
        root: 'F#2',
        in: [0, 1, 2, 3, 4, 5],
        loud: (stop) => (stop === TITLE ? 0.6 : 1),
        play(band, when, n) {
          const mute = n.loud < 0.8 || n.len < band.step * 1.5;
          crunch(band.pan(-0.5), when, { hz: n.hz, len: n.len, gain: 0.105 * n.loud, mute });
          crunch(band.pan(0.5), when + 0.011, { hz: n.hz * 1.003, len: n.len, gain: 0.1 * n.loud, mute });
        },
      },
      {
        bass: 'x - . 0 - . 0 - x . | 0 - 4 . 0 . 6 . 4 .',
        root: 'F#1',
        play: (band, when, n) =>
          band.bass(when, {
            hz: n.hz,
            len: Math.min(0.24, n.len),
            gain: loud(n) ? 0.34 : 0.22,
            cut: 520,
            shape: 'sawtooth',
          }),
      },
      // the organ: only while you read
      {
        hold: 'x - - - - - - - - - - - - - - - - - - -',
        size: 4,
        near: 'C#4',
        in: [0, 5, 10, 11, 12, 13, 14, 15],
        play: (band, when, n) =>
          n.notes.forEach((h, i) =>
            band.pad(when, {
              hz: h,
              len: n.len,
              gain: i ? 0.05 : 0.07,
              attack: 0.25,
              release: 0.7,
              cut: 780,
              open: 1.4,
            }),
          ),
      },
      // the lead: a climb of a sixth, a stumble, and home. It leaves out every third time round
      {
        tune: `4 - - - . 5 - 7 - - | - - 6 - 5 - 4 - . .
               2 - - - - - 4 - 3 - | 2 - 1 - 0 - - - . .
               5 - - 7 - - 9 - - - | - - 8 - 7 - 5 - - -
               4 - - - - - - - . . | . . 0 - 2 - 4 - 5 -
               7 - - - . 6 - 7 - - | - - 9 - 7 - 4 - . .
               4 - - - - - 5 - 4 - | 2 - 0 - 2 - - - . .
               7 - - 9 - - 11 - - - | - - 9 - 7 - 9 - - -
               10 - - - - - 8 - 6 - | . . . . . . . . . .
               4 - - - . 6 - 8 - - | - - 6 - 4 - 3 - . .
               2 - - - 4 - 6 - - - | 9 - 8 - 6 - 4 - - -
               3 - - - - - 5 - 7 - | 10 - - - 8 - 7 - - -
               3 - - 5 - - 7 - - - | . . . . . . . . . .
               4 - - - . 5 - 7 - - | - - 6 - 5 - 4 - . .
               2 - - - - - 4 - 3 - | 2 - 1 - 0 - - - . .
               5 - - 7 - - 9 - - - | - - 10 - 9 - 7 - - -
               7 - - - - - - - - - | . . . . . . . . . .
               9 - - - . 7 - 5 - - | - - 7 - 9 - 11 - . .
               9 - - - - - 7 - 5 - | 4 - 5 - 7 - - - . .
               6 - - - 4 - 2 - - - | - - 4 - 6 - 8 - - -
               7 - - - - - 5 - 3 - | . . . . . . . . . .
               4 - - - . 6 - 8 - - | - - 10 - 8 - 6 - . .
               8 - - - - - 6 - 4 - | 6 - 8 - 11 - - - . .
               12 - - - 11 - 9 - - - | - - 7 - 5 - 7 - - -
               8 - - - - - 10 - 8 - | 6 - - - 4 - 3 - . .`,
        root: 'F#4',
        in: [1, 2, 3, 4, 5],
        round: (r) => r % 3 !== 2,
        play: (band, when, n) =>
          band.blown(when, {
            hz: n.hz,
            len: n.len * 0.92,
            gain: 0.115 * n.loud,
            shape: 'sawtooth',
            breath: 0.04,
            vibrato: 26,
            cut: 2600,
            attack: 0.012,
          }),
      },
      // while you read, the same chords as single drops
      {
        hand: '0 . . 2 . . 3 . . 1 . . 2 . . 4 . 3 . .',
        size: 4,
        near: 'C#5',
        in: [10, 11, 12, 13, 14, 15],
        play: (band, when, n) =>
          band.pan(n.step % 2 ? 0.4 : -0.4).chip(when, { hz: n.hz, len: 0.16, gain: 0.035, duty: 0.25 }),
      },
      {
        hits: 'X . . . . . x . . . | X . . x . . . . x .',
        play: (band, when, n) =>
          (loud(n) || n.loud > 0.9) &&
          band.kick(when, { hz: 47, gain: (loud(n) ? 0.62 : 0.3) * n.loud, len: 0.24, snap: 4 }),
      },
      {
        hits: '. . . . X . . . . o | . . . . . . X . . o',
        in: [1, 2, 3, 4, 5],
        play: (band, when, n) => band.snare(when, { gain: 0.3 * n.loud, len: 0.17, hz: 180 }),
      },
      {
        hits: 'x . o . x . o . x . | o . x . o . x . x o',
        loud: (stop) => (stop >= READING ? 0.5 : 1),
        play: (band, when, n) => band.pan(0.25).hat(when, { gain: 0.1 * n.loud, len: 0.045 }),
      },
      // four bars in, somebody hits an oil drum
      {
        hits: `${'. '.repeat(70)} x . o . x . . x . .`,
        in: [1, 2, 3, 4],
        play: (band, when, n) => band.pan(-0.6).tap(when, { what: 'metal', size: 2.2, gain: 0.26 * n.loud }),
      },
    ],
  }),
  moved(places, mood, when) {
    places.hum.level(mood === END ? 0.4 : 1, when, 1.5);
  },
  effects: {
    // the punch: a card, a clack, and the asterisk whistling off
    throw(band, when, o) {
      band.tap(when, { what: 'metal', gain: 0.34 * o.gain, size: 0.8 + band.dice() * 0.15 });
      band.tap(when + 0.03, { what: 'paper', gain: 0.4 * o.gain, size: 1.2 });
      band.chip(when, {
        hz: 1250 * (0.94 + band.dice() * 0.12),
        len: 0.13,
        gain: 0.08 * o.gain,
        duty: 0.125,
        slide: 0.35,
      });
    },
    miss: (band, when, o) => band.tap(when, { what: 'stone', gain: 0.24 * o.gain, size: 0.8 }),
    hit(band, when, o) {
      band.tap(when, { what: 'skin', gain: 0.6 * o.gain, size: 1.1 });
      band.chip(when, {
        hz: 330 * (0.9 + band.dice() * 0.25),
        len: 0.11,
        gain: 0.11 * o.gain,
        duty: 0.5,
        slide: 0.6,
      });
    },
    // to bits: bolts on a floor, and a run of numbers going out
    gone(band, when, o) {
      band.tap(when, { what: 'skin', gain: 0.8 * o.gain, size: 1.8 });
      for (let i = 0; i < 9; i++) {
        band.tap(when + 0.05 + i * i * 0.011 + band.dice() * 0.03, {
          what: i % 3 ? 'metal' : 'plastic',
          gain: 0.22 * o.gain * (1 - i / 12),
          size: 0.35 + band.dice() * 0.5,
        });
        band.chip(when + 0.03 + i * 0.038, {
          hz: hz(degree('F#6', MODE, 6 - i + (i % 2) * 3)),
          len: 0.03,
          gain: 0.05 * o.gain,
          duty: 0.125,
        });
      }
    },
    split(band, when, o) {
      for (const [t, f] of [
        [0, 220],
        [0.09, 294],
      ])
        band.chip(when + t, { hz: f, len: 0.14, gain: 0.12 * o.gain, duty: 0.5, slide: 1.9 });
    },
    rise: (band, when, o) =>
      band.blown(when, {
        hz: 92,
        from: 58,
        len: 0.6,
        gain: 0.3 * o.gain,
        shape: 'sawtooth',
        breath: 0.4,
        cut: 500,
      }),
    bump(band, when, o) {
      band.tap(when, { what: 'plastic', gain: 0.6 * o.gain, size: 1.8 });
      band.chip(when + 0.02, { hz: 520, len: 0.16, gain: 0.09 * o.gain, duty: 0.25, slide: 0.5 });
    },
    trip(band, when, o) {
      for (let i = 0; i < 4; i++)
        band.tap(when + i * 0.07 + band.dice() * 0.02, {
          what: 'metal',
          gain: 0.2 * o.gain,
          size: 0.9 - i * 0.12,
        });
    },
    door(band, when, o) {
      band.tap(when, { what: 'metal', gain: 0.4 * o.gain, size: 2.4 });
      band.whoosh(when + 0.03, { len: 0.55, gain: 0.26 * o.gain, from: 160, to: 620, q: 2.4 });
      band.tap(when + 0.56, { what: 'metal', gain: 0.3 * o.gain, size: 1.9 });
    },
    lift(band, when, o) {
      band.whoosh(when, { len: 0.6, gain: 0.18 * o.gain, from: 240, to: 480, q: 3 });
      for (let i = 0; i < 6; i++) band.tap(when + i * 0.1, { what: 'metal', gain: 0.12 * o.gain, size: 0.7 });
    },
    shut: (band, when, o) => band.tap(when, { what: 'metal', gain: 0.5 * o.gain, size: 2.6 }),
    // the first picture running down the glass
    melt: (band, when, o) => band.whoosh(when, { len: 1.1, gain: 0.3 * o.gain, from: 1400, to: 140, q: 1.6 }),
    clap(band, when, o) {
      band.tap(when, { what: 'metal', gain: 0.55 * o.gain, size: 3 });
      band.boom(when, { gain: 0.3 * o.gain, len: 0.5, hz: 52 });
    },
    land: (band, when, o) => band.boom(when, { gain: 0.5 * o.gain, len: 0.7, hz: 46 }),
    fuse: (band, when, o) =>
      band.whoosh(when, { len: 2.05, gain: 0.2 * o.gain, from: 2600, to: 7200, q: 0.8 }),
    boom(band, when, o) {
      band.duck(when, 0.2, 1.8);
      band.boom(when, { gain: 0.85 * o.gain, len: 2.2 });
      for (let i = 0; i < 14; i++)
        band.pan(band.dice() * 1.6 - 0.8).tap(when + 0.2 + band.dice() * 1.5, {
          what: i % 2 ? 'metal' : 'wood',
          gain: 0.2 * o.gain * band.dice(),
          size: 0.4 + band.dice() * 1.4,
        });
    },
    tile: (band, when, o) => band.tap(when, { what: 'metal', gain: 0.3 * o.gain, size: 1.1 }),
    map: (band, when, o) => band.tap(when, { what: 'paper', gain: 0.5 * o.gain, size: 1.6 }),
    // something that was meant to stay hidden: up a fourth, and up again
    secret(band, when, o) {
      [0, 3, 4, 7, 10].forEach((d, i) =>
        band.chip(when + i * 0.085, {
          hz: hz(degree('F#5', MODE, d)),
          len: i === 4 ? 0.5 : 0.1,
          gain: 0.09 * o.gain,
          duty: 0.25,
        }),
      );
    },
    // the microphone nobody is standing at
    squeal: (band, when, o) =>
      band.blown(when, { hz: 1480, from: 900, len: 0.7, gain: 0.1 * o.gain, breath: 0, vibrato: 8 }),
    // Botch, through a very small speaker
    hello(band, when, o) {
      band.chip(when, { hz: hz('C#6') * o.pitch, len: 0.07, gain: 0.1 * o.gain, duty: 0.5 });
      band.chip(when + 0.1, {
        hz: hz('F#6') * o.pitch,
        len: 0.12,
        gain: 0.1 * o.gain,
        duty: 0.5,
        slide: 1.06,
      });
    },
    // and Fetch: two square yaps with a click of teeth
    bark(band, when, o) {
      for (const [t, f] of [
        [0, 540],
        [0.15, 610],
      ]) {
        band.chip(when + t, { hz: f * o.pitch, len: 0.075, gain: 0.15 * o.gain, duty: 0.5, slide: 0.62 });
        band.tap(when + t, { what: 'plastic', gain: 0.2 * o.gain, size: 0.6 });
      }
    },
  },
};
