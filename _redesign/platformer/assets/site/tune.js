// Four strings on a small guitar and a whistle through the teeth, with a pencil keeping time on the desk.
import { song } from './sound/score.js';
import { hz } from './sound/theory.js';

export const plan = {
  room: { size: 0.5, wet: 0.08, dull: 0.5 },
  music: song({
    bpm: 126,
    steps: 16,
    swing: 0.16,
    bar: 16,
    root: 'G4',
    mode: 'major',
    chords: '0 4 5 3 | 0 4 3 0 | 5 2 3 0 | 1 4 0 0',
    parts: [
      {
        hold: 'x . . . x . x . . . x . x . x .',
        near: 'B4',
        play: (band, when, n) =>
          n.notes.forEach((h, i) =>
            band.pluck(when + (n.step % 4 ? 2 - i : i) * 0.011, {
              hz: h,
              len: 0.45,
              gain: 0.15 * n.loud,
              bright: 0.6,
            }),
          ),
      },
      {
        tune: `4 - - . 4 - 5 - 7 - - - 4 - - - | 6 - - - 4 - - - 1 - - - . . . . | 2 - - . 2 - 4 - 5 - - - 7 - - - | 5 - - - 3 - - - . . . . . . . . |
               7 - - . 7 - 9 - 7 - - - 4 - - - | 8 - - - 6 - - - 4 - - - . . . . | 5 - - . 3 - 5 - 7 - - - 5 - - - | 4 - - - 2 - - - . . . . . . . . |
               9 - - . 7 - 5 - 7 - - - 9 - - - | 6 - - - 4 - - - 2 - - - . . . . | 5 - - . 5 - 7 - 10 - - - 7 - - - | 9 - - - 7 - - - . . . . . . . . |
               5 - - . 3 - 1 - 3 - - - 5 - - - | 6 - - - 4 - 3 - 1 - - - . . . . | 0 - - - - - - - . . . . 4 - 5 - | 7 - - - . . . . . . . . . . . .`,
        root: 'G5',
        round: (r) => r % 3 !== 1,
        pan: 0.15,
        play: (band, when, n) =>
          band.blown(when, {
            hz: n.hz,
            from: n.hz * 0.94,
            len: n.len * 0.85,
            attack: 0.03,
            gain: 0.08 * n.loud,
            shape: 'sine',
            breath: 0.7,
            vibrato: 24,
          }),
      },
      {
        bass: 'x - - - . . x - 4 - - - . . 4 .',
        root: 'G2',
        play: (band, when, n) => band.pluck(when, { hz: n.hz, len: 0.7, gain: 0.36, bright: 0.2 }),
      },
      {
        hits: '. . . . x . . o . . . . x . o .',
        pan: -0.35,
        play: (band, when, n) => band.tap(when, { what: 'wood', size: 0.5, gain: 0.24 * n.loud }),
      },
      {
        hits: 'o . x . o . x . o . x . o . x .',
        in: [1, 2, 3, 4, 5, 6, 7],
        pan: 0.45,
        play: (band, when, n) => band.brush(when, { gain: 0.07 * n.loud, len: 0.07, hz: 5200 }),
      },
    ],
  }),
  // what the visitor does, and the noise it makes (see sound/along.js)
  on: {
    '[data-key="jump"]': 'jump',
    '[data-do="bomb"]': ['fuse', ['burst', { wait: 2 }]],
    '[data-do="cat"], [data-do="cater"]': 'pick',
    scene: 'pencil',
    stroke: 'pencil',
    stop: 'ruler',
    app: 'ruler',
  },
  effects: {
    jump: (band, when, o) =>
      band.blown(when, { hz: 780, from: 390, len: 0.09, gain: 0.2 * o.gain, breath: 0.5, vibrato: 0 }),
    pencil: (band, when, o) => band.brush(when, { hz: 3100, len: 0.12, gain: 0.24 * o.gain }),
    pick: (band, when, o) =>
      ['E5', 'A5'].forEach((n, i) =>
        band.pluck(when + i * 0.09, { hz: hz(n), len: 0.8, gain: 0.26 * o.gain, bright: 0.7 }),
      ),
    ruler: (band, when, o) => {
      for (let i = 0; i < 9; i++)
        band.tap(when + 0.045 * i * (1 - i * 0.03), {
          what: 'wood',
          size: 1.3 - i * 0.07,
          gain: 0.2 * o.gain * (1 - i * 0.09),
        });
    },
    fuse: (band, when, o) => band.brush(when, { hz: 5600, len: 1.9, gain: 0.18 * o.gain }),
    burst: (band, when, o) => {
      band.duck(when);
      band.boom(when, { gain: 0.55 * o.gain, len: 0.9 });
      [0.2, 0.32, 0.41, 0.6].forEach((d) =>
        band.tap(when + d, { what: 'wood', size: 0.5, gain: 0.24 * o.gain }),
      );
    },
    hello: (band, when, o) =>
      ['D5', 'G5', 'B5'].forEach((n, i) =>
        band.pluck(when + i * 0.05, { hz: hz(n), len: 0.5, gain: 0.3 * o.gain, bright: 0.7 }),
      ),
    bark: (band, when, o) =>
      [0, 0.13].forEach((d) => band.brush(when + d, { gain: 0.8 * o.gain, len: 0.07, hz: 1500 })),
  },
};
