/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// One marigold. The fine one has frilled petals.
import * as T from '../kit/three.min.js';
import { join, paint } from '../kit/geo.js';
import { rng, TAU } from '../kit/shape.js';

export const bloom = (fine) => {
  const L = [],
    r = rng(5);
  for (const [n, R, y, s] of [
    [9, 0.95, -0.1, 0.5],
    [9, 0.8, 0.25, 0.46],
    [7, 0.55, 0.55, 0.42],
    [5, 0.28, 0.78, 0.34],
  ])
    for (let i = 0; i < n; i++) {
      const a = (i / n) * TAU + r(),
        q = new T.SphereGeometry(s, fine ? 6 : 5, fine ? 3 : 2);
      if (fine) {
        const p = q.attributes.position;
        for (let k = 0; k < p.count; k++) p.setY(k, p.getY(k) + 0.1 * Math.sin((p.getZ(k) / s) * 5));
      }
      q.scale(1.15, fine ? 0.34 : 0.5, 0.8);
      q.rotateZ(0.5);
      q.translate(R, y, 0);
      q.rotateY(a);
      L.push(q);
    }
  L.push(new T.SphereGeometry(0.8, 8, 5));
  const g = paint(join(L), '#ffffff', 0.75),
    p = g.attributes.position,
    tint = g.attributes.color;
  for (let k = 0; k < p.count; k++) {
    const d = Math.min(1, Math.hypot(p.getX(k), p.getY(k), p.getZ(k)) / 1.35),
      v = 0.3 + 0.85 * d ** 2.4;
    tint.setXYZ(k, v, v * (0.55 + 0.45 * d), v * d);
  }
  g.computeVertexNormals();
  return g;
};
