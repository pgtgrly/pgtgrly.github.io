/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The liquid on the sheet: a few thousand small bits, each good for one spike. They know where they stand in a word,
// how to run along the sheet to the drop, and how to come back.
import { clamp, smooth, TAU } from './kit/shape.js';
import { write } from './kit/strokes.js';

// where every spike of a word stands. rows: [{ s, x0, x1, top, base }] in places on the sheet; foot: the spot under the drop
export function seats(rows, foot, R, { across = 3, pen = 0.185, written = false, max = 3400 } = {}) {
  const out = [];
  let run = 0;
  const made = rows.map((r) => {
    const t = write(r.s, { height: 1, gap: r.gap ?? 0.34 }),
      H = r.base - r.top;
    let sx = (r.x1 - r.x0) / (t.box.w + pen * 1.1);
    if (sx > H * 1.25) sx = H * 1.25;
    const w = Math.min(H * pen, sx * pen * 1.12);
    return { ...r, t, sx, w, sz: H - w, cz: (r.top + r.base) / 2, cx: r.x0 + (t.box.w * sx + w) / 2 };
  });
  let sp = Math.min(...made.map((m) => m.w)) / across;
  const area = made.reduce(
    (a, m) =>
      a +
      m.t.strokes.reduce((l, s) => {
        for (let i = 1; i < s.length; i++)
          l += Math.hypot((s[i][0] - s[i - 1][0]) * m.sx, (s[i][1] - s[i - 1][1]) * m.sz);
        return l;
      }, 0) *
        m.w,
    0,
  );
  sp = Math.max(sp, Math.sqrt(area / 0.866 / max));
  made.forEach((m, row) => {
    const n = m.t.letters.length;
    for (let L = 0; L < n; L++) {
      const seg = [];
      m.t.strokes.forEach((s, k) => {
        if (m.t.of[k] !== L) return;
        for (let i = 1; i < s.length; i++) {
          const ax = m.cx + s[i - 1][0] * m.sx,
            az = m.cz - s[i - 1][1] * m.sz,
            bx = m.cx + s[i][0] * m.sx,
            bz = m.cz - s[i][1] * m.sz,
            dx = bx - ax,
            dz = bz - az,
            l2 = dx * dx + dz * dz || 1e-9;
          seg.push([ax, az, dx, dz, l2, run]);
          run += Math.sqrt(l2);
        }
      });
      const near = (x, z) => {
        let b = 1e9,
          e = null,
          q = 0;
        for (const g of seg) {
          const k = clamp(((x - g[0]) * g[2] + (z - g[1]) * g[3]) / g[4]),
            ex = x - g[0] - g[2] * k,
            ez = z - g[1] - g[3] * k,
            d = ex * ex + ez * ez;
          if (d < b) {
            b = d;
            e = g;
            q = k;
          }
        }
        return [Math.sqrt(b), e[0] + e[2] * q, e[1] + e[3] * q, e[5] + Math.sqrt(e[4]) * q];
      };
      let x0 = 1e9,
        x1 = -1e9,
        z0 = 1e9,
        z1 = -1e9;
      for (const g of seg) {
        x0 = Math.min(x0, g[0], g[0] + g[2]);
        x1 = Math.max(x1, g[0], g[0] + g[2]);
        z0 = Math.min(z0, g[1], g[1] + g[3]);
        z1 = Math.max(z1, g[1], g[1] + g[3]);
      }
      const h = m.w / 2,
        lim = Math.max(0.02, h - sp * 0.22),
        P = [];
      let odd = 0;
      for (let z = z0 - h; z <= z1 + h; z += sp * 0.85, odd ^= 1)
        for (let x = x0 - h + odd * sp * 0.5; x <= x1 + h; x += sp * 0.985) {
          const X = x + (R() - 0.5) * sp * 0.25,
            Z = z + (R() - 0.5) * sp * 0.25;
          if (near(X, Z)[0] < h * 1.02) P.push([X, Z]);
        }
      for (let it = 0; it < 26; it++) {
        const G = new Map(),
          key = (x, z) => Math.floor(x / sp) * 4096 + Math.floor(z / sp);
        P.forEach((p, i) => {
          const k = key(p[0], p[1]);
          G.has(k) ? G.get(k).push(i) : G.set(k, [i]);
        });
        const D = P.map(() => [0, 0]);
        P.forEach((p, i) => {
          const a = Math.floor(p[0] / sp),
            b = Math.floor(p[1] / sp);
          for (let q = -1; q < 2; q++)
            for (let r = -1; r < 2; r++)
              for (const j of G.get((a + q) * 4096 + b + r) || [])
                if (j !== i) {
                  const dx = p[0] - P[j][0],
                    dz = p[1] - P[j][1],
                    d = Math.hypot(dx, dz) || 1e-4,
                    f = sp * 1.03 - d;
                  if (f > 0) {
                    D[i][0] += (dx / d) * f * 0.36;
                    D[i][1] += (dz / d) * f * 0.36;
                  }
                }
        });
        P.forEach((p, i) => {
          p[0] += D[i][0];
          p[1] += D[i][1];
          const [d, cx, cz] = near(p[0], p[1]);
          if (d > lim) {
            p[0] = cx + ((p[0] - cx) * lim) / d;
            p[1] = cz + ((p[1] - cz) * lim) / d;
          }
        });
      }
      for (const [x, z] of P) {
        const [d, cx, cz, along] = near(x, z),
          e = clamp(d / lim);
        out.push({
          x,
          z,
          e,
          lx: (x - cx) / (lim || 1),
          lz: (z - cz) / (lim || 1),
          along,
          row,
          L,
          rz: m.base + sp * 1.4,
          sp,
          r: 0,
        });
      }
    }
  });
  const far = (s) =>
    written
      ? s.along
      : Math.abs(s.x - foot[0]) + Math.abs(s.z - s.rz) * 0.7 + Math.abs(s.rz - foot[1]) * 0.5 + R() * 0.35;
  for (const s of out) s.r = far(s);
  out.sort((a, b) => a.r - b.r);
  const hi = out.at(-1)?.r || 1,
    lo = out[0]?.r || 0;
  for (const s of out) s.r = (s.r - lo) / (hi - lo || 1);
  return { list: out, sp, written, box: made };
}

const HOME = 0,
  COMING = 1,
  SEATED = 2,
  GOING = 3,
  HELD = 4;
export class Liquid {
  constructor(N, R) {
    this.N = N;
    this.R = R;
    for (const k of ['x', 'z', 'vx', 'vz', 'g', 'h', 'hv', 'sp', 'e', 'lx', 'lz', 'tx', 'tz', 'rz', 'ph'])
      this[k] = new Float32Array(N);
    this.st = new Uint8Array(N);
    this.of = new Int32Array(N).fill(-1);
    for (let i = 0; i < N; i++) this.ph[i] = R();
    this.data = new Float32Array(N * 8);
    this.free = Array.from({ length: N }, (_, i) => N - 1 - i);
    this.word = null;
    this.own = null;
    this.next = 0;
    this.held = [];
    this.flow = 0;
    this.in = N;
    this.top = 0.4;
    this.eaten = 0;
  }
  // direct: the liquid goes straight from one word into the next, without passing through the drop
  become(word, direct) {
    const old = this.own;
    if (this.held.length) this.let_go();
    this.word = word;
    this.own = new Int32Array(word?.list.length || 0).fill(-1);
    this.fill = 0;
    if (old) {
      const live = [...old].filter((i) => i >= 0);
      if (direct) {
        live.forEach((i, k) => {
          if (k < this.own.length) this.sit(k, i, SEATED);
          else this.leave(i);
        });
      } else live.forEach((i) => this.leave(i));
    }
  }
  sit(k, i, st) {
    const s = this.word.list[k];
    this.own[k] = i;
    this.of[i] = k;
    this.st[i] = st;
    this.tx[i] = s.x;
    this.tz[i] = s.z;
    this.rz[i] = s.rz;
    this.sp[i] ||= s.sp;
    this.e[i] = s.e;
    this.lx[i] = s.lx;
    this.lz[i] = s.lz;
  }
  leave(i) {
    const k = this.of[i];
    if (k >= 0 && this.own[k] === i) this.own[k] = -1;
    this.of[i] = -1;
    this.st[i] = GOING;
  }
  gone(i) {
    this.st[i] = HOME;
    this.g[i] = 0;
    this.free.push(i);
  }
  settle(foot, fill = 1) {
    for (let i = 0; i < this.N; i++)
      if (this.st[i] === GOING || (this.st[i] === HELD && this.of[i] < 0)) this.gone(i);
    this.held.length = 0;
    const L = this.word?.list || [];
    for (let k = 0; k < L.length; k++) {
      if (L[k].r > fill) {
        if (this.own[k] >= 0) {
          const i = this.own[k];
          this.leave(i);
          this.gone(i);
        }
        continue;
      }
      let i = this.own[k];
      if (i < 0) {
        i = this.free.pop();
        if (i === undefined) break;
        this.sp[i] = L[k].sp;
      }
      this.sit(k, i, SEATED);
      this.x[i] = L[k].x;
      this.z[i] = L[k].z;
      this.vx[i] = this.vz[i] = 0;
      this.g[i] = 1;
      this.sp[i] = L[k].sp;
      this.h[i] = L[k].sp * 1.6;
    }
    this.fill = fill;
  }
  let_go() {
    for (const i of this.held) if (this.st[i] === HELD) this.st[i] = this.of[i] >= 0 ? SEATED : GOING;
    this.held.length = 0;
  }
  blast(x, z, f) {
    for (let i = 0; i < this.N; i++)
      if (this.st[i]) {
        const dx = this.x[i] - x,
          dz = this.z[i] - z,
          d = Math.hypot(dx, dz) || 1,
          k = (f * (0.5 + this.ph[i])) / (0.6 + d * 0.28);
        this.vx[i] += (dx / d) * k;
        this.vz[i] += (dz / d) * k;
        this.hv[i] -= 14 * this.ph[i];
      }
  }
  // o: { foot, fill, rate, ptr: [x, z, strength], press, ring: [x, z, radius, height], waves, swell: [x, z, radius, gain], t, run }
  step(dt, o) {
    const { N, R, x, z, vx, vz, g, h, hv, sp, e, lx, lz, tx, tz, rz, ph, st, of } = this,
      W = this.word,
      L = W?.list || [],
      own = this.own,
      n = L.length,
      [fx, fz] = o.foot,
      [px, pz, ps] = o.ptr,
      t = o.t,
      S = o.run || 6;
    this.fill += clamp(o.fill - this.fill, -o.rate * dt * 1.5, o.rate * dt);
    const want = this.fill;
    let near = 0;
    if (n) {
      let room = Math.ceil(n * o.rate * dt * 1.6) + 2;
      for (let k = 0; k < n && room > 0; k++) {
        if (L[k].r > want) break;
        if (own[k] < 0) {
          const i = this.free.pop();
          if (i === undefined) break;
          room--;
          const a = R() * TAU,
            q = Math.sqrt(R()) * sp[i];
          if (W.written) {
            x[i] = fx + Math.cos(a) * q * 0.5;
            z[i] = fz + Math.sin(a) * q * 0.5;
          } else {
            x[i] = fx + Math.cos(a) * 0.16;
            z[i] = fz + Math.sin(a) * 0.16;
          }
          vx[i] = Math.cos(a);
          vz[i] = Math.sin(a);
          g[i] = 0.2;
          h[i] = hv[i] = 0;
          sp[i] = L[k].sp;
          this.sit(k, i, W.written ? SEATED : COMING);
        }
      }
      for (let k = n - 1; k >= 0 && L[k].r > want; k--) if (own[k] >= 0) this.leave(own[k]);
    }
    // a pressed pointer picks up the nearest bits, more and more of them
    if (o.press > 0) {
      const reach = 0.35 + Math.min(1.5, o.press) * 0.75,
        most = Math.min(420, 30 + o.press * 330);
      for (let i = 0; i < N && this.held.length < most; i++)
        if (st[i] === SEATED && ph[i] < 0.25 + o.press * 2) {
          const dx = x[i] - px,
            dz = z[i] - pz;
          if (dx * dx + dz * dz < reach * reach) {
            st[i] = HELD;
            this.held.push(i);
          }
        }
    } else if (this.held.length) this.let_go();
    if (this.held.length && (o.feed || Math.hypot(px - fx, pz - fz) < 0.75)) {
      for (const i of this.held) {
        const k = of[i];
        if (k >= 0 && own[k] === i) own[k] = -1;
        of[i] = -1;
        st[i] = GOING;
      }
      this.eaten += this.held.length;
      this.held.length = 0;
    }
    const [w0, w1, wr] = o.front;
    this.held.forEach((i, j) => {
      const s = sp[i] || 0.15,
        r = s * 0.6 * Math.sqrt(j + 0.5),
        a = j * 2.39996 + t * 0.25;
      tx[i] = px + Math.cos(a) * r;
      tz[i] = pz + Math.sin(a) * r;
    });
    let top = 0.02,
      c = 0;
    const D = this.data,
      [rx, rzz, rr, rh] = o.ring,
      sw = o.swell;
    for (let i = 0; i < N; i++) {
      const s = st[i];
      if (!s) continue;
      let H = 0,
        flat = 0;
      const base = W ? W.sp : 0.15;
      if (s === SEATED || s === HELD) {
        let pw = w1;
        if (w0 !== w1) pw = w1 + (w0 - w1) * smooth(wr - 0.5, wr + 0.5, Math.hypot(x[i] - fx, z[i] - fz));
        const k = s === HELD ? 90 : 46,
          f = s === HELD ? 15 : 11;
        let ax = tx[i],
          az = tz[i];
        const dx = px - x[i],
          dz = pz - z[i],
          d2 = dx * dx + dz * dz;
        if (s === SEATED && ps > 0) {
          const q = 0.1 * ps * Math.exp(-d2 * 0.9);
          ax += dx * q;
          az += dz * q;
        }
        vx[i] += ((ax - x[i]) * k - vx[i] * f) * dt;
        vz[i] += ((az - z[i]) * k - vz[i] * f) * dt;
        const v = Math.hypot(vx[i], vz[i]);
        if (v > 11) {
          vx[i] *= 11 / v;
          vz[i] *= 11 / v;
        }
        const off = Math.abs(tx[i] - x[i]) + Math.abs(tz[i] - z[i]),
          up = 1 / (1 + off * 9);
        let m = 2.6 + 0.13 * Math.sin(t * 1.7 + ph[i] * 6.3) + (ph[i] - 0.5) * 0.35;
        m *= 1 - 0.3 * e[i] * e[i];
        m += 1.7 * ps * Math.exp(-d2 * 0.62);
        if (rr > 0) {
          const q = Math.hypot(x[i] - rx, z[i] - rzz) - rr;
          m += rh * Math.exp(-q * q * 11);
        }
        if (o.waves) {
          const q = Math.hypot(x[i] - fx, z[i] - fz);
          m *= 0.62 + o.waves * 1.05 * Math.pow(0.5 + 0.5 * Math.sin(q * 3.1 - t * 4.2), 3);
        }
        if (sw) {
          const q = Math.hypot(x[i] - sw[0], (z[i] - sw[1]) * sw[4]) / sw[2];
          m += sw[3] * (1 - smooth(0.72, 1.02, q));
        }
        H = base * up * m * pw;
        if (pw < 1) flat = 1 - pw;
        if (s === HELD) {
          const j = Math.hypot(x[i] - px, z[i] - pz) / (0.6 * base * Math.sqrt(this.held.length + 1));
          H = base * (1.5 + 2.6 * Math.max(0, 1 - j * j)) * up;
        }
        g[i] += (1 - g[i]) * Math.min(1, dt * 9);
        sp[i] += (base - sp[i]) * Math.min(1, dt * 5);
      } else {
        const to = s === COMING,
          gx = to ? tx[i] : fx,
          gz = to ? tz[i] : fz,
          dx = gx - x[i],
          line = rz[i] + 0.05 * Math.sin(x[i] * 2.3 + rz[i] * 5),
          dir = Math.sign(dx) || 1;
        let ax, az;
        if (to ? Math.abs(dx) > 0.42 : Math.abs(dx) > 0.95) {
          ax = x[i] + dir * 0.8;
          az = line;
          if (!to && Math.abs(z[i] - line) > 0.14) ax = x[i] + dir * 0.28;
        } else {
          ax = gx;
          az = gz;
        }
        let ux = ax - x[i],
          uz = az - z[i];
        const l = Math.hypot(ux, uz) || 1,
          v = S * (0.75 + 0.5 * ph[i]) * Math.min(1, l * 3 + 0.25),
          q = Math.min(1, dt * 9);
        vx[i] += ((ux / l) * v - vx[i]) * q;
        vz[i] += ((uz / l) * v - vz[i]) * q;
        const far = Math.hypot(gx - x[i], gz - z[i]);
        H = base * 0.16;
        if (to) {
          g[i] += (1.12 - g[i]) * Math.min(1, dt * 8);
          if (far < 0.22) st[i] = SEATED;
        } else {
          if (far < 0.9) near++;
          if (far < 0.16) {
            g[i] -= dt * 7;
            if (g[i] <= 0.06) {
              this.gone(i);
              continue;
            }
          }
        }
        if (to && Math.hypot(x[i] - fx, z[i] - fz) < 0.8) near++;
      }
      x[i] += vx[i] * dt;
      z[i] += vz[i] * dt;
      hv[i] += ((H - h[i]) * 210 - hv[i] * 15) * dt;
      h[i] = Math.max(0, h[i] + hv[i] * dt);
      if (h[i] > top) top = h[i];
      const w = Math.min(0.3, Math.hypot(vx[i], vz[i]) * 0.04),
        b = c * 8;
      D[b] = x[i];
      D[b + 1] = z[i];
      D[b + 2] = sp[i] * (1 + w + flat * 0.32);
      D[b + 3] = h[i];
      const y = s === SEATED ? 0.2 * e[i] : 0;
      D[b + 4] = lx[i] * y;
      D[b + 5] = lz[i] * y;
      D[b + 6] = g[i];
      D[b + 7] = w;
      c++;
    }
    this.count = c;
    this.in = this.free.length;
    this.top = top * 1.3 + (W ? W.sp : 0.15) * 1.2;
    this.flow += (clamp(near / 46) - this.flow) * Math.min(1, dt * 7);
  }
}
