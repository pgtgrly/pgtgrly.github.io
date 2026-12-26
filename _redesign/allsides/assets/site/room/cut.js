/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Cuts the picture into facets with long straight lines, the way a sheet of paper is cut: every cut goes right across the piece it divides.
import { rng } from './gl.js';
const area = (P) => {
    let a = 0;
    for (let i = 0; i < P.length; i++) {
      const [x, y] = P[i],
        [u, v] = P[(i + 1) % P.length];
      a += x * v - u * y;
    }
    return Math.abs(a) / 2;
  },
  centre = (P) => {
    let x = 0,
      y = 0,
      s = 0;
    for (let i = 0; i < P.length; i++) {
      const [a, b] = P[i],
        [c, d] = P[(i + 1) % P.length],
        k = a * d - c * b;
      x += (a + c) * k;
      y += (b + d) * k;
      s += k;
    }
    return [x / (3 * s), y / (3 * s)];
  };
const split = (P, [cx, cy], a) => {
  const nx = -Math.sin(a),
    ny = Math.cos(a),
    side = P.map(([x, y]) => (x - cx) * nx + (y - cy) * ny),
    A = [],
    B = [];
  for (let i = 0; i < P.length; i++) {
    const j = (i + 1) % P.length,
      p = P[i],
      q = P[j],
      s = side[i],
      t = side[j];
    (s >= 0 ? A : B).push(p);
    if (s * t < 0) {
      const k = s / (s - t),
        m = [p[0] + (q[0] - p[0]) * k, p[1] + (q[1] - p[1]) * k];
      A.push(m);
      B.push(m);
    }
  }
  return [A, B];
};
const thin = (P) => {
  const a = area(P);
  let per = 0;
  for (let i = 0; i < P.length; i++)
    per += Math.hypot(P[i][0] - P[(i + 1) % P.length][0], P[i][1] - P[(i + 1) % P.length][1]);
  return a / (per * per);
};
// W, H the window; n how many; weigh(x, y) asks for smaller pieces where it is high
export function cut(W, H, n, seed, weigh) {
  const r = rng(seed),
    m = 14,
    ANG = [0.3, -0.42, 1.22, 1.83, 0.95, -1.02, 0.02, 1.56];
  let L = [
    [
      [-m, -m],
      [W + m, -m],
      [W + m, H + m],
      [-m, H + m],
    ],
  ];
  const val = (P) => {
    const [x, y] = centre(P);
    return area(P) * weigh(x / W, y / H);
  };
  let V = L.map(val);
  while (L.length < n) {
    let b = 0;
    for (let i = 1; i < L.length; i++) if (V[i] > V[b]) b = i;
    const P = L[b],
      c = centre(P);
    let best = null,
      top = -1;
    for (let k = 0; k < 7; k++) {
      const a = ANG[(r() * ANG.length) | 0] + (r() - 0.5) * 0.22,
        s = Math.sqrt(area(P)) * 0.16,
        [A, B] = split(P, [c[0] + (r() - 0.5) * s, c[1] + (r() - 0.5) * s], a);
      if (A.length < 3 || B.length < 3) continue;
      const q = Math.min(thin(A), thin(B)) * (0.8 + 0.4 * r());
      if (q > top) {
        top = q;
        best = [A, B];
      }
    }
    if (!best) {
      V[b] = 0;
      continue;
    }
    L.splice(b, 1, ...best);
    V.splice(b, 1, val(best[0]), val(best[1]));
  }
  return L.map((P, i) => {
    const c = centre(P);
    return {
      P,
      c,
      r: Math.max(...P.map((p) => Math.hypot(p[0] - c[0], p[1] - c[1]))),
      h: r(),
      a: r(),
      b: r(),
      g: r() * 6.283,
      i,
    };
  });
}
