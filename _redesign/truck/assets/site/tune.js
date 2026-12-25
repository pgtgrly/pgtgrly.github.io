// Road music from a cab with a cracked speaker: a one-string twang, a big two-headed drum and a reed over the top.
import { song } from './sound/score.js';
import { hz } from './sound/theory.js';

export const plan = {
  room: { size: 0.5, wet: 0.1, dull: 0.5 },
  places: { road: { what: 'room', gain: 0.3 } },
  music: song({
    bpm: 98,
    steps: 16,
    swing: 0.2,
    bar: 16,
    root: 'G4',
    mode: 'mixolydian',
    chords: '0 0 0 6 | 0 0 3 0 | 6 6 0 0 | 3 6 0 0',
    parts: [
      {
        hits: 'X . . o x . x . X . o . x . x o',
        play: (band, when, n) => {
          if (n.loud > 0.8) band.kick(when, { hz: 62, gain: 0.5, len: 0.26, snap: 2 });
          else band.tap(when, { what: 'cloth', size: 0.9, gain: 0.5 * n.loud });
        },
      },
      {
        hits: '. . x . . x . . . . x . . x . .',
        pan: 0.4,
        play: (band, when, n) => band.tap(when, { what: 'wood', size: 0.7, gain: 0.18 * n.loud }),
      },
      {
        hand: '0 . 0 0 . 0 1 . 0 . 0 0 . 2 1 .',
        near: 'G4',
        pan: -0.35,
        play: (band, when, n) => band.pluck(when, { hz: n.hz, len: 0.4, gain: 0.22 * n.loud, bright: 1 }),
      },
      {
        tune: `4 - - - 5 - 4 - 3 - 4 - 2 - - - | 0 - - - - - . . . . 1 - 2 - 3 - | 4 - - - 7 - 5 - 4 - 3 - 4 - - - | 3 - - - 1 - - - . . . . . . . . |
               7 - - - 8 - 7 - 5 - 7 - 4 - - - | 2 - - - 4 - - - . . 4 - 5 - 7 - | 5 - - - 7 - 5 - 3 - 5 - 3 - - - | 4 - - - - - - - . . . . . . . . |
               6 - - - 8 - 6 - 3 - 6 - 8 - - - | 10 - 8 - 6 - - - . . . . . . . . | 9 - - - 7 - 9 - 7 - 5 - 4 - - - | 2 - 3 - 4 - - - . . . . . . . . |
               5 - - - 3 - 5 - 7 - 5 - 3 - - - | 1 - - - 3 - 1 - -1 - - - 1 - - - | 0 - - - - - - - . . . . . . . . | . . . . . . . . . . . . . . . .`,
        round: (r) => r % 2 === 0,
        play: (band, when, n) =>
          band.blown(when, {
            hz: n.hz,
            from: n.hz * 0.94,
            len: n.len * 0.9,
            attack: 0.025,
            release: 0.08,
            gain: 0.12 * n.loud,
            shape: 'sawtooth',
            cut: 2300,
            breath: 0.12,
            vibrato: 30,
          }),
      },
      {
        bass: 'x - - - . . x - . . 4 - x - . .',
        play: (band, when, n) => band.bass(when, { hz: n.hz, len: 0.3, gain: 0.36 }),
      },
    ],
  }),
  // what the visitor does, and the noise it makes (see sound/along.js)
  on: { '[data-pass]': 'gear', '[data-go]': 'indicator', scene: 'chain', stop: 'gear', app: 'indicator' },
  effects: {
    chain: (band, when, o) =>
      [0, 0.05, 0.12].forEach((d) =>
        band.tap(when + d, { what: 'metal', size: 0.7 + band.dice() * 0.3, gain: 0.14 * o.gain }),
      ),
    gear: (band, when, o) => {
      band.tap(when, { what: 'metal', size: 2.8, gain: 0.3 * o.gain });
      band.blown(when + 0.1, {
        hz: 96,
        from: 62,
        len: 0.9,
        gain: 0.2 * o.gain,
        shape: 'sawtooth',
        cut: 700,
        breath: 0.4,
        vibrato: 40,
      });
    },
    indicator: (band, when, o) =>
      [0, 0.34, 0.68].forEach((d, i) =>
        band.tap(when + d, { what: 'plastic', size: i % 2 ? 0.9 : 0.7, gain: 0.3 * o.gain }),
      ),
    hello: (band, when, o) =>
      ['G4', 'B4', 'D5', 'B4', 'G5'].forEach((n, i) =>
        band.blown(when + i * 0.1, {
          hz: hz(n),
          len: 0.07,
          gain: 0.16 * o.gain,
          shape: 'sawtooth',
          cut: 2400,
          breath: 0,
          vibrato: 0,
        }),
      ),
    bark: (band, when, o) =>
      [0, 0.18].forEach((d) =>
        band.blown(when + d, {
          hz: 330,
          len: 0.09,
          gain: 0.3 * o.gain,
          shape: 'sawtooth',
          cut: 1500,
          breath: 0.1,
          vibrato: 0,
        }),
      ),
  },
};
