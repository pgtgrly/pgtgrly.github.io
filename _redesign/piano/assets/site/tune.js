/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The waltz on the roll. The paper is punched from it (punch.js), so it is written down once: what you hear is the holes that cross the bar.
import { whenIdle } from './visible.js';
import { song } from './sound/score.js';
import { hz, midi } from './sound/theory.js';

// sixty-four bars: a turn round a dark room, the same again from higher up, a window opens, and home
const TUNE = `4 - - 5 4 - | 2 - - - 0 - | 3 - - 4 5 - | 5 - - - - - | 6# - - 5 4 - | 1 - - - 4 - | 2 - - 1 0 - | 0 - - - . . |
              7 - - 6 5 - | 5 - 4 - 5 - | 4 - - 5 6 - | 6 - - - 4 - | 5 - - 4 3 - | 1 - 3 - 6# - | 7 - - - - - | . . 4 - 6# - |
              7 - - 8 7 - | 4 - - - 2 - | 5 - - 6 7 - | 7 - - - 5 - | 8 - - 7 6 - | 3 - - - 6 - | 9 - - 8 6 - | 4 - - - - - |
              7 - 5 - 2 - | 5 - 3 - 0 - | 4 - 2 - 0 - | 1 - - 2 3 - | 2 - - 4 7 - | 6# - - 5 3 - | 2 - - 1 0 - | 0 - - - . . |
              6 - 9 - 8 - | 9 - - - 6 - | 8 - 6 - 3 - | 6 - - - - - | 5 - 7 - 10 - | 7 - - - 5 - | 4 - 7 - 9 - | 7 - - - - - |
              9 - 7 - 5 - | 7 - - 8 9 - | 6 - 4 - 2 - | 4 - - 5 6 - | 7 - 5 - 3 - | 5 - - 4 5 - | 6# - - - 8 - | 4 - - - . . |
              6 - 9 - 8 - | 9 - - 10 11 - | 10 - 8 - 6 - | 8 - - - - - | 7 - 5 - 7 - | 10 - - - 7 - | 9 - - 8 7 - | 4 - - - - - |
              5 - 7 - 9 - | 10 - 9 - 7 - | 9 - 7 - 4 - | 5 - - 4 2 - | 3 - 5 - 7 - | 8 - 6# - 3 - | 0 - - - 2 - | 0 - - - . .`;
// one hand going up and down the whole keyboard, four bars each way: on bare paper it looks like a garland
const climb = Array.from({ length: 24 }, (_, i) => (i <= 12 ? i : 24 - i));
const UP = climb.join(' '),
  DOWN = climb.map((n) => 12 - n).join(' '),
  REST = Array(24).fill('.').join(' ');

/* one struck string, worked out once and kept: uneven overtones, two strings a hair apart, a felt hammer */
const banks = new WeakMap();
function wire(ctx, n) {
  const R = globalThis.document?.documentElement?.hasAttribute('data-low-power')
      ? Math.min(32000, ctx.sampleRate)
      : ctx.sampleRate,
    f0 = hz(n),
    long = Math.min(3.4, 1.7 + 110 / Math.max(34, f0)),
    N = Math.floor(R * long),
    b = ctx.createBuffer(1, N, R),
    d = b.getChannelData(0),
    stiff = 0.00018 * 2 ** ((n - 60) / 14),
    most = Math.min(18, Math.floor((R * 0.42) / f0));
  for (let k = 1; k <= most; k++) {
    const f = f0 * k * Math.sqrt(1 + stiff * k * k),
      loud = (Math.abs(Math.sin(Math.PI * k * 0.121)) + 0.08) / k ** (n > 72 ? 1.5 : 1.12),
      fall = Math.exp((-(0.55 + f / 1700) * (1 + k * 0.09)) / R);
    for (const [cents, share] of k < 7
      ? [
          [0, 0.6],
          [1.1, 0.4],
        ]
      : [[0, 1]]) {
      const w = (2 * Math.PI * f * 2 ** (cents / 1200)) / R,
        c = 2 * Math.cos(w);
      let y1 = Math.sin(k * 1.7 - w),
        y2 = Math.sin(k * 1.7 - 2 * w),
        e = loud * share;
      for (let i = 0; i < N && e > 1e-4; i++) {
        const y = c * y1 - y2;
        y2 = y1;
        y1 = y;
        d[i] += y * e;
        e *= fall;
      }
    }
  }
  let felt = 0,
    top = 0,
    seed = n * 9301 + 7;
  for (let i = 0; i < R * 0.05; i++) {
    seed = (seed * 48271) % 2147483647;
    felt += ((seed / 2147483647) * 2 - 1 - felt) * 0.16;
    d[i] += felt * Math.exp((-i / R) * 95) * 0.9;
  }
  for (let i = 0; i < 90; i++) d[i] *= i / 90;
  for (let i = 0; i < N; i++) top = Math.max(top, Math.abs(d[i]));
  for (let i = 0; i < N; i++) d[i] *= (0.8 / top) * Math.min(1, (N - i) / 2000);
  return b;
}
// one string is made for every fourth note, and the notes between borrow it. Made ahead of time, a few at each go
const home = (n) => Math.round(n / 4) * 4;
function bank(ctx) {
  if (!banks.has(ctx)) banks.set(ctx, new Map());
  return banks.get(ctx);
}
export function tuneUp(ctx) {
  const have = bank(ctx),
    todo = [];
  for (let n = 60; n < 104; n += 4) todo.push(n, 116 - n);
  const next = () => {
    const n = todo.shift();
    if (n === undefined) return;
    if (n > 20 && !have.has(n)) have.set(n, wire(ctx, n));
    if (ctx.state !== 'closed') whenIdle(next, { timeout: 450, fallback: 54 });
  };
  next();
}
export function strike(band, when, { midi: n = 69, gain = 0.5, len = 1.2, bend = 0 } = {}) {
  const { ctx } = band,
    have = bank(ctx);
  let from = home(n);
  if (!have.has(from)) {
    const near = [...have.keys()].sort((a, b) => Math.abs(a - from) - Math.abs(b - from))[0];
    if (near !== undefined && Math.abs(near - from) < 14 && ctx instanceof AudioContext) from = near;
    else have.set(from, wire(ctx, from));
  }
  const s = ctx.createBufferSource(),
    soft = new BiquadFilterNode(ctx, { type: 'lowpass', frequency: 700 + 6200 * gain * gain + hz(n) * 1.5 }),
    g = ctx.createGain(),
    side = ctx.createStereoPanner(),
    rate = 2 ** ((n - from) / 12);
  s.buffer = have.get(from);
  s.playbackRate.setValueAtTime(rate, when);
  if (bend) s.playbackRate.linearRampToValueAtTime(rate * 2 ** (bend / 12), when + 0.7);
  side.pan.value = Math.max(-0.7, Math.min(0.7, (n - 62) / 40));
  g.gain.setValueAtTime(gain * 0.62, when);
  g.gain.setTargetAtTime(0, when + len, 0.09); // the damper comes back
  s.connect(soft).connect(g).connect(side).connect(band.bus);
  s.start(when);
  s.stop(when + len + 0.7);
}
const run =
  (notes, gap, how = {}) =>
  (band, when, o) =>
    notes.forEach((n, i) =>
      strike(band, when + i * gap, { midi: midi(n), gain: 0.4 * o.gain, len: 0.24, ...how }),
    );
const by =
  (loud, how = {}) =>
  (band, when, n) =>
    strike(band, when, { midi: n.midi, gain: loud * n.loud, len: n.len, ...how });

export const waltz = song({
  bpm: 164,
  steps: 8,
  bar: 6,
  root: 'A4',
  mode: 'minor',
  chords: `0 0 3 3 | 4+ 4+ 0 0 | 5 5 2 2 | 3 4+ 0 4+ | 0 0 3 3 | 6 6 2 2 | 5 3 0 4+ | 0 4+ 0 0 |
           2 2 6 6 | 3 3 0 0 | 5 5 2 2 | 3 3 4+ 4+ | 2 2 6 6 | 3 3 0 0 | 5 3 0 5 | 3 4+ 0 0`,
  parts: [
    { what: 'tune', tune: TUNE, loose: 0.012, play: by(0.62) },
    { what: 'bass', bass: 'x - . . . . | 4 - . . . .', root: 'A1', loose: 0.01, play: by(0.5) },
    {
      what: 'chord',
      hold: '. . x - x -',
      size: 3,
      near: 'C4',
      loose: 0.02,
      play: (band, when, n) =>
        n.midis.forEach((m, i) =>
          strike(band, when + i * 0.008, { midi: m, gain: 0.26 * n.loud, len: n.len }),
        ),
    },
    { what: 'up', hand: UP, near: 'C3', loose: 0.012, play: by(0.17) },
    { what: 'down', hand: `${REST} ${REST} ${DOWN} ${DOWN}`, near: 'C3', loose: 0.012, play: by(0.14) },
  ],
});

export const plan = {
  room: { size: 1.3, wet: 0.2, dull: 0.6 },
  bright: 3,
  places: {
    flames: { what: { kind: 'brown', type: 'bandpass', hz: 420, q: 0.6, sway: [2.3, 160] }, gain: 0.05 },
    paper: { what: { kind: 'pink', type: 'bandpass', hz: 2600, q: 0.5, sway: [0.7, 300] }, gain: 0.1 },
  },
  music: waltz,
  effects: {
    note: (band, when, o) => strike(band, when, { midi: 69, len: 1.2, ...o }),
    // what the two of them say, on the strings
    hello: run(['C5', 'E5', 'G5', 'C6'], 0.1),
    bark: run(['E4', 'B4'], 0.07, { len: 0.1, gain: 0.55 }),
    happy: run(['G5', 'A5', 'C6', 'A5', 'C6'], 0.06, { len: 0.12, gain: 0.26 }),
    // the works
    lever: (band, when, o) => {
      band.tap(when, { what: 'wood', gain: 0.4 * o.gain, size: 1.4 });
      band.tap(when + 0.05, { what: 'metal', gain: 0.12 * o.gain });
    },
    pedal: (band, when, o) => {
      band.tap(when, { what: 'wood', gain: 0.22 * o.gain, size: 2.4, hard: 0.2 });
      band.whoosh(when, { len: 0.34, gain: 0.1 * o.gain, from: 260, to: 620 });
    },
    punch: (band, when, o) => band.tap(when, { what: 'metal', gain: 0.18 * o.gain, size: 0.5, hard: 0.8 }),
    tile: (band, when, o) => band.tap(when, { what: 'wood', gain: 0.4 * o.gain, size: 0.6, hard: 0.9 }),
    paw: (band, when, o) => band.tap(when, { what: 'wood', gain: 0.26 * o.gain, size: 1.7, hard: 0.15 }),
    feed: (band, when, o) => band.whoosh(when, { len: 1.1, gain: 0.16 * o.gain, from: 900, to: 2600 }),
    puff: (band, when, o) => band.whoosh(when, { len: 0.22, gain: 0.3 * o.gain, from: 900, to: 260 }),
    strike: (band, when, o) => band.whoosh(when, { len: 0.42, gain: 0.26 * o.gain, from: 1600, to: 4200 }),
    fizz: (band, when, { gain = 1, len = 2 }) => {
      for (let t = 0; t < len; t += 0.045)
        band.tap(when + t + band.dice() * 0.02, {
          what: 'metal',
          gain: (0.03 + band.dice() * 0.05) * gain,
          size: 0.3,
        });
    },
    bang: (band, when, o) => {
      band.duck(when, 0.2, 1.4);
      band.boom(when, { gain: 0.9 * o.gain, len: 1.5 });
      // seven bass strings let go, one after another
      ['C2', 'D#2', 'G2', 'A#2', 'C3', 'D#3', 'G3'].forEach((n, i) =>
        strike(band, when + 0.03 + i * 0.05, { midi: midi(n), gain: 0.6 * o.gain, len: 1.4, bend: -5 - i }),
      );
    },
    patch: (band, when, o) => {
      band.tap(when, { what: 'paper', gain: 0.5 * o.gain, size: 1.6 });
      band.tap(when + 0.12, { what: 'wood', gain: 0.3 * o.gain, size: 1.8, hard: 0.2 });
    },
  },
};
