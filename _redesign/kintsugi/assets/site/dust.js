/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// A few slips of leaf torn from the edge of a book. The same tiny chip
// shapes are used in the pigment pot. Keep each scattering in one buffer.
import { clay } from './clay.js';
import { random, sin, cos, TAU } from './paintbox.js';

export function dust(d, n, area, seed = 493) {
  const r = random(seed);
  const data = clay();
  for (let i = 0; i < n; i++) {
    const [x, y, z, w, h] = area(r, i);
    const a = r() * TAU,
      s = sin(a),
      c = cos(a);
    const normal = [(r() - 0.5) * 2, (r() - 0.5) * 2, 0.5 + r()];
    const turn = r() * 0.46 - 0.23;
    data.grid(1, 1, (u, v) => {
      const xx = (u - 0.5 + turn * v) * w,
        yy = (v - 0.5) * h;
      return [[x + c * xx - s * yy, y + s * xx + c * yy, z], [...normal], [u, v]];
    });
  }
  return d.mesh(data);
}
export function spill(d) {
  return dust(d, 420, (r) => {
    const a = r() * TAU;
    const radius = 0.65 + r() ** 2 * 0.91;
    const j = r() ** 5;
    return [cos(a) * radius, sin(a) * radius, -0.286 + r() * 0.1, 0.002 + j * 0.032, 0.003 + j * 0.019];
  });
}
export function powder(d) {
  return dust(
    d,
    643,
    (r) => {
      const angle = r() * TAU,
        radius = 0.776 * Math.sqrt(r());
      const x = cos(angle) * radius,
        y = sin(angle) * radius;
      return [x, y, -0.112 * (x * x + y * y) + 0.012 * r(), 0.004 + 0.06 * r(), 0.011 + 0.024 * r()];
    },
    818,
  );
}
