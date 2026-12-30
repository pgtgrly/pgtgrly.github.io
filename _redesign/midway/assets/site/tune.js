/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// "Threepenny Round", for a steam organ that has only seventeen pipes and wants to be an orchestra. The left hand goes oom, the
// right hand chah chah, and whenever the melody runs out of breath a bell and a snare drum fill the hole.
import { song } from './sound/score.js';

const melody = `
  4 - 3 4 7 - | 6 - 4 - . . | 3 - 2 3 6 - | 5 - - - . . |
  4 - 3 4 8 - | 9 8 7 6 5 4 | 3 5 4 2 1 - | 0 - - - . 3 |
  9 - . 9 8 9 | 7 - . 5 - . | 8 - . 8 7 8 | 6 - . 4 - . |
  7 6 5 4 3 2 | 5 4 3 2 1 0 | 1 - 3 - 4 - | 4 - - . . 4`;
const reply = `
  . . . . . . | . . . . 9 11 | . . . . . . | . . 9 8 9 7 |
  . . . . . . | . . . . . . | . . . . . . | . . 7 9 11 14 |
  . 7 . . . . | . . . . 9 7 | . 6 . . . . | . . . . 8 6 |
  . . . . . . | . . . . . . | . . . . . . | . . 11 9 8 .`;
const pipe = (b, t, hz, len, gain) => b.blown(t, { hz, len, gain, attack: 0.02, release: 0.06, breath: 0.22, vibrato: 5.5 }); // prettier-ignore
const bell = (b, t, hz, gain, len = 1.1) => b.struck(t, { kind: 'bell', hz, gain, len });

export const plan = {
  room: { size: 1.2, wet: 0.16 },
  opens: { play: 'open', wait: 0.3 },
  music: song({
    root: 'F4',
    mode: 'major',
    bpm: 116,
    steps: 8,
    bar: 6,
    chords: '0 3 1 4 | 0 5 4 0 | 3 0 4 0 | 3 1 4 4',
    parts: [
      // two ranks of pipes that are never quite in tune
      { tune: melody, pan: -0.1, play: (b, t, n) => (pipe(b, t, n.hz, n.len * 0.8, 0.12 * n.loud), pipe(b, t + 0.008, n.hz * 2.006, n.len * 0.7, 0.036 * n.loud)) }, // prettier-ignore
      {
        tune: reply,
        pan: 0.34,
        round: (r) => r % 2 > 0,
        play: (b, t, n) => bell(b, t, n.hz * 2, 0.06 * n.loud),
      },
      { bass: 'x - . . . . | 4 - . . . .', root: 'F2', play: (b, t, n) => b.horn(t, { hz: n.hz, len: 0.26, attack: 0.02, release: 0.1, bright: 2.4, gain: 0.1 * n.loud }) }, // prettier-ignore
      { hold: '. . x . x .', near: 'C4', pan: -0.26, play: (b, t, n) => n.notes.forEach((hz, i) => pipe(b, t + i * 0.003, hz, 0.12, 0.034 * n.loud)) }, // prettier-ignore
      {
        hits: 'x . . . . .',
        pan: 0.1,
        play: (b, t, n) => b.kick(t, { hz: 74, gain: 0.2 * n.loud, len: 0.2 }),
      },
      { hits: '. . o . o . | . . o . o o', pan: 0.22, in: [1, 2, 3], play: (b, t, n) => b.brush(t, { hz: 3100, len: 0.09, gain: 0.07 * n.loud }) }, // prettier-ignore
    ],
  }),
  effects: {
    // the motor takes hold, the chains fly out
    open: (b, t) => (
      b.tap(t, { what: 'wood', size: 1.6, hard: 0.6, gain: 0.2 }),
      b.whoosh(t + 0.1, { from: 160, to: 1500, len: 1.5, gain: 0.16 }),
      [0, 2, 4, 7].forEach((k, i) =>
        pipe(b, t + 0.5 + i * 0.12, 349.2 * 2 ** (k / 12) * (i === 3 ? 1.335 : 1), 0.5, 0.08),
      )
    ),
    brake(b, t) {
      b.tap(t, { what: 'metal', size: 1.7, hard: 0.8, gain: 0.16 });
      b.whoosh(t, { from: 1300, to: 150, len: 0.9, gain: 0.16 });
      for (let i = 0; i < 9; i++) b.tap(t + 0.45 + i * 0.05 + (i % 3) * 0.02, { what: 'wood', size: 1 + 0.12 * (i % 4), hard: 0.5, gain: 0.09 }); // prettier-ignore
      b.whoosh(t + 1.1, { from: 170, to: 1200, len: 1, gain: 0.12 });
    },
    loud: (b, t) => [349.2, 440, 523.3, 698.5].forEach((hz, i) => (pipe(b, t + i * 0.02, hz, 0.7, 0.1), pipe(b, t + i * 0.02, hz * 2.004, 0.6, 0.03))), // prettier-ignore
    lever: (b, t) => (b.tap(t, { what: 'metal', size: 1.4, hard: 0.7, gain: 0.18 }), b.whoosh(t + 0.05, { from: 900, to: 90, len: 0.9, gain: 0.16 }), b.whoosh(t + 1, { from: 90, to: 900, len: 0.9, gain: 0.12 })), // prettier-ignore
    tickets(b, t) {
      bell(b, t, 1396.9, 0.14, 1.4);
      for (let i = 0; i < 6; i++)
        b.tap(t + 0.08 + i * 0.05, { what: 'paper', size: 1, hard: 0.6, gain: 0.12 });
    },
    out: (b, t) => (
      b.tap(t, { what: 'metal', size: 0.8, hard: 0.4, gain: 0.08 }),
      bell(b, t, 698.5, 0.04, 0.8)
    ),
    app: (b, t) => (
      b.tap(t, { what: 'wood', size: 1.3, hard: 0.4, gain: 0.12 }),
      bell(b, t + 0.05, 1046.5, 0.05)
    ),
    'fall-land': (b, t) => b.tap(t, { what: 'wood', size: 0.9, hard: 0.7, gain: 0.14 }),
    'fall-pop': (b, t) => [1, 1.26, 1.5, 2].forEach((k, i) => bell(b, t + 0.06 * i, 698.5 * k, 0.09)),
    'crowd-gate': (b, t) => (bell(b, t, 880, 0.07), bell(b, t + 0.07, 1318.5, 0.06)),
    'crowd-pull': (b, t) => b.whoosh(t, { from: 180, to: 700, len: 0.6, gain: 0.12 }),
    'crowd-fling': (b, t) => (b.whoosh(t, { from: 1200, to: 220, len: 0.5, gain: 0.14 }), b.kick(t, { hz: 90, gain: 0.18, len: 0.2 })), // prettier-ignore
    'rim-bounce': (b, t) => b.tap(t, { what: 'wood', size: 0.7, hard: 0.9, gain: 0.1 }),
    'rim-shatter': (b, t) => (
      b.tap(t, { what: 'glass', size: 0.9, hard: 0.8, gain: 0.12 }),
      bell(b, t, 1568, 0.05, 0.7)
    ),
    'rim-pop': (b, t) => [1, 1.335, 1.5].forEach((k, i) => bell(b, t + 0.05 * i, 1046.5 * k, 0.07)),
    'grains-slide': (b, t) => b.brush(t, { hz: 4200, len: 0.4, gain: 0.08 }),
  },
};
