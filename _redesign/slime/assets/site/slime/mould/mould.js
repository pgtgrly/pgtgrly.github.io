/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// How it decides where to go. A front spreads from what is already alive; then every tube grows or withers, and the slack is taken up.
import { clamp } from '../../kit/shape.js';
import { NEVER, NEAR, incoming, nearest } from './grid.js';
import { spread } from './front.js';
import { flow } from './flow.js';
import { eat } from './food.js';

// the veins that are always wanted
const keep = (m, lo, hi, dt) => {
  const { strong, sore, ends, wet, kin, D, Q, t } = m;
  for (let e = lo * 4; e < hi * 4; e++) {
    if (!strong[e] || sore[e] > t) continue;
    const n = e >> 2,
      o = ends[e];
    if (wet[n] >= NEVER || wet[o] >= NEVER || kin[n] !== kin[o]) continue;
    D[e] += (strong[e] - D[e]) * Math.min(1, dt * 1.6);
    Q[e] = 1;
  }
};
// slack is taken up, so the ways straighten
const pull = (m, lo, hi, dt) => {
  const { cols, N, g, hx, hy, x, y, wet, D, ends, held, shut } = m,
    c = Math.min(0.5, dt * 3),
    most = g * 1.15;
  held.set(m.pin);
  for (const f of m.food) if (f.n >= 0) held[f.n] = 1;
  for (let n = Math.max(lo, cols); n < Math.min(hi, N - cols); n++) {
    if (wet[n] >= NEVER || held[n]) continue;
    let sx = 0,
      sy = 0,
      sw = 0;
    const lean = (e, o) => {
      if (o < 0 || D[e] <= 0.03) return;
      sx += x[o] * D[e];
      sy += y[o] * D[e];
      sw += D[e];
    };
    for (let k = 0; k < NEAR.length; k++) lean(n * 4 + k, ends[n * 4 + k]);
    incoming(m, n, lean);
    if (sw < 0.05) continue;
    const ox = x[n] + (sx / sw - x[n]) * c - hx[n],
      oy = y[n] + (sy / sw - y[n]) * c - hy[n],
      q = Math.min(1, most / (Math.hypot(ox, oy) || 1)),
      X = hx[n] + ox * q,
      Y = hy[n] + oy * q;
    if (shut[nearest(m, X, Y)]) continue;
    x[n] = X;
    y[n] = Y;
  }
};
// one beat. y0 and y1: the part of the plate that is being looked at. speed: how many points the front crosses in a second
export const beat = (m, dt, y0, y1, speed = 13) => {
  m.t += dt;
  const lo = clamp(Math.floor(y0 / m.g), 0, m.rows - 1) * m.cols,
    hi = (clamp(Math.ceil(y1 / m.g), 0, m.rows - 1) + 1) * m.cols;
  spread(m, dt, lo, hi, speed);
  eat(m);
  flow(m, lo, hi, dt);
  m.turn++;
  keep(m, lo, hi, dt);
  pull(m, lo, hi, dt);
};
