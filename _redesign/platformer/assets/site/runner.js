/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// What the runner is up to: where he is on his route, the hop from here to there, the way into the next part.
import { L, Z, hero, G } from './stage.js';
const { abs, max, hypot } = Math;

/* the runner */
export const A = {
    i: 0,
    t: 0,
    hop: null,
    mode: 'auto',
    last: -99,
    air: 0,
    jumpAt: -9,
    groundAt: -9,
    vx: 0,
    vy: 0,
    on: null,
    drop: 0,
    safe: [0, 0],
    ladder: null,
    rope: null,
    run: null,
    held: 0,
  },
  keys = { left: 0, right: 0, up: 0, down: 0 };
G.A = A;
for (const r of L.ropes) r.w = 0;
export const near = () => {
  const z = Z[A.i],
    r = z.route;
  let best = 1e9,
    bt = 0;
  for (let t = z.marks.loop; t < z.marks.end; t += 0.12) {
    const p = r.at(t);
    if (p.air || p.climb || p.swing != null) continue;
    const d = hypot(p.x - hero.x, p.y - hero.y);
    if (d < best) {
      best = d;
      bt = t;
    }
  }
  return bt;
};
export const hop = (x, y, then, to) => {
  const h = max(0.6, 1.2 - abs(y - hero.y) * 0.1),
    y0 = hero.y,
    top = max(y0, y) + h,
    a = Math.sqrt(92 * (top - y0)),
    t1 = a / 46,
    t2 = Math.sqrt((2 * (top - y)) / 46);
  A.hop = {
    x0: hero.x,
    y0,
    x,
    y,
    a,
    D: max(t1 + t2, abs(x - hero.x) / 16),
    t: 0,
    k1: t1 / (t1 + t2),
    T: t1 + t2,
    then,
    to,
  };
};
G.hop = hop;
export const enter = (i, t) => {
  A.i = i;
  A.t = t;
  Z[i].enter?.(G);
};
