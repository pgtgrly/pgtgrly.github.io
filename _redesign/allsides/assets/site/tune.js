/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The same tune seen from three sides at once: one player at full speed, one at half, one at a quarter.
import { song } from './sound/score.js';
import { hz } from './sound/theory.js';

const TUNE = `0 - 2 - 4 - 2 - | 5 - 4 - 2 - - - | 4 - 2 - 0 - 2 - | 4 - - - 2 - - - |
              4 - 5 - 7 - 5 - | 9 - 7 - 5 - - - | 7 - 5 - 4 - 2 - | 0 - - - - - . .`;
const words = TUNE.replaceAll('|', ' ').trim().split(/\s+/);
const slower = (k) =>
  words.map((n) => (n === '.' ? Array(k).fill('.') : [n, ...Array(k - 1).fill('-')]).join(' ')).join(' ');
export const plan = {
  room: { size: 1.1, wet: 0.16, dull: 0.55 },
  music: song({
    bpm: 90,
    steps: 8,
    bar: 8,
    root: 'D4',
    mode: 'pentatonic',
    chords: '0 0 0 0',
    parts: [
      {
        tune: slower(1),
        free: true,
        root: 'D5',
        round: (r) => r % 8 > 1,
        pan: 0.55,
        loose: 0.02,
        play: (band, when, n) =>
          band.blown(when, {
            hz: n.hz,
            len: n.len * 0.85,
            attack: 0.03,
            release: 0.08,
            gain: 0.09 * n.loud,
            shape: 'triangle',
            cut: 4000,
            breath: 0.35,
            vibrato: 14,
          }),
      },
      {
        tune: slower(2),
        free: true,
        pan: -0.5,
        loose: 0.02,
        play: (band, when, n) =>
          band.blown(when, {
            hz: n.hz,
            len: n.len * 0.9,
            attack: 0.04,
            release: 0.12,
            gain: 0.12 * n.loud,
            shape: 'square',
            cut: 1500,
            breath: 0.12,
            vibrato: 12,
          }),
      },
      {
        tune: slower(4),
        free: true,
        root: 'D3',
        in: [1, 2, 3, 4, 5],
        play: (band, when, n) =>
          band.blown(when, {
            hz: n.hz,
            len: n.len * 0.95,
            attack: 0.12,
            release: 0.3,
            gain: 0.13 * n.loud,
            shape: 'sawtooth',
            cut: 900,
            breath: 0.05,
            vibrato: 16,
          }),
      },
      {
        hand: '0 . 1 . 2 . 1 .',
        near: 'F#4',
        size: 3,
        play: (band, when, n) => band.pluck(when, { hz: n.hz, len: 1, gain: 0.13 * n.loud, bright: 0.3 }),
      },
      {
        tune: '0 - - - 4 - - -',
        root: 'D2',
        free: true,
        play: (band, when, n) => band.pluck(when, { hz: n.hz, len: 2, gain: 0.3, bright: 0.12 }),
      },
    ],
  }),
  // what the visitor does, and the noise it makes (see sound/along.js)
  on: {
    '[data-light]': ['fuse', ['burst', { wait: 2 }]],
    '[data-agree]': 'gather',
    scene: 'card',
    stop: 'gather',
    app: 'gather',
  },
  effects: {
    card: (band, when, o) => {
      band.tap(when, { what: 'paper', size: 0.9, gain: 0.4 * o.gain });
      band.pan(-0.6).tap(when + 0.05, { what: 'paper', size: 1.1, gain: 0.2 * o.gain });
      band.pan(0.6).tap(when + 0.1, { what: 'paper', size: 1.3, gain: 0.14 * o.gain });
    },
    gather: (band, when, o) => {
      for (let i = 0; i < 8; i++)
        band
          .pan(Math.sin(i * 2.4) * 0.7 * (1 - i / 9))
          .tap(when + i * 0.055, { what: 'paper', size: 0.7 + band.dice() * 0.5, gain: 0.24 * o.gain });
    },
    fuse: (band, when, o) => band.brush(when, { hz: 5400, len: 1.9, gain: 0.16 * o.gain }),
    burst: (band, when, o) => {
      band.duck(when);
      [-0.7, 0, 0.7].forEach((s, i) => band.pan(s).boom(when + i * 0.09, { gain: 0.34 * o.gain, len: 1 }));
    },
    hello: (band, when, o) =>
      ['A4', 'D5'].forEach((n, i) =>
        band.blown(when + i * 0.13, { hz: hz(n), len: 0.1, gain: 0.22 * o.gain, shape: 'square', cut: 1600 }),
      ),
    bark: (band, when, o) =>
      [-0.7, 0.7].forEach((side, i) =>
        band.pan(side).tap(when + i * 0.14, { what: 'wood', size: 1.1, gain: 0.6 * o.gain }),
      ),
  },
};
