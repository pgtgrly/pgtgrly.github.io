/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The last picture in the morning: who eats where.
import { live } from '../live.js';
import { phone, lamps } from '../stage.js';
import { part } from '../line/place.js';

export function supper() {
  const f = live.home,
    s = (live.supper = { x: f.x, z: f.z, rx: f.w / 2, rz: (f.w * live.H) / live.W / 2, words: f.words });
  // the squirrel's place: by a line, low on the right, in sight
  const S = f.words,
    G = phone() ? 1.15 : 1.5,
    tx = s.rx * 0.74,
    tz = s.z + s.rz * (phone() ? 0.66 : 0.62),
    name = part('name').D,
    clear = (x, z) =>
      name.every((d) => Math.hypot(d[0] - x, d[1] - z) > 0.075) &&
      Math.abs(x) < s.rx * 0.96 &&
      Math.abs(z - s.z) < s.rz * 0.95 &&
      !(Math.abs(x) < S.w + 0.04 && z > S.a - 0.06 && z < S.b + 0.04) &&
      lamps.every((l) => Math.hypot(l.x - x, l.z - z) > l.r + 0.07),
    shade = (x, z) =>
      [0.1, 0.2, 0.3, 0.4, 0.5].some((t) =>
        name.some((d) => Math.hypot(d[0] - x + 0.71 * t, d[1] - z - 0.7 * t) < 0.09),
      ); /* nor may its long shadow fall on the name */
  let best = 1e9;
  for (const p of live.plan.parts)
    if (p.id !== 'name')
      for (let i = 4; i < p.geo.n - 4; i += 5)
        for (const o of [-1, 1]) {
          const dx = p.m[i * 2 + 2] - p.m[i * 2 - 2],
            dz = p.m[i * 2 + 3] - p.m[i * 2 - 1],
            l = Math.hypot(dx, dz) || 1,
            nx = (dz / l) * o,
            nz = (-dx / l) * o,
            x = p.m[i * 2] + nx * 0.1 * G,
            z = p.m[i * 2 + 1] + nz * 0.1 * G,
            d = Math.hypot(x - tx, z - tz);
          if (
            d < best &&
            [0, 0.09, 0.19].every((v) => clear(x + nx * v * G, z + nz * v * G)) &&
            !shade(x, z)
          ) {
            best = d;
            s.seat = [x, z, Math.atan2(-nx, -nz)];
          }
        }
  s.seat ||= [tx, tz, -2.1];
}
