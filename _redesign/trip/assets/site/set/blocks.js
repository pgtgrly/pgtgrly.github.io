/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// What the furniture is cut from: blocks with worn edges, cut finely enough to bend.
import { clamp } from '../kit/shape.js';
import { geo } from '../kit/geo.js';

const steps = (len, r, max) => {
  const n = Math.max(1, Math.round((len - 2 * r) / max)),
    a = [0];
  for (let i = 0; i <= n; i++) a.push(r + ((len - 2 * r) * i) / n);
  a.push(len);
  return a.map((v) => v - len / 2);
};
// a block with worn edges and enough cuts to bend; uv is in metres, v along the longest side
export function brick(w, h, d, r = 0.008, max = 0.16) {
  const P = [],
    N = [],
    U = [],
    I = [],
    S = [steps(w, r, max), steps(h, r, max), steps(d, r, max)],
    H = [w / 2 - r, h / 2 - r, d / 2 - r],
    long = w >= h && w >= d ? 0 : h >= d ? 1 : 2;
  for (let ax = 0; ax < 3; ax++)
    for (const sg of [-1, 1]) {
      const a = (ax + 1) % 3,
        b = (ax + 2) % 3,
        A = S[a],
        B = S[b],
        o = P.length / 3,
        half = [w, h, d][ax] / 2;
      for (const vb of B)
        for (const va of A) {
          const p = [0, 0, 0];
          p[ax] = sg * half;
          p[a] = va;
          p[b] = vb;
          const q = p.map((v, i) => clamp(v, -H[i], H[i])),
            n = p.map((v, i) => v - q[i]),
            l = Math.hypot(...n) || 1;
          P.push(...q.map((v, i) => v + (n[i] / l) * r));
          N.push(...n.map((v) => v / l));
          const v = long === ax ? vb : p[long],
            u = p[[0, 1, 2].find((i) => i !== long && i !== ax) ?? a];
          U.push(u, v);
        }
      const na = A.length,
        nb = B.length;
      for (let j = 0; j < nb - 1; j++)
        for (let i = 0; i < na - 1; i++) {
          const s = o + j * na + i;
          sg > 0
            ? I.push(s, s + 1, s + na, s + 1, s + na + 1, s + na)
            : I.push(s, s + na, s + 1, s + 1, s + na, s + na + 1);
        }
    }
  return geo(P, N, I, U);
}
export const between = (x0, x1, y0, y1, z0, z1, r, max) =>
  brick(x1 - x0, y1 - y0, z1 - z0, r, max).translate((x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2);
export const flat = (g, n) => {
  const a = g.attributes.normal;
  for (let i = 0; i < a.count; i++) a.setXYZ(i, ...n);
  return g;
};
