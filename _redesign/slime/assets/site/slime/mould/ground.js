/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// What is done to it from outside: spores that land, words and salt it must go round, cuts, and a vein that is always wanted.
import { clamp } from '../../kit/shape.js';
import { NEVER, free, round, incoming } from './grid.js';

const YOUNG = 0.32; // how wide a new tube starts, as a share of how quick its place is

export const wake = (m, n, kin, since = m.t) => {
  m.wet[n] = since;
  m.kin[n] = kin;
  for (let e = n * 4; e < n * 4 + 4; e++) if (m.ends[e] >= 0 && m.D[e] === 0) m.D[e] = YOUNG * m.quick[n];
};
export const sow = (m, x, y, kin = 0) => {
  const n = free(m, x, y);
  if (n >= 0 && m.wet[n] >= NEVER) {
    m.wet[n] = m.t;
    m.kin[n] = kin;
    m.front.push(n);
  }
  return n;
};
export const fresh = (m) => {
  m.wet.fill(NEVER);
  for (const a of [m.D, m.Q, m.sore]) a.fill(0);
  m.front = [];
  for (const f of m.food) f.eaten = NEVER;
};
// boxes: [x0, y0, x1, y1]. discs: [x, y, radius]
export const block = (m, boxes, discs) => {
  const { N, hx, hy, wet, shut, D } = m;
  for (let n = 0; n < N; n++) {
    const X = hx[n],
      Y = hy[n],
      s =
        boxes.some((o) => X > o[0] && X < o[2] && Y > o[1] && Y < o[3]) ||
        discs.some((o) => (X - o[0]) ** 2 + (Y - o[1]) ** 2 < o[2] ** 2)
          ? 1
          : 0;
    if (s && !shut[n]) {
      wet[n] = NEVER;
      for (let e = n * 4; e < n * 4 + 4; e++) D[e] = 0;
      incoming(m, n, (e) => (D[e] = 0));
    }
    if (!s && shut[n]) for (const o of round(m, n)) if (wet[o] < NEVER) m.front.push(o);
    shut[n] = s;
  }
  for (const f of m.food)
    if (shut[f.n]) {
      const n = free(m, f.x, f.y);
      if (n >= 0) f.n = n;
    }
};
// a knife from a to b. Gives back where it went through a vein
export const cut = (m, ax, ay, bx, by, hold = 1.6) => {
  const { cols, rows, g, x, y, D, ends, sore } = m,
    hit = [],
    lo = Math.max(0, ((Math.min(ay, by) / g) | 0) - 2),
    hi = Math.min(rows - 1, ((Math.max(ay, by) / g) | 0) + 2),
    side = (px, py, qx, qy, rx, ry) => (qx - px) * (ry - py) - (qy - py) * (rx - px);
  for (let e = lo * cols * 4; e < (hi + 1) * cols * 4; e++) {
    const n = e >> 2,
      o = ends[e];
    if (o < 0 || D[e] < 0.004) continue;
    if (
      side(ax, ay, bx, by, x[n], y[n]) * side(ax, ay, bx, by, x[o], y[o]) >= 0 ||
      side(x[n], y[n], x[o], y[o], ax, ay) * side(x[n], y[n], x[o], y[o], bx, by) >= 0
    )
      continue;
    if (D[e] > 0.08) hit.push([(x[n] + x[o]) / 2, (y[n] + y[o]) / 2]);
    D[e] = 0;
    sore[e] = m.t + hold;
  }
  return hit;
};
// somebody walks from one place to the next and the body comes after: every point on the way is alive, and the tubes are wide
export const track = (m, ax, ay, bx, by, kin = 0, wide = 0.9) => {
  const { g, x, y, D, ends } = m,
    steps = Math.max(1, Math.ceil(Math.hypot(bx - ax, by - ay) / (g * 0.5)));
  let last = -1;
  for (let i = 0; i <= steps; i++) {
    const X = ax + ((bx - ax) * i) / steps,
      Y = ay + ((by - ay) * i) / steps,
      n = free(m, X, Y);
    if (n < 0 || n === last) continue;
    if (m.wet[n] >= NEVER) {
      wake(m, n, kin);
      m.front.push(n);
    }
    if (last >= 0) {
      const a = Math.min(n, last),
        b = Math.max(n, last);
      for (let e = a * 4; e < a * 4 + 4; e++) if (ends[e] === b) D[e] = Math.max(D[e], wide);
      if (Math.hypot(x[n] - X, y[n] - Y) < g * 1.2) {
        x[n] += (X - x[n]) * 0.5;
        y[n] += (Y - y[n]) * 0.5;
      }
    }
    last = n;
  }
};
// one vein that is always wanted. at(y): where it crosses; it must not lean by more than one point a row
export const spine = (m, at, y0, y1, wide = 2.2) => {
  const { cols, rows, g, hx, hy, x, y } = m;
  let last = -1;
  for (let j = Math.max(0, Math.ceil(y0 / g)); j <= Math.min(rows - 1, Math.floor(y1 / g)); j++) {
    const X = at(j * g);
    let i = clamp(Math.round(X / g), 1, cols - 2);
    if (last >= 0) i = clamp(i, last - 1, last + 1);
    const n = j * cols + i;
    hx[n] = x[n] = X;
    hy[n] = y[n] = j * g;
    m.pin[n] = 1;
    if (last >= 0) {
      const o = n - cols - i + last,
        e = o * 4 + (i === last ? 1 : i > last ? 2 : 3);
      m.strong[e] = wide;
      m.L[e] = Math.hypot(x[n] - x[o], y[n] - y[o]) / g;
    }
    last = i;
  }
};
// a colony that is there already. whose(x, y): 0, 1, or -1 for nobody
export const wash = (m, y0, y1, whose) => {
  const { rows, cols, g, hx, hy, wet, shut } = m,
    lo = clamp(Math.floor(y0 / g), 0, rows - 1) * cols,
    hi = clamp(Math.ceil(y1 / g), 0, rows - 1) * cols;
  for (let n = lo; n < hi; n++) {
    if (wet[n] < NEVER || shut[n]) continue;
    const k = whose(hx[n], hy[n]);
    if (k >= 0) wake(m, n, k);
  }
};
