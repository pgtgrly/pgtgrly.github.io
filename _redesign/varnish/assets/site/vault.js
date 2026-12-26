/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Two helpers for stone: a tint, and a pointed arch.
import * as T from './kit/three.min.js';

export const tint = (g, f) => {
  const p = g.attributes.position,
    C = new Float32Array(p.count * 3),
    M = new Float32Array(p.count * 3);
  for (let i = 0; i < p.count; i++) {
    const c = f(p.getX(i), p.getY(i), p.getZ(i));
    C.set(c.slice(0, 3), i * 3);
    M[i * 3] = c[3] ?? 0.85;
    M[i * 3 + 1] = c[4] ?? 0;
    M[i * 3 + 2] = c[5] ?? 0;
  }
  g.setAttribute('color', new T.BufferAttribute(C, 3));
  g.setAttribute('aM', new T.BufferAttribute(M, 3));
  return g;
};
export const arch = (x0, x1, y, rise, n = 10) => {
  const P = [],
    m = (x0 + x1) / 2,
    w = (x1 - x0) / 2;
  for (let i = 0; i <= n; i++) {
    const t = i / n,
      a = t * Math.PI * 0.5;
    P.push([x0 + w * (1 - Math.cos(a)) * 1.0, y + rise * Math.sin(a) * (1 - 0.08 * t)]);
  }
  for (let i = n - 1; i >= 0; i--) {
    const [px, py] = P[i];
    P.push([2 * m - px, py]);
  }
  return P;
}; // two curves that meet in a point
