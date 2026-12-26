/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The string between two places: a line that makes a loop round one dot after another on its way.
import { TAU } from './knot.js';
import { clamp } from '../page.js';

// a string of loops, each round a dot, from one place to another by way of a few others
export function string(a, via, b, { r = 0.55, gap = 1.26, side = -1, lead = 1.1 } = {}) {
  const Q = [a.at, ...via, b.at],
    n = Q.length,
    T = Q.map((q, i) => {
      if (i === 0 || i === n - 1) {
        const d = (i ? b : a).dir;
        return [d[0] * lead, d[1] * lead];
      }
      const a1 = Math.hypot(Q[i][0] - Q[i - 1][0], Q[i][1] - Q[i - 1][1]),
        b1 = Math.hypot(Q[i + 1][0] - Q[i][0], Q[i + 1][1] - Q[i][1]),
        t = [0, 1].map(
          (k) => (((Q[i][k] - Q[i - 1][k]) / a1) * b1 + ((Q[i + 1][k] - Q[i][k]) / b1) * a1) / (a1 + b1),
        );
      return t;
    }),
    B = [];
  for (let i = 0; i < n - 1; i++)
    for (let j = 0; j < 60; j++) {
      const sp = Math.hypot(Q[i + 1][0] - Q[i][0], Q[i + 1][1] - Q[i][1]),
        t = j / 60,
        t2 = t * t,
        t3 = t2 * t,
        f = [2 * t3 - 3 * t2 + 1, t3 - 2 * t2 + t, 3 * t2 - 2 * t3, t3 - t2];
      B.push(
        [0, 1].map(
          (k) => f[0] * Q[i][k] + f[1] * sp * T[i][k] + f[2] * Q[i + 1][k] + f[3] * sp * T[i + 1][k],
        ),
      );
    }
  B.push(b.at.slice());
  const L = [0];
  for (let i = 1; i < B.length; i++)
    L.push(L[i - 1] + Math.hypot(B[i][0] - B[i - 1][0], B[i][1] - B[i - 1][1]));
  const len = L.at(-1);
  let k = 0;
  const base = (s) => {
    s = clamp(s, 0, len);
    while (k > 0 && L[k] > s) k--;
    while (k < B.length - 2 && L[k + 1] < s) k++;
    const t = (s - L[k]) / (L[k + 1] - L[k] || 1),
      p = B[k],
      q = B[k + 1],
      l = Math.hypot(q[0] - p[0], q[1] - p[1]) || 1,
      o = B[Math.min(B.length - 1, k + 2)],
      l2 = Math.hypot(o[0] - q[0], o[1] - q[1]) || 1;
    let tx = ((q[0] - p[0]) / l) * (1 - t) + (k < B.length - 2 ? (o[0] - q[0]) / l2 : (q[0] - p[0]) / l) * t,
      tz = ((q[1] - p[1]) / l) * (1 - t) + (k < B.length - 2 ? (o[1] - q[1]) / l2 : (q[1] - p[1]) / l) * t;
    const m = Math.hypot(tx, tz) || 1;
    return [p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t, tx / m, tz / m];
  };
  const N = Math.max(1, Math.round((len - 0.5) / gap)),
    w = len / N,
    steps = N * 44,
    P = [],
    dots = [],
    loops = [];
  const grow = (s) => {
    const e = clamp(Math.min(s, len - s) / (w * 0.55), 0, 1);
    return r * e * e * (3 - 2 * e);
  };
  const at = (s) => {
    const [x, z, tx, tz] = base(s),
      f = (s / w) * TAU,
      A = grow(s),
      nx = tz * side,
      nz = -tx * side;
    return [
      x + tx * A * Math.sin(f) + nx * A * (1 - Math.cos(f)),
      z + tz * A * Math.sin(f) + nz * A * (1 - Math.cos(f)),
    ];
  };
  for (let i = 0; i <= steps; i++) P.push(at((i / steps) * len));
  P[0] = a.at.slice();
  P[steps] = b.at.slice();
  // the closed part of every loop, found where the string really crosses itself
  const cut = (a, b, c, d) => {
    const x = b[0] - a[0],
      y = b[1] - a[1],
      u = d[0] - c[0],
      v = d[1] - c[1],
      k = x * v - y * u;
    if (Math.abs(k) < 1e-12) return null;
    const s = ((c[0] - a[0]) * v - (c[1] - a[1]) * u) / k,
      t = ((c[0] - a[0]) * y - (c[1] - a[1]) * x) / k;
    return s >= 0 && s <= 1 && t >= 0 && t <= 1 ? [a[0] + x * s, a[1] + y * s] : null;
  };
  for (let i = 0; i < N; i++) {
    const q = P.slice(i * 44, i * 44 + 45);
    let hit = null,
      a = 0,
      b = 0;
    for (a = 2; a < 21 && !hit; a++)
      for (b = 43; b > 23 && !hit; b--) hit = cut(q[a], q[a + 1], q[b - 1], q[b]);
    const poly = hit ? [hit, ...q.slice(a, b)] : [],
      m = q[22],
      o = hit || [(q[0][0] + q[44][0]) / 2, (q[0][1] + q[44][1]) / 2];
    loops.push({ poly, s: (i + 1) / N });
    dots.push([m[0] * 0.56 + o[0] * 0.44, m[1] * 0.56 + o[1] * 0.44]);
  }
  // no step longer than a grain's throw
  const fine = [P[0]];
  for (let i = 1; i < P.length; i++) {
    const p = P[i - 1],
      q = P[i],
      k = Math.ceil(Math.hypot(q[0] - p[0], q[1] - p[1]) / 0.14);
    for (let j = 1; j < k; j++) fine.push([p[0] + ((q[0] - p[0]) * j) / k, p[1] + ((q[1] - p[1]) * j) / k]);
    fine.push(q);
  }
  return { pts: fine, dots, loops, len, base };
}
