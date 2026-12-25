// A magnet has two moods. The bass is the field and never lets go; the high notes stand up like spikes when it tightens.
import { song } from './sound/score.js';
import { hz } from './sound/theory.js';

const near = [0, 1, 2, 3, 4, 5, 6];
export const plan = {
  room: { size: 2.2, wet: 0.24, dull: 0.35 },
  places: { hum: { what: { kind: 'brown', type: 'bandpass', hz: 110, q: 6, sway: [0.2, 24] }, gain: 0.06 } },
  music: song({
    bpm: 118,
    steps: 16,
    bar: 16,
    root: 'E3',
    mode: 'phrygian',
    chords: '0 0 1 0 | 0 0 5 1 | 0 0 1 3 | 5 5 1 0',
    parts: [
      {
        bass: 'x . x x . x x . x . x x . x . x',
        root: 'E1',
        play: (band, when, n) =>
          band.bass(when, { hz: n.hz, len: 0.16, gain: 0.176, cut: 300 + 90 * n.mood, shape: 'sawtooth' }),
      },
      {
        hand: '0 . 1 . 2 . 3 . 2 . 1 . 4 . 2 .',
        near: 'B4',
        in: near.slice(1),
        pan: 0.35,
        play: (band, when, n) =>
          band.struck(when, { hz: n.hz, kind: 'glass', len: 0.28, gain: 0.12 * n.loud }),
      },
      {
        hand: '. . . 4 . . . . . . . 5 . . . .',
        near: 'B4',
        pan: -0.5,
        play: (band, when, n) =>
          band.chip(when, { hz: n.hz, len: 0.07, gain: 0.035, duty: 0.5, slide: 1.01 }),
      },
      {
        tune: `4 - - - - - - - - - - - 5 - 4 - | 2 - - - - - - - - - - - . . . . | 3 - - - - - - - 5 - - - 3 - - - | 2 - - - - - - - . . . . . . . . |
               4 - - - - - - - - - - - 7 - 6 - | 4 - - - - - - - - - - - . . . . | 5 - - - - - - - 2 - - - - - - - | 1 - - - - - - - 3 - - - 1 - - - |
               0 - - - - - - - 2 - - - - - - - | 4 - - - - - - - - - - - . . . . | 5 - - - - - - - 3 - - - 1 - - - | 3 - - - - - - - 5 - - - - - - - |
               7 - - - - - - - 5 - - - - - - - | 2 - - - - - - - - - - - . . . . | 3 - - - - - - - 1 - - - - - - - | 0 - - - - - - - - - - - . . . .`,
        root: 'E4',
        round: (r) => r % 2 === 1,
        play: (band, when, n) =>
          band.blown(when, {
            hz: n.hz,
            len: n.len,
            gain: 0.09,
            shape: 'sawtooth',
            cut: 1400,
            breath: 0.05,
            attack: 0.2,
            release: 0.5,
            from: n.hz * 0.97,
          }),
      },
      {
        hits: 'X . . . . . . . X . . . . . o .',
        play: (band, when, n) => band.kick(when, { gain: 0.25 * n.loud, hz: 46 }),
      },
      {
        hits: '. . . . x . . . . . . . x . . o',
        in: near.slice(1),
        play: (band, when, n) => band.tap(when, { what: 'metal', size: 3, gain: 0.12 * n.loud }),
      },
      { hits: '. . x . . . x . . . x . . . x .', play: (band, when) => band.hat(when, { gain: 0.05 }) },
    ],
  }),
  effects: {
    hello: (band, when, o) =>
      band.blown(when, {
        hz: hz('B4'),
        from: hz('E4'),
        len: 0.22,
        gain: 0.2 * o.gain,
        shape: 'sawtooth',
        cut: 1600,
      }),
    bark: (band, when, o) =>
      [0, 0.13].forEach((d) =>
        band.blown(when + d, {
          hz: 210,
          from: 420,
          len: 0.05,
          gain: 0.34 * o.gain,
          shape: 'sawtooth',
          cut: 1500,
          vibrato: 0,
        }),
      ),
  },
};
