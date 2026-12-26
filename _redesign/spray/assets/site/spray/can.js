/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The visitor's can. Every stroke is kept as a few numbers, so the wall can be painted again exactly as they left it.
import { clamp, mix, TAU, rng, hex } from './gl.js';
import { PAINTS } from './tins.js';
export const CAPS = [
    ['Fat cap', 92, 1],
    ['Skinny cap', 27, 1.25],
    ['Marker', 13, 1],
    ['Roller', 104, 1],
  ],
  FAR = [
    ['Close up', 0.62, 1.5],
    ['Arm’s length', 1, 1],
    ['Far away', 2.3, 0.92],
  ];
const KEY = 'spray-wall',
  LIMIT = 9000; // numbers kept, all strokes together
export class Hand {
  constructor() {
    this.colour = 7;
    this.cap = 0;
    this.far = 0;
    this.load = 1;
    this.walls = {};
    this.runs = [];
    this.out = [];
    this.wet = new Float32Array(1);
    this.box = null;
    try {
      const d = JSON.parse(localStorage.getItem(KEY));
      if (d && d.v === 1 && d.w)
        for (const n in d.w)
          if (Array.isArray(d.w[n]))
            this.walls[n] = d.w[n].filter((s) => s && Array.isArray(s.p) && s.p.every(Number.isFinite));
    } catch {}
  }
  save() {
    let n = 0;
    for (const k in this.walls) for (const s of this.walls[k]) n += s.p.length + 4;
    while (n > LIMIT) {
      const k = Object.keys(this.walls).sort((a, b) => this.walls[b].length - this.walls[a].length)[0],
        s = this.walls[k]?.shift();
      if (!s) break;
      n -= s.p.length + 4;
    }
    try {
      localStorage.setItem(KEY, JSON.stringify({ v: 1, w: this.walls }));
    } catch {}
  }
  size(W, G, k, course) {
    Object.assign(this, { W, G, k, course });
    this.gw = Math.ceil(W / 7);
    this.gh = Math.ceil(G / 7);
    this.wet = new Float32Array(this.gw * this.gh);
    this.runs.length = 0;
  }
  touch(x, y, r) {
    const b = (this.box ||= [1e9, 1e9, -1e9, -1e9]);
    b[0] = Math.min(b[0], x - r);
    b[1] = Math.min(b[1], y - r);
    b[2] = Math.max(b[2], x + r);
    b[3] = Math.max(b[3], y + r);
  }
  // paint from a to b in dt seconds. A quick hand leaves fog, a slow one leaves too much
  dab(s, ax, ay, bx, by, dt, o = Math.random, strength = 1) {
    const [, w0, flow] = CAPS[s.k],
      [, spread, heavy] = FAR[s.f],
      c = PAINTS[s.c],
      rgb = hex(c[1]),
      hard = s.k > 1,
      w = w0 * this.k * (hard ? 1 : spread),
      len = Math.hypot(bx - ax, by - ay);
    this.touch(ax, ay, w * 1.7);
    this.touch(bx, by, w * 1.7);
    if (hard) {
      this.out.push(ax, ay, bx, by, s.k === 2 ? 0.3 : 0.1, o(), w, s.k === 2 ? 1 : 2, ...rgb, c[2]);
      if (s.k === 2) this.soak(bx, by, dt * 0.55, s, 2);
      return;
    }
    const d =
      ((strength * flow * heavy * dt * 9 * (92 * this.k * spread)) / (len + w * 0.55)) * (s.k ? 0.62 : 1);
    this.out.push(ax, ay, bx, by, d, o(), w, 0, ...rgb, c[2]);
    for (
      let i = 0, n = Math.min(9, Math.round((1.5 + 5 * dt * 20 * strength) * (0.6 + spread * 0.6)));
      i < n;
      i++
    ) {
      const a = o() * TAU,
        r = w * (0.42 + o() * o() * 0.85),
        t = o(),
        x = mix(ax, bx, t) + Math.cos(a) * r,
        y = mix(ay, by, t) + Math.sin(a) * r,
        z = (0.9 + o() ** 4 * 4.6) * (spread > 1.5 ? 1.35 : 1);
      this.out.push(x, y, x, y, 0.16, 0, z, 1, ...rgb, c[2]);
    }
    this.soak(
      bx,
      by,
      (strength * dt * flow * heavy * 1.5) / (0.35 + spread) / (0.45 + len / (w * 0.5)),
      s,
      1,
    );
  }
  soak(x, y, a, s, z) {
    if (this.dry) return;
    const i = clamp(Math.floor(x / 7), 0, this.gw - 1),
      j = clamp(Math.floor(y / 7), 0, this.gh - 1),
      n = i + j * this.gw;
    if ((this.wet[n] += a) > 0.3 && y < this.G - 6) {
      const m = this.wet[n];
      this.wet[n] = -1.1;
      if (i) this.wet[n - 1] -= 0.35;
      if (i < this.gw - 1) this.wet[n + 1] -= 0.35;
      this.runs.push({
        x: x + (Math.random() - 0.5) * 6,
        y,
        m: (0.55 + m) * (this.rain ? 1.7 : 1) * (z === 2 ? 0.5 : 1),
        v: 0,
        c: s.c,
        wob: Math.random() * 9,
        hold: 0,
      });
    }
  }
  // gravity. A run slows as it thins, gathers on every joint, and stops where it has nothing left
  flow(dt) {
    for (const r of this.runs) {
      if (r.hold > 0) {
        r.hold -= dt;
        r.m += dt * 0.02;
        continue;
      }
      const joint = (r.y / this.course) % 1,
        y0 = r.y,
        x0 = r.x;
      r.v += ((r.m > 0.12 ? 150 * r.m : 0) - r.v) * Math.min(1, dt * 5);
      if (joint > 0.9 && r.at !== Math.floor(r.y / this.course)) {
        r.at = Math.floor(r.y / this.course);
        if (Math.random() < 0.45) {
          r.hold = 0.1 + Math.random() * 0.7;
          r.m *= 0.9;
        }
      }
      const s = Math.min(r.v * dt, 9);
      r.y += s;
      r.x += Math.sin(r.y * 0.11 + r.wob) * 0.1 * s;
      r.m -= s * 0.0062;
      const c = PAINTS[r.c],
        w = (2.1 + 2.9 * Math.min(1, r.m)) * Math.sqrt(this.k) * 1.15;
      if (s > 0.02) {
        this.out.push(x0, y0, r.x, r.y, 0.62, 0, w, 1, ...hex(c[1]), c[2]);
        this.touch(r.x, r.y, 12);
        this.touch(x0, y0, 12);
      }
      if (r.m <= 0.12 || r.y > this.G - 5) {
        this.out.push(r.x, r.y - 1, r.x, r.y + 1.6, 0.95, 0, w * 1.75, 1, ...hex(c[1]), c[2]);
        r.done = true;
      }
    }
    this.runs = this.runs.filter((r) => !r.done);
  }
  // paint one stored stroke again, all at once
  again(s, stop) {
    const o = rng(s.p[0] * 7 + s.p.length),
      X = (v) => (v / 1e4) * this.W,
      Y = (v) => (v / 1e4) * this.G,
      p = s.p;
    if (s.k < 4) {
      for (let i = 0; i < p.length - 2; i += 3) {
        const j = Math.min(i + 3, p.length - 3);
        if (j === i && i) break;
        this.dab(s, X(p[i]), Y(p[i + 1]), X(p[j]), Y(p[j + 1]), Math.max(0.004, (p[j + 2] || 16) / 1000), o);
      }
    }
  }
}
