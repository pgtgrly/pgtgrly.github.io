/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Painting on shapes: colours worked out point by point, the way an old picture shades.
import * as T from './kit/three.min.js';
import { mix } from './kit/shape.js';

export const colours = (g, f) => {
  const p = g.attributes.position,
    n = g.attributes.normal,
    C = new Float32Array(p.count * 3),
    M = new Float32Array(p.count * 3);
  for (let i = 0; i < p.count; i++) {
    const c = f(p.getX(i), p.getY(i), p.getZ(i), n.getX(i), n.getY(i), n.getZ(i));
    C.set(c.slice(0, 3), i * 3);
    M[i * 3] = c[3] ?? 0.7;
    M[i * 3 + 1] = c[4] ?? 0;
    M[i * 3 + 2] = c[5] ?? 0;
  }
  g.setAttribute('color', new T.BufferAttribute(C, 3));
  g.setAttribute('aM', new T.BufferAttribute(M, 3));
  return g;
};
export const lin = (h) => {
    const c = new T.Color(h);
    return [c.r, c.g, c.b];
  },
  lerp = (a, b, t) => a.map((v, i) => mix(v, b[i], t));
