/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Where the water is: a few round pools that run together, and how far every place is from the shore.
import * as T from '../kit/three.min.js';
import { clamp, mix, noise, smin, smooth } from '../kit/shape.js';

const D2 = Math.PI / 180;
// how low the bed lies, by the way to the shore
export const deep = (d) =>
  d > 0.05
    ? -0.014
    : d > -0.1
      ? mix(-0.21, -0.014, smooth(-0.1, 0.05, d))
      : -0.21 - 0.6 * (1 - Math.exp((d + 0.1) * 1.35));
const pool = (x, z, a, b) => {
  const k0 = Math.hypot(x / a, z / b),
    k1 = Math.hypot(x / (a * a), z / (b * b));
  return k1 < 1e-6 ? -Math.min(a, b) : (k0 * (k0 - 1)) / k1;
};

export class Bank {
  constructor(w) {
    this.w = w;
  }
  /* box: the place for it on the left, or the whole width of a phone. keep: boxes with words, [x, z, half width, half depth] */
  plan({ tall, box, keep, right }) {
    const [x0, z0, w0, d0] = box,
      B = [];
    this.tall = tall;
    this.keep = keep;
    let k;
    if (tall) {
      const kx = w0 / 5.7,
        kz = d0 / 8.6;
      k = this.k = Math.min(1.15, kx, kz * 1.15);
      for (const [x, z, a, b] of [
        [-0.1, -0.75, 2.3, 1.75],
        [0.75, -2.05, 1.45, 1.05],
        [1.6, 0.35, 2.2, 1.5],
        [-0.45, 1.45, 1.95, 1.25],
        [2.9, 1.0, 1.6, 1.0],
      ])
        B.push([x0 + x * kx, z0 + z * kz, a * kx, b * kz]);
      this.mid = [x0 - 0.1 * kx, z0 - 0.5 * kz];
      this.arm = null;
    } else {
      k = this.k = Math.min(w0 / 5.4, d0 / 5.6, 1.35);
      const top = Math.max(...keep.filter((q) => q[1] < z0).map((q) => q[1] + q[3]), z0 - 2.6 * k),
        low = Math.min(...keep.filter((q) => q[1] > z0).map((q) => q[1] - q[3]), z0 + 2.9 * k),
        half = clamp((low - top) / 2 - 1.18, 0.55, 1.12),
        zc = (low + top) / 2,
        xa = x0 + 2.9 * k,
        xb = right + 1.4;
      B.push(
        [x0 + 0.0 * k, z0 + 0.35 * k, 2.5 * k, 1.85 * k],
        [x0 - 0.15 * k, z0 - 1.25 * k, 1.55 * k, 1.1 * k],
      );
      for (let i = 0; i < 4; i++)
        B.push([
          mix(xa, xb, i / 3),
          zc + half * [0.1, 0.3, -0.22, 0.12][i],
          ((xb - xa) / 3) * 0.8,
          half * [1.12, 0.92, 1.1, 0.92][i],
        ]);
      this.mid = [x0, z0 + 0.3 * k];
      this.arm = [x0 + 2.2 * k, right, zc];
    }
    this.B = B;
    this.measure(right);
  }
  // the way to the shore, for a grid of places
  measure(right) {
    const { B } = this,
      e = 0.9,
      X0 = Math.max(Math.min(...B.map((b) => b[0] - b[2])) - e, -right - 1.6),
      X1 = Math.min(Math.max(...B.map((b) => b[0] + b[2])) + e, right + 1.6),
      Z0 = Math.min(...B.map((b) => b[1] - b[3])) - e,
      Z1 = Math.max(...B.map((b) => b[1] + b[3])) + e,
      c = 0.06,
      nx = Math.ceil((X1 - X0) / c) + 1,
      nz = Math.ceil((Z1 - Z0) / c) + 1,
      G = new Float32Array(nx * nz),
      px = new Uint8Array(nx * nz * 4);
    for (let j = 0, i = 0; j < nz; j++)
      for (let q = 0; q < nx; q++, i++) {
        const x = X0 + q * c,
          z = Z0 + j * c;
        let d = 9;
        for (const b of B) d = smin(d, pool(x - b[0], z - b[1], b[2], b[3]), 0.8);
        d += 0.15 * noise(x * 0.8 + 3, z * 0.8, 5) + 0.055 * noise(x * 2.1, z * 2.1, 9);
        G[i] = d;
        px[i * 4] = clamp(d + 0.5) * 255;
        px[i * 4 + 1] = clamp(-d / 2) * 255;
        px[i * 4 + 3] = 255;
      }
    this.box = [X0, Z0, X1, Z1];
    this.F = { G, nx, nz, c };
    this.zc = (Z0 + Z1) / 2;
    this.half = (Z1 - Z0) / 2;
    this.tell(px, nx, nz, [X0 - c / 2, Z0 - c / 2, 1 / (nx * c), 1 / (nz * c)]);
  }
  // the sand and the water read the same grid
  tell(px, nx, nz, place) {
    const s = this.w.sand.u,
      t = new T.DataTexture(px, nx, nz);
    s.uPT.value?.dispose?.();
    t.minFilter = t.magFilter = T.LinearFilter;
    t.needsUpdate = true;
    s.uPT.value = t;
    s.uPB.value.set(...place);
  }
  floor(x, z) {
    return deep(this.d(x, z));
  }
  // the way to the shore: less than nothing in the water
  d(x, z) {
    const F = this.F,
      [X0, Z0] = this.box,
      u = (x - X0) / F.c,
      v = (z - Z0) / F.c;
    if (u < 0 || v < 0 || u >= F.nx - 1 || v >= F.nz - 1) return 9;
    const i = u | 0,
      j = v | 0,
      a = u - i,
      b = v - j,
      n = j * F.nx + i,
      G = F.G;
    return mix(mix(G[n], G[n + 1], a), mix(G[n + F.nx], G[n + F.nx + 1], a), b);
  }
  slope(x, z) {
    const e = 0.09,
      a = this.d(x + e, z) - this.d(x - e, z),
      b = this.d(x, z + e) - this.d(x, z - e),
      l = Math.hypot(a, b) || 1;
    return Math.abs(a) > 5 || Math.abs(b) > 5 ? [0, 0] : [a / l, b / l];
  }
  // go out from a place in the water until the shore is this far away
  out(x, z, dx, dz, far) {
    for (let i = 0; i < 400 && this.d(x, z) < far; i++) {
      x += dx * 0.03;
      z += dz * 0.03;
    }
    return [x, z];
  }
  rim(a, far) {
    return this.out(this.mid[0], this.mid[1], Math.cos(a * D2), Math.sin(a * D2), far);
  }
  side(f, s, far) {
    const [a, b, z] = this.arm,
      x = mix(a, b, f);
    return this.out(x, z, 0, s, far);
  }
  free(x, z, e) {
    return !this.keep.some((q) => Math.abs(x - q[0]) < q[2] + e && Math.abs(z - q[1]) < q[3] + e);
  }
  // walk once round the shore
  shore() {
    let [x, z] = this.rim(180, 0);
    const P = [],
      x0 = x,
      z0 = z;
    let s = 0;
    for (let i = 0; i < 2400; i++) {
      P.push([x, z, s]);
      let [a, b] = this.slope(x, z);
      if (!a && !b) break;
      x += -b * 0.05;
      z += a * 0.05;
      const d = this.d(x, z);
      if (d > 8) break;
      [a, b] = this.slope(x, z);
      x -= a * d;
      z -= b * d;
      s += 0.05;
      if (i > 40 && Math.hypot(x - x0, z - z0) < 0.06) break;
    }
    if (P.length < 2400 && Math.hypot(x - x0, z - z0) > 0.2) {
      let e = 0;
      [x, z] = [x0, z0];
      for (let i = 0; i < 1600; i++) {
        let [a, b] = this.slope(x, z);
        if (!a && !b) break;
        x += b * 0.05;
        z -= a * 0.05;
        const d = this.d(x, z);
        if (d > 8) break;
        [a, b] = this.slope(x, z);
        x -= a * d;
        z -= b * d;
        e += 0.05;
        P.push([x, z, s + 2 + e]);
      }
    }
    return P;
  }
}
