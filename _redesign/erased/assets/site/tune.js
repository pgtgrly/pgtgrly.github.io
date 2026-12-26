/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// One cello, and the paper remembers: every phrase is still there four bars later, rubbed down, and again after eight.
import { song } from './sound/score.js';
import { hz } from './sound/theory.js';

const TUNE = `0 - - - 2 - 4 - | 5 - - 4 2 - - - | 3 - - - 5 - 7 - | 6 - - 4 6 - - - |
              7 - - - 5 - 4 - | 3 - - 5 3 - - - | 1 - - - 3 - 4 - | 4 - - - - - . . |
              9 - - - 7 - 4 - | 7 - - 5 3 - - - | 5 - - - 3 - 1 - | 4 - - 6 8 - - - |
              7 - - - 9 - 7 - | 5 - - 3 1 - - - | 4 - - 2 0 - - - | 0 - - - - - . .`;
const words = TUNE.replaceAll('|', ' ').trim().split(/\s+/);
const later = (steps) => [...words.slice(-steps), ...words.slice(0, -steps)].join(' ');
const cello = (gain, cut) => (band, when, n) =>
  band.blown(when, {
    hz: n.hz,
    from: n.hz * 0.97,
    len: n.len * 0.97,
    attack: 0.14,
    release: 0.35,
    gain: gain * n.loud,
    shape: 'sawtooth',
    cut,
    breath: 0.05,
    vibrato: 20,
  });
export const plan = {
  room: { size: 2.2, wet: 0.26, dull: 0.6 },
  places: {
    paper: { what: { kind: 'pink', type: 'bandpass', hz: 1500, q: 0.5, sway: [0.3, 500] }, gain: 0.012 },
  },
  music: song({
    bpm: 60,
    steps: 8,
    bar: 8,
    root: 'A3',
    mode: 'minor',
    chords: '0 5 3 4 | 0 3 1 4- | 0 5 3 4 | 0 1 0 0',
    parts: [
      { tune: TUNE, round: (r) => r % 3 !== 2, play: cello(0.2, 1500) },
      { tune: later(32), free: true, round: (r) => r > 0, pan: -0.5, play: cello(0.055, 800) },
      {
        tune: later(64),
        free: true,
        round: (r) => r > 0,
        in: [2, 3, 4, 5],
        pan: 0.6,
        play: cello(0.03, 500),
      },
      {
        bass: 'x - - - - - - -',
        play: (band, when, n) => band.pluck(when, { hz: n.hz, len: 3, gain: 0.3, bright: 0.12 }),
      },
      {
        hits: 'x . . . . . . . . . . o . . . . . . . . . . . . x . . . . o . .',
        pan: 0.3,
        play: (band, when, n) => band.brush(when, { gain: 0.14 * n.loud, len: 0.6, hz: 1900 }),
      },
    ],
  }),
  // what the visitor does, and the noise it makes (see sound/along.js)
  on: {
    '[data-light]': ['fuse', ['burst', { wait: 2 }]],
    '[data-tool]': 'pick',
    '[data-keep], [data-all]': 'sheet',
    scene: 'mark',
    stroke: 'rub',
    stop: 'rub',
    app: 'rub',
  },
  effects: {
    mark: (band, when, o) => band.brush(when, { hz: 2300, len: 0.14, gain: 0.34 * o.gain }),
    rub: (band, when, o) => {
      band.brush(when, { hz: 900, len: 0.16, gain: 0.3 * o.gain });
      band.brush(when + 0.15, { hz: 1100, len: 0.14, gain: 0.24 * o.gain });
    },
    pick: (band, when, o) => band.tap(when, { what: 'wood', size: 0.5, gain: 0.3 * o.gain }),
    sheet: (band, when, o) => {
      band.brush(when, { hz: 2600, len: 0.3, gain: 0.24 * o.gain });
      band.tap(when + 0.28, { what: 'paper', gain: 0.3 * o.gain });
    },
    fuse: (band, when, o) => band.brush(when, { hz: 5000, len: 1.9, gain: 0.18 * o.gain }),
    burst: (band, when, o) => {
      band.duck(when);
      band.boom(when, { gain: 0.55 * o.gain, len: 1.2 });
      band.brush(when + 0.1, { hz: 1500, len: 0.9, gain: 0.3 * o.gain });
    },
    hello: (band, when, o) =>
      ['E4', 'A4'].forEach((n, i) =>
        band.pluck(when + i * 0.16, { hz: hz(n), len: 0.8, gain: 0.4 * o.gain, bright: 0.2 }),
      ),
    bark: (band, when, o) =>
      [0, 0.17].forEach((d) => band.brush(when + d, { gain: 1 * o.gain, len: 0.1, hz: 1100 })),
  },
};
