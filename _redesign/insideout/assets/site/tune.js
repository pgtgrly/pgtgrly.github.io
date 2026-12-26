/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// A tune that is turned inside out without being cut: at every stop a few more of its steps go the other way, until up is down.
import { song } from './sound/score.js';
import { hz } from './sound/theory.js';

const TUNE = `0 - 2 4 - 7 | 5 - 4 2 - - | 3 - 5 7 - 5 | 4 - - - - . | 5 - 7 9 - 7 | 6 - 4 6 - - | 4 - 3 1 - 3 | 2 - - - - . |
              7 - 5 4 - 2 | 5 - 3 1 - - | 4 - 6 8 - 6 | 7 - - - - . | 5 - 3 1 - 3 | 4 - 2 0 - - | 1 - 3 2 - -1 | 0 - - - - .`;
const words = TUNE.replaceAll('|', ' ').trim().split(/\s+/);
const ORDER = [0, 5, 3, 1, 4, 2]; // which steps of a bar turn over first
const turned = (stop) => {
  let last = 0;
  return words
    .map((n, i) => {
      if (!/\d/.test(n)) return n;
      let note = ORDER[i % 6] < stop ? 4 - Number(n) : Number(n);
      while (note - last > 5) note -= 7; // turned notes land in whichever octave is nearest
      while (last - note > 5) note += 7;
      last = note;
      return String(note);
    })
    .join(' ');
};
export const plan = {
  room: { size: 1.5, wet: 0.22, dull: 0.4 },
  bright: 11, // a soft, low tune: lift the top so a small speaker has something to play
  music: song({
    bpm: 89,
    steps: 8,
    bar: 6,
    root: 'G4',
    mode: 'major',
    chords: '0 0 3 0 | 5 4 1 0 | 0 5 4 0 | 1 0 4 0',
    parts: [
      ...[0, 1, 2, 3, 4, 5, 6].map((stop) => ({
        tune: turned(stop),
        free: true,
        in: stop === 6 ? [6, 7, 8] : [stop],
        round: (r) => r % 3 !== 2,
        play: (band, when, n) => {
          band.keys(when, { hz: n.hz, len: 1.2, gain: 0.18 * n.loud, bite: 0.6, ratio: 2 });
          band.pan(stop % 2 ? 0.6 : -0.6).keys(when + 0.17, { hz: n.hz, len: 0.8, gain: 0.05, bite: 0.4 });
        },
      })),
      {
        hold: 'x - - - - -',
        near: 'D4',
        play: (band, when, n) =>
          n.notes.forEach((h, i) =>
            band.pan(i - 1).pad(when, {
              hz: h,
              len: n.len * 0.75,
              gain: 0.04,
              attack: 0.5,
              release: 0.8,
              shape: 'triangle',
              cut: 1200,
            }),
          ),
      },
      {
        bass: 'x - - 4 - -',
        play: (band, when, n) => band.bass(when, { hz: n.hz, len: 0.5, gain: 0.34, cut: 300 }),
      },
      {
        hits: 'x . o x . o',
        in: [1, 2, 3, 4, 5, 6, 7, 8],
        pan: 0.3,
        play: (band, when, n) => band.brush(when, { gain: 0.1 * n.loud, len: 0.16, hz: 2400 }),
      },
    ],
  }),
  effects: {
    hello: (band, when, o) =>
      ['G5', 'D6'].forEach((n, i) =>
        band.keys(when + i * 0.11, { hz: hz(n), len: 0.4, gain: 0.24 * o.gain, bite: 0.6, ratio: 2 }),
      ),
    bark: (band, when, o) =>
      [0, 0.16].forEach((d) => band.tap(when + d, { what: 'cloth', size: 0.8, gain: 1 * o.gain })),
  },
};
