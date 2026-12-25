// Four voices of an organ in a stone hall, moving one step at a time, the way the sun crosses the floor.
import { song } from './sound/score.js';
import { hz } from './sound/theory.js';

export const plan = {
  room: { size: 5, wet: 0.45, dull: 0.55 },
  music: song({
    bpm: 54,
    steps: 4,
    bar: 4,
    root: 'D4',
    mode: 'minor',
    chords: '0 3 6 2 | 5 1 4+ 0 | 2 6 5 3 | 6 0 4+ 4+ | 5 3 6 0 | 2 5 4+ 0',
    parts: [
      {
        tune: `4 - 5 4 | 3 - 5 - | 6 - 5 3 | 4 - - - | 5 - 7 5 | 3 - 1 - | 4 - 6# - | 7 - - - | 9 - 8 6 | 8 - 6 - | 7 - 5 7 | 5 - - - | 6 - 8 - | 7 - 4 - | 6# - 4 - | 8 - - - |
               9 - 7 - | 10 - 7 - | 8 - 6 3 | 4 - - - | 6 - 4 - | 5 - 2 - | 1 - 4 - | 0 - - -`,
        play: (band, when, n) =>
          [
            [1, 1],
            [2, 0.45],
            [3, 0.2],
            [4, 0.16],
          ].forEach(([k, g]) =>
            band.blown(when, {
              hz: n.hz * k,
              len: n.len * 0.97,
              attack: 0.07,
              release: 0.25,
              gain: 0.085 * g,
              shape: 'sine',
              cut: 6000,
              breath: 0.06,
              vibrato: 3,
            }),
          ),
      },
      {
        hold: 'x - - -',
        near: 'A3',
        play: (band, when, n) =>
          n.notes.forEach((h, i) =>
            [
              [1, 1],
              [2, 0.4],
              [4, 0.12],
            ].forEach(([k, g]) =>
              band.pan(i * 0.4 - 0.4).blown(when, {
                hz: h * k,
                len: n.len * 0.98,
                attack: 0.12,
                release: 0.3,
                gain: 0.05 * g,
                shape: 'sine',
                cut: 6000,
                breath: 0.05,
                vibrato: 2,
              }),
            ),
          ),
      },
      {
        bass: 'x - - -',
        root: 'D2',
        loud: (stop) => (stop ? 1 : 0.6),
        play: (band, when, n) =>
          [1, 2].forEach((k) =>
            band.blown(when, {
              hz: n.hz * k,
              len: n.len * 0.98,
              attack: 0.15,
              release: 0.3,
              gain: (0.16 * n.loud) / k,
              shape: 'triangle',
              cut: 500,
              breath: 0.03,
              vibrato: 0,
            }),
          ),
      },
    ],
  }),
  effects: {
    hello: (band, when, o) =>
      ['D5', 'A5'].forEach((n, i) =>
        band.struck(when + i * 0.15, { hz: hz(n), kind: 'glass', len: 1.6, gain: 0.26 * o.gain }),
      ),
    bark: (band, when, o) =>
      [0, 0.2].forEach((d) => band.tap(when + d, { what: 'glass', size: 2.2, gain: 0.4 * o.gain })),
  },
};
