/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// This world's sound. Nothing is heard until somebody presses "Sound on".
//
// CHANGE FIRST: all of it. A tune of your own, 45 seconds at least before it comes round again, on instruments that suit
// what the world is made of. The instruments are in _base/assets/site/sound/voices.js, how to write a tune is in score.js.
import { song } from './sound/score.js';

const MODE = 'major';

export const plan = {
  room: { size: 1.6, wet: 0.22 },
  music: song({
    bpm: 88,
    steps: 4,
    bar: 3,
    root: 'G3',
    mode: MODE,
    chords: '0 3 5 4 | 0 3 1 4 | 5 2 3 0 | 1 4 0 4 | 0 3 5 4 | 0 3 1 4',
    parts: [
      {
        hold: 'x - -',
        size: 4,
        near: 'G3',
        play: (band, when, n) =>
          n.notes.forEach((hz) =>
            band.pad(when, { hz, len: n.len, gain: 0.05, attack: 0.5, release: 1.1, cut: 600 }),
          ),
      },
      {
        bass: 'x - -',
        root: 'G2',
        play: (band, when, n) => band.bass(when, { hz: n.hz, len: n.len * 0.8, gain: 0.24 }),
      },
      {
        hand: '0 2 3',
        size: 4,
        near: 'G4',
        play: (band, when, n) =>
          band.pluck(when, { hz: n.hz, len: 1.2, gain: n.step ? 0.1 : 0.15, bright: 0.5 }),
      },
      {
        tune: `4 . 2 | 5 4 . | 7 . 5 | 4 . . | 4 . 2 | 5 7 . | 6 5 4 | 4 . . |
               9 . 7 | 6 . 4 | 5 . 7 | 7 . . | 5 4 3 | 4 . 6 | 7 . . | 4 . . |
               4 . 2 | 5 4 . | 7 . 9 | 8 . . | 7 . 4 | 5 . 3 | 3 . 4 | 4 . .`,
        root: 'G4',
        round: (r) => r % 3 !== 2, // it rests every third time
        play: (band, when, n) => band.blown(when, { hz: n.hz, len: 0.5, gain: 0.14, breath: 0.15 }),
      },
    ],
  }),
  effects: {
    knock: (band, when) => band.tap(when, { what: 'wood', gain: 0.4 }),
    turn: (band, when) => band.tap(when, { what: 'wood', gain: 0.16, pitch: 1.6 }),
    bang: (band, when) => band.kick(when, { hz: 70, gain: 0.6, len: 0.5, snap: 3 }),
  },
  // what the visitor does, and what is heard then
  on: { scene: 'knock', app: 'turn', '[data-bang]': [['bang', { wait: 1.1 }]] },
};
