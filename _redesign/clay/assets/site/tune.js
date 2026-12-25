// Twelve pictures a second make thumbs clumsy, so the band is clumsy too: a low horn, a wooden tongue and late hands.
import { song } from './sound/score.js';
import { hz } from './sound/theory.js';

export const plan = {
  room: { size: 0.6, wet: 0.1, dull: 0.6 },
  music: song({
    bpm: 98,
    steps: 8,
    swing: 0.4,
    bar: 8,
    root: 'Bb3',
    mode: 'major',
    chords: '0 0 4 4 | 4 4 0 0 | 3 3 0 5 | 1 4 0 0',
    parts: [
      {
        tune: `4 . 4 . 5 4 . . | 2 . 2 . 4 . . . | 3 . 3 . 4 3 . . | 1 . 1 . -1 . . . |
               1 . 3 . 4 3 . 6 | 4 . . . . . . . | 2 . 4 . 5 4 . 2 | 0 . . . . . . . |
               5 . 5 . 7 5 . 3 | 5 . . 7 . . . . | 4 . 4 . 7 4 . 2 | 5 . . 4 . 2 . . |
               3 . 1 . 3 5 . 8 | 6 . 4 . 3 1 . . | 0 . 2 . 0 . . . | . . . . . . . .`,
        root: 'Bb4',
        round: (r) => r % 3 !== 2,
        loose: 0.03,
        play: (band, when, n) =>
          band.blown(when, {
            hz: n.hz,
            len: 0.13,
            attack: 0.012,
            release: 0.06,
            gain: 0.17 * n.loud,
            shape: 'square',
            cut: 1300,
            breath: 0.12,
            vibrato: 0,
            from: n.hz * 0.93,
          }),
      },
      {
        bass: 'x - . . 4 - . .',
        loose: 0.03,
        root: 'Bb1',
        play: (band, when, n) =>
          band.blown(when, {
            hz: n.hz,
            len: 0.22,
            attack: 0.03,
            gain: 0.3,
            shape: 'square',
            cut: 340,
            breath: 0.2,
            vibrato: 0,
            from: n.hz * 0.9,
          }),
      },
      {
        hold: '. . x . . . x .',
        near: 'D4',
        loose: 0.02,
        play: (band, when, n) =>
          n.notes.forEach((h) => band.pluck(when, { hz: h, len: 0.22, gain: 0.12, bright: 0.25 })),
      },
      {
        hits: '. . x . . . x o | . . x . o . x .',
        pan: 0.35,
        play: (band, when, n) =>
          band.tap(when, { what: 'wood', size: 0.8 + band.dice() * 0.5, gain: 0.26 * n.loud }),
      },
      {
        hits: 'X . . . x . . .',
        play: (band, when, n) => band.tap(when, { what: 'skin', size: 2.4, gain: 0.55 * n.loud }),
      },
    ],
  }),
  effects: {
    hello: (band, when, o) =>
      [0, 0.17].forEach((d, i) =>
        band.blown(when + d, {
          hz: hz(i ? 'F4' : 'Bb3'),
          len: 0.1,
          gain: 0.3 * o.gain,
          shape: 'square',
          cut: 1000,
          from: 180,
        }),
      ),
    bark: (band, when, o) =>
      [0, 0.16].forEach((d) =>
        band.blown(when + d, {
          hz: 330,
          from: 170,
          len: 0.05,
          gain: 0.36 * o.gain,
          shape: 'square',
          cut: 1200,
          breath: 0.4,
          vibrato: 0,
        }),
      ),
  },
};
