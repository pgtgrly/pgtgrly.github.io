/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The water. Heights are measured in panes: 0 at the top edge, 1 at the bottom. Small drops hold on; big ones let go, run, drink what is in their way and clear the fog behind them.
import { clamp, mix, rng } from './kit/shape.js';
const r = rng(5),
  T = 6.2832;
export class Drops {
  constructor() {
    this.a = [];
    // Buckets share one set of links across frames. Avoid allocating a
    // fresh list for almost every droplet on each pass through the glass.
    this.grid = new Int16Array(8192);
    this.cells = new Int32Array(1600);
    this.follow = new Int16Array(1600);
    this.buf = new Float32Array(1600 * 8);
    this.small = new Float32Array(9000 * 8);
    this.ns = 0;
    this.rubs = new Float32Array(3000 * 8);
    this.nr = 0;
    this.owe = 0;
    this.oweS = 0;
    this.keep = [];
    this.calm = [];
    this.wind = 0;
    this.max = 620;
  }
  bead(x, y, R) {
    if (this.ns >= 9000) return;
    const i = this.ns++ * 8,
      b = this.small;
    b[i] = x;
    b[i + 1] = y;
    b[i + 2] = R;
    b[i + 3] = 1;
    b[i + 4] = 0;
    b[i + 5] = r() * T;
    b[i + 6] = 0;
    b[i + 7] = R > 0.0022 ? 0.5 : 0.2;
  }
  rub(x0, y0, x1, y1, R, k = 1, ghost = 0) {
    if (this.nr >= 3000) return;
    const i = this.nr++ * 8,
      b = this.rubs;
    b[i] = x0;
    b[i + 1] = y0;
    b[i + 2] = x1;
    b[i + 3] = y1;
    b[i + 4] = R;
    b[i + 5] = k;
    b[i + 6] = ghost;
  }
  drop(x, y, R, o = {}) {
    if (this.a.length > this.max || this.a.length >= this.follow.length) return null;
    const d = {
      x,
      y,
      R,
      v: 0,
      vt: 0,
      run: false,
      let: 0.015 + r() * 0.014,
      seed: r() * T,
      odd: 0.05 + r() * 0.4,
      gone: 0,
      next: 0,
      s: 0,
      tick: 0,
      pace: 0.7 + r() * 0.6,
      lx: x,
      ly: y,
      age: 0,
      ...o,
    };
    this.a.push(d);
    return d;
  }
  size() {
    const q = r();
    return q < 0.66
      ? mix(0.0026, 0.005, r())
      : q < 0.9
        ? mix(0.005, 0.0092, r())
        : q < 0.975
          ? mix(0.0092, 0.015, r())
          : mix(0.015, 0.0215, r());
  }
  dry(x, y) {
    for (const k of this.keep) if (x > k[0] && x < k[2] && y > k[1] && y < k[3]) return true;
    return false;
  }
  quiet(x, y) {
    for (const k of this.calm) if (x > k[0] && x < k[2] && y > k[1] && y < k[3]) return true;
    return false;
  }
  // a pane that has stood in the rain for an hour
  soak(A, amount, beads) {
    this.a.length = this.ns = this.nr = 0;
    for (let i = 0; i < beads; i++) {
      const x = r() * A,
        y = r();
      if (!this.dry(x, y)) this.bead(x, y, 0.0008 + r() ** 5 * 0.0034);
    }
    for (let i = 0; i < amount; i++) {
      const x = r() * A,
        y = r();
      if (!this.dry(x, y)) this.drop(x, y, this.size() * 0.9);
    }
  }
  shake() {
    for (const d of this.a)
      if (d.R > 0.006) {
        d.run = true;
        d.vt = 0.5 + r() * 1.3;
        d.tick = 0.6 + r();
        d.kick = 1;
      }
  }
  // everything that hangs near x, y, except what somebody is holding
  near(x, y, R, f) {
    for (const d of this.a) if (!d.held && (d.x - x) ** 2 + (d.y - y) ** 2 < R * R) f(d);
  }
  step(dt, A, rain) {
    const a = this.a;
    this.owe += dt * rain * 7 * A;
    while (this.owe > 1) {
      this.owe--;
      const x = r() * A,
        y = r() * 1.02 - 0.02;
      if (!this.dry(x, y)) this.drop(x, y, this.size() * 0.8);
    }
    this.oweS += dt * rain * 170 * A;
    while (this.oweS > 1) {
      this.oweS--;
      const x = r() * A,
        y = r();
      if (!this.dry(x, y)) this.bead(x, y, 0.0009 + r() ** 3 * 0.0026);
    }
    const G = 0.03,
      { grid, follow, cells } = this,
      bucket = (k) => (k ^ (k >> 6)) & 8191,
      key = (x, y) => Math.floor(x / G) * 4096 + Math.floor(y / G);
    grid.fill(-1);
    for (let i = a.length - 1; i >= 0; i--) {
      const d = a[i],
        k = key(d.x, d.y);
      const at = bucket(k);
      cells[i] = k;
      follow[i] = grid[at];
      grid[at] = i;
    }
    for (const d of a) {
      if (d.gone) continue;
      d.age += dt;
      if (d.held) continue;
      if (!d.run) {
        d.R += dt * 0.00022 * rain * (d.R > 0.005 ? 1 : 0.3);
        if (d.wait != null) {
          d.wait -= dt;
          if (d.wait < 0) {
            d.run = true;
            d.wait = null;
          }
        } else if (d.R > d.let) d.run = true;
      }
      if (d.run) {
        d.tick -= dt;
        if (d.tick < 0) {
          const q = r();
          d.tick = 0.12 + r() * 0.5;
          d.vt = d.slow
            ? q < 0.35
              ? 0
              : d.slow * (0.4 + r())
            : q < 0.16
              ? 0.015
              : (0.1 + q * q * 1.0) * clamp((d.R - 0.003) / 0.011, 0.12, 1.7) * d.pace;
          d.vx = (r() - 0.5) * 0.22;
        }
        d.v += (d.vt - d.v) * Math.min(1, dt * (d.vt > d.v ? 5 : 9));
        const oy = d.y,
          ox = d.x;
        d.y += d.v * dt;
        d.x += (d.vx || 0) * d.v * dt + this.wind * d.v * dt;
        d.s = mix(d.s, clamp(d.v * 2.6, 0, 1.5), Math.min(1, dt * 7));
        const wet = this.dry(d.x, d.y);
        if (wet) d.R *= Math.exp(-dt * 9);
        if (d.y - oy > 1e-5 && !wet)
          this.rub(
            ox,
            oy - d.R * 0.4,
            d.x,
            d.y,
            d.R * (d.slow ? 0.8 : 0.5),
            d.slow ? 0.95 : this.quiet(d.x, d.y) ? 0.08 : 0.62,
            0,
          );
        const run = Math.hypot(d.x - d.lx, d.y - d.ly);
        if (run > d.next && !wet) {
          const t = d.R * mix(0.12, 0.34, r() ** 2);
          d.next = d.R * mix(1.2, 5, r());
          d.lx = d.x;
          d.ly = d.y;
          if (t > 0.0014) {
            const x = d.x + (r() - 0.5) * d.R * 0.7,
              y = d.y - d.R * (1.5 + d.s);
            if (t < 0.0026) this.bead(x, y, t);
            else this.drop(x, y, t, { let: 0.02 });
            d.R = Math.cbrt(Math.max(1e-10, d.R ** 3 - t ** 3 * (d.slow ? 0.8 : 1.5)));
          }
        }
        if (d.R < (d.slow ? 0.0028 : 0.0044)) {
          d.run = false;
          d.v = 0;
          d.s *= 0.5;
          d.let = 0.014 + r() * 0.01;
          d.slow = 0;
        }
        for (let i = -1; i <= 1; i++)
          for (let j = -1; j <= 1; j++) {
            const wanted = key(d.x + i * G, d.y + j * G);
            for (let n = grid[bucket(wanted)]; n >= 0; n = follow[n]) {
              if (cells[n] !== wanted) continue;
              const e = a[n];
              if (e !== d && !e.gone && !e.held) {
                const m = d.R + e.R * 0.75;
                if ((d.x - e.x) ** 2 + (d.y - e.y) ** 2 < m * m) {
                  const [big, lost] = d.R >= e.R ? [d, e] : [e, d];
                  big.x = mix(big.x, lost.x, 0.5 * (lost.R / big.R) ** 2);
                  big.y = Math.max(big.y, mix(big.y, lost.y, 0.4));
                  big.R = Math.min(0.024, Math.cbrt(big.R ** 3 + lost.R ** 3 * 0.9));
                  big.run = true;
                  big.v = Math.max(big.v, d.v * 0.8);
                  big.s = Math.max(big.s, d.s);
                  big.lx = big.x;
                  big.ly = big.y;
                  lost.gone = 1;
                  if (lost === d) break;
                }
              }
            }
            if (d.gone) break;
          }
      } else {
        d.s *= Math.exp(-dt * 2);
        if (this.dry(d.x, d.y)) d.R *= Math.exp(-dt * 4);
      }
      if (d.y > 1.06 || d.R < 0.0012) d.gone = 1;
    }
    let keep = 0;
    for (const d of a) if (!d.gone) a[keep++] = d;
    a.length = keep;
  }
  pack() {
    const b = this.buf;
    let n = 0;
    for (const d of this.a) {
      if (n >= 1600) break;
      const i = n++ * 8,
        grow = clamp(d.age * 5 + 0.3);
      b[i] = d.x;
      b[i + 1] = d.y;
      b[i + 2] = d.R * grow * (d.sq || 1);
      b[i + 3] = 1;
      b[i + 4] = d.s;
      b[i + 5] = d.seed;
      b[i + 6] = d.held ? 1 : 0;
      b[i + 7] = d.held ? 0 : d.odd * (d.run ? 0.35 : 1);
    }
    return n;
  }
}
