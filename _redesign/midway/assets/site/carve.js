/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The carver. A figure is told as clay: eggs, limbs that get thinner, boxes with round edges, all smoothed into one another.
// `carve` finds the skin of it on a grid and gives back points and triangles. A horse takes about 40 ms.
const { abs, hypot, max, min, sqrt } = Math;

const BLOCK = 6; // cells: a block that is far from the skin is passed over in one step

// how far from the skin, for shapes. All of them take x, y, z
export const egg = (c, r) => {
  const k = min(...r);
  return (x, y, z) => {
    const a = (x - c[0]) / r[0],
      b = (y - c[1]) / r[1],
      d = (z - c[2]) / r[2],
      l = sqrt(a * a + b * b + d * d);
    if (l < 1e-6) return -k;
    const e = a / r[0],
      f = b / r[1],
      g = d / r[2];
    return (l * (l - 1)) / (sqrt(e * e + f * f + g * g) || 1);
  };
};
// a limb from a to b, as thick as r at a and s at b. flat: narrower along x
export const limb = (a, b, r, s = r, flat = 1) => {
  const e = b.map((v, i) => v - a[i]),
    l = e[0] * e[0] + e[1] * e[1] + e[2] * e[2] || 1;
  return (x, y, z) => {
    const p = x - a[0],
      q = y - a[1],
      w = z - a[2],
      t = max(0, min(1, (p * e[0] + q * e[1] + w * e[2]) / l));
    return hypot((p - e[0] * t) / flat, q - e[1] * t, w - e[2] * t) * min(1, flat) - (r + (s - r) * t);
  };
};
export const block = (c, h, r) => (x, y, z) => {
  const a = abs(x - c[0]) - h[0] + r,
    b = abs(y - c[1]) - h[1] + r,
    d = abs(z - c[2]) - h[2] + r;
  return hypot(max(a, 0), max(b, 0), max(d, 0)) + min(max(a, b, d), 0) - r;
};
// one skin over all of them. k: how far they run into each other
export const melt =
  (k, ...all) =>
  (x, y, z) => {
    let d = all[0](x, y, z);
    for (let i = 1; i < all.length; i++) {
      const e = all[i](x, y, z),
        h = max(k - abs(d - e), 0) / k;
      d = min(d, e) - h * h * k * 0.25;
    }
    return d;
  };
export const less = (a, b, k) => (x, y, z) => {
  const d = a(x, y, z),
    e = -b(x, y, z),
    h = max(k - abs(d - e), 0) / k;
  return max(d, e) + h * h * k * 0.25;
};
export const both = (a) => (x, y, z) => a(abs(x), y, z); // the same on the other side
export const only = (a, b) => (x, y, z) => max(a(x, y, z), b(x, y, z));

// low and high corner, and how large a cell is
export function carve(d, low, high, cell) {
  const n = low.map((v, i) => Math.ceil((high[i] - v) / cell) + 1),
    [nx, ny, nz] = n,
    all = new Float32Array(nx * ny * nz).fill(1e3);
  const reach = BLOCK * cell * 0.87 * 1.35;
  for (let k = 0; k < nz; k += BLOCK)
    for (let j = 0; j < ny; j += BLOCK)
      for (let i = 0; i < nx; i += BLOCK) {
        const m = d(low[0] + (i + BLOCK / 2) * cell, low[1] + (j + BLOCK / 2) * cell, low[2] + (k + BLOCK / 2) * cell); // prettier-ignore
        const in1 = abs(m) < reach,
          ke = min(nz, k + BLOCK),
          je = min(ny, j + BLOCK),
          ie = min(nx, i + BLOCK);
        for (let c = k; c < ke; c++)
          for (let b = j; b < je; b++) {
            let at = i + nx * (b + ny * c);
            for (let a = i; a < ie; a++, at++)
              all[at] = in1 ? d(low[0] + a * cell, low[1] + b * cell, low[2] + c * cell) : m;
          }
      }
  // one point in every cell that the skin goes through, in the middle of where it crosses the edges
  const where = new Int32Array(nx * ny * nz).fill(-1),
    points = [],
    faces = [];
  const step = [1, nx, nx * ny],
    corner = [0, 1, nx, nx + 1, step[2], step[2] + 1, step[2] + nx, step[2] + nx + 1];
  const edges = [[0, 1], [2, 3], [4, 5], [6, 7], [0, 2], [1, 3], [4, 6], [5, 7], [0, 4], [1, 5], [2, 6], [3, 7]]; // prettier-ignore
  const h = cell * 0.4;
  for (let k = 0; k < nz - 1; k++)
    for (let j = 0; j < ny - 1; j++)
      for (let i = 0; i < nx - 1; i++) {
        const at = i + nx * j + step[2] * k;
        let mask = 0;
        for (let c = 0; c < 8; c++) if (all[at + corner[c]] < 0) mask |= 1 << c;
        if (!mask || mask === 255) continue;
        let x = 0,
          y = 0,
          z = 0,
          many = 0;
        for (const [a, b] of edges) {
          if (((mask >> a) & 1) === ((mask >> b) & 1)) continue;
          const p = all[at + corner[a]],
            t = p / (p - all[at + corner[b]]);
          x += (a & 1) + ((b & 1) - (a & 1)) * t;
          y += ((a >> 1) & 1) + (((b >> 1) & 1) - ((a >> 1) & 1)) * t;
          z += (a >> 2) + ((b >> 2) - (a >> 2)) * t;
          many++;
        }
        const px = low[0] + (i + x / many) * cell,
          py = low[1] + (j + y / many) * cell,
          pz = low[2] + (k + z / many) * cell;
        const gx = d(px + h, py, pz) - d(px - h, py, pz),
          gy = d(px, py + h, pz) - d(px, py - h, pz),
          gz = d(px, py, pz + h) - d(px, py, pz - h),
          l = hypot(gx, gy, gz) || 1;
        where[at] = points.length / 6;
        points.push(px, py, pz, gx / l, gy / l, gz / l);
      }
  for (let k = 1; k < nz - 1; k++)
    for (let j = 1; j < ny - 1; j++)
      for (let i = 1; i < nx - 1; i++) {
        const at = i + nx * j + step[2] * k,
          in1 = all[at] < 0;
        for (let e = 0; e < 3; e++) {
          if (all[at + step[e]] < 0 === in1) continue;
          const u = step[(e + 1) % 3],
            v = step[(e + 2) % 3],
            q = [where[at - u - v], where[at - v], where[at - u], where[at]];
          if (min(...q) < 0) continue;
          if (in1) faces.push(q[0], q[1], q[2], q[2], q[1], q[3]);
          else faces.push(q[0], q[2], q[1], q[2], q[3], q[1]);
        }
      }
  return { points, faces };
}
