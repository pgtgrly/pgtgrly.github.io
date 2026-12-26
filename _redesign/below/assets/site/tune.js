/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// A small sad tune for a felt piano and a viola, four in a bar. On every floor further down one more instrument joins them, and the echo gets longer.
// Each bell that has been rung goes on ringing its own note, somewhere in the tune.
import { song } from './sound/score.js';
import { degree, hz } from './sound/theory.js';

const MODE = 'minor';
const [RIM, JOB, TRAM, GARDEN, HOUSE, SHOPS, WATER] = [0, 1, 2, 3, 4, 5, 6];
const ALL = [RIM, JOB, TRAM, GARDEN, HOUSE, SHOPS, WATER];
const DEEP = [0.1, 0.22, 0.32, 0.44, 0.36, 0.55, 0.85]; // how much more goes into the echo on each floor
const up = (d, root = 'D5') => hz(degree(root, MODE, d));

// hammers with a strip of felt before the strings: hardly any top, and one hears the action
const FELT = [
  [1, 1, 1],
  [2.003, 0.4, 0.7],
  [3.01, 0.15, 0.5],
  [4.03, 0.06, 0.35],
];
const BELLS = [7, 9, 11, 10, 14, 13, 16]; // the note of each bell, as steps of the scale from D4
const STAIR = [14, 13, 11, 9, 7, 9, 8, 6, 4, 6, 4, 2, 1, 0]; // and of each keyboard one steps on

const VIOLA = `. . 4 - 4 5 4 - | 3 - - - 2 - 0 - | 2 - 4 - - - 5 4 | 4 - 3 - 1 - - -
               . . 3 - 3 4 5 - | 7 - - - 4 - 2 - | 3 - 2 - 0 - -1 - | 1 - - - - - . .
               . . 7 - 7 8 9 - | 8 - - - 7 - 6 - | 9 - - 8 7 - 4 - | 4 - 5 - 4 - - -
               . . 3 - 5 - 7 - | 7 - 5 - 3 - 2 - | 1 - - - 2 - 1 - | 0 - - - - - . .`;
// what the piano remembers of it, when it is alone
const PIANO = `. . 4 - - - 4 - | 3 - - - - - 0 - | 2 - - - 4 - - - | 4 - - - 1 - - -
               . . 3 - - - 5 - | 7 - - - - - 2 - | 3 - - - 0 - - - | 1 - - - - - - -
               . . 7 - - - 9 - | 8 - - - - - 6 - | 9 - - - 7 - - - | 4 - - - - - - -
               . . 3 - - - 7 - | 7 - - - 3 - - - | 1 - - - 2 - - - | 0 - - - - - - -`;

// and further down, while the viola rests: the same with a few more steps in it
const AGAIN = `. . 4 - - 5 4 - | 3 - - - . . 0 - | 2 - - 3 4 - - - | 4 - 3 - 1 - - -
               . . 3 - - 4 5 - | 7 - - - . . 2 - | 3 - - 2 0 - - - | 1 - - - - - - -
               . . 7 - - 8 9 - | 8 - - - . . 6 - | 9 - - 8 7 - - - | 4 - - - - - - -
               . . 3 - - 5 7 - | 7 - - 5 3 - - - | 1 - - - 2 - 1 - | 0 - - - - - - -`;

const rung = new Set(); // bells the visitor has rung

// the same instrument, further away: only its echo
const far = (band) => {
  const m = band.memory;
  if (!m.far) (m.far = band.ctx.createGain()).connect(band.desk.echo);
  m.far.gain.value = DEEP[band.mood] ?? 0.4;
  const b = Object.create(band);
  b.bus = m.far;
  return b;
};
const felt = (band, when, { hz: f, len, gain }) => {
  band.struck(when, { hz: f, len, gain, kind: FELT, attack: 0.007 });
  band.tap(when, { what: 'cloth', gain: gain * 0.16, size: 0.8 });
  far(band).struck(when, { hz: f, len: len * 0.8, gain: gain * 0.7, kind: FELT, attack: 0.03 });
};

export const plan = {
  room: { size: 4.6, wet: 0.2, dull: 0.72 },
  bright: 3,
  musicLevel: 0.62,
  effectLevel: 0.8,
  places: {
    wind: { what: { kind: 'pink', type: 'bandpass', hz: 420, q: 0.7, sway: [0.5, 9] }, gain: 0.05 },
    depth: { what: { kind: 'brown', type: 'lowpass', hz: 190, q: 0.5, sway: [0.25, 14] }, gain: 0.11 },
    pipes: { what: { kind: 'pink', type: 'bandpass', hz: 760, q: 5, sway: [0.3, 5] }, gain: 0.012 },
    stove: { what: { kind: 'brown', type: 'bandpass', hz: 300, q: 0.8, sway: [0.6, 1.3] }, gain: 0.1 },
    lake: { what: { kind: 'pink', type: 'lowpass', hz: 520, q: 0.6, sway: [0.4, 6] }, gain: 0.03 },
  },
  music: song({
    bpm: 61,
    steps: 8,
    bar: 8,
    root: 'D4',
    mode: MODE,
    chords: '0 5 2 6 | 3 0 5 4+ | 5 6 2 0 | 3 5 4 0',
    parts: [
      // the left hand of the piano, always
      {
        hand: '0 . 1 . 2 . 1 . | 0 . 1 . 3 . . .',
        near: 'D3',
        size: 4,
        in: ALL,
        loose: 0.03,
        loud: (stop) => (stop === RIM ? 1 : 0.8),
        play: (band, when, n) => felt(band.pan(-0.22), when, { hz: n.hz, len: 2.6, gain: 0.17 * n.loud }),
      },
      {
        tune: PIANO,
        in: [RIM],
        loose: 0.03,
        play: (band, when, n) => felt(band.pan(0.12), when, { hz: n.hz, len: 3, gain: 0.24 }),
      },
      // one floor down: somebody with a viola
      {
        tune: VIOLA,
        root: 'D4',
        in: [JOB, TRAM, GARDEN, HOUSE, SHOPS, WATER],
        round: (r) => r % 4 !== 3,
        loose: 0.02,
        play(band, when, n) {
          const long = Math.max(0.3, n.len * 0.97);
          const from = band.memory.last && n.len > 0.7 ? band.memory.last : 0;
          band.memory.last = n.hz;
          const how = {
            hz: n.hz,
            len: long,
            shape: 'sawtooth',
            attack: 0.13,
            release: 0.24,
            breath: 0.05,
            vibrato: 19,
            cut: 1500 + n.hz * 1.4,
          };
          band
            .pan(0.18)
            .blown(when, { ...how, gain: 0.085, from: Math.abs(from / n.hz - 1) < 0.3 ? from : 0 });
          far(band).blown(when, { ...how, gain: 0.07, breath: 0 });
        },
      },
      // the piano has the tune while the viola rests
      {
        tune: AGAIN,
        root: 'D5',
        in: [JOB, TRAM, GARDEN, HOUSE, SHOPS, WATER],
        round: (r) => r % 4 === 3,
        loose: 0.03,
        play: (band, when, n) => felt(band.pan(0.12), when, { hz: n.hz, len: 2.6, gain: 0.17 }),
      },
      // the tram stop: a double bass, plucked
      {
        bass: 'x - - - - - 4 - | x - - - - . . .',
        root: 'D2',
        in: [TRAM, GARDEN, HOUSE, SHOPS],
        play: (band, when, n) => band.pluck(when, { hz: n.hz, len: 2, gain: 0.24 * n.loud, bright: 0.12 }),
      },
      // the garden: a wet finger round the rim of a glass
      {
        hand: '. . . . 3 - - - | . . . . 2 - - - | . . . . 4 - - - | . . . . . . . .',
        near: 'D5',
        size: 5,
        in: [GARDEN, HOUSE, SHOPS, WATER],
        play(band, when, n) {
          band.pan(-0.45).blown(when, {
            hz: n.hz,
            len: n.len,
            shape: 'sine',
            attack: 0.5,
            release: 1.1,
            gain: 0.035,
            breath: 0.02,
            vibrato: 7,
            cut: 5000,
          });
          far(band).blown(when, {
            hz: n.hz,
            len: n.len,
            shape: 'sine',
            attack: 0.5,
            release: 1.1,
            gain: 0.04,
            breath: 0,
            vibrato: 7,
            cut: 5000,
          });
        },
      },
      // the workshop: a small accordion with a leak
      {
        hold: 'x - - - - - . . | . . . . . . . .',
        near: 'A3',
        size: 3,
        in: [HOUSE, SHOPS],
        play: (band, when, n) =>
          n.notes.forEach((h, i) =>
            band.pan(0.4).pad(when + i * 0.02, {
              hz: h,
              len: n.len * 0.8,
              gain: 0.016,
              attack: 0.35,
              release: 0.5,
              shape: 'square',
              cut: 900,
              open: 1.5,
              spread: 13,
            }),
          ),
      },
      // the shops: a music box in one of the windows
      {
        hand: '4 . 3 . 5 . . 3 . 4 . . 2 . 3 . . . . .',
        near: 'D5',
        size: 6,
        in: [SHOPS, WATER],
        loud: (stop) => (stop === WATER ? 0.6 : 1),
        play: (band, when, n) =>
          band.pan(0.5).struck(when, { hz: n.hz, len: 1.3, gain: 0.06 * n.loud, kind: 'musicbox' }),
      },
      // the bells, each on its own half bar
      {
        hits: 'x . . . x . . .',
        in: ALL,
        play(band, when, n) {
          const i = Math.floor(n.step / 4) % (BELLS.length + 2);
          if (rung.has(i))
            band
              .pan(i % 2 ? 0.55 : -0.55)
              .struck(when, { hz: up(BELLS[i], 'D4'), len: 2.8, gain: 0.05, kind: 'bell' });
        },
      },
      // drops, from a long way up
      {
        hits: '. . . x . . . . . . x . . . . . . o . . . . .',
        in: [GARDEN, SHOPS, WATER],
        loud: (stop) => (stop === WATER ? 1.4 : 0.7),
        play: (band, when, n) =>
          far(band).drip(when + band.dice() * 0.2, { hz: 640 + band.dice() * 700, gain: 0.12 * n.loud }),
      },
    ],
  }),
  moved(places, mood, when) {
    places.wind.level([1, 0.35, 0.2, 0.3, 0, 0.15, 0.25][mood] ?? 0.2, when, 2);
    places.depth.level([0.2, 0.6, 0.8, 0.8, 0.4, 0.9, 1][mood] ?? 0.8, when, 2);
    places.pipes.level([0, 1, 0.6, 0.3, 0.5, 0.4, 0][mood] ?? 0, when, 2);
    places.stove.level(mood === HOUSE ? 1 : 0, when, 1.5);
    places.lake.level(mood === WATER ? 1 : 0, when, 2);
  },
  effects: {
    // a big soft thing goes past one's ear
    pass: (band, when, o) =>
      band.whoosh(when, { len: 0.75, gain: 0.1 * o.gain, from: 210, to: 90 + 240 * o.pitch, q: 0.8 }),
    key: (band, when, o) =>
      felt(band, when, { hz: up(STAIR[(o.note ?? 0) % STAIR.length], 'D4'), len: 2.2, gain: 0.36 * o.gain }),
    bell(band, when, o) {
      const n = o.note ?? 0;
      rung.add(n);
      const f = up(BELLS[n % BELLS.length], 'D4');
      band.struck(when + 0.12, { hz: f, len: 4, gain: 0.3 * o.gain, kind: 'bell' });
      far(band).struck(when + 0.14, { hz: f, len: 4, gain: 0.2 * o.gain, kind: 'bell' });
      band.tap(when, { what: 'cloth', gain: 0.1 * o.gain, size: 1.1 });
    },
    // the ring of a big lens being turned
    focus(band, when, o) {
      for (let i = 0; i < 7; i++)
        band.tap(when + i * 0.055, { what: 'metal', gain: 0.05 * o.gain, size: 0.3 });
      band.whoosh(when, { len: 0.6, gain: 0.07 * o.gain, from: 420 * o.pitch, to: 760 * o.pitch, q: 2 });
      band.struck(when + 0.42, {
        hz: up(o.pitch > 1 ? 11 : 9, 'D4'),
        len: 1.4,
        gain: 0.08 * o.gain,
        kind: 'musicbox',
      });
    },
    dig(band, when, o) {
      for (let i = 0; i < 9; i++)
        band.tap(when + i * 0.15 + band.dice() * 0.03, {
          what: 'cloth',
          gain: 0.26 * o.gain,
          size: 0.6 + band.dice() * 0.5,
        });
    },
    // the shutter of a lamp, and the glass of it
    lamp(band, when, o) {
      band.tap(when, { what: 'metal', gain: 0.14 * o.gain, size: 0.45 });
      band.struck(when + 0.05, { hz: up(9), len: 1.2, gain: 0.07 * o.gain, kind: 'glass' });
    },
    // a big soft boom, and then sheet after sheet hears of it
    bang(band, when, o) {
      band.duck(when, 0.15, 3.4);
      band.boom(when, { gain: 0.72 * o.gain, len: 1.9, hz: 44 });
      far(band).boom(when + 0.05, { gain: 0.5 * o.gain, len: 1.6, hz: 58 });
      for (let i = 0; i < 9; i++)
        band.pan(i % 2 ? 0.5 : -0.5).whoosh(when + 0.25 + i * 0.24, {
          len: 0.7,
          gain: 0.16 * o.gain * 0.82 ** i,
          from: 900 - i * 70,
          to: 180,
          q: 0.7,
        });
      for (let i = 0; i < 10; i++)
        band.pan(band.dice() * 1.4 - 0.7).tap(when + 0.6 + band.dice() * 1.5, {
          what: 'wood',
          gain: 0.13 * o.gain,
          size: 0.6 + band.dice(),
        });
    },
  },
};
