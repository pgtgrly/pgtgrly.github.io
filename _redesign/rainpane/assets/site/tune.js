// A tired electric piano two floors down, and the rain doing what the drummer would have done.
import { song } from './sound/score.js';
import { hz } from './sound/theory.js';

export const plan = {
  room: { size: 1.5, wet: 0.22, dull: 0.72 },
  places: { rain: { what: 'rain', gain: 0.045 }, street: { what: 'room', gain: 0.2 } },
  music: song({
    bpm: 71,
    steps: 16,
    swing: 0.28,
    bar: 16,
    root: 'Eb4',
    mode: 'major',
    chords: '1 4 0 5 | 1 4 2 5 | 3 4 2 5 | 1 4 0 0',
    parts: [
      {
        hold: 'x - - - - - - . . . x - - - - .',
        size: 5,
        near: 'F4',
        loose: 0.03,
        play: (band, when, n) =>
          n.notes.forEach((h, i) =>
            band.keys(when + i * 0.012, { hz: h, len: 1.6, gain: 0.062 * n.loud, bite: 0.8 }),
          ),
      },
      {
        bass: 'x - - - - - - x - - 4 - - - - -',
        play: (band, when, n) => band.bass(when, { hz: n.hz, len: 0.6, gain: 0.34, cut: 260 }),
      },
      {
        tune: `. . 5 - 7 - 8 - - - 7 - 5 - - - | 6 - - - 4 - 3 - - - . . . . . . | . . 4 - 6 - 9 - - - 8 - 7 - - - | 7 - - - 5 - - - 4 - . . . . . . |
               . . 8 - 7 - 5 - - - 3 - 5 - - - | 4 - - - 6 - 8 - - - - - . . . . | . . 8 - 9 - 8 - 6 - - - 4 - - - | 5 - - - - - - - . . . . . . . . |
               . . 7 - 9 - 10 - - - 9 - 7 - - - | 8 - - - 6 - 4 - - - . . . . . . | . . 6 - 8 - 6 - 4 - - - 2 - - - | 4 - - - 2 - 0 - - - . . . . . . |
               . . 1 - 3 - 5 - - - 7 - 5 - - - | 6 - - - 3 - 1 - - - . . . . . . | 2 - - - - - - - . . . . . . . . | . . . . . . . . . . . . . . . .`,
        round: (r) => r % 3 !== 1,
        loose: 0.03,
        play: (band, when, n) => band.keys(when, { hz: n.hz * 2, len: 1.5, gain: 0.15 * n.loud, bite: 1.1 }),
      },
      {
        hits: 'X . . . . . . . . . X . . . . .',
        loud: (stop) => (stop > 0 ? 1 : 0),
        play: (band, when, n) => band.kick(when, { gain: 0.32 * n.loud, hz: 50, snap: 2 }),
      },
      {
        hits: '. . . . x . . o . . . . x . . .',
        loud: (stop) => (stop > 0 ? 1 : 0),
        play: (band, when, n) => band.snare(when, { gain: 0.11 * n.loud, cut: 1200, len: 0.12 }),
      },
      // drops off the gutter
      {
        hits: '. . o . . . . x . . . o . . . . . x . . . . o',
        pan: 0.6,
        play: (band, when, n) =>
          band.drip(when, { hz: 900 + 700 * band.dice(), gain: 0.07 * n.loud, len: 0.06 }),
      },
    ],
  }),
  effects: {
    hello: (band, when, o) =>
      ['Bb5', 'Eb6'].forEach((n, i) =>
        band.keys(when + i * 0.12, { hz: hz(n), len: 0.5, gain: 0.18 * o.gain }),
      ),
    bark: (band, when, o) =>
      [0, 0.15].forEach((d) =>
        band.blown(when + d, {
          hz: 360,
          from: 200,
          len: 0.05,
          gain: 0.3 * o.gain,
          shape: 'sawtooth',
          cut: 800,
          breath: 0.4,
          vibrato: 0,
        }),
      ),
  },
};
