/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Marbles that have come off the rails: they fall, knock into each other, roll along the wires and bounce off the signs.
import { rng } from '../kit/shape.js';
export class Loose {
  constructor(n, wires, boxes, { wall, front, r }) {
    this.n = n;
    this.r = r;
    this.wall = wall;
    this.front = front;
    this.boxes = boxes;
    this.p = new Float32Array(n * 3);
    this.v = new Float32Array(n * 3);
    this.w = new Float32Array(n * 3);
    this.q = new Float32Array(n * 4);
    this.on = new Uint8Array(n);
    this.age = new Float32Array(n);
    this.next = 0;
    this.pull = -26;
    this.hit = null;
    this.rand = rng(3);
    const g = (this.grid = new Map());
    wires.forEach((p) => {
      const k = this.key(Math.floor(p[0]), Math.floor(p[1]), Math.floor(p[2]));
      let a = g.get(k);
      if (!a) g.set(k, (a = []));
      a.push(p[0], p[1], p[2]);
    });
    for (const [k, a] of g) g.set(k, Float32Array.from(a));
    for (let i = 0; i < n; i++) this.q[i * 4 + 3] = 1;
  }
  key(x, y, z) {
    return x + 128 + (y + 512) * 256 + (z + 32) * 262144;
  }
  add(x, y, z, vx = 0, vy = 0, vz = 0) {
    const i = this.next;
    this.next = (i + 1) % this.n;
    this.p.set([x, y, z], i * 3);
    this.v.set([vx, vy, vz], i * 3);
    this.on[i] = 1;
    this.age[i] = 0;
    return i;
  }
  step(dt, w) {
    if (!dt) return;
    const { p, v, n, on, r, boxes, grid } = this,
      sub = 4,
      h = dt / sub,
      near = r + 0.09,
      floor = w.A.y - 60;
    let live = 0;
    for (let i = 0; i < n; i++) live += on[i];
    if (!live) return;
    const cell = new Map();
    for (let s = 0; s < sub; s++) {
      for (let i = 0; i < n; i++) {
        if (!on[i]) continue;
        const a = i * 3;
        v[a + 1] += this.pull * h;
        v[a] *= 1 - 0.08 * h;
        v[a + 2] *= 1 - 0.5 * h;
        for (let j = 0; j < 3; j++) p[a + j] += v[a + j] * h;
        const push = (nx, ny, nz, d, b) => {
          p[a] += nx * d;
          p[a + 1] += ny * d;
          p[a + 2] += nz * d;
          const u = v[a] * nx + v[a + 1] * ny + v[a + 2] * nz;
          if (u < 0) {
            const k = -(1 + b) * u;
            v[a] += nx * k;
            v[a + 1] += ny * k;
            v[a + 2] += nz * k;
            if (u < -5 && this.hit && s === 0) this.hit(p[a], p[a + 1], -u);
          }
        };
        if (p[a + 2] < this.wall + r) push(0, 0, 1, this.wall + r - p[a + 2], 0.3);
        if (p[a + 2] > this.front - r) push(0, 0, -1, p[a + 2] - this.front + r, 0.3);
        for (const b of boxes) {
          if (
            b.length < 6 ||
            p[a + 1] < b[1] - r ||
            p[a + 1] > b[4] + r ||
            p[a] < b[0] - r ||
            p[a] > b[3] + r
          )
            continue;
          const cx = Math.min(b[3], Math.max(b[0], p[a])),
            cy = Math.min(b[4], Math.max(b[1], p[a + 1])),
            cz = Math.min(b[5], Math.max(b[2], p[a + 2])),
            dx = p[a] - cx,
            dy = p[a + 1] - cy,
            dz = p[a + 2] - cz,
            d = Math.hypot(dx, dy, dz);
          if (d < r && d > 1e-5) push(dx / d, dy / d, dz / d, r - d, 0.35);
        }
        const X = Math.floor(p[a]),
          Y = Math.floor(p[a + 1]),
          Z = Math.floor(p[a + 2]);
        let bx = 0,
          by = 0,
          bz = 0,
          bd = near;
        for (let x = X - 1; x <= X + 1; x++)
          for (let y = Y - 1; y <= Y + 1; y++)
            for (let z = Z - 1; z <= Z + 1; z++) {
              const g = grid.get(this.key(x, y, z));
              if (!g) continue;
              for (let q = 0; q < g.length; q += 3) {
                const dx = p[a] - g[q],
                  dy = p[a + 1] - g[q + 1],
                  dz = p[a + 2] - g[q + 2],
                  d = dx * dx + dy * dy + dz * dz;
                if (d < bd * bd) {
                  bd = Math.sqrt(d);
                  bx = dx;
                  by = dy;
                  bz = dz;
                }
              }
            }
        if (bd < near && bd > 1e-4) push(bx / bd, by / bd, bz / bd, near - bd, 0.3);
      }
      cell.clear();
      for (let i = 0; i < n; i++) {
        if (!on[i]) continue;
        const k = this.key(Math.floor(p[i * 3]), Math.floor(p[i * 3 + 1]), 0);
        const c = cell.get(k);
        if (c) c.push(i);
        else cell.set(k, [i]);
      }
      for (let i = 0; i < n; i++) {
        if (!on[i]) continue;
        const a = i * 3,
          X = Math.floor(p[a]),
          Y = Math.floor(p[a + 1]);
        for (let x = X - 1; x <= X + 1; x++)
          for (let y = Y - 1; y <= Y + 1; y++) {
            const c = cell.get(this.key(x, y, 0));
            if (c)
              for (const j of c) {
                if (j <= i) continue;
                const b = j * 3,
                  dx = p[b] - p[a],
                  dy = p[b + 1] - p[a + 1],
                  dz = p[b + 2] - p[a + 2],
                  d = Math.hypot(dx, dy, dz);
                if (d < 2 * r && d > 1e-5) {
                  const nx = dx / d,
                    ny = dy / d,
                    nz = dz / d,
                    o = (2 * r - d) / 2;
                  p[a] -= nx * o;
                  p[a + 1] -= ny * o;
                  p[a + 2] -= nz * o;
                  p[b] += nx * o;
                  p[b + 1] += ny * o;
                  p[b + 2] += nz * o;
                  const u = (v[b] - v[a]) * nx + (v[b + 1] - v[a + 1]) * ny + (v[b + 2] - v[a + 2]) * nz;
                  if (u < 0) {
                    const k = -0.85 * u;
                    v[a] -= nx * k;
                    v[a + 1] -= ny * k;
                    v[a + 2] -= nz * k;
                    v[b] += nx * k;
                    v[b + 1] += ny * k;
                    v[b + 2] += nz * k;
                    if (u < -4 && this.hit) this.hit(p[a], p[a + 1], -u);
                  }
                }
              }
          }
      }
    }
    for (let i = 0; i < n; i++) {
      if (!on[i]) continue;
      const a = i * 3;
      this.age[i] += dt;
      if (p[a + 1] < floor || p[a + 1] > w.A.y + 70 || this.age[i] > 60 || !isFinite(p[a])) {
        on[i] = 0;
        continue;
      }
      const wx = -v[a + 1] * 0 + v[a + 2] / r,
        wy = (-v[a] / r) * 0.7,
        wz = -v[a] / r,
        L = (Math.hypot(wx, wy, wz) * dt) / 2 || 1e-6,
        s = ((Math.sin(L) / L) * dt) / 2,
        x = wx * s,
        y = wy * s,
        z = wz * s,
        c = Math.cos(L),
        Q = this.q,
        k = i * 4,
        A = Q[k],
        B = Q[k + 1],
        C = Q[k + 2],
        D = Q[k + 3];
      Q[k] = c * A + x * D + y * C - z * B;
      Q[k + 1] = c * B - x * C + y * D + z * A;
      Q[k + 2] = c * C + x * B - y * A + z * D;
      Q[k + 3] = c * D - x * A - y * B - z * C;
    }
  }
  draw(mesh, at) {
    const m = mesh.instanceMatrix.array,
      { p, q, on, r } = this;
    for (let i = 0; i < this.n; i++) {
      const o = (at + i) * 16;
      if (!on[i]) {
        m.fill(0, o, o + 16);
        m[o] = m[o + 5] = m[o + 10] = 1e-4;
        m[o + 13] = 9e3;
        m[o + 15] = 1;
        continue;
      }
      const x = q[i * 4],
        y = q[i * 4 + 1],
        z = q[i * 4 + 2],
        w = q[i * 4 + 3];
      m[o] = (1 - 2 * (y * y + z * z)) * r;
      m[o + 1] = 2 * (x * y + w * z) * r;
      m[o + 2] = 2 * (x * z - w * y) * r;
      m[o + 3] = 0;
      m[o + 4] = 2 * (x * y - w * z) * r;
      m[o + 5] = (1 - 2 * (x * x + z * z)) * r;
      m[o + 6] = 2 * (y * z + w * x) * r;
      m[o + 7] = 0;
      m[o + 8] = 2 * (x * z + w * y) * r;
      m[o + 9] = 2 * (y * z - w * x) * r;
      m[o + 10] = (1 - 2 * (x * x + y * y)) * r;
      m[o + 11] = 0;
      m[o + 12] = p[i * 3];
      m[o + 13] = p[i * 3 + 1];
      m[o + 14] = p[i * 3 + 2];
      m[o + 15] = 1;
    }
  }
}
