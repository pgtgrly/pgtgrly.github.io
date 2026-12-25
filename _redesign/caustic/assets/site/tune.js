// Wet fingers on the rims of three glasses. Slow beats between them, like light through a wave.
import { song } from './sound/score.js';
import { hz } from './sound/theory.js';

const rim = (band, when, hertz, len, gain) =>
  [
    [1, 1],
    [1.003, 0.8],
    [2.01, 0.12],
  ].forEach(([k, g]) =>
    band.blown(when, {
      hz: hertz * k,
      len,
      attack: 0.6,
      release: 1.4,
      gain: gain * g,
      shape: 'sine',
      cut: 6000,
      breath: 0.04,
      vibrato: 0,
    }),
  );
export const plan = {
  room: { size: 3.2, wet: 0.36, dull: 0.35 },
  music: song({
    bpm: 52,
    steps: 8,
    bar: 8,
    root: 'A4',
    mode: 'lydian',
    chords: '0 1 0 2 | 5 1 4 1 | 0 6 5 1 | 0 1 0 0',
    parts: [
      {
        hand: '0 - - - 2 - - -',
        near: 'E4',
        pan: -0.5,
        play: (band, when, n) => rim(band, when, n.hz, n.len, 0.085),
      },
      {
        hand: '. . 1 - - - 3 -',
        near: 'A4',
        pan: 0.5,
        in: [1, 2, 3, 4, 5],
        play: (band, when, n) => rim(band, when, n.hz, n.len, 0.06),
      },
      {
        bass: 'x - - - - - - -',
        play: (band, when, n) =>
          band.pad(when, {
            hz: n.hz,
            len: n.len * 0.9,
            gain: 0.1,
            attack: 1.4,
            release: 2,
            cut: 320,
            shape: 'triangle',
          }),
      },
      {
        tune: `4 - - 6 7 - 9 - | 8 - - - 5 - - . | 4 - - 2 4 - 7 - | 6 - - - - - . . |
               5 - - 7 9 - 7 - | 8 - - - 10 - - . | 6 - - 8 6 - 4 - | 5 - - - 3 - . . |
               9 - - 7 4 - 7 - | 8 - - - 6 - - . | 7 - - 9 7 - 5 - | 5 - - - 1 - . . |
               2 - - 4 7 - 4 - | 3 - - - 1 - - . | 0 - - - - - - - | . . . . . . . .`,
        round: (r) => r % 2 === 0,
        loose: 0.04,
        play: (band, when, n) =>
          band.struck(when, { hz: n.hz * 2, kind: 'glass', len: 2.2, gain: 0.13 * n.loud, attack: 0.006 }),
      },
    ],
  }),
  effects: {
    hello: (band, when, o) =>
      ['E6', 'A6'].forEach((n, i) =>
        band.struck(when + i * 0.13, { hz: hz(n), kind: 'glass', len: 1.1, gain: 0.22 * o.gain }),
      ),
    bark: (band, when, o) =>
      [0, 0.16].forEach((d) => band.tap(when + d, { what: 'glass', size: 1.5, gain: 0.4 * o.gain })),
  },
};
