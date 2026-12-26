/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// A slow, sweet waltz for three voices that never sing a word. It sags a little from card to card, as a tape does in the sun:
// a hair flatter, a hair slower. On the last one only the lowest voice is still there, humming.
import { song } from './sound/score.js';

const END = 6, // the motel
  SAG = [0, 5, 10, 16, 22, 33, 46, 58]; // hundredths of a semitone, at each stop
const flat = (hz, mood) => hz * 2 ** (-(SAG[mood] ?? 0) / 1200);
// the tape: a slow roll and a quicker flutter, the same for everybody who is on it
const roll = (t, mood) => (4 + mood * 1.6) * Math.sin(t * 2.1) + (1.6 + mood * 0.5) * Math.sin(t * 7.3 + 1);

// a voice on "ooh": a reed, the two hollows of a mouth, a little breath, and a scoop up into the note
function ooh(band, when, { hz, len, gain, mood, throat = 1, scoop = 34 }) {
  const { ctx } = band,
    end = when + len + 0.22,
    out = ctx.createGain(),
    mouth = [
      [330 * throat, 5, 1],
      [760 * throat, 6, 0.42],
      [2500 * throat, 5, 0.045],
    ].map(([f, q, g]) => {
      const b = new BiquadFilterNode(ctx, {
          type: 'bandpass',
          frequency: Math.max(f, f < 400 ? hz * 1.02 : f),
          Q: q / 3,
        }),
        l = new GainNode(ctx, { gain: g });
      b.connect(l).connect(out);
      return b;
    }),
    shake = new GainNode(ctx, { gain: 0 }),
    slow = new OscillatorNode(ctx, { frequency: 4.9 });
  out.gain.setValueAtTime(0.0001, when);
  out.gain.linearRampToValueAtTime(gain, when + Math.min(0.13, len * 0.4));
  out.gain.linearRampToValueAtTime(gain * 0.82, when + len);
  out.gain.linearRampToValueAtTime(0.0001, end);
  out.connect(band.bus);
  shake.gain.setValueAtTime(0, when + 0.18);
  shake.gain.linearRampToValueAtTime(11, when + 0.18 + Math.min(0.5, len));
  slow.connect(shake);
  slow.start(when);
  slow.stop(end);
  // two singers to a part, never quite together
  for (const [cents, late] of [
    [-5, 0],
    [6, 0.017],
  ]) {
    const o = new OscillatorNode(ctx, { type: 'sawtooth', frequency: flat(hz, mood) });
    o.detune.setValueAtTime(cents - scoop + roll(when, mood), when);
    for (let t = 0.09; t < end - when; t += 0.12)
      o.detune.linearRampToValueAtTime(cents + roll(when + t, mood), when + t);
    shake.connect(o.detune);
    const soft = new BiquadFilterNode(ctx, { type: 'lowpass', frequency: 1500, Q: 0.3 });
    o.connect(soft);
    mouth.forEach((m) => soft.connect(m));
    o.start(when + late);
    o.stop(end);
  }
}
const together = (stop) => (stop < END ? 1 : 0),
  sing = (gain, throat) => (b, when, n) =>
    ooh(b, when, { ...n, len: n.len * 0.96, gain: gain * n.loud, throat });

export const plan = {
  room: { size: 2.1, wet: 0.3, dull: 0.7 },
  bright: 2,
  musicLevel: 0.55,
  places: {
    crickets: { what: { kind: 'white', type: 'bandpass', hz: 4300, q: 9, sway: [6.5, 700] }, gain: 0.012 },
    lake: { what: 'sea', gain: 0.05 },
  },
  moved: ({ crickets, lake }, at, now) => {
    lake.level(at === 1 ? 1 : 0.3, now);
    crickets.level(at === 3 || at === 4 || at >= END ? 1 : 0, now);
  },
  music: {
    ...song({
      steps: 8,
      bar: 6,
      root: 'G4',
      mode: 'major',
      chords: '0 5 1 4 | 0 2+ 5 5 | 3 3- 0 5 | 1+ 4 0 4',
      parts: [
        {
          tune: `4 - - - 2 - 5 - - - 4 - 3 - - - 5 - 4 - - - - -
                 2 - - - 4 - 6 - - - 4# - 5 - - - - - . . 5 - 4 -
                 5 - - - 3 - 5b - - - 3 - 4 - - - 2 - 2 - - - 0 -
                 1 - - - 3# - 4 - - - 1 - 0 - - - - - . . . . 1 3`,
          loud: together,
          pan: -0.25,
          loose: 0.02,
          play: sing(0.2, 1.12),
        },
        {
          tune: `2 - - - 0 - 2 - - - 2 - 1 - - - 3 - 1 - - - - -
                 0 - - - 2 - 4# - - - 2 - 2 - - - - - . . 2 - 2 -
                 3 - - - 0 - 3 - - - 0 - 2 - - - 0 - 0 - - - -2 -
                 -2 - - - 1 - 1 - - - -1 - -3 - - - - - . . . . -1 1`,
          loud: together,
          pan: 0.25,
          loose: 0.03,
          play: sing(0.17, 1),
        },
        {
          root: 'G3',
          tune: `0 - - - - - -2 - - - - - 1 - - - - - -3 - - - - -
                 0 - - - - - -1 - - - - - -2 - - - - - -2 - - - - -
                 0 - - - - - -2b - - - - - 0 - - - - - -2 - - - - -
                 1 - - - - - -3 - - - - - 0 - - - - - -3 - - - -1 -`,
          loose: 0.03,
          play: sing(0.24, 0.86),
        },
        {
          bass: 'x - - . . .',
          loud: together,
          play: (b, when, n) =>
            b.pluck(when, { hz: flat(n.hz, n.mood), len: 1.4, gain: 0.3 * n.loud, bright: 0.12 }),
        },
        {
          hold: '. . x . o .',
          near: 'D5',
          loud: together,
          pan: 0.4,
          play: (b, when, n) =>
            n.notes.forEach((hz, i) =>
              b.struck(when + i * 0.012, {
                hz: flat(hz, n.mood),
                len: 0.9,
                gain: 0.05 * n.loud,
                kind: 'musicbox',
              }),
            ),
        },
        {
          hand: '0 . 2 . 1 . 3 . 2 . 4 . 2 . 1 . 3 . 5 . 4 . 3 .',
          near: 'G6',
          size: 3,
          round: (r) => r % 2,
          loud: together,
          pan: -0.45,
          play: (b, when, n) =>
            b.struck(when, { hz: flat(n.hz, n.mood), len: 1.5, gain: 0.06, kind: 'musicbox' }),
        },
        {
          hits: 'x . o . o .',
          loud: together,
          pan: 0.15,
          play: (b, when, n) => b.brush(when, { gain: 0.05 * n.loud, len: 0.2 }),
        },
      ],
    }),
    bpm: (at) => 92 - at * 2.8 - (at >= END ? 10 : 0),
  },
  on: { stop: 'rack', app: 'reel' },
  effects: {
    // the rack turns: a wire that wants oil
    rack: (b, t, o) => {
      for (const [w, a, z] of [
        [0, 1180, 1390],
        [0.34, 1320, 1120],
      ])
        b.blown(t + w, {
          hz: z,
          from: a,
          len: 0.2,
          gain: 0.018 * o.gain,
          attack: 0.05,
          release: 0.1,
          shape: 'sawtooth',
          breath: 0.2,
          vibrato: 60,
          cut: 3200,
        });
      b.tap(t + 0.62, { what: 'plastic', gain: 0.12 * o.gain, size: 0.7 });
    },
    coin: (b, t) =>
      [0, 0.09, 0.21].forEach((w, i) =>
        b.struck(t + w, { hz: 2100 + i * 320, len: 0.25, gain: 0.07, kind: 'glass' }),
      ),
    shutter: (b, t) => (
      b.tap(t, { what: 'plastic', gain: 0.3 }),
      b.tap(t + 0.07, { what: 'plastic', gain: 0.22, size: 1.5 })
    ),
    stamp: (b, t) => (
      b.tap(t, { what: 'wood', gain: 0.45, size: 1.7 }),
      b.struck(t + 0.05, { hz: 1568, len: 1, gain: 0.1, kind: 'bell' })
    ),
    reel: (b, t) => (
      b.tap(t, { what: 'plastic', gain: 0.24 }),
      [0.1, 0.16, 0.22, 0.28].forEach((w) => b.tap(t + w, { what: 'plastic', gain: 0.1, size: 0.6 }))
    ),
    pop: (b, t, o) => b.tap(t, { what: 'wood', gain: 0.16 * o.gain, size: 0.5 / o.pitch }),
    bark: (b, t) =>
      [0, 0.17].forEach((w) =>
        b.blown(t + w, {
          hz: 470,
          from: 290,
          len: 0.05,
          gain: 0.3,
          attack: 0.008,
          release: 0.07,
          shape: 'sawtooth',
          breath: 0.5,
          cut: 1800,
        }),
      ),
    // Fetch, about something on a hill
    growl: (b, t) =>
      b.blown(t, {
        hz: 74,
        from: 66,
        len: 1.1,
        gain: 0.2,
        attack: 0.25,
        release: 0.3,
        shape: 'sawtooth',
        breath: 0.6,
        vibrato: 90,
        cut: 620,
      }),
    fuse: (b, t) => b.brush(t, { gain: 0.16, len: 0.8, hz: 5600 }),
    bang: (b, t) => (b.duck(t, 0.2, 0.9), b.boom(t, { gain: 0.7, len: 1 })),
  },
};
