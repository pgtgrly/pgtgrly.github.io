/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Round things, built point by point: a skin over any formula, tubes, eggs, and several welded into one.
import { TAU } from './kit/shape.js';
import { SOLID } from './solid.js';
import { cross, norm } from './see.js';

export const gridOf = (nu, nv, f, parts = 1) => {
  const A = Array.from({ length: parts }, () => []),
    I = [];
  for (let j = 0; j <= nv; j++)
    for (let i = 0; i <= nu; i++) f(i / nu, j / nv).forEach((v, k) => A[k].push(...v));
  for (let j = 0; j < nv; j++)
    for (let i = 0; i < nu; i++) {
      const a = j * (nu + 1) + i,
        b = a + 1,
        c = a + nu + 1,
        d = c + 1;
      I.push(a, b, c, b, d, c);
    }
  return [
    A.map((a) => new Float32Array(a)),
    I.length > 65000 || A[0].length / 4 > 65000 ? new Uint32Array(I) : new Uint16Array(I),
  ];
};
// a tube through points: [x, y, z, radius]; the surface keeps its own length and height
export function tube(pts, nu, mat, { amp = 1, moss = 0, flare = null, tag = 0 } = {}) {
  const n = pts.length,
    P = [],
    N = [],
    X = [],
    I = [];
  let a0 = [0, 0, 1];
  for (let j = 0; j < n; j++) {
    const p = pts[j],
      q = pts[Math.min(j + 1, n - 1)],
      o = pts[Math.max(j - 1, 0)],
      T = norm([q[0] - o[0], q[1] - o[1], q[2] - o[2]]);
    const A = norm(cross(a0, T)),
      B = cross(T, A);
    a0 = norm(cross(T, A).map((v, i) => v));
    for (let i = 0; i <= nu; i++) {
      const a = (i / nu) * TAU,
        c = Math.cos(a),
        s = Math.sin(a),
        r = p[3] * (flare ? flare(a, p[1]) : 1),
        d = [0, 1, 2].map((k) => A[k] * c + B[k] * s);
      P.push(p[0] + d[0] * r, p[1] + d[1] * r, p[2] + d[2] * r, (i / nu) * TAU * pts[0][3]);
      N.push(...d, p[1]);
      X.push(mat, amp, moss, tag);
    }
  }
  for (let j = 0; j < n - 1; j++)
    for (let i = 0; i < nu; i++) {
      const a = j * (nu + 1) + i;
      I.push(a, a + 1, a + nu + 1, a + 1, a + nu + 2, a + nu + 1);
    }
  return [[P, N, X], I];
}
export function weld(list) {
  const A = [[], [], []],
    I = [];
  let o = 0;
  for (const [p, i] of list) {
    for (let k = 0; k < 3; k++) for (const v of p[k]) A[k].push(v);
    for (const v of i) I.push(v + o);
    o += p[0].length / 4;
  }
  return [A.map((a) => new Float32Array(a)), new Uint32Array(I)];
}
export const egg = (c, r, col, { rot = 0, lean = 0, mat = SOLID.paint, nu = 20, nv = 14, cut = null } = {}) =>
  gridOf(
    nu,
    nv,
    (u, w) => {
      const a = u * TAU,
        b = (w - 0.5) * Math.PI,
        d = [Math.cos(a) * Math.cos(b), Math.sin(b), Math.sin(a) * Math.cos(b)];
      let p = d.map((v, i) => v * r[i]),
        n = norm(d.map((v, i) => v / r[i]));
      for (const q of [p, n]) {
        const [x, y, z] = q,
          X = x * Math.cos(lean) - y * Math.sin(lean),
          Y = x * Math.sin(lean) + y * Math.cos(lean);
        q[0] = X * Math.cos(rot) + z * Math.sin(rot);
        q[2] = z * Math.cos(rot) - X * Math.sin(rot);
        q[1] = Y;
      }
      if (cut) col = cut(d);
      return [
        [p[0] + c[0], p[1] + c[1], p[2] + c[2], u * 2],
        [...n, w],
        [mat, ...col],
      ];
    },
    3,
  );
