/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The one line that cuts the page in two. It is a string: pull it and it swings back.
import { clamp } from './ink.js';
export class Line {
  constructor(n = 72) {
    this.n = n;
    this.d = new Float32Array(n + 1);
    this.v = new Float32Array(n + 1);
    this.base = [];
    this.held = null;
    this.busy = 0;
  }
  // points of the line at rest, from its first end to its last; "side" is where the black lies when you walk along it
  lay(f, close) {
    const n = this.n;
    this.base = Array.from({ length: n + 1 }, (_, i) => f(i / n));
    this.norm = this.base.map((_, i) => {
      const a = this.base[Math.max(0, i - 1)],
        b = this.base[Math.min(n, i + 1)],
        dx = b[0] - a[0],
        dy = b[1] - a[1],
        l = Math.hypot(dx, dy) || 1;
      return [-dy / l, dx / l];
    });
    this.close = close;
  }
  at(i) {
    const b = this.base[i],
      m = this.norm[i],
      d = this.d[i];
    return [b[0] + m[0] * d, b[1] + m[1] * d];
  }
  points() {
    return this.base.map((_, i) => this.at(i));
  }
  path() {
    const p = new Path2D(),
      q = this.points();
    p.moveTo(q[0][0], q[0][1]);
    for (let i = 1; i < q.length - 1; i++)
      p.quadraticCurveTo(q[i][0], q[i][1], (q[i][0] + q[i + 1][0]) / 2, (q[i][1] + q[i + 1][1]) / 2);
    p.lineTo(...q.at(-1));
    for (const c of this.close) p.lineTo(c[0], c[1]);
    p.closePath();
    return p;
  }
  near(x, y) {
    let b = 1e9,
      k = 0;
    for (let i = 2; i < this.n - 1; i++) {
      const q = this.base[i],
        d = (q[0] - x) ** 2 + (q[1] - y) ** 2;
      if (d < b) {
        b = d;
        k = i;
      }
    }
    return k;
  }
  off(x, y, i = this.near(x, y)) {
    const b = this.base[i],
      m = this.norm[i];
    return (x - b[0]) * m[0] + (y - b[1]) * m[1];
  }
  kick(x, y, v, wide = 4) {
    const k = this.near(x, y);
    for (let i = 1; i < this.n; i++) this.v[i] += v * Math.exp(-(((i - k) / wide) ** 2));
    this.busy = 3;
  }
  pull(i, d) {
    this.held = [clamp(i, 3, this.n - 3), d];
    this.busy = 3;
  }
  let() {
    const h = this.held;
    this.held = null;
    return h;
  }
  tick(dt) {
    if (this.busy <= 0 && !this.held) return false;
    const { n, d, v } = this,
      c = 5200,
      s = Math.ceil(dt / 0.004),
      h = dt / s;
    let e = 0;
    for (let q = 0; q < s; q++) {
      if (this.held) {
        const [k, a] = this.held;
        for (let i = 1; i < n; i++) {
          const w = i <= k ? i / k : (n - i) / (n - k),
            sharp = Math.exp(-(((i - k) / 9) ** 2)) * 0.7 + w * 0.3;
          d[i] += (a * sharp - d[i]) * Math.min(1, h * 38);
          v[i] = 0;
        }
      } else {
        for (let i = 1; i < n; i++)
          v[i] += (c * (d[i - 1] - 2 * d[i] + d[i + 1]) - 34 * d[i] - 2.1 * v[i]) * h;
        for (let i = 1; i < n; i++) d[i] += v[i] * h;
      }
    }
    for (let i = 1; i < n; i++) e = Math.max(e, Math.abs(d[i]), Math.abs(v[i]) * 0.05);
    this.busy = e < 0.25 ? (d.fill(0), v.fill(0), 0) : 1;
    return true;
  }
}
