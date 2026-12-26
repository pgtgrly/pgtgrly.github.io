/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// A coarse grid of moving liquid over the whole picture. It carries the froth (f) and pushes the bubbles. The dew outside (w) lives on it too.
export class Flow {
  constructor(nx, ny) {
    this.nx = nx;
    this.ny = ny;
    const n = (this.n = nx * ny);
    for (const k of ['u', 'v', 'f', 'w', 'p', 'd', 'a', 'b', 'want', 'wet']) this[k] = new Float32Array(n);
    this.pix = new Uint8Array(n * 4);
    this.box = [0, 0, 1, 1];
  }
  place(x0, y0, w, h) {
    this.box = [x0, y0, w, h];
    this.hx = w / (this.nx - 1);
    this.hy = h / (this.ny - 1);
  }
  read(A, i, j) {
    const { nx, ny } = this;
    i = i < 0 ? 0 : i > nx - 1.001 ? nx - 1.001 : i;
    j = j < 0 ? 0 : j > ny - 1.001 ? ny - 1.001 : j;
    const a = i | 0,
      b = j | 0,
      s = i - a,
      t = j - b,
      k = b * nx + a;
    return (A[k] * (1 - s) + A[k + 1] * s) * (1 - t) + (A[k + nx] * (1 - s) + A[k + nx + 1] * s) * t;
  }
  at(x, y) {
    const [x0, y0] = this.box,
      i = (x - x0) / this.hx,
      j = (y - y0) / this.hy;
    return [this.read(this.u, i, j), this.read(this.v, i, j)];
  }
  froth(x, y) {
    return this.read(this.f, (x - this.box[0]) / this.hx, (y - this.box[1]) / this.hy);
  }
  splat(x, y, r, fn) {
    const [x0, y0] = this.box,
      { nx, ny, hx, hy } = this,
      a = Math.max(0, Math.floor((x - r - x0) / hx)),
      b = Math.min(nx - 1, Math.ceil((x + r - x0) / hx)),
      c = Math.max(0, Math.floor((y - r - y0) / hy)),
      d = Math.min(ny - 1, Math.ceil((y + r - y0) / hy));
    for (let j = c; j <= d; j++)
      for (let i = a; i <= b; i++) {
        const e = Math.hypot(x0 + i * hx - x, y0 + j * hy - y) / r;
        if (e < 1) fn(j * nx + i, (1 - e * e) ** 2);
      }
  }
  // sx, sy: how far the camera moved since the last step. heavy(k, y): what pulls at the froth
  step(dt, sx, sy, level, lazy, fade = 0.34) {
    const { nx, ny, n, hx, hy, u, v, f, a, b, p, d, want, w, wet } = this,
      y0 = this.box[1];
    const damp = Math.exp(-dt * lazy);
    for (let j = 0, k = 0; j < ny; j++)
      for (let i = 0; i < nx; i++, k++) {
        const bi = i + (sx - u[k] * dt) / hx,
          bj = j + (sy - v[k] * dt) / hy;
        a[k] = this.read(u, bi, bj) * damp;
        b[k] = this.read(v, bi, bj) * damp;
        d[k] = this.read(f, bi, bj);
      }
    for (let j = 0, k = 0; j < ny; j++) {
      const y = y0 + j * hy;
      for (let i = 0; i < nx; i++, k++) {
        let q = d[k],
          t = want[k];
        q += (t - q) * Math.min(1, dt * (t > q ? 2.4 : y > level + 0.05 ? fade : 0.9));
        f[k] = q;
        if (y > level + 0.02 && q > 0.12) b[k] -= 1.7 * dt * Math.min(1, q * 1.6);
        w[k] += (wet[k] - w[k]) * Math.min(1, dt * (wet[k] > w[k] ? 0.11 : 0.7));
      }
    }
    // keep it from squeezing: the push that undoes any crowding
    const g = 1 / hx,
      h = 1 / hy;
    for (let j = 1; j < ny - 1; j++)
      for (let i = 1; i < nx - 1; i++) {
        const k = j * nx + i;
        u[k] = (a[k + 1] - a[k - 1]) * 0.5 * g + (b[k + nx] - b[k - nx]) * 0.5 * h;
      }
    const A = g * g,
      B = h * h,
      C = 1 / (2 * A + 2 * B);
    for (let k = 0; k < n; k++) p[k] *= 0.8;
    for (let r = 0; r < 9; r++)
      for (let j = 1; j < ny - 1; j++)
        for (let i = 1; i < nx - 1; i++) {
          const k = j * nx + i;
          p[k] += 1.5 * (((p[k + 1] + p[k - 1]) * A + (p[k + nx] + p[k - nx]) * B - u[k]) * C - p[k]);
        }
    for (let j = 0, k = 0; j < ny; j++)
      for (let i = 0; i < nx; i++, k++) {
        if (i > 0 && i < nx - 1 && j > 0 && j < ny - 1) {
          u[k] = a[k] - (p[k + 1] - p[k - 1]) * 0.5 * g;
          v[k] = b[k] - (p[k + nx] - p[k - nx]) * 0.5 * h;
        } else {
          u[k] = i === 0 || i === nx - 1 ? 0 : a[k];
          v[k] = b[k];
        }
      }
  }
  bytes() {
    const { f, w, pix, n } = this;
    for (let k = 0, i = 0; k < n; k++, i += 4) {
      pix[i] = Math.max(0, Math.min(255, f[k] * 255));
      pix[i + 1] = Math.max(0, Math.min(255, w[k] * 255));
      pix[i + 3] = 255;
    }
    return pix;
  }
}
