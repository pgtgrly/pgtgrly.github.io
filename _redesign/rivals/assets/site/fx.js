/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Smoke, stars, speed lines. Each is alive for a moment and is drawn in the page's two colours, so it turns over at the line.
import { TAU, clamp, mix, smooth, limb, stroke, dab, rng, curve } from './ink.js';
export class Effects {
  constructor() {
    this.a = [];
  }
  add(o) {
    this.a.push({ t: 0, life: 0.5, ...o });
    return o;
  }
  tick(dt) {
    for (const e of this.a) e.t += dt;
    this.a = this.a.filter((e) => e.t < e.life);
  }
  puff(x, y, s = 1, vx = 0) {
    this.add({ k: 'puff', x, y, s, vx, life: 0.5, seed: (Math.random() * 1e6) | 0 });
  }
  slash(x, y, r, a0, a1, w = 26, n = 3, up = 1) {
    this.add({ k: 'slash', x, y, r, a0, a1, w, n, up, life: 0.25 });
  }
  hit(x, y, s = 1) {
    this.add({ k: 'hit', x, y, s, life: 0.21, seed: (Math.random() * 1e6) | 0, front: 1 });
  }
  lines(x, y, r, s = 1) {
    this.add({ k: 'lines', x, y, r, s, life: 0.34, seed: (Math.random() * 1e6) | 0, front: 1 });
  }
  stars(at, s = 1, life = 1.8) {
    this.add({ k: 'stars', at, s, life, front: 1 });
  }
  sweat(at, s = 1) {
    this.add({ k: 'sweat', at, s, life: 0.7, front: 1 });
  }
  boom(x, y, s = 1, life = 1.7) {
    this.add({ k: 'boom', x, y, s, life, seed: (Math.random() * 1e6) | 0, front: 1 });
  }
  draw(x, K, L, front) {
    for (const e of this.a) if (!!e.front === !!front) DRAW[e.k](x, e, e.t / e.life, K, L);
  }
}
const star = (x, y, r, a = 0, n = 5, q = 0.46) => {
  const p = new Path2D();
  for (let i = 0; i < n * 2; i++) {
    const R = i % 2 ? r * q : r,
      b = a + (i / n / 2) * TAU - TAU / 4;
    p[i ? 'lineTo' : 'moveTo'](x + Math.cos(b) * R, y + Math.sin(b) * R);
  }
  p.closePath();
  return p;
};
// a heap of round smoke: outlines first, then the fill, then the curls inside
export function smoke(x, B, K, L, w) {
  const all = B.map((b) => dab(new Path2D(), b[0], b[1], b[2], b[2] * (b[3] || 0.94)));
  x.lineJoin = 'round';
  x.strokeStyle = K;
  x.lineWidth = w * 2;
  for (const p of all) x.stroke(p);
  x.save();
  x.translate(w * 0.5, w * 0.6);
  for (const p of all) x.stroke(p);
  x.restore();
  B.forEach((b, i) => {
    x.fillStyle = b[5] ? K : L;
    x.fill(all[i]);
    if (b[5]) {
      x.lineWidth = w * 0.9;
      x.strokeStyle = L;
      x.stroke(all[i]);
    }
  });
  const c = new Path2D(),
    d = new Path2D();
  for (const [a, b_, r, , t = 0, dark] of B)
    if (r > w * 5) {
      const pts = [];
      for (let i = 0; i <= 7; i++) {
        const q = -2.5 + t + (i / 7) * 2.5;
        pts.push([a + Math.cos(q) * r * 0.72, b_ + Math.sin(q) * r * 0.68]);
      }
      stroke(dark ? d : c, pts, w * 1.7, { tip: 0.05, a: 0.5, b: 0.55 });
    }
  x.fillStyle = K;
  x.fill(c);
  x.fillStyle = L;
  x.fill(d);
}
const DRAW = {
  puff(x, e, k, K, L) {
    const r = rng(e.seed),
      g = 1 - (1 - k) ** 3,
      B = [];
    for (let i = 0; i < 5; i++) {
      const a = Math.PI * (0.05 + (0.9 * (i + r() * 0.6)) / 5),
        d = 26 * e.s * g * (0.6 + r() * 0.6),
        q = 13 * e.s * (0.5 + r() * 0.5) * Math.min(1, k * 7) * (1 - smooth(0.45, 1, k));
      if (q > 0.6)
        B.push([e.x + Math.cos(a) * d * 1.5 + e.vx * k, e.y - Math.sin(a) * d * 0.7 - q * 0.5, q, 1, r()]);
    }
    if (B.length) smoke(x, B, K, L, 1.6 * e.s);
  },
  slash(x, e, k, K, L) {
    const p = new Path2D(),
      h = smooth(0, 0.42, k),
      t = smooth(0.25, 1, k);
    for (let j = 0; j < e.n; j++) {
      const R = e.r - j * e.w * 0.62,
        q = [];
      for (let i = 0; i <= 12; i++) {
        const a = mix(e.a0, e.a1, mix(t, h, i / 12)) + j * 0.03;
        q.push([e.x + Math.cos(a) * R, e.y - Math.sin(a) * R * e.up]);
      }
      limb(p, q, (u) => e.w * 0.3 * Math.sin(Math.PI * clamp(u * 0.92 + 0.04)) ** 0.8 * (1 - k * 0.5), 14, {
        cap: 0,
        raw: true,
      });
    }
    x.lineJoin = 'round';
    x.strokeStyle = L;
    x.lineWidth = e.w * 0.22;
    x.stroke(p);
    x.fillStyle = K;
    x.fill(p);
  },
  hit(x, e, k, K, L) {
    const r = rng(e.seed),
      p = new Path2D(),
      n = 11,
      R = 58 * e.s * (0.6 + 0.5 * smooth(0, 0.4, k));
    for (let i = 0; i < n * 2; i++) {
      const a = (i / n / 2) * TAU + r() * 0.1,
        q = i % 2 ? R * 0.46 : R * (0.72 + r() * 0.5);
      p[i ? 'lineTo' : 'moveTo'](e.x + Math.cos(a) * q, e.y + Math.sin(a) * q);
    }
    p.closePath();
    x.lineJoin = 'miter';
    x.fillStyle = k < 0.4 ? L : K;
    x.strokeStyle = k < 0.4 ? K : L;
    x.lineWidth = 5 * e.s;
    x.stroke(p);
    x.fill(p);
  },
  lines(x, e, k, K) {
    const r = rng(e.seed),
      p = new Path2D(),
      n = 16;
    for (let i = 0; i < n; i++) {
      const a = ((i + r() * 0.7) / n) * TAU,
        a0 = e.r * (1 + 1.1 * smooth(0, 1, k)) * (0.9 + r() * 0.3),
        l = 46 * e.s * (1 - k) * (0.5 + r());
      limb(
        p,
        [
          [e.x + Math.cos(a) * a0, e.y + Math.sin(a) * a0],
          [e.x + Math.cos(a) * (a0 + l), e.y + Math.sin(a) * (a0 + l)],
        ],
        (t) => 2.6 * e.s * t * (1 - t * 0.75),
        5,
        { cap: 0, raw: true },
      );
    }
    x.fillStyle = K;
    x.fill(p);
  },
  stars(x, e, k, K, L) {
    const [cx, cy] = e.at();
    for (let i = 0; i < 4; i++) {
      const a = e.t * 5.2 + (i * TAU) / 4,
        z = Math.sin(a),
        X = cx + Math.cos(a) * 34 * e.s,
        Y = cy + z * 9 * e.s,
        q = (7 + z * 2) * e.s * Math.min(1, (1 - k) * 6, k * 10);
      if (q < 0.5) continue;
      const p = star(X, Y, q, e.t * 3 + i);
      x.lineJoin = 'round';
      x.strokeStyle = L;
      x.lineWidth = 4 * e.s;
      x.stroke(p);
      x.fillStyle = K;
      x.fill(p);
    }
  },
  sweat(x, e, k, K, L) {
    const [cx, cy] = e.at(),
      p = new Path2D();
    for (let i = -1; i <= 1; i++) {
      const a = -Math.PI / 2 + i * 0.75,
        d = (24 + 30 * k) * e.s,
        X = cx + Math.cos(a) * d,
        Y = cy + Math.sin(a) * d + k * k * 18 * e.s,
        q = 5.5 * e.s * (1 - smooth(0.6, 1, k));
      curve(p, [
        [X - Math.cos(a) * q * 2, Y - Math.sin(a) * q * 2, 1],
        [X - Math.sin(a) * q * 0.8, Y + Math.cos(a) * q * 0.8],
        [X + Math.cos(a) * q, Y + Math.sin(a) * q],
        [X + Math.sin(a) * q * 0.8, Y - Math.cos(a) * q * 0.8],
      ]);
    }
    x.strokeStyle = L;
    x.lineWidth = 3 * e.s;
    x.stroke(p);
    x.fillStyle = K;
    x.fill(p);
  },
  boom(x, e, k, K, L) {
    const r = rng(e.seed),
      s = e.s,
      g = 1 - (1 - clamp(e.t / 0.34)) ** 3,
      out = smooth(0.55, 1, k);
    if (e.t < 0.3) {
      const p = new Path2D(),
        n = 15;
      for (let i = 0; i < n * 2; i++) {
        const a = (i / n / 2) * TAU + r() * 0.08,
          q = (i % 2 ? 0.52 : 0.85 + r() * 0.75) * 270 * s * (0.55 + 0.6 * g);
        p[i ? 'lineTo' : 'moveTo'](e.x + Math.cos(a) * q, e.y + Math.sin(a) * q);
      }
      p.closePath();
      x.fillStyle = K;
      x.fill(p);
    }
    const B = [],
      n = 17;
    for (let i = 0; i < n; i++) {
      const a = i * 2.399,
        d = Math.sqrt((i + 0.5) / n) * 176 * s * g * (1 + 0.25 * k) * (0.9 + r() * 0.2),
        q = (54 + 34 * r()) * s * (0.35 + 0.65 * g) * (1 - out) ** 0.8 * (1 - 0.15 * k);
      if (q > 2)
        B.push([
          e.x + Math.cos(a) * d * 1.12,
          e.y + Math.sin(a) * d * 0.82 - k * 90 * s * (0.3 + 0.7 * r()),
          q,
          0.96,
          r() * 1.4 - 0.4,
          i % 3 === 1,
        ]);
    }
    if (B.length) smoke(x, B, K, L, 3.4 * s * (1 - out * 0.5));
    const p = new Path2D();
    for (let i = 0; i < 16; i++) {
      const a = r() * TAU,
        v = (260 + 260 * r()) * s,
        X = e.x + Math.cos(a) * v * e.t * 1.5,
        Y = e.y + Math.sin(a) * v * e.t * 1.5 + 420 * s * e.t * e.t,
        q = (3 + 8 * r()) * s * (1 - k);
      dab(p, X, Y, q, q * 0.8);
    }
    x.fillStyle = K;
    x.fill(p);
  },
};
