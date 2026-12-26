/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// It only ever goes down. The tune falls a step each bar, the harmony falls a fifth, and by the time it reaches the floor the top has quietly joined in again.
import { song } from './sound/score.js';
import { hz } from './sound/theory.js';

const FALL = Array.from({ length: 14 }, (_, bar) => {
  const a = 13 - bar;
  return `${a} - ${a - 2} - ${a - 1} - ${a - 4} -`;
}).join(' | ');
export const plan = {
  room: { size: 2.6, wet: 0.3, dull: 0.4 },
  bright: 11, // a soft, low tune: lift the top so a small speaker has something to play
  music: song({
    bpm: 88,
    steps: 8,
    bar: 8,
    root: 'C4',
    mode: 'major',
    chords: '2 1 0 6 5 4 3 2 1 0 6 5 4 3',
    parts: [
      // two copies, seven steps apart, crossing over: the ear never finds the join
      {
        tune: FALL,
        play: (band, when, n) => {
          const fade = Math.sin((Math.PI * ((n.step % 112) + 4)) / 120);
          band.struck(when, { hz: n.hz, kind: 'kalimba', len: 1.5, gain: 0.34 * fade });
        },
      },
      {
        tune: FALL.split(' | ').slice(7).concat(FALL.split(' | ').slice(0, 7)).join(' | '),
        pan: 0.3,
        play: (band, when, n) => {
          const fade = Math.sin((Math.PI * (((n.step + 56) % 112) + 4)) / 120);
          band.struck(when, { hz: n.hz, kind: 'kalimba', len: 1.5, gain: 0.34 * fade });
        },
      },
      {
        bass: 'x - - - - - - -',
        play: (band, when, n) =>
          band.pad(when, { hz: n.hz, len: n.len * 0.8, gain: 0.1, attack: 0.4, release: 1, cut: 360 }),
      },
      {
        hold: 'x - - - - - - -',
        near: 'E4',
        in: [1, 2, 3, 4, 5],
        round: (r) => r % 2 === 1,
        play: (band, when, n) =>
          n.notes.forEach((h, i) =>
            band.pan(i - 1).pad(when, {
              hz: h,
              len: n.len * 0.8,
              gain: 0.03,
              attack: 0.9,
              release: 1.4,
              cut: 1200,
              open: 0.6,
            }),
          ),
      },
    ],
  }),
  effects: {
    hello: (band, when, o) =>
      ['E6', 'C6', 'G5'].forEach((n, i) =>
        band.struck(when + i * 0.08, { hz: hz(n), kind: 'kalimba', len: 0.5, gain: 0.3 * o.gain }),
      ),
    bark: (band, when, o) =>
      [0, 0.15].forEach((d) =>
        band.blown(when + d, {
          hz: 150,
          from: 380,
          len: 0.07,
          gain: 0.34 * o.gain,
          shape: 'square',
          cut: 900,
          vibrato: 0,
        }),
      ),
  },
};
