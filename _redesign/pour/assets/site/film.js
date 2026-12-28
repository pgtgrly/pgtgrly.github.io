/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The coat of liquid. Lubrication flow, worked out on the front of whatever stands there: a thick part runs faster than a thin one
// (speed goes with the square of the depth), so fronts pile up into a fat rim, break into fingers, and leave a thin coat behind.
// It creeps along the underside of an edge to the lowest point and leaves from there as a drip.
import { clamp, noise, rng } from './kit/shape.js';
const TH = 0.021,
  DRY = 0.03; // how deep "1" is in the world, and how thin still counts as wet
export { TH, DRY };
export class Film {
  constructor({ x0, y0, w, h, cell }, seed = 1) {
    const W = (this.W = Math.ceil(w / cell) + 2),
      H = (this.H = Math.ceil(h / cell) + 2);
    Object.assign(this, {
      x0: x0 - cell / 2,
      y0: y0 + cell / 2,
      cell,
      seed,
      age: 0,
      sites: [],
      cells: new Int32Array(0),
      wetN: 0,
      up: 1,
    });
    const n = W * H;
    this.h = new Float32Array(n);
    this.d = new Float32Array(n);
    this.out = new Float32Array(n);
    this.mask = new Uint8Array(n);
    this.gx = new Float32Array(n);
    this.gy = new Float32Array(n);
    this.z = new Float32Array(n).fill(-9);
    this.kind = new Uint8Array(n);
    this.th = new Float32Array(n);
    this.next = new Int32Array(n).fill(-1);
    this.tmp = new Float32Array(n);
    this.site = new Int16Array(n).fill(-1);
  }
  i(x) {
    return Math.round((x - this.x0) / this.cell);
  }
  j(y) {
    return Math.round((this.y0 - y) / this.cell);
  }
  X(i) {
    return this.x0 + i * this.cell;
  }
  Y(j) {
    return this.y0 - j * this.cell;
  }
  // px: normal x, normal y, depth z (or less than -8 for nothing), kind; rows from the top
  ground(px) {
    // A new relief keeps the same grid. Empty the last one's channels.
    if (this.cells.length) {
      this.age = this.wetN = this.flat = 0;
      this.z.fill(-9);
      for (const field of [this.kind, this.h, this.d, this.out, this.tmp, this.gx, this.gy, this.th])
        field.fill(0);
    }
    const { W, H, mask, gx, gy, z, kind, th } = this,
      list = [],
      s = this.seed * 7.3;
    for (let j = 0, c = 0; j < H; j++)
      for (let i = 0; i < W; i++, c++) {
        const o = c * 4,
          Z = px[o + 2];
        if (Z < -8 || !i || !j || i === W - 1 || j === H - 1) {
          mask[c] = 0;
          continue;
        }
        mask[c] = 1;
        z[c] = Z;
        kind[c] = Math.round(px[o + 3]);
        const nx = px[o],
          ny = px[o + 1];
        gx[c] = clamp(ny * nx, -0.6, 0.6);
        gy[c] = Math.max(0.2, 1 - ny * ny);
        th[c] = 0.42 + 0.34 * noise(i * 0.085, j * 0.022, s) + 0.16 * noise(i * 0.21, j * 0.06, s + 9);
        list.push(c);
      }
    this.cells = Int32Array.from(list);
    this.edges();
    this.skirt();
  }
  // lower edges: which way each bit of edge runs downhill, and where it lets go
  edges() {
    const { W, H, mask, next, site } = this,
      r = rng(this.seed * 31 + 5),
      seen = new Uint8Array(W * H),
      S = (this.sites = []);
    next.fill(-1);
    site.fill(-1);
    const low = (c) => mask[c] && !mask[c + W];
    for (const c0 of this.cells) {
      if (!low(c0) || seen[c0]) continue;
      const run = [];
      for (const dir of [-1, 1]) {
        let c = c0;
        const part = [];
        for (;;) {
          let n = -1;
          for (const k of [0, 1, -1, 2, -2, 3, -3]) {
            const q = c + dir + k * W;
            if (q > 0 && q < W * H && low(q) && !seen[q]) {
              n = q;
              break;
            }
          }
          if (n < 0) break;
          seen[n] = 1;
          part.push(n);
          c = n;
        }
        if (dir < 0) run.push(...part.reverse(), c0);
        else run.push(...part);
      }
      seen[c0] = 1;
      const N = run.length,
        J = run.map((c) => (c / W) | 0);
      if (N < 3) continue;
      const flat = J.map((j, k) => {
        let m = 0;
        for (let q = Math.max(0, k - 9); q <= Math.min(N - 1, k + 9); q++) m = Math.max(m, J[q]);
        return m - j <= 2;
      });
      const picks = [];
      for (const k of run
        .map((_, k) => k)
        .filter((k) => flat[k])
        .sort(
          (a, b) =>
            J[b] - J[a] || Math.abs(noise(a * 0.3, 1, this.seed)) - Math.abs(noise(b * 0.3, 1, this.seed)),
        )) {
        const gap = 15 + r() * 14;
        if (picks.every((p) => Math.abs(p - k) > gap)) picks.push(k);
      }
      picks.sort((a, b) => a - b);
      if (!picks.length) picks.push(J.indexOf(Math.max(...J)));
      const ids = new Map();
      for (const k of picks) {
        const c = run[k],
          near = [];
        for (let q = -6; q <= 6; q++)
          if (run[k + q] !== undefined && Math.abs(J[k + q] - J[k]) < 5)
            near.push([run[k + q], 1 - Math.abs(q) / 7.5]);
        const i = c % W,
          j = J[k];
        let l = -1;
        for (let q = j + 3; q < H - 1; q++)
          if (mask[c + (q - j) * W]) {
            l = c + (q - j) * W;
            break;
          }
        ids.set(k, S.length);
        site[c] = S.length;
        S.push({
          c,
          x: this.X(i),
          y: this.Y(j) - this.cell * 0.5,
          z: this.z[c],
          vol: 0,
          near,
          land: l,
          kind: this.kind[c],
        });
      }
      for (let k = 0; k < N; k++) {
        if (ids.has(k)) continue;
        let near = picks[0];
        for (const p of picks) if (Math.abs(p - k) < Math.abs(near - k)) near = p;
        let dir = Math.sign(near - k);
        if (!flat[k]) {
          let a = k,
            b = k;
          while (a > 0 && J[a - 1] >= J[a]) a--;
          while (b < N - 1 && J[b + 1] >= J[b]) b++;
          dir = J[a] > J[b] ? -1 : J[b] > J[a] ? 1 : dir;
        }
        next[run[k]] = run[clamp(k + dir, 0, N - 1)];
      }
    }
  }
  // where it would let go if down were up: the high points
  tops() {
    if (this.high) return this.high;
    const { W, H, mask } = this,
      L = [],
      out = (this.high = []);
    for (const c of this.cells) if (!mask[c - W]) L.push(c);
    L.sort((a, b) => a - b);
    for (const c of L) {
      const i = c % W,
        j = (c / W) | 0;
      if (out.some((s) => Math.hypot(s.i - i, s.j - j) < 13)) continue;
      const near = [];
      for (let k = -6; k <= 6; k++)
        for (let q = -3; q <= 5; q++) {
          const e = c + k + q * W;
          if (e > W && e < W * H && mask[e] && !mask[e - W]) near.push([e, 1 - Math.abs(k) / 7.5]);
        }
      out.push({ i, j, c, x: this.X(i), y: this.Y(j) + this.cell * 0.5, z: this.z[c], vol: 0, near });
    }
    return out;
  }
  // the picture of the coat runs on past the edge of the thing, so rounded edges and undersides are coated too
  skirt() {
    const { W, H, mask } = this,
      from = new Int32Array(W * H).fill(-1);
    let q = [];
    for (const c of this.cells) from[c] = c;
    for (const c of this.cells) if (!mask[c - 1] || !mask[c + 1] || !mask[c - W] || !mask[c + W]) q.push(c);
    const A = [],
      B = [];
    for (let s = 0; s < 10; s++) {
      const n = [];
      for (const c of q)
        for (const k of [-1, 1, -W, W]) {
          const e = c + k;
          if (e < 0 || e >= W * H || from[e] >= 0) continue;
          from[e] = from[c];
          A.push(e);
          B.push(from[c]);
          n.push(e);
        }
      q = n;
    }
    this.sk = [Int32Array.from(A), Int32Array.from(B)];
  }
  add(x, y, vol, R = 5) {
    // pour some on: vol in world units
    const { W, H, mask, h } = this,
      I = this.i(x),
      J0 = this.j(y);
    let J = J0;
    const c0 = () => J * W + I;
    if (I < 1 || I > W - 2) return 0;
    J = clamp(J, 1, H - 2);
    if (!mask[c0()]) {
      let f = 0;
      for (let k = 1; k < 14 && !f; k++) {
        if (J + k < H - 1 && mask[(J + k) * W + I]) {
          J += k;
          f = 1;
        }
      }
      if (!f) return 0;
    }
    let n = 0;
    for (let j = -2; j <= R; j++)
      for (let i = -R; i <= R; i++) {
        const c = (J + j) * W + I + i;
        if (i * i + j * j <= R * R && c > 0 && c < h.length && mask[c]) n++;
      }
    if (!n) return 0;
    const a = vol / (TH * this.cell * this.cell * n);
    for (let j = -2; j <= R; j++)
      for (let i = -R; i <= R; i++) {
        const c = (J + j) * W + I + i;
        if (i * i + j * j <= R * R && c > 0 && c < h.length && mask[c]) h[c] = Math.min(3.2, h[c] + a);
      }
    return 1;
  }
  step(dt, o) {
    this.half(dt / 2, o);
    this.half(dt / 2, o);
  }
  half(dt, { speed = 44, ease = 1 } = {}) {
    const { W, h, d, mask, gx, gy, th, cells, next, sites, cell } = this,
      up = this.up,
      DN = up > 0 ? W : -W,
      V = speed * dt,
      L = Math.min(0.2, 14 * dt),
      N = cells.length,
      unit = TH * cell * cell;
    this.age += dt;
    const soft = ease * Math.exp(-this.age / 9);
    let wet = 0;
    for (let n = 0; n < N; n++) {
      const c = cells[n],
        a = h[c];
      const r = c + 1,
        b = c + DN;
      if (a > 0.002) {
        wet++;
        const m = a > 1.32 ? 1.32 : a,
          k = a * (1 - Math.exp(-V * m * m)),
          cap = a * 0.42;
        if (mask[b]) {
          let q = k * gy[c];
          const hb = h[b];
          if (hb < DRY) {
            const t = th[b] * soft;
            q = a > t ? q * Math.min(1, 0.3 + (a - t) * 3) : 0;
          } else q += L * 0.55 * (a - hb) * Math.min(1, m);
          if (q > cap) q = cap;
          if (q > 0) {
            d[c] -= q;
            d[b] += q;
          } else if (h[b] + q * 3 > 0) {
            d[c] -= q;
            d[b] += q;
          }
        } else if (up > 0) {
          const e = next[c];
          if (e >= 0) {
            let q = k * 0.9;
            if (h[e] < DRY && a < th[e] * soft) q = 0;
            if (q > cap) q = cap;
            d[c] -= q;
            d[e] += q;
          }
        }
      }
      if (mask[r]) {
        const e = h[r];
        if (a > 0.002 || e > 0.002) {
          const m = a > e ? a : e;
          let q = L * (a - e) * (m > 1 ? 1 : 0.15 + 0.85 * m);
          const g = gx[c];
          if (g > 0) q += g * a * (1 - Math.exp(-V * (a > 1.32 ? 1.74 : a * a)));
          else if (g < 0) q += g * e * (1 - Math.exp(-V * (e > 1.32 ? 1.74 : e * e)));
          if (q > 0) {
            if (e < DRY && a < (th[r] * 0.8 + 0.06) * soft) q = 0;
            else if (q > a * 0.2) q = a * 0.2;
          } else if (a < DRY && e < (th[c] * 0.8 + 0.06) * soft) q = 0;
          else if (-q > e * 0.2) q = -e * 0.2;
          d[c] -= q;
          d[r] += q;
        }
      }
    }
    // a wet edge creeps into what is dry beside it: on the words quickly, on the rest slowly
    for (let q = (N * 0.085) | 0; q > 0; q--) {
      const c = cells[(Math.random() * N) | 0];
      if (h[c] > DRY || (this.kind[c] !== 1 && Math.random() > 0.6)) continue;
      let b = c - 1,
        m = h[c - 1];
      if (h[c + 1] > m) m = h[(b = c + 1)];
      if (h[c - W] > m) m = h[(b = c - W)];
      if (h[c + W] > m) m = h[(b = c + W)];
      if (m > 0.11) {
        d[b] -= 0.05;
        d[c] += 0.05;
      }
    }
    for (const s of up > 0 ? sites : this.tops())
      for (const [c, w] of s.near) {
        const a = h[c],
          x = a - (up > 0 ? 0.34 : 0.14);
        if (x > 0) {
          const q = Math.min(a * 0.34, V * (up > 0 ? 1.9 : 3.4) * w * x * x * (1 + x));
          d[c] -= q;
          s.vol += q * unit;
        }
      }
    for (let n = 0; n < N; n++) {
      const c = cells[n];
      let v = h[c] + d[c];
      d[c] = 0;
      h[c] = v < 0 ? 0 : v > 3.4 ? 3.4 : v;
    }
    this.wetN = wet;
  }
  picture(fat) {
    // smoothed a little, and the fattest parts drawn in: skin pulls bumps flat
    const { out, h, sk, cells, mask, tmp, W } = this,
      f = (this.flat = (this.flat || 0) + ((this.up < 0 ? 1 : 0) - (this.flat || 0)) * 0.07),
      k0 = 0.55 * (1 - f),
      v0 = 0.9 - 0.25 * f; // upside down it banks up under the top edges, so there it is drawn flatter
    for (const c of cells) {
      const v = h[c];
      const q = v > v0 ? v0 + (v - v0) * k0 : v;
      out[c] = q > DRY && fat ? DRY + (q - DRY) * fat[this.kind[c]] : q;
    }
    for (let p = 0, P = f > 0.1 ? 4 : 2; p < P; p++) {
      for (const c of cells) {
        let s = out[c] * 2,
          n = 2;
        if (mask[c - 1]) {
          s += out[c - 1];
          n++;
        }
        if (mask[c + 1]) {
          s += out[c + 1];
          n++;
        }
        if (mask[c - W]) {
          s += out[c - W];
          n++;
        }
        if (mask[c + W]) {
          s += out[c + W];
          n++;
        }
        tmp[c] = s / n;
      }
      for (const c of cells) out[c] = tmp[c];
    }
    const [A, B] = sk;
    for (let n = 0; n < A.length; n++) out[A[n]] = out[B[n]] * 0.72;
    return out;
  }
  // how much of the part called k is covered, 0 to 1
  covered(k = 0) {
    let n = 0,
      w = 0;
    for (const c of this.cells)
      if (this.kind[c] === k) {
        n++;
        if (this.h[c] > DRY) w++;
      }
    return n ? w / n : 0;
  }
  strip(f) {
    for (const c of this.cells) if (f(c)) this.h[c] = 0;
  }
}
