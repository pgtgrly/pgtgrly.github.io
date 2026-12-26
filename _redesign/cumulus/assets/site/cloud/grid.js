/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Puffs become a block of numbers: how far every place is from the edge of the cloud, below zero inside.
export const REACH = 0.32; // units: nothing further away than this is measured

/**
 * puffs: flat [x, y, z, r, …]. box: { min, size } in units. n: numbers along each side.
 * blend: how softly two puffs run into each other. wrap: the block repeats in x and z.
 * Small puffs sit on big ones, so only what is close to them needs to hear of them (`near`: how close, in their own size).
 */
export function distances(puffs, box, n, { blend = 0.018, wrap = false, reach = REACH, near = 0 } = {}) {
  const [nx, ny, nz] = n;
  const out = new Float32Array(nx * ny * nz).fill(reach);
  const cell = box.size.map((s, i) => s / n[i]);
  for (let p = 0; p < puffs.length; p += 4) {
    const r = puffs[p + 3];
    const heard = near ? Math.min(reach, 0.05 + r * near) : reach;
    const c = [0, 1, 2].map((i) => (puffs[p + i] - box.min[i]) / cell[i] - 0.5);
    const lo = c.map((v, i) => Math.ceil(v - (r + heard) / cell[i]));
    const hi = c.map((v, i) => Math.floor(v + (r + heard) / cell[i]));
    const far = (r + heard) ** 2;
    const y0 = Math.max(0, lo[1]);
    const y1 = Math.min(ny - 1, hi[1]);
    const [x0, x1] = wrap ? [lo[0], hi[0]] : [Math.max(0, lo[0]), Math.min(nx - 1, hi[0])];
    const [z0, z1] = wrap ? [lo[2], hi[2]] : [Math.max(0, lo[2]), Math.min(nz - 1, hi[2])];
    for (let z = z0; z <= z1; z++) {
      const dz = (z - c[2]) * cell[2];
      const layer = (((z % nz) + nz) % nz) * nx * ny;
      for (let y = y0; y <= y1; y++) {
        const dy = (y - c[1]) * cell[1];
        const yz = dy * dy + dz * dz;
        if (yz > far) continue;
        const row = layer + y * nx;
        const half = Math.sqrt(far - yz) / cell[0];
        const a = Math.max(x0, Math.ceil(c[0] - half));
        const b = Math.min(x1, Math.floor(c[0] + half));
        for (let x = a; x <= b; x++) {
          const dx = (x - c[0]) * cell[0];
          const at = row + (wrap ? ((x % nx) + nx) % nx : x);
          const d = Math.sqrt(dx * dx + yz) - r;
          const was = out[at];
          if (d >= was + blend) continue;
          const h = blend - Math.abs(d - was);
          out[at] = Math.min(d, was) - (h > 0 ? (h * h) / (4 * blend) : 0);
        }
      }
    }
  }
  return out;
}

/** A word may only grow where it has room: the block is cut back, softly, wherever `room(x, y)` is above zero. */
export function carve(d, box, n, room, soft = 0.03) {
  const [nx, ny, nz] = n;
  for (let y = 0; y < ny; y++)
    for (let x = 0; x < nx; x++) {
      const e = room(
        box.min[0] + ((x + 0.5) * box.size[0]) / nx,
        box.min[1] + ((y + 0.5) * box.size[1]) / ny,
      );
      if (e < -0.2) continue;
      for (let z = 0, at = y * nx + x; z < nz; z++, at += nx * ny) {
        const h = soft - Math.abs(d[at] - e);
        d[at] = Math.max(d[at], e) + (h > 0 ? (h * h) / (4 * soft) : 0);
      }
    }
}

/** Which side of the cloud a place is on: 1 down the wind (to the right), 0 into it. */
export function lee(d, n, cells = 5, cell = 0.02) {
  const [nx] = n;
  const out = new Float32Array(d.length);
  for (let i = 0; i < d.length; i++) {
    const x = i % nx;
    const l = d[i - Math.min(cells, x)];
    const r = d[i + Math.min(cells, nx - 1 - x)];
    out[i] = Math.max(0, Math.min(1, 0.5 + (r - l) / (cells * 2.6 * cell)));
  }
  return out;
}
