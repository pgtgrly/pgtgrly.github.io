/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Stop 5: a funnel of bent wire, and the bench under it.
import { mix, TAU } from '../kit/shape.js';
import { V, at, box, join, pipe, ring } from '../kit/geo.js';
import { WALL } from '../run/lay.js';

export function funnel(w, { put, solid, rod, walnut, brass, steel }) {
  const { M } = w;
  const { x, y, z, R0, R1, prof } = M.funnel,
    rings = [],
    ribs = [];
  for (let i = 0; i <= 12; i++) {
    const q = mix(R0 + 0.25, R1, Math.pow(i / 12, 0.7));
    rings.push(at(ring(q, i ? 0.045 : 0.13, 80, 7), x, y + prof(q) - 0.06, z, Math.PI / 2));
  }
  for (let i = 0; i < 28; i++) {
    const a = (i / 28) * TAU,
      p = [];
    for (let j = 0; j <= 14; j++) {
      const q = mix(R0 + 0.25, R1, Math.pow(j / 14, 0.7));
      p.push(V(x + Math.cos(a) * q, y + prof(q) - 0.1, z + Math.sin(a) * q));
    }
    ribs.push(pipe(p, 0.035, 5, 18));
  }
  put(join(rings), brass);
  put(join(ribs), steel);
  const by = (w.bench = M.narrow ? M.C[5][1] - 24.5 : M.low - 4.4);
  put(at(box(64, 1, 9, 0.12), 0, by, WALL + 4.4), walnut);
  solid(0, by, WALL + 4.4, 64, 1, 9);
  for (const s of [-1, 1])
    rod(
      [x + s * (R0 + 0.2), y + prof(R0) - 0.1, z],
      [x + s * (R0 + 0.2), y + prof(R0) - 0.1, WALL],
      0.14,
      brass,
    );
}
