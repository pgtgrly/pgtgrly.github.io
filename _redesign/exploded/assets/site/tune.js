// Every wheel in the watch is a loop with its own number of teeth: five, seven, eight, twelve. They all start together and take minutes to meet again.
// Five beats a second, like the real thing.
import { song } from './sound/score.js';
import { hz } from './sound/theory.js';

export const plan = {
  room: { size: 1.4, wet: 0.2, dull: 0.35 },
  music: song({
    bpm: 75,
    steps: 16,
    bar: 40,
    root: 'D4',
    mode: 'major',
    chords: '0 3 5 1 | 4 2 3 4',
    parts: [
      {
        hits: 'x o',
        play: (band, when, n) =>
          band.tap(when, { what: 'metal', size: n.loud > 0.6 ? 0.42 : 0.5, gain: 0.05, hard: 0.2 }),
      },
      {
        hand: '0 . 2 . 1',
        near: 'A4',
        pan: -0.6,
        play: (band, when, n) =>
          band.struck(when, { hz: n.hz, kind: 'marimba', len: 0.6, gain: 0.26 * n.loud }),
      },
      {
        hand: '2 . . 1 . 0 .',
        near: 'D5',
        pan: 0.6,
        in: [1, 2, 3, 4, 5, 6, 7],
        play: (band, when, n) =>
          band.struck(when, { hz: n.hz, kind: 'marimba', len: 0.5, gain: 0.2 * n.loud }),
      },
      {
        hand: '3 . . . 4 . . .',
        near: 'D5',
        pan: 0.2,
        in: [2, 3, 4, 5, 6, 7],
        play: (band, when, n) => band.struck(when, { hz: n.hz, kind: 'glass', len: 1.2, gain: 0.12 }),
      },
      {
        hand: '0 - - - - . 1 - - - - .',
        near: 'D3',
        pan: -0.2,
        in: [3, 4, 5, 6, 7],
        play: (band, when, n) => band.pluck(when, { hz: n.hz, len: 1.4, gain: 0.24, bright: 0.4 }),
      },
      {
        bass: 'x - - - - - - - - - - - - - - - - - - - 4 - - - - - - - - - - - - - - - - - - -',
        play: (band, when, n) =>
          band.pad(when, { hz: n.hz, len: n.len * 0.9, gain: 0.13, attack: 0.5, release: 1.2, cut: 300 }),
      },
      {
        hold: 'x - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - -',
        near: 'F#4',
        in: [4, 5, 6, 7],
        play: (band, when, n) =>
          n.notes.forEach((h) =>
            band.pad(when, { hz: h, len: n.len * 0.8, gain: 0.026, attack: 2.4, release: 2.4, cut: 1100 }),
          ),
      },
    ],
  }),
  // what the visitor does, and the noise it makes (see sound/along.js)
  on: {
    '[data-fuse]': 'alarm',
    '[data-prev], [data-next]': 'wind',
    '[data-shut]': 'snap',
    scene: 'tick',
    stop: 'wind',
    app: 'wind',
  },
  effects: {
    tick: (band, when, o) => band.tap(when, { what: 'metal', size: 0.5, gain: 0.2 * o.gain }),
    wind: (band, when, o) =>
      [0, 0.045, 0.09, 0.135, 0.18, 0.225].forEach((d) =>
        band.tap(when + d, { what: 'metal', size: 0.42, gain: 0.13 * o.gain }),
      ),
    snap: (band, when, o) => {
      band.tap(when, { what: 'metal', size: 1.7, gain: 0.34 * o.gain });
      band.tap(when + 0.02, { what: 'glass', size: 1.4, gain: 0.14 * o.gain });
    },
    alarm: (band, when, o) => {
      band.duck(when);
      for (let i = 0; i < 18; i++)
        band.struck(when + i * 0.055, {
          hz: i % 2 ? 2093 : 2349,
          kind: 'bell',
          len: 0.25,
          gain: 0.13 * o.gain,
        });
    },
    hello: (band, when, o) =>
      ['A5', 'D6'].forEach((n, i) =>
        band.struck(when + i * 0.1, { hz: hz(n), kind: 'glass', len: 0.5, gain: 0.26 * o.gain }),
      ),
    bark: (band, when, o) =>
      [0, 0.12].forEach((d) => band.tap(when + d, { what: 'metal', size: 1.4, gain: 0.4 * o.gain })),
  },
};
