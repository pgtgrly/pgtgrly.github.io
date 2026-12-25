// Hammered strings and a night insect. The high notes come one at a time, like stars when your eyes get used to it.
import { song } from './sound/score.js';
import { hz } from './sound/theory.js';

export const plan = {
  room: { size: 3.2, wet: 0.34, dull: 0.45 },
  places: {
    night: { what: { kind: 'white', type: 'bandpass', hz: 4400, q: 9, sway: [2.3, 180] }, gain: 0.02 },
    grass: { what: 'wind', gain: 0.045 },
  },
  music: song({
    bpm: 48,
    steps: 16,
    bar: 16,
    root: 'F#4',
    mode: 'minor',
    chords: '0 5 2 6 | 0 3 5 6 | 2 6 3 5 | 1 6 0 0',
    parts: [
      {
        hand: '0 . 1 2 . 3 . 2 1 . 2 . 3 . 4 .',
        near: 'C#4',
        loose: 0.03,
        pan: -0.25,
        play: (band, when, n) =>
          [0, 0.012].forEach((d, i) =>
            band.pluck(when + d, { hz: n.hz * (1 + i * 0.002), len: 1.9, gain: 0.1 * n.loud, bright: 0.8 }),
          ),
      },
      {
        tune: `. . . . 9 - - - - - - - 11 - - - | 9 - - - - - - - . . . . . . . . | . . . . 8 - - - - - - - 6 - - - | 10 - - - - - - - . . . . . . . . |
               . . . . 7 - - - - - - - 9 - - - | 10 - - - - - - - . . . . . . . . | . . . . 9 - - - - - - - 7 - - - | 8 - - - - - - - . . . . . . . . |
               . . . . 11 - - - - - - - 9 - - - | 8 - - - - - - - . . . . . . . . | . . . . 7 - - - - - - - 5 - - - | 9 - - - - - - - . . . . . . . . |
               . . . . 8 - - - - - - - 5 - - - | 6 - - - - - - - . . . . . . . . | 7 - - - - - - - - - - - . . . . | . . . . . . . . . . . . . . . .`,
        round: (r) => r % 2 === 0,
        pan: 0.3,
        play: (band, when, n) =>
          band.struck(when, { hz: n.hz, kind: 'glass', len: 3, gain: 0.15 * n.loud, attack: 0.008 }),
      },
      {
        bass: 'x - - - - - - - - - - - - - - -',
        play: (band, when, n) =>
          band.pad(when, {
            hz: n.hz,
            len: n.len * 0.8,
            gain: 0.04,
            attack: 1.2,
            release: 2,
            cut: 300,
            shape: 'triangle',
          }),
      },
    ],
  }),
  // what the visitor does, and the noise it makes (see sound/along.js)
  on: {
    '[data-clear]': 'sweep',
    '[data-light], [data-do="bang"], [data-boom]': 'rocket',
    scene: 'star',
    stop: 'sweep',
    app: 'join',
  },
  effects: {
    star: (band, when, o) =>
      band.struck(when, {
        hz: hz(['A5', 'C6', 'E6', 'G6'][Math.floor(band.dice() * 4)]),
        kind: 'glass',
        len: 1.8,
        gain: 0.18 * o.gain,
      }),
    join: (band, when, o) =>
      ['A5', 'E6', 'C6', 'G6'].forEach((n, i) =>
        band.struck(when + i * 0.11, { hz: hz(n), kind: 'glass', len: 1.4, gain: 0.13 * o.gain }),
      ),
    sweep: (band, when, o) => band.whoosh(when, { from: 500, to: 1500, len: 1.2, gain: 0.16 * o.gain }),
    rocket: (band, when, o) => {
      band.whoosh(when, { from: 600, to: 3200, len: 1.1, gain: 0.3 * o.gain });
      band.boom(when + 1.2, { gain: 0.4 * o.gain, len: 1.4 });
    },
    hello: (band, when, o) =>
      ['C#6', 'F#6'].forEach((n, i) =>
        band.struck(when + i * 0.13, { hz: hz(n), kind: 'glass', len: 1, gain: 0.24 * o.gain }),
      ),
    bark: (band, when, o) =>
      [0, 0.19].forEach((d) =>
        band.blown(when + d, {
          hz: 400,
          from: 240,
          len: 0.06,
          gain: 0.26 * o.gain,
          shape: 'sawtooth',
          cut: 1000,
          breath: 0.6,
          vibrato: 0,
        }),
      ),
  },
};
