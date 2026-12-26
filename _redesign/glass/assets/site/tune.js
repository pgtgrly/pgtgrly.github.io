/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Four voices of an organ in a stone hall, moving one step at a time, the way the sun crosses the floor.
import { song } from './sound/score.js';
import { hz, degree } from './sound/theory.js';

// every pane has a note, like the rim of a wine glass: the higher it is, the higher it sings
const note = (i) => hz(degree('D4', 'minor', [0, 2, 3, 4, 6][((i % 5) + 5) % 5] + 7 * Math.floor(i / 5)));

export const plan = {
  room: { size: 5, wet: 0.45, dull: 0.55 },
  places: { rain: { what: 'rain', gain: 0.07 } },
  // 0 is the hall, 1 close to a slab, 2 rain
  moved: (places, mood, when) => places.rain.level(mood === 2 ? 1 : 0, when, 1.2),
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
    ping: (band, when, o) =>
      band.struck(when, { hz: note(o.i ?? 5) * o.pitch, kind: 'glass', len: 1.8, gain: 0.24 * o.gain }),
    // the fuse, bead after bead
    fuse(band, when, o) {
      band.whoosh(when, { len: 0.9, gain: 0.1 * o.gain, from: 2600, to: 5200, q: 0.8 });
      for (let i = 0; i < 9; i++)
        band.tap(when + i * 0.1, { what: 'glass', size: 1.4, gain: (0.05 + i * 0.014) * o.gain });
    },
    bang(band, when, o) {
      band.duck(when, 0.3, 1.6);
      band.boom(when, { gain: 0.5 * o.gain, len: 1.8, hz: 48 });
      band.whoosh(when, { len: 0.5, gain: 0.1 * o.gain, from: 5200, to: 2400, q: 0.5 });
      for (let i = 0; i < 18; i++)
        band.pan(band.dice() * 1.4 - 0.7).struck(when + 0.04 + band.dice() ** 1.6 * 1.5, {
          hz: note(6 + Math.floor(band.dice() * 8)),
          kind: 'glass',
          len: 1.1,
          gain: 0.075 * o.gain,
        });
    },
    // one app's panes give way to the next one's
    turn: (band, when, o) =>
      [0, 2, 4, 7].forEach((n, i) =>
        band.struck(when + i * 0.09, { hz: note(5 + n), kind: 'glass', len: 1, gain: 0.12 * o.gain }),
      ),
    thunder: (band, when, o) => {
      band.boom(when, { gain: 0.6 * o.gain, len: 3.4, hz: 38 });
      band.boom(when + 0.7, { gain: 0.3 * o.gain, len: 2.6, hz: 34 });
    },
    wick: (band, when, o) => band.whoosh(when, { len: 0.22, gain: 0.12 * o.gain, from: 900, to: 2600 }),
    // Botch, two rims, going up. Fetch, two quick knocks on a thick pane
    hello: (band, when, o) =>
      ['D5', 'A5'].forEach((n, i) =>
        band.struck(when + i * 0.15, { hz: hz(n), kind: 'glass', len: 1.6, gain: 0.26 * o.gain }),
      ),
    bark: (band, when, o) =>
      [0, 0.2].forEach((d) => band.tap(when + d, { what: 'glass', size: 2.2, gain: 0.4 * o.gain })),
  },
};
