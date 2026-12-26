/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The fizz. Gas gathers on scratches in the glass, grows, joins up with its neighbours, lets go, and races for the top.
export const rng = (s) => () => {
  s = (s + 0x6d2b79f5) | 0;
  let t = Math.imul(s ^ (s >>> 15), 1 | s);
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
};
export class Fizz {
  constructor(max, free) {
    this.n = 0;
    this.max = max;
    for (const k of ['x', 'y', 't', 'r', 'a', 'v', 'say', 'held', 'who']) this[k] = new Float32Array(max);
    this.F = free;
    this.f = 0;
    for (const k of ['fx', 'fy', 'fz', 'fr', 'fu', 'fv', 'fp', 'fk']) this[k] = new Float32Array(free);
    this.out = new Float32Array((max + free) * 8);
    this.R = rng(7);
    this.pops = 0;
    this.raft = [];
    this.low = -9;
  }
  // seat bubbles on the letters: big ones first, then smaller and smaller ones in the gaps, small ones along the edges to keep them sharp
  seat(away, w, h, x0, y0, pen, least) {
    const R = this.R,
      big = pen * 0.3,
      cell = big * 2,
      gw = Math.ceil(w / cell) + 2,
      gh = Math.ceil(h / cell) + 2,
      grid = Array.from({ length: gw * gh }, () => []);
    this.n = 0;
    const fits = (x, y, r) => {
      const cx = (x / cell) | 0,
        cy = (y / cell) | 0;
      let m = r;
      for (let j = cy - 1; j <= cy + 1; j++)
        for (let i = cx - 1; i <= cx + 1; i++) {
          const g = grid[j * gw + i];
          if (g)
            for (const k of g) {
              const d = Math.hypot(this.x[k] - x, this.t[k + 0] && this.y[k] - y) - this.t[k];
              if (d < m) {
                m = d;
                if (m < least) return 0;
              }
            }
        }
      return m;
    };
    const put = (x, y, r, who) => {
      if (this.n >= this.max) return;
      const k = this.n++;
      this.x[k] = x;
      this.y[k] = y;
      this.t[k] = r;
      this.r[k] = 0;
      this.a[k] = -R() * 1.1;
      this.v[k] = 0.7 + R() * 1.4;
      this.say[k] = 6 + R() * 60;
      this.who[k] = who;
      grid[((y / cell) | 0) * gw + ((x / cell) | 0)].push(k);
    };
    for (const [n, a, b] of [
      [500, 0.2, 0.3],
      [2200, 0.11, 0.19],
      [9000, 0.06, 0.12],
      [60000, 0.025, 0.07],
    ])
      for (let i = 0; i < n && this.n < this.max; i++) {
        const x = R() * w,
          y = R() * h;
        if (x < 0 || y < 0) continue;
        const [d, who] = away(x, y);
        if (d > -least) continue;
        const want = pen * (a + (b - a) * R()),
          r = Math.min(want, fits(x, y, want), -d + pen * 0.015);
        if (r > Math.max(least, pen * a * 0.6)) put(x, y, r * 0.985, who);
      }
    for (let k = 0; k < this.n; k++) {
      this.x[k] += x0;
      this.y[k] = y0 - this.y[k];
    }
  }
  free(x, y, z, r, u = 0, v = 0, k = 0) {
    let i = this.f;
    if (i >= this.F) {
      i = (this.R() * this.F) | 0;
    } else this.f++;
    this.fx[i] = x;
    this.fy[i] = y;
    this.fz[i] = z;
    this.fr[i] = r;
    this.fu[i] = u;
    this.fv[i] = v;
    this.fp[i] = this.R() * 6.28;
    this.fk[i] = k;
    return i;
  }
  full() {
    for (let k = 0; k < this.n; k++) this.a[k] = 2 + this.R();
  }
  drop(i) {
    const l = --this.f;
    for (const k of ['fx', 'fy', 'fz', 'fr', 'fu', 'fv', 'fp', 'fk']) this[k][i] = this[k][l];
  }
  letGo(k, push = 0) {
    if (this.r[k] <= 0) return;
    this.free(this.x[k], this.y[k], 0, this.r[k], (this.R() - 0.5) * 0.1 + push, 0.02);
    this.r[k] = 0;
    this.a[k] = -0.2 - this.R() * 0.9;
    this.say[k] = 8 + this.R() * 50;
  }
  // level(x): where the cola ends. drift: +1 and bubbles rise, -1 and they sink
  step(dt, flow, level, rate = 1, live = true, drift = 1) {
    const { y, t, r, a, v, say } = this;
    for (let k = 0; k < this.n; k++) {
      if (y[k] > level - 0.012) {
        if (r[k] > 0) {
          r[k] = 0;
          a[k] = -0.1 - this.R() * 0.5;
        }
        continue;
      }
      a[k] += dt * v[k] * rate;
      const g = a[k] <= 0 ? 0 : Math.min(1, Math.sqrt(a[k] * 0.55));
      r[k] += (t[k] * g - r[k]) * Math.min(1, dt * 14);
      if (live && a[k] > 1.8 && (say[k] -= dt * rate) < 0) this.letGo(k);
    }
    const s = Math.min(1, dt * 6),
      { fx, fy, fz, fr, fu, fv, fp, fk } = this;
    for (let i = this.f - 1; i >= 0; i--) {
      const R = fr[i],
        [u, w] = flow(fx[i], fy[i]),
        up = Math.min(1.05, 0.1 + 17 * R) * (fk[i] || 1) * drift,
        z = (fp[i] += dt * (5 + 60 * R));
      fu[i] += (u + Math.sin(z) * Math.min(0.1, R * 5) - fu[i]) * s;
      fv[i] += (up + w - fv[i]) * s;
      fx[i] += fu[i] * dt;
      fy[i] += fv[i] * dt;
      fr[i] += dt * 0.0011;
      if (fy[i] > level - R * 0.6) {
        if (fy[i] < level + 0.06) this.top(fx[i], R, fz[i]);
        this.drop(i);
      } else if (Math.abs(fx[i]) > 1.02 || fy[i] < -0.02 || fy[i] < this.low - 0.3) this.drop(i);
    }
    // those that reach the top sit there a moment, pushed together, and burst
    const q = this.raft;
    for (let i = q.length - 1; i >= 0; i--) {
      const b = q[i];
      b.t -= dt;
      b.x += b.u * dt;
      b.u *= 1 - Math.min(1, dt * 3);
      if (b.t < 0) {
        q.splice(i, 1);
        this.pops++;
        if (this.burst) this.burst(b.x, b.r);
      }
    }
  }
  top(x, r, z) {
    const q = this.raft;
    if (q.length < 70 && z < 0.5 && r > 0.0035) {
      let n = null;
      for (const b of q)
        if (Math.abs(b.x - x) < (b.r + r) * 0.9 && Math.abs(b.z - z) < 0.4) {
          n = b;
          break;
        }
      if (n && n.r >= n.most) this.pops++;
      else if (n) {
        n.r = Math.min(n.most, Math.cbrt(n.r ** 3 + r ** 3));
        n.t += 0.05;
      } else {
        const k = this.R();
        q.push({
          x,
          r: r * 1.12,
          z,
          t: 0.4 + this.R() * 2.6,
          u: (this.R() - 0.5) * 0.1,
          most: 0.01 + 0.03 * k * k * k,
        });
      }
    } else this.pops += 0.2;
  }
  // Eight numbers each: place, depth, size, blur, seed, kind, stretch. Those deep in the glass first, then the letters, then what is nearer
  write(lens, level, extra) {
    const o = this.out,
      { fx, fy, fz, fr, fp } = this;
    let n = 0;
    const one = (x, y, z, r, k, s) => {
        if (n > o.length - 9) return;
        o[n++] = x;
        o[n++] = y;
        o[n++] = z;
        o[n++] = r;
        o[n++] = Math.abs(z) * lens;
        o[n++] = level;
        o[n++] = k;
        o[n++] = s;
      },
      wob = (j) => 1 + Math.sin(fp[j] * 2) * Math.min(0.12, fr[j] * 3);
    extra(one);
    for (let j = 0; j < this.f; j++) if (fz[j] > 0.02) one(fx[j], fy[j], fz[j], fr[j], 1, wob(j));
    for (let k = 0; k < this.n; k++) if (this.r[k] > 0.0002) one(this.x[k], this.y[k], 0, this.r[k], 0, 1);
    for (let j = 0; j < this.f; j++) if (fz[j] <= 0.02) one(fx[j], fy[j], fz[j], fr[j], 1, wob(j));
    for (const b of this.raft) one(b.x, level + b.r * 0.25, b.z, b.r * Math.min(1, b.t * 14), 2, 1.04);
    return n / 8;
  }
}
