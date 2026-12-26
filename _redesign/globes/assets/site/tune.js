/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// A tune with itself inside it. A slow waltz on felt; the same waltz twice as fast and an octave higher, as a globe on the bench would
// play it; and the same again inside that one. It keeps to five notes, so the three fit however they fall.
import { song } from './sound/score.js';
import { hz } from './sound/theory.js';

const LINE = `4 - 5 | 7 - - | 9 7 5 | 4 - - | 2 - 4 | 5 - 4 | 1 - 2 | 0 - . |
              7 - 9 | 8 - - | 7 5 4 | 5 - - | 4 - 2 | 1 - 2 | 4 - 1 | 0 - .`;
// the line with every beat written as `steps` small steps
const at = (steps) =>
  LINE.split(/[\s|]+/)
    .filter(Boolean)
    .map((n) => [n, ...Array(steps - 1).fill(n === '.' ? '.' : '-')].join(' '))
    .join(' ');
const FIVE = ['C6', 'D6', 'E6', 'G6', 'A6', 'C7', 'D7', 'E7'];

export const plan = {
  room: { size: 2.6, wet: 0.34, dull: 0.42 },
  places: { wind: { what: 'wind', gain: 0.022 } },
  music: song({
    bpm: 74,
    steps: 16,
    bar: 12,
    root: 'C4',
    mode: 'major',
    chords: '0 5 3 4 | 0 3 4 0 | 0 4 5 3 | 0 4 4 0',
    parts: [
      {
        tune: at(4),
        loose: 0.012,
        play: (band, when, n) => {
          band.keys(when, { hz: n.hz, len: n.len * 1.1 + 0.5, gain: 0.13 * n.loud, bite: 0.5 });
          band.tap(when, { what: 'cloth', size: 0.7, gain: 0.03 * n.loud });
        },
      },
      {
        // the globe on the bench
        tune: at(2),
        round: (r) => r % 3 !== 0,
        pan: 0.35,
        play: (band, when, n) =>
          band.struck(when, { hz: n.hz * 2, len: 1.5, gain: 0.05 * n.loud, kind: 'musicbox' }),
      },
      {
        // and the globe in that one
        tune: at(1),
        round: (r) => r % 3 === 2,
        pan: 0.6,
        play: (band, when, n) =>
          band.struck(when, { hz: n.hz * 4, len: 0.8, gain: 0.013 * n.loud, kind: 'musicbox' }),
      },
      {
        hand: '. . . . 1 . . . 2 . . .',
        near: 'E4',
        loose: 0.02,
        pan: -0.3,
        play: (band, when, n) => band.pluck(when, { hz: n.hz, len: 0.9, gain: 0.055 * n.loud, bright: 0.25 }),
      },
      {
        hold: 'x - - - - - - - - - - -',
        near: 'G3',
        play: (band, when, n) =>
          n.notes.forEach((f) => band.pad(when, { hz: f, len: n.len * 1.05, gain: 0.02, shape: 'triangle' })),
      },
      {
        bass: 'x - - - - - - - . . . .',
        play: (band, when, n) => band.bass(when, { hz: n.hz, len: n.len * 0.9, gain: 0.13 * n.loud }),
      },
    ],
  }),
  // what the visitor does, and the noise it makes (see sound/along.js)
  on: { stop: 'step', app: 'turn' },
  effects: {
    step: (band, when, o) =>
      [0, 0.3].forEach((d, i) =>
        band.tap(when + d, { what: 'wood', size: 1.7 - i * 0.2, gain: 0.1 * o.gain }),
      ),
    turn: (band, when, o) => {
      band.tap(when, { what: 'wood', size: 1.2, gain: 0.14 * o.gain });
      band.brush(when + 0.02, { hz: 900, len: 0.5, gain: 0.05 * o.gain });
    },
    // a fingernail on glass. nth: which globe of the wall, so that a stroke along the wall is a tune
    ting: (band, when, o) =>
      band.struck(when, {
        hz: hz(FIVE[(o.nth ?? 0) % FIVE.length]),
        len: 1.1,
        gain: 0.04 * o.gain,
        kind: 'glass',
      }),
    take: (band, when, o) => {
      band.tap(when, { what: 'metal', size: 0.6, gain: 0.08 * o.gain });
      band.whoosh(when + 0.05, { from: 300, to: 1100, len: 0.7, gain: 0.08 * o.gain });
      band.struck(when + 0.85, { hz: hz('G5'), len: 1.8, gain: 0.05 * o.gain, kind: 'glass' });
    },
    back: (band, when, o) => {
      band.whoosh(when, { from: 900, to: 300, len: 0.5, gain: 0.07 * o.gain });
      band.tap(when + 0.5, { what: 'metal', size: 0.8, gain: 0.09 * o.gain });
    },
    // water and a few hundred flakes
    shake: (band, when, o) => {
      band.whoosh(when, { from: 260, to: 620, len: 0.32, gain: 0.12 * o.gain });
      for (let i = 0; i < 7; i++)
        band.struck(when + 0.08 + i * 0.07 + 0.04 * band.dice(), {
          hz: hz(FIVE[Math.floor(band.dice() * 8)]) * 2,
          len: 0.4,
          gain: 0.009 * o.gain,
          kind: 'glass',
        });
    },
    trot: (band, when, o) =>
      [0, 0.1, 0.21, 0.31, 0.42, 0.52, 0.63].forEach((d, i) =>
        band.tap(when + d, { what: 'wood', size: 0.6 + (i % 2) * 0.2, gain: 0.1 * o.gain }),
      ),
    // a nose against a globe, and the shelf answers
    nose: (band, when, o) =>
      ['E6', 'G6', 'C7', 'E7', 'G7'].forEach((n, i) =>
        band.struck(when + (i && 0.1 + i * 0.12), {
          hz: hz(n),
          len: 1.6 - i * 0.2,
          gain: (0.06 - i * 0.009) * o.gain,
          kind: 'glass',
        }),
      ),
    fuse: (band, when, o) => {
      band.tap(when, { what: 'wood', size: 0.4, gain: 0.16 * o.gain });
      band.brush(when + 0.05, { hz: 3800, len: 1.6, gain: 0.025 * o.gain });
    },
    // a bang under water, behind glass
    bang: (band, when, o) => {
      band.boom(when, { gain: 0.42 * o.gain, len: 1 });
      ['C5', 'G5', 'E6', 'C7'].forEach((n, i) =>
        band.struck(when + 0.06 + i * 0.05, { hz: hz(n), len: 2.4, gain: 0.05 * o.gain, kind: 'glass' }),
      );
    },
    // through the glass: the first bar of the tune, each time faster and higher, and then the room as large as it was
    in: (band, when, o) => {
      let t = 0;
      [1, 0.5, 0.25, 0.125].forEach((k, i) =>
        ['G4', 'A4', 'C5'].forEach((n) => {
          band.struck(when + t, {
            hz: hz(n) * 2 ** i,
            len: 1.6 * k + 0.3,
            gain: (0.07 / (i + 1)) * o.gain,
            kind: 'musicbox',
          });
          t += 0.5 * k;
        }),
      );
      band.whoosh(when + 1.4, { from: 200, to: 1500, len: 2, gain: 0.09 * o.gain });
      ['C3', 'G3', 'E4', 'C5'].forEach((n, i) =>
        band.keys(when + 3.5 + i * 0.08, { hz: hz(n), len: 3, gain: 0.09 * o.gain, bite: 0.5 }),
      );
    },
  },
};
