// One line that never lifts from the floor: a single string playing without one rest, round and round the dots, before sunrise.
import { song } from './sound/score.js';
import { hz } from './sound/theory.js';

const DAWN = [0, 1, 4, 5, 7, 8, 11]; // the seven notes of an early morning
export const plan = {
  room: { size: 1.4, wet: 0.2, dull: 0.55 },
  places: {
    morning: { what: { kind: 'pink', type: 'bandpass', hz: 2400, q: 0.6, sway: [0.07, 500] }, gain: 0.014 },
  },
  music: song({
    bpm: 72,
    steps: 16,
    bar: 8,
    root: 'C4',
    mode: DAWN,
    chords: '0 0 3 0 | 0 5 3 0 | 0 3 5 3 | 1 1 0 0 | 0 0 3 0 | 5 3 1 0 | 3 0 1 0 | 0 1 0 0',
    parts: [
      {
        tune: `0 1 2 1 2 3 4 - | 4 5 4 3 2 1 2 - | 3 4 5 4 5 6 7 - | 7 6 5 4 3 4 2 - | 2 3 4 5 6 7 9 - | 9 8 7 6 5 6 7 - | 7 8 7 5 4 5 3 - | 2 3 4 3 2 1 0 - |
               4 5 4 2 4 5 7 - | 7 8 7 5 7 8 10 - | 9 8 7 8 7 6 5 - | 5 6 5 4 3 4 5 - | 5 4 3 4 3 2 1 - | 1 2 3 4 3 2 1 - | 0 1 2 3 4 3 2 - | 4 3 2 1 0 -1 0 - |
               7 6 7 8 9 8 7 - | 9 10 9 8 7 6 7 - | 7 8 7 6 5 4 3 - | 4 5 4 3 2 3 4 - | 5 6 7 6 5 4 5 - | 7 8 7 6 5 4 3 - | 5 4 3 2 1 2 3 - | 2 3 4 5 4 3 2 - |
               3 2 3 4 5 6 7 - | 4 3 4 5 6 7 9 - | 8 7 5 4 3 2 1 - | 2 1 2 3 4 3 2 - | 4 3 2 3 2 1 0 - | 1 2 3 2 1 0 1 - | 0 -1 0 1 2 1 0 - | 0 1 0 -1 0 1 0 -`,
        play: (band, when, n) => {
          band.pluck(when, { hz: n.hz, len: 1.5, gain: 0.3 * n.loud, bright: 0.6 });
          if (n.len > 0.35)
            band.blown(when, {
              hz: n.hz,
              from: n.hz * 0.95,
              len: 0.22,
              attack: 0.03,
              release: 0.3,
              gain: 0.035,
              shape: 'triangle',
              breath: 0,
              vibrato: 45,
            });
        },
      },
      {
        tune: '0 - - - 4 - - - 7 - - - 4 - - -',
        root: 'C2',
        free: true,
        play: (band, when, n) => band.pluck(when, { hz: n.hz, len: 3, gain: 0.16, bright: 0.9 }),
      },
      {
        hits: 'X . . o . x . . x . o . x . o .',
        in: [2, 3, 4, 5, 6],
        pan: 0.25,
        play: (band, when, n) => {
          band.tap(when, { what: 'skin', size: n.loud > 0.8 ? 1.9 : 0.8, gain: 0.42 * n.loud });
          if (n.loud > 0.8) band.kick(when, { hz: 78, gain: 0.24, len: 0.24, snap: 1.5 });
        },
      },
    ],
  }),
  effects: {
    hello: (band, when, o) =>
      ['G4', 'C5'].forEach((n, i) =>
        band.pluck(when + i * 0.12, { hz: hz(n), len: 0.8, gain: 0.34 * o.gain, bright: 0.65 }),
      ),
    bark: (band, when, o) =>
      [0, 0.16].forEach((d) =>
        band.blown(when + d, {
          hz: 440,
          from: 250,
          len: 0.05,
          gain: 0.3 * o.gain,
          shape: 'sawtooth',
          cut: 1500,
          breath: 0.5,
          vibrato: 0,
        }),
      ),
  },
};
