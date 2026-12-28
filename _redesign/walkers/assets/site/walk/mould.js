/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// A jelly cast to the silhouette of the current app. Each ring of skin is held by small springs.
import { loops } from '../marks.js';

const SPAN = 2.65;
const colour = [
  [0.96, 0.28, 0.38],
  [0.6, 0.37, 0.89],
  [0.24, 0.65, 0.94],
  [0.87, 0.54, 0.22],
];
const maxPoints = 44; // the hall draws 44 struts in one body
function simplify(app) {
  const paths = loops(app, 2).map((w) => w.slice());
  // Share the available points between islands, preserving sharp corners.
  let count = paths.flat().length;
  while (count > maxPoints) {
    let least = Infinity,
      ring,
      drop;
    for (const w of paths) {
      if (w.length <= 3) continue;
      for (let i = 0; i < w.length; i++) {
        const a = w.at(i - 1),
          b = w[i],
          c = w[(i + 1) % w.length];
        const area = Math.abs((b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0]));
        if (area < least) {
          least = area;
          ring = w;
          drop = i;
        }
      }
    }
    if (!ring) break;
    ring.splice(drop, 1);
    count--;
  }
  return paths;
}
export class Mould {
  constructor(app, i, still, d) {
    const x = [],
      y = [],
      pairs = [],
      runs = [];
    this.motion = app.motion;
    this.tint = colour[{ attract: 0, orbit: 1, pour: 2 }[app.motion] ?? Math.max(0, i - 1) % colour.length];
    this.roll = 0;
    this.time = 0;
    this.dx = this.y = 0;
    for (const w of simplify(app)) {
      const indices = w.map(([a, b]) => {
        y.push(b * SPAN);
        return x.push(a * SPAN) - 1;
      });
      indices.push(indices[0]);
      for (let j = 1; j < indices.length; j++) pairs.push([indices[j - 1], indices[j]]);
      runs.push(indices);
    }
    const n = x.length,
      bottom = Math.min(...y);
    const row = () => new Float32Array(n);
    this.p = { x, y: y.map((v) => v - bottom + 0.025), n, runs, pairs, show: [], mould: true };
    this.b = { p: this.p, x: x.slice(), y: this.p.y.slice(), u: row(), v: row() };
    this.reset(still, d);
  }
  reset(still, d) {
    this.time = this.roll = 0;
    this.tilt = 1;
    const { x, n } = this.p;
    for (let j = 0; j < n; j++) {
      this.b.x[j] = x[j];
      this.b.y[j] = this.p.y[j];
      this.b.u[j] = this.b.v[j] = 0;
    }
    if (!still) {
      for (let j = 0; j < n; j++) {
        this.b.u[j] = d * x[j] * 1.2;
        this.b.y[j] += 0.54 + Math.max(0, d * x[j]) * 0.15;
      }
    }
  }
  bounce(still) {
    const { x, y, u, v } = this.b;
    const dir = (this.tilt *= -1);
    for (let j = 0; j < this.p.n; j++) {
      const h = this.p.y[j];
      if (still) {
        x[j] = this.p.x[j] + dir * 0.11 * h;
        y[j] = h + 0.12 * (1 + dir * this.p.x[j]);
      } else {
        u[j] = dir * (h - 0.61) * 2;
        v[j] = 6.6 - 1.5 * h + dir * 1.4 * x[j];
      }
    }
  }
  set x(x) {
    this.dx = x;
  }
  move(dt) {
    const { pairs, n, x: rx, y: ry } = this.p;
    const { x, y, u, v } = this.b;
    const steps = Math.ceil(dt * 120);
    for (let s = 0; s < steps; s++) {
      const h = dt / steps;
      this.time += h;
      this.roll += h * 0.53;
      const stride = Math.sin(this.time * 6),
        swing = this.motion === 'orbit' ? 0.071 * Math.cos(this.time * 3) : 0,
        tide = this.motion === 'pour' ? 0.13 * stride : 0,
        pull = this.motion === 'attract' ? Math.max(stride, 0) * 0.082 : 0;
      for (const [a, b] of pairs) {
        const sx = (x[b] - x[a] - (rx[b] - rx[a])) * 170 * h;
        const sy = (y[b] - y[a] - (ry[b] - ry[a])) * 170 * h;
        u[a] += sx;
        u[b] -= sx;
        v[a] += sy;
        v[b] -= sy;
      }
      for (let j = 0; j < n; j++) {
        u[j] += ((rx[j] * (1 - pull * ry[j]) + ry[j] * (0.035 * stride - swing) - x[j]) * 84 - u[j] * 5) * h;
        v[j] +=
          ((ry[j] * (1 + tide * 0.46) + (0.05 * stride + swing) * rx[j] - y[j]) * 113 - v[j] * 4.7 - 2.4) * h;
        x[j] += h * u[j];
        y[j] += h * v[j];
        if (y[j] < 0.02) {
          y[j] = 0.02;
          v[j] = Math.abs(v[j]) * 0.72;
        }
      }
    }
  }
  body() {
    return { b: this.b, dx: this.dx, dy: this.y, r: 0.2, fine: 1, tint: this.tint };
  }
  belt() {
    return {
      x: this.dx,
      y: this.y,
      w: 2.93,
      legs: 0.12,
      roll: this.roll,
      num: this.roll % 100,
      tint: this.tint,
      glow: 0.7,
    };
  }
}
