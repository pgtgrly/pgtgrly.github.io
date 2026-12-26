/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Neither ear is given a tune. The left has every other note and so has the right, jumping about; the melody is only in your head.
import { song } from './sound/score.js';
import { hz } from './sound/theory.js';

const LEFT = '9 . 3 . 7 . 5 . 5 . 7 . 3 . 9 .';
const RIGHT = '. 8 . 4 . 6 . 6 . 6 . 4 . 8 . 2'; // together: a scale going up and one coming down
export const plan = {
  room: { size: 0.5, wet: 0.06, dull: 0.4 },
  bright: 11, // a soft, low tune: lift the top so a small speaker has something to play
  music: song({
    bpm: 84,
    steps: 16,
    bar: 16,
    root: 'C4',
    mode: 'major',
    chords: '0 5 3 4 | 0 2 3 4',
    parts: [
      {
        tune: LEFT,
        free: true,
        pan: -1,
        play: (band, when, n) =>
          band.blown(when, {
            hz: n.hz,
            len: 0.13,
            attack: 0.012,
            release: 0.06,
            gain: 0.13,
            shape: 'sine',
            cut: 6000,
            breath: 0,
            vibrato: 0,
          }),
      },
      {
        tune: RIGHT,
        free: true,
        pan: 1,
        play: (band, when, n) =>
          band.blown(when, {
            hz: n.hz,
            len: 0.13,
            attack: 0.012,
            release: 0.06,
            gain: 0.13,
            shape: 'sine',
            cut: 6000,
            breath: 0,
            vibrato: 0,
          }),
      },
      // two notes a hair apart: the slow pulse is not in either of them
      {
        hold: 'x - - - - - - - - - - - - - - -',
        near: 'E3',
        play: (band, when, n) =>
          n.notes.slice(0, 2).forEach((h) => {
            band.pan(-0.9).pad(when, {
              hz: h,
              len: n.len * 0.9,
              gain: 0.05,
              attack: 0.8,
              release: 1,
              shape: 'triangle',
              cut: 900,
              spread: 0,
            });
            band.pan(0.9).pad(when, {
              hz: h + 1.6,
              len: n.len * 0.9,
              gain: 0.05,
              attack: 0.8,
              release: 1,
              shape: 'triangle',
              cut: 900,
              spread: 0,
            });
          }),
      },
      {
        bass: 'x - - - - - - - 4 - - - - - - -',
        in: [1, 2, 3, 4, 5],
        round: (r) => r % 2 === 1,
        play: (band, when, n) => band.bass(when, { hz: n.hz, len: 0.8, gain: 0.18 }),
      },
      {
        hits: '. . . . x . . . . . . . x . . .',
        in: [2, 3, 4, 5],
        round: (r) => r % 4 > 1,
        play: (band, when) => band.tap(when, { what: 'plastic', size: 0.5, gain: 0.14 }),
      },
    ],
  }),
  // what the visitor does, and the noise it makes (see sound/along.js)
  on: {
    '[data-light]': ['fuse', ['burst', { wait: 2 }]],
    '[data-prove]': 'gauge',
    '[data-stare], [data-calm]': 'blink',
    scene: 'blink',
    stop: 'plate',
    app: 'plate',
  },
  effects: {
    blink: (band, when, o) => band.tap(when, { what: 'paper', size: 0.6, gain: 0.36 * o.gain }),
    gauge: (band, when, o) => {
      band.tap(when, { what: 'metal', size: 0.6, gain: 0.18 * o.gain });
      [0.16, 0.24, 0.32].forEach((d) =>
        band.tap(when + d, { what: 'plastic', size: 0.5, gain: 0.2 * o.gain }),
      );
    },
    plate: (band, when, o) => {
      band.brush(when, { hz: 2100, len: 0.36, gain: 0.22 * o.gain });
      band.tap(when + 0.34, { what: 'wood', size: 1.2, gain: 0.24 * o.gain });
    },
    fuse: (band, when, o) => band.brush(when, { hz: 5400, len: 1.9, gain: 0.16 * o.gain }),
    burst: (band, when, o) => {
      band.duck(when);
      band.boom(when, { gain: 0.5 * o.gain, len: 1 });
    },
    hello: (band, when, o) => {
      band.pan(-1).blown(when, { hz: hz('G5'), len: 0.1, gain: 0.2 * o.gain, shape: 'sine' });
      band.pan(1).blown(when + 0.12, { hz: hz('C6'), len: 0.12, gain: 0.2 * o.gain, shape: 'sine' });
    },
    bark: (band, when, o) =>
      [-1, 1].forEach((side, i) =>
        band.pan(side).blown(when + i * 0.14, {
          hz: 330,
          from: 200,
          len: 0.05,
          gain: 0.3 * o.gain,
          shape: 'square',
          cut: 1300,
          vibrato: 0,
        }),
      ),
  },
};
