/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Putting one more copy somewhere, hanging up a lamp, a bar from one place to another.
import { row } from './city.js';

export function hands({ g, r, lamps }) {
  const put = (mesh, x, y, z, sx, sy, sz, stuff, { yaw = 0, id = r(), tone = 0.3, glow = 0 } = {}) => {
      const c = g.list[mesh].copies;
      c.push(...row(x, y, z, sx, sy, sz, yaw, [stuff, id, tone, glow]));
    },
    lamp = (x, y, z, size, c, phase = r()) => lamps.push(x, y, z, size, ...c, phase),
    WARM = [1, 0.56, 0.2],
    BULB = [1, 0.72, 0.38],
    COLD = [0.75, 0.87, 1],
    RED = [1, 0.06, 0.03];
  // a bar from one place to another
  const bar = (a, b, w, h, stuff, o = {}, mesh = 'box') => {
    const d = b.map((v, i) => v - a[i]),
      L = Math.hypot(...d),
      f = d.map((v) => v / L),
      q = Math.hypot(f[0], f[2]),
      R = q > 1e-4 ? [f[2] / q, 0, -f[0] / q] : [1, 0, 0],
      U = [f[1] * R[2] - f[2] * R[1], f[2] * R[0] - f[0] * R[2], f[0] * R[1] - f[1] * R[0]];
    g.list[mesh].copies.push(
      R[0] * w,
      f[0] * L,
      U[0] * h,
      a[0],
      R[1] * w,
      f[1] * L,
      U[1] * h,
      a[1],
      R[2] * w,
      f[2] * L,
      U[2] * h,
      a[2],
      stuff,
      o.id ?? r(),
      o.tone ?? 0.3,
      o.glow ?? 0,
    );
  };
  return { put, lamp, WARM, BULB, COLD, RED, bar };
}
