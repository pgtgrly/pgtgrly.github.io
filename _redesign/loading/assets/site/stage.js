/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The bar and who lives in it, built for one line or two, and what earlier visits left.
import { state } from './state.js';
import { plan, storeys, smooth, SPAN } from './tube.js';
import { Glass } from './glass.js';
import { build, AIR } from './layout.js';
import { Folk } from './folk.js';
import { Show } from './show.js';
import { Out } from './out.js';
import { Bell } from './bell.js';
import { $, $$, Q } from './loading.js';

export const canvas = $('.glass'),
  reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
state.pin = Q.has('u') ? +Q.get('u') : null;
export const fixed = state.pin != null,
  still = reduced || Q.has('still');
export const G = new Glass(canvas),
  W = { hand: [0, 0, 0], talks: [], posts: [], hot: null },
  words = $$('.stop .words'),
  stops = $$('.stop'),
  count = $('.count span'),
  bell = new Bell();
export let pl,
  cells,
  folk,
  show,
  out,
  tall = null, // is the window a phone’s?
  two = null, // is the name on two lines?
  look = { on: 0, x: 0, y: 0, z: 1 },
  sizeAt = 0;
try {
  state.told = JSON.parse(localStorage.getItem('loading:taps') || '[]')
    .filter((v) => v >= 0 && v <= 1)
    .slice(-60)
    .map((v) => ({ p: v, at: -99 }));
} catch {}
W.told = (T) => state.told.reduce((n, a) => n + (a.p < T - 0.004), 0);
W.memory = (T) => {
  let b = 0;
  for (const a of state.told) if (a.p < T - 0.004) b = Math.max(b, smooth(0.3, 1.9, state.now - a.at));
  return b;
};
W.scare = (x, y) => {
  let s = 0;
  for (const a of state.taps) {
    const d = Math.hypot(a.x - x, a.y - y),
      t = state.now - a.at - d * 0.11;
    if (d < 5 && t > 0 && t < 1.6) s = Math.max(s, Math.sin((t / 1.6) * Math.PI) * (1 - d / 5));
  }
  return s;
};
export const K = [0, ...SPAN.slice(1).map(([a], i) => (a + SPAN[i][1]) / 2)],
  pal = new Float32Array(AIR.flat(2));
export let rate;
const WIDE = 2.1; // from this shape on, one line is as large as two

// everything that depends on whether the name is written on one line or two
export function make() {
  const a = state.side ? state.w / state.h : innerWidth / innerHeight;
  tall = !state.side && a < 1;
  if (two === a < WIDE) return;
  two = a < WIDE;
  pl = plan(two);
  cells = storeys(pl);
  W.talks = [];
  W.posts = [];
  build(pl, cells, W);
  const biggest = (a) => {
    const n = a.length / 22,
      k = Array.from({ length: n }, (_, i) => [
        i,
        Math.hypot(a[i * 22], a[i * 22 + 4], a[i * 22 + 8]) *
          Math.hypot(a[i * 22 + 1], a[i * 22 + 5], a[i * 22 + 9]),
      ]).sort((x, y) => y[1] - x[1]);
    const o = new Float32Array(a.length);
    k.forEach(([i], j) => {
      for (let q = 0; q < 22; q++) o[j * 22 + q] = a[i * 22 + q];
    });
    return o;
  };
  W.still = W.still.map((l) => l.map(biggest));
  G.store(W.still);
  G.bake(pl);
  show = W.show = new Show(W);
  folk = new Folk(W);
  out = W.out = new Out(W);
  rate = pl.L.map(
    (L) => L.strokes[0].all / Math.max(0.001, L.strokes[0].T[L.strokes[0].T.length - 1] - L.strokes[0].T[0]),
  );
}
