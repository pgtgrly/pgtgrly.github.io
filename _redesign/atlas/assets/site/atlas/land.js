/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// How land is made here. Rock is pushed up, rain runs down it, and every river wears away the ground it crosses, the more water the faster.
// Runs in a worker, so the page never waits for a mountain.
import { write, distance, GLYPH } from '../kit/strokes.js';
import { clamp, mix, smooth, fbm, noise, rng } from '../kit/shape.js';

let g = null; // the whole sheet: height, water that passes (log), forest, lake depth
const N8 = [
    [1, 0, 1],
    [-1, 0, 1],
    [0, 1, 1],
    [0, -1, 1],
    [1, 1, 1.414],
    [-1, 1, 1.414],
    [1, -1, 1.414],
    [-1, -1, 1.414],
  ],
  LEVELS = 6000;
const wide = new Map();
const room = (n) => {
  if (!wide.has(n))
    wide.set(n, {
      next: new Int32Array(n),
      done: new Uint8Array(n),
      order: new Int32Array(n),
      to: new Int32Array(n),
      far: new Float32Array(n),
      A: new Float32Array(n),
      up: new Int32Array(n),
      lev: new Float32Array(n),
    });
  return wide.get(n);
};

// Flood the land from the sea upward. Every place is reached once, from below: that is its way down, and the order to work in.
function drain(h, w, d, jit) {
  const n = w * d,
    r = room(n),
    { next, done, order, to, far, A, up, lev } = r,
    head = new Int32Array(LEVELS).fill(-1);
  done.fill(0);
  let lo = 1e9,
    hi = -1e9;
  for (let i = 0; i < n; i++) {
    if (h[i] > hi) hi = h[i];
  }
  lo = 0;
  hi = Math.max(hi, 0.1);
  const q = (LEVELS - 2) / (hi - lo),
    push = (i, v) => {
      const b = v <= 0 ? 0 : 1 + Math.floor(Math.min(v, hi) * q * 0.9998);
      next[i] = head[b];
      head[b] = i;
      lev[i] = v;
    };
  for (let y = 0, i = 0; y < d; y++)
    for (let x = 0; x < w; x++, i++) {
      up[i] = -1;
      if (h[i] <= 0 || x === 0 || y === 0 || x === w - 1 || y === d - 1) {
        done[i] = 1;
        push(i, h[i]);
      }
    }
  let m = 0,
    b = 0;
  while (b < LEVELS) {
    const i = head[b];
    if (i < 0) {
      b++;
      continue;
    }
    head[b] = next[i];
    done[i] = 2;
    order[m++] = i;
    const x = i % w,
      y = (i - x) / w;
    let best = 0,
      k = up[i],
      f = 1;
    for (let e = 0; e < 8; e++) {
      const X = x + N8[e][0],
        Y = y + N8[e][1];
      if (X < 0 || Y < 0 || X >= w || Y >= d) continue;
      const j = X + Y * w;
      if (done[j] === 2) {
        const s = ((h[i] - h[j]) / N8[e][2]) * jit[(i * 3 + e) & 4095];
        if (s > best) {
          best = s;
          k = j;
          f = N8[e][2];
        }
      } else if (!done[j]) {
        done[j] = 1;
        up[j] = i;
        push(j, Math.max(h[j], lev[i]));
      }
    }
    to[i] = up[i] < 0 && (h[i] <= 0 || x === 0 || y === 0 || x === w - 1 || y === d - 1) ? i : k < 0 ? i : k;
    far[i] = f;
    A[i] = 1;
  }
  for (let e = m - 1; e >= 0; e--) {
    const i = order[e];
    if (to[i] !== i) A[to[i]] += A[i];
  }
  r.m = m;
  return r;
}
export class Block {
  // one piece of land that is still growing
  constructor(x0, y0, w, d, up, { K = 0.3, m = 0.46, creep = 0.05 } = {}) {
    Object.assign(this, { x0, y0, w, d, K, m, creep, age: 0 });
    const n = w * d;
    this.U = new Float32Array(n);
    this.h = new Float32Array(n);
    this.keep = new Float32Array(n).fill(1);
    this.veg = new Float32Array(n);
    const o = rng(x0 * 7 + y0 + 3);
    this.jit = Float32Array.from({ length: 4096 }, () => 0.72 + o() * 0.56);
    for (let y = 0, i = 0; y < d; y++)
      for (let x = 0; x < w; x++, i++) {
        this.U[i] = up(x, y);
        this.h[i] = g.h[x + x0 + (y + y0) * g.w] + o() * 0.05;
      }
  }
  step(dt = 1) {
    const { h, U, w, d, K, m, keep } = this,
      n = w * d;
    for (let i = 0; i < n; i++) h[i] += U[i] * dt;
    const r = drain(h, w, d, this.jit);
    for (let e = 0; e < r.m; e++) {
      const i = r.order[e],
        j = r.to[i];
      if (j === i || h[i] <= 0) continue;
      const f = (K * keep[i] * dt * Math.pow(r.A[i], m)) / r.far[i],
        b = Math.max(h[j], 0);
      if (h[i] > b) h[i] = (h[i] + f * b) / (1 + f);
    }
    const c = this.creep * dt,
      t = (this.t ??= new Float32Array(n));
    t.set(h);
    for (let y = 1; y < d - 1; y++)
      for (let x = 1; x < w - 1; x++) {
        const i = x + y * w;
        if (t[i] > 0) h[i] += c * (t[i - 1] + t[i + 1] + t[i - w] + t[i + w] - 4 * t[i]);
      }
    this.age += dt;
  }
  finer() {
    const { w, d, h, U, keep } = this,
      W = w * 2,
      D = d * 2,
      up = (a) => {
        const b = new Float32Array(W * D);
        for (let y = 0; y < D; y++)
          for (let x = 0; x < W; x++) {
            const X = clamp(x / 2 - 0.25, 0, w - 1.001),
              Y = clamp(y / 2 - 0.25, 0, d - 1.001),
              i = X | 0,
              j = Y | 0,
              u = X - i,
              v = Y - j,
              k = i + j * w;
            b[x + y * W] =
              (a[k] * (1 - u) + a[k + 1] * u) * (1 - v) + (a[k + w] * (1 - u) + a[k + w + 1] * u) * v;
          }
        return b;
      };
    this.h = up(h);
    this.U = up(U);
    this.keep = up(keep);
    this.t = null;
    this.w = W;
    this.d = D;
  }
  // hollows left by ice: they fill with water
  dig(list) {
    const { w, d, h } = this;
    for (const [cx, cy, r, z] of list)
      for (let y = Math.max(1, Math.floor(cy - r * 1.6)); y < Math.min(d - 1, cy + r * 1.6); y++)
        for (let x = Math.max(1, Math.floor(cx - r * 1.6)); x < Math.min(w - 1, cx + r * 1.6); x++) {
          const q = Math.hypot(x - cx, (y - cy) * 1.3) / (r * (1 + 0.5 * noise(x * 0.12, y * 0.12, 5))),
            i = x + y * w;
          if (q < 1 && h[i] > 0.05)
            h[i] = Math.max(0.06, mix(h[i], Math.min(h[i], 0.5), 0.0) - z * (1 - q * q));
        }
  }
  // nobody builds a town under water
  dry(list) {
    const { w, d, h } = this,
      r = drain(h, w, d, this.jit),
      lev = Float32Array.from(r.lev);
    for (const [cx, cy, R] of list)
      for (let y = Math.max(1, Math.floor(cy - R)); y < Math.min(d - 1, cy + R); y++)
        for (let x = Math.max(1, Math.floor(cx - R)); x < Math.min(w - 1, cx + R); x++) {
          const i = x + y * w,
            q = (Math.hypot(x - cx, y - cy) / R) * (1 + 0.35 * noise(x * 0.3, y * 0.3, 4));
          if (q < 1) h[i] = Math.max(h[i], Math.max(lev[i], 0.2) + 0.5 * (1 - q * q) - 0.12);
        }
  }
  out(last) {
    // put it back on the sheet and say what changed
    const { w, d, h, x0, y0 } = this,
      r = drain(h, w, d, this.jit),
      o = new Float32Array(w * d * 4);
    for (let i = 0; i < w * d; i++) {
      const a = r.A[i],
        lake = h[i] > 0 ? Math.max(0, r.lev[i] - h[i]) : 0;
      o[i * 4] = h[i];
      o[i * 4 + 1] = h[i] > 0 ? Math.log2(a) : 0;
      o[i * 4 + 2] = this.veg[i];
      o[i * 4 + 3] = lake;
    }
    for (let y = 0; y < d; y++) for (let x = 0; x < w; x++) g.h[x + x0 + (y + y0) * g.w] = h[x + y * w];
    const rivers = [];
    if (last !== false) {
      const need = this.need || 60,
        seen = new Uint8Array(w * d),
        A = r.A;
      const src = [];
      for (let e = r.m - 1; e >= 0; e--) {
        const i = r.order[e];
        if (h[i] > 0 && A[i] >= need) src.push(i);
      }
      const fed = new Uint8Array(w * d);
      for (const i of src) if (r.to[i] !== i) fed[r.to[i]] = 1;
      for (const s of src) {
        if (fed[s]) continue;
        let i = s;
        const p = [];
        for (let k = 0; k < 4000; k++) {
          p.push((i % w) + x0 + 0.5, (i - (i % w)) / w + y0 + 0.5, A[i]);
          if (seen[i] || h[i] <= 0) break;
          seen[i] = 1;
          if (r.to[i] === i) break;
          i = r.to[i];
        }
        if (p.length > 12) rivers.push(Float32Array.from(p));
      }
    }
    return { x0, y0, w, d, data: o, rivers };
  }
  // the easiest way from one place to the next: roads hate slopes and water
  way(a, b) {
    const { w, d, h } = this,
      lev = (this.lev ??= Float32Array.from(drain(h, w, d, this.jit).lev)),
      n = w * d,
      cost = new Float32Array(n).fill(1e9),
      from = new Int32Array(n).fill(-1),
      S = Math.round(a[0]) + Math.round(a[1]) * w,
      E = Math.round(b[0]) + Math.round(b[1]) * w;
    const q = [[]],
      at = (c) => Math.floor(c * 2);
    cost[S] = 0;
    q[0] = [S];
    for (let k = 0; k < q.length && k < 60000; k++) {
      const l = q[k];
      if (!l) continue;
      for (let z = 0; z < l.length; z++) {
        const i = l[z];
        if (at(cost[i]) !== k) continue;
        if (i === E) {
          const p = [];
          let j = E;
          while (j >= 0) {
            p.push((j % w) + this.x0 + 0.5, (j - (j % w)) / w + this.y0 + 0.5, 1);
            j = from[j];
          }
          return Float32Array.from(p);
        }
        const x = i % w,
          y = (i - x) / w;
        for (const [ex, ey, f] of N8) {
          const X = x + ex,
            Y = y + ey;
          if (X < 1 || Y < 1 || X >= w - 1 || Y >= d - 1) continue;
          const j = X + Y * w,
            s = Math.abs(h[j] - h[i]) / f,
            c =
              cost[i] +
              f *
                (1 +
                  s * s * 60 +
                  (h[j] <= 0.03 || lev[j] - h[j] > 0.08 ? 16 : 0) +
                  (1 + noise(X * 0.09, Y * 0.09, 2)) * 0.5);
          if (c < cost[j]) {
            cost[j] = c;
            from[j] = i;
            const b2 = at(c);
            (q[b2] ||= []).push(j);
          }
        }
      }
    }
    return null;
  }
}
export const sheet = (w, h, seabed) => {
  g = { w, d: h, h: new Float32Array(w * h) };
  for (let y = 0, i = 0; y < h; y++) for (let x = 0; x < w; x++, i++) g.h[i] = seabed(x, y);
  return g;
};
// letters as a thing to push up: 1 on the middle line of a stroke, 0 outside it
export function spell(lines, cx, cy, height, half, o = {}) {
  const t = write(lines, { height, gap: o.gap ?? 0.3, lead: o.lead ?? 1.3 }),
    sx = o.sx || 1,
    far = distance(t.strokes.map((s) => s.map((p) => [p[0] * sx, -p[1]])));
  return {
    box: { w: t.box.w * sx, h: t.box.h },
    f: (x, y) => {
      x -= cx;
      y -= cy;
      if (Math.abs(x) > (t.box.w * sx) / 2 + half * 1.5 || Math.abs(y) > t.box.h / 2 + half * 1.5) return 0;
      const q = far(x, y) / (half * (1 + 0.22 * noise((x * 0.9) / half, (y * 0.9) / half, 3)));
      return q > 1 ? 0 : 1 - q * q;
    },
  };
}
export { fbm, noise, clamp, mix, smooth, rng, GLYPH };
