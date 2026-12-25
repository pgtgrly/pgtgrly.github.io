// It cannot walk yet. The tuba lands late, the woodblock trips; by the last stop everybody is in step.
import { song } from './sound/score.js';
import { hz } from './sound/theory.js';

const WOBBLE = [0.13, 0.09, 0.06, 0.035, 0.015, 0]; // how late a foot can be, in seconds
const late = (band, n) => band.dice() * WOBBLE[Math.min(5, n.mood)];
export const plan = {
  room: { size: 0.8, wet: 0.12, dull: 0.45 },
  music: song({
    bpm: 100,
    steps: 8,
    bar: 8,
    root: 'F4',
    mode: 'mixolydian',
    chords: '0 0 3 0 | 6 3 0 0 | 3 0 6 3 | 4- 3 0 0',
    parts: [
      {
        bass: 'x - . . 4 - . .',
        play: (band, when, n) =>
          band.blown(when + late(band, n), {
            hz: n.hz,
            from: n.hz * 0.92,
            len: 0.2,
            attack: 0.025,
            release: 0.08,
            gain: 0.32,
            shape: 'square',
            cut: 380,
            breath: 0.15,
            vibrato: 0,
          }),
      },
      {
        hold: '. . x . . . x .',
        near: 'A4',
        pan: -0.3,
        play: (band, when, n) =>
          n.notes.forEach((h) =>
            band.pluck(when + late(band, n), { hz: h, len: 0.25, gain: 0.11, bright: 0.45 }),
          ),
      },
      {
        tune: `4 - 4 - 5 4 2 - | 4 - - - . . . . | 5 - 5 - 7 5 3 - | 4 - - - . . . . |
               6 - 6 - 8 6 3 - | 5 - - - 3 - . . | 4 - 2 - 0 - 2 - | 4 - - - . . . . |
               7 - 7 - 5 7 10 - | 9 - - - 7 - . . | 8 - 8 - 6 8 10 - | 7 - - - 5 - . . |
               6 - 4 - 6 - 8 - | 7 - 5 - 3 - 5 - | 4 - 2 - 0 - - - | 0 - . . . . . .`,
        round: (r) => r % 3 !== 2,
        pan: 0.2,
        play: (band, when, n) =>
          band.struck(when + late(band, n) * 0.5, {
            hz: n.hz * 2,
            kind: 'marimba',
            len: 0.5,
            gain: 0.32 * n.loud,
          }),
      },
      {
        hits: 'x . . . o . . . | x . . . o . o .',
        play: (band, when, n) =>
          band.tap(when + late(band, n), { what: 'skin', size: 1.7, gain: 0.6 * n.loud }),
      },
      {
        hits: '. . o . . . o . | . . o . . x o x',
        pan: 0.45,
        play: (band, when, n) =>
          band.tap(when + late(band, n), { what: 'wood', size: 0.7, gain: 0.26 * n.loud }),
      },
    ],
  }),
  effects: {
    hello: (band, when, o) =>
      ['C5', 'F5'].forEach((n, i) =>
        band.struck(when + i * 0.14, { hz: hz(n), kind: 'marimba', len: 0.4, gain: 0.4 * o.gain }),
      ),
    bark: (band, when, o) =>
      [0, 0.14].forEach((d) =>
        band.blown(when + d, {
          hz: 370,
          from: 200,
          len: 0.05,
          gain: 0.34 * o.gain,
          shape: 'square',
          cut: 1200,
          breath: 0.2,
          vibrato: 0,
        }),
      ),
  },
};
