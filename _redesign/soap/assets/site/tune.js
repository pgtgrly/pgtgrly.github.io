// A slow waltz on wine glasses while the bath fills. Every bubble that comes loose takes a note with it.
import { song } from './sound/score.js';

export const plan = {
  room: { size: 2.2, wet: 0.32, dull: 0.3 },
  places: { tap: { what: 'underwater', gain: 0.05 } },
  music: song({
    bpm: 87,
    steps: 8,
    bar: 6,
    root: 'E4',
    mode: 'lydian',
    chords: '0 2 1 0 | 5 1 4 1 | 0 2 5 1 | 6 1 0 0',
    parts: [
      {
        tune: `4 - - - 6 - | 8 - - - 6 - | 5 - - - 3 - | 4 - - - - . | 7 - - - 9 - | 8 - - - 10 - | 8 - - - 6 - | 5 - - - - . |
               9 - - - 7 - | 6 - - - 4 - | 5 - - - 7 - | 8 - - - - . | 6 - - - 8 - | 5 - - - 3 - | 2 - - - 4 - | 0 - - - - .`,
        round: (r) => r % 3 !== 2,
        loose: 0.03,
        play: (band, when, n) =>
          [
            [1, 1],
            [2.32, 0.12],
          ].forEach(([k, g]) =>
            band.blown(when, {
              hz: n.hz * 2 * k,
              len: n.len * 0.8,
              attack: 0.09,
              release: 0.6,
              gain: 0.1 * g * n.loud,
              shape: 'sine',
              cut: 8000,
              breath: 0.05,
              vibrato: 6,
            }),
          ),
      },
      {
        hand: '. . 1 - 2 -',
        near: 'B4',
        loose: 0.02,
        pan: -0.3,
        play: (band, when, n) =>
          band.struck(when, { hz: n.hz, kind: 'glass', len: 1.1, gain: 0.12 * n.loud }),
      },
      {
        bass: 'x - - - - -',
        play: (band, when, n) =>
          band.pad(when, {
            hz: n.hz,
            len: n.len * 0.7,
            gain: 0.11,
            attack: 0.25,
            release: 0.9,
            cut: 360,
            shape: 'triangle',
          }),
      },
      {
        hits: '. . . . . x . . . . . . . . o . . . . . . . . . . x . . . .',
        pan: 0.6,
        play: (band, when, n) =>
          band.drip(when, { hz: 800 + 600 * band.dice(), gain: 0.12 * n.loud, len: 0.08 }),
      },
    ],
  }),
  effects: {
    hello: (band, when, o) =>
      [700, 940].forEach((f, i) => band.drip(when + i * 0.13, { hz: f, gain: 0.34 * o.gain, len: 0.11 })),
    bark: (band, when, o) =>
      [0, 0.15].forEach((d) => band.drip(when + d, { hz: 330, gain: 0.6 * o.gain, len: 0.06 })),
  },
};
