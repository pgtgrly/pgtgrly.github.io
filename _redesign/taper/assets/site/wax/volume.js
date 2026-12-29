/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// A box full of numbers: how far every point is from the wax. Runs are balls laid one after the other.
const REACH = 0.034; // so far round a run its numbers are needed
export const CLEAR = 9; // "nothing near"

export const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));

// A cast is made synchronously in one worker (or on the page when
// workers aren't available). Only the original candle needs to keep
// its distances. The temporary drip field and the surface being cut
// can use the same two grids, sized for the largest cast seen so far.
let surface = new Float32Array(0);
let drips = new Float32Array(0);

export class Volume {
  constructor([x0, y0, z0, x1, y1, z1], cell, fixed = false) {
    Object.assign(this, { cell, min: [x0, y0, z0] });
    this.nx = Math.ceil((x1 - x0) / cell) + 1;
    this.ny = Math.ceil((y1 - y0) / cell) + 1;
    this.nz = Math.ceil((z1 - z0) / cell) + 1;
    this.length = this.nx * this.ny * this.nz;
    this.fixed = fixed;
  }
  get base() {
    return (this.original ??= new Float32Array(this.length));
  }
  get g() {
    if (this.fixed) return this.base;
    if (surface.length < this.length) surface = new Float32Array(this.length);
    return surface;
  }
  get run() {
    if (drips.length < this.length) drips = new Float32Array(this.length);
    return drips;
  }
  each(list, f) {
    const { nx, ny, nz, cell, min } = this;
    for (let k = 0, n = 0; k < nz; k++)
      for (let j = 0; j < ny; j++)
        for (let i = 0; i < nx; i++, n++)
          list[n] = f(min[0] + i * cell, min[1] + j * cell, min[2] + k * cell, n);
  }
  // between the points
  read(list, x, y, z) {
    const { nx, ny, nz, cell, min } = this;
    x = clamp((x - min[0]) / cell, 0, nx - 1.001);
    y = clamp((y - min[1]) / cell, 0, ny - 1.001);
    z = clamp((z - min[2]) / cell, 0, nz - 1.001);
    const [i, j, k] = [x | 0, y | 0, z | 0];
    const [u, v, w] = [x - i, y - j, z - k];
    const c = i + j * nx + k * nx * ny;
    const d = c + nx * ny;
    const p =
      (list[c] * (1 - u) + list[c + 1] * u) * (1 - v) + (list[c + nx] * (1 - u) + list[c + nx + 1] * u) * v;
    const q =
      (list[d] * (1 - u) + list[d + 1] * u) * (1 - v) + (list[d + nx] * (1 - u) + list[d + nx + 1] * u) * v;
    return p * (1 - w) + q * w;
  }
  // a ball added to the runs
  ball(x, y, z, r) {
    const { nx, ny, nz, cell, min, run } = this;
    const reach = r + REACH;
    const a = (v, o, n) => clamp(Math.ceil((v - reach - min[o]) / cell), 0, n);
    const b = (v, o, n) => clamp(Math.floor((v + reach - min[o]) / cell), -1, n - 1);
    const [i0, i1, j0, j1, k0, k1] = [
      a(x, 0, nx),
      b(x, 0, nx),
      a(y, 1, ny),
      b(y, 1, ny),
      a(z, 2, nz),
      b(z, 2, nz),
    ];
    for (let k = k0; k <= k1; k++)
      for (let j = j0; j <= j1; j++)
        for (let i = i0; i <= i1; i++) {
          const n = i + (j + k * ny) * nx;
          const d = Math.hypot(min[0] + i * cell - x, min[1] + j * cell - y, min[2] + k * cell - z) - r;
          if (d < run[n]) run[n] = d;
        }
  }
}
