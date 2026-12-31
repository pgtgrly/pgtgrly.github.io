/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Bodies, sculpted: round limbs that grow into each other, as a skin of triangles. Each limb is a rod that gets thinner, from one
// place to another, and may be wider than it is deep. The skin is found on a grid, and only near a limb is anything worked out.
//
//   const horse = sculpt([rod([0, 1, 0], 0.3, [0, 1, 1], 0.2, { wide: 1.1, joint: 3 }), …], { cell: 0.04, soft: 0.1 });
//   horse.near([x, y, z])   the two limbs that a place on the skin belongs to, and how much to the second
import { stitch, smin } from './kit/shape.js';

export const rod = (a, ra, b, rb, more = {}) => ({ a, b, ra, rb, wide: 1, joint: 0, ...more });
// anything else with a distance of its own: `far(x, y, z)`, and the box it lies in
export const form = (far, low, top, more = {}) => ({ far, low, top, joint: 0, ...more });

function reach(p) {
  if (p.far) return p;
  const { a, b, ra, rb, wide } = p,
    d = b.map((v, i) => v - a[i]),
    dd = d[0] * d[0] + d[1] * d[1] + d[2] * d[2] || 1e-9;
  const far = (x, y, z) => {
    const mx = a[0] + d[0] * 0.5;
    x = mx + (x - mx) / wide;
    let t = ((x - a[0]) * d[0] + (y - a[1]) * d[1] + (z - a[2]) * d[2]) / dd;
    t = t < 0 ? 0 : t > 1 ? 1 : t;
    const u = x - a[0] - d[0] * t,
      v = y - a[1] - d[1] * t,
      w = z - a[2] - d[2] * t;
    return Math.sqrt(u * u + v * v + w * w) - ra - (rb - ra) * t;
  };
  const r = Math.max(ra, rb);
  return {
    ...p,
    far,
    low: a.map((v, i) => Math.min(v, b[i]) - r * (i ? 1 : wide)),
    top: a.map((v, i) => Math.max(v, b[i]) + r * (i ? 1 : wide)),
  };
}

export function* sculpt(parts, { cell, soft = 0.08 }) {
  const all = parts.map(reach),
    edge = cell * 2.5;
  const low = [0, 1, 2].map((i) => Math.min(...all.map((p) => p.low[i])) - edge),
    top = [0, 1, 2].map((i) => Math.max(...all.map((p) => p.top[i])) + edge);
  const [nx, ny, nz] = low.map((v, i) => Math.ceil((top[i] - v) / cell) + 1),
    grid = new Float32Array(nx * ny * nz).fill(1);
  const span = (p, i, n) => [
    Math.max(0, Math.floor((p.low[i] - soft - edge - low[i]) / cell)),
    Math.min(n - 1, Math.ceil((p.top[i] + soft + edge - low[i]) / cell)),
  ];
  for (const p of all) {
    const [x0, x1] = span(p, 0, nx),
      [y0, y1] = span(p, 1, ny),
      [z0, z1] = span(p, 2, nz),
      k = p.soft ?? soft;
    for (let z = z0; z <= z1; z++) {
      for (let y = y0; y <= y1; y++)
        for (let x = x0, n = x0 + nx * (y + ny * z); x <= x1; x++, n++) {
          const d = p.far(low[0] + x * cell, low[1] + y * cell, low[2] + z * cell),
            was = grid[n];
          if (d < was + k) grid[n] = was >= 1 ? d : smin(was, d, k);
        }
    }
    yield;
  }
  const whole = (x, y, z) => {
    let d = 1;
    for (const p of all) {
      const k = p.soft ?? soft;
      if (x < p.low[0] - k || x > p.top[0] + k || y < p.low[1] - k || y > p.top[1] + k || z < p.low[2] - k || z > p.top[2] + k) continue; // prettier-ignore
      const e = p.far(x, y, z);
      if (e < d + k) d = d >= 1 ? e : smin(d, e, k);
    }
    return d;
  };
  const skin = stitch(grid, nx, ny, nz, low, cell, whole, cell * 0.5);
  skin.near = ([x, y, z]) => {
    let a = 9,
      b = 9,
      first = all[0],
      second = all[0];
    for (const p of all) {
      const d = p.far(x, y, z);
      if (d < a) {
        if (p.joint !== first.joint) [b, second] = [a, first];
        [a, first] = [d, p];
      } else if (d < b && p.joint !== first.joint) [b, second] = [d, p];
    }
    const k = Math.max(0, 1 - (b - a) / (soft * 1.3 + 0.02));
    return { joint: first.joint, other: second.joint, share: k * 0.5, part: first };
  };
  return skin;
}
