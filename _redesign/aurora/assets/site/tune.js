/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Still water. A clear pipe rises a fourth above the lake, answered by slower waves of strings and the high ping of ice. The
// noises belong to what happens: a tail that strikes sparks, a ray that goes up, thirty tonnes that leave the water.
import { song } from './sound/score.js';

const air = `
  . . 0 2 - 3 | 4 - - - 2 1 | 2 - 4 5 4 - | 1 - - 0 - . |
  2 - 3 4 - 6 | 8 - 6 4 - . | 5 4 2 1 - 2 | 0 - - - - . |
  . 4 - 6 - 9 | 7 - - 4 - - | 6 - 8 9 - 8 | 6 - 4 3 - . |
  . 2 4 8 6 - | 4 - 3 4 - 2 | 1 - - - 2 3 | 4 - - - . . |
  . 0 2 3 4 - | 6 - - 5 4 2 | 4 - 2 1 0 - | 2 - - 1 - . |
  4 - 5 7 - 9 | 8 6 - 4 3 - | 4 - 2 1 - 2 | 0 - - - - .`;
const changes = `
  0 1 5 4 | 2 4 1 0 |
  2 5 6 1 | 2 0 1 4 |
  0 2 4 1 | 5 4 1 0`;

function pipe(b, t, n) {
  b.blown(t, {
    hz: n.hz,
    len: n.len * 0.87,
    attack: 0.121,
    release: 0.31,
    gain: 0.129 * n.loud,
    breath: 0.17,
    vibrato: 9,
    cut: 1660,
  });
  if (n.len > 1.02)
    b.struck(t + 0.52, { kind: 'glass', hz: n.hz * 2, attack: 0.021, len: 1.25, gain: 0.046 * n.loud });
}
function swell(b, t, n) {
  for (const hz of n.notes)
    b.pad(t, {
      hz,
      len: n.len - 0.31,
      attack: 0.77,
      release: 1.06,
      gain: 0.018 * n.loud,
      shape: 'triangle',
      cut: 674,
      open: 1.38,
      spread: 4.2,
    });
}
function lake(b, t, n) {
  b.keys(t, { hz: n.hz, gain: n.loud * 0.063, bite: 0.68, ratio: 2, len: 1.83 });
}
function depth(b, t, n) {
  b.bass(t, { hz: n.hz, gain: n.loud * 0.117, cut: 328, len: n.len + 0.49 });
}
function ping(b, t, n) {
  b.struck(t, { hz: n.hz, kind: 'glass', attack: 0.046, len: 1.74, gain: n.loud * 0.061 });
}

const bell = (b, t, hz, gain, len = 1.4, kind = 'glass') => b.struck(t, { hz, kind, len, gain });
const LYDIAN = [293.66, 329.63, 369.99, 415.3, 440, 493.88, 554.37, 587.33];

// a wire tail in the snow: a crackle, and a small ping that thinks it is more
function spark(b, t) {
  for (let i = 0; i < 4; i++) b.tap(t + i * 0.034, { what: 'metal', size: 0.4, gain: 0.07 });
  b.whoosh(t, { from: 5200, to: 1900, len: 0.13, gain: 0.09, q: 1.6 });
  bell(b, t + 0.05, 1174.66, 0.07, 0.5, 'musicbox');
}
// one ray goes up
let up = 0;
function ray(b, t) {
  const hz = LYDIAN[(up += 3) % LYDIAN.length];
  b.whoosh(t, { from: 420, to: 3400, len: 0.7, gain: 0.13, q: 0.8 });
  [1, 1.5, 2, 3].forEach((k, i) => bell(b, t + 0.07 * i, hz * k, 0.12 - 0.022 * i, 2));
}
function splash(b, t) {
  b.whoosh(t, { from: 2300, to: 210, len: 0.8, gain: 0.32, q: 0.6 });
  b.drum(t, { kind: 'deep', hz: 74, gain: 0.2 });
  for (let i = 0; i < 9; i++)
    b.drip(t + 0.35 + i * 0.083, { hz: 480 + 61 * ((7 * i) % 6), gain: 0.07, len: 0.12 });
}
// thirty tonnes leave the water
function rise(b, t) {
  b.whoosh(t, { from: 120, to: 1500, len: 1.5, gain: 0.3, q: 0.5 });
  b.blown(t + 0.1, {
    hz: 220,
    from: 98,
    len: 1.5,
    attack: 0.3,
    release: 0.5,
    gain: 0.14,
    breath: 0.3,
    vibrato: 12,
  });
  for (let i = 0; i < 8; i++)
    b.drip(t + 0.6 + i * 0.11, { hz: 390 + 47 * ((5 * i) % 7), gain: 0.06, len: 0.13 });
}
// she sings with her mouth shut
function whale(b, t) {
  const sung = { attack: 0.26, breath: 0.24, vibrato: 26 };
  b.blown(t, { ...sung, hz: 392, from: 163, len: 0.82, release: 0.4, gain: 0.16 });
  b.blown(t + 0.84, { ...sung, hz: 185, from: 388, len: 1.15, release: 0.6, gain: 0.17 });
  b.blown(t + 2.1, { ...sung, hz: 311, from: 146.83, len: 0.9, release: 0.7, gain: 0.11 });
}
function ice(b, t) {
  bell(b, t, 659.25, 0.13, 1.2);
  bell(b, t + 0.09, 987.77, 0.1, 1.3, 'musicbox');
  b.drip(t + 0.2, { hz: 1174.66, gain: 0.09, len: 0.15 });
}
// one eye opens, and shuts again
function eye(b, t) {
  bell(b, t, 440, 0.09, 0.9, 'musicbox');
  bell(b, t + 0.16, 554.37, 0.08, 1.1, 'musicbox');
  bell(b, t + 2.3, 369.99, 0.06, 1.2, 'musicbox');
}
// it has caught
function caught(b, t) {
  b.drum(t, { kind: 'deep', hz: 62, gain: 0.26 });
  b.whoosh(t, { from: 160, to: 3900, len: 2.1, gain: 0.3, q: 0.6 });
  [0, 2, 4, 6, 7].forEach((k, i) => bell(b, t + 0.13 * i, LYDIAN[k] * 2, 0.13, 2.6));
  for (const [i, hz] of [146.83, 220, 369.99, 440].entries())
    b.blown(t + 0.25 + 0.05 * i, {
      hz,
      len: 2.2,
      attack: 0.5,
      release: 1.1,
      gain: 0.07,
      breath: 0.1,
      vibrato: 7,
    });
}
export const plan = {
  room: { size: 3.42, wet: 0.27 },
  music: song({
    root: 'D4',
    mode: 'lydian',
    steps: 8,
    bar: 6,
    bpm: 69,
    chords: changes,
    parts: [
      { tune: air, play: pipe },
      { hold: 'x - - - - -', near: 'D4', size: 4, pan: -0.14, play: swell },
      { hand: '0 . 2 3 . 1 | 2 . . 1 2 3 | 2 0 . 1 . .', near: 'F4', pan: 0.27, play: lake },
      { bass: 'x - - - - - | x - - 4 - .', root: 'D2', play: depth },
      {
        hand: '. . . 0 . 1 | 3 . . . 2 . | . 1 . . 0 . | . . . 1 . .',
        near: 'E5',
        pan: -0.31,
        play: ping,
        in: [0, 2, 4],
      },
      {
        hits: 'o . . . . . | . . . o . .',
        in: [1, 3],
        pan: 0.16,
        play: (b, t, n) => b.brush(t, { hz: 1290, len: 1.9, gain: 0.124 * n.loud }),
      },
    ],
  }),
  effects: { spark, ray, splash, rise, whale, ice, eye, catch: caught },
  on: { app: 'ice' },
};
