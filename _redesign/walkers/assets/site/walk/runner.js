/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// One letter on its treadmill: it stands, tries what it has learned so far, falls, lies there for a moment, and is lifted back on its feet.
import { plan, Body, STEP, R } from './body.js';
import { clamp, mix, smooth } from './gl.js';
const plans = new Map(),
  get = (l) => plans.get(l) || plans.set(l, plan(l)).get(l);
export const TINTS = [
  [0.98, 0.62, 0.22],
  [0.97, 0.5, 0.24],
  [0.96, 0.4, 0.27],
  [0.95, 0.33, 0.31],
  [0.93, 0.28, 0.36],
  [0.89, 0.25, 0.42],
  [0.96, 0.56, 0.23],
  [0.96, 0.43, 0.26],
  [0.95, 0.35, 0.3],
  [0.92, 0.27, 0.38],
];
export class Runner {
  constructor(letter, { tint = TINTS[0], genes = null, wait = 0.8, id = letter, rate = 1 } = {}) {
    this.letter = letter;
    this.p = get(letter);
    this.b = new Body(this.p, null);
    this.id = id;
    this.tint = tint;
    this.rate = rate;
    this.x = this.y = 0;
    this.roll = this.v = this.slow = 0;
    this.state = 'stand';
    this.clock = wait;
    this.lift = 0;
    this.gen = 0;
    this.far = 0;
    this.how = {};
    this.show = this.p.show.slice(0, 9);
    this.old = [];
    if (genes) this.learn(genes, 0, 0);
  }
  // new habits are taken up at the next start, or on the spot when there are none yet
  learn(g, gen, far) {
    this.gen = gen;
    this.far = far;
    if (!this.b.g) this.wear(g);
    else this.next = g;
  }
  wear(g) {
    this.b.g = g;
    this.next = null;
    const M = this.p.muscles,
      amp = (q) => Math.abs(g[1 + M.indexOf(q) * 4]) + 0.5 * Math.abs(g[3 + M.indexOf(q) * 4]);
    this.show = this.p.show
      .slice()
      .sort((a, b) => amp(b) - amp(a))
      .slice(0, 9);
  }
  get dx() {
    return this.x - this.roll;
  }
  fall(secs = 0.9) {
    if (this.state !== 'down') {
      this.state = 'down';
      this.clock = secs;
    }
  }
  halt(secs = 1) {
    if (this.state === 'go') {
      this.state = 'stand';
      this.clock = secs;
      this.ease = 0;
    }
  }
  // hold it in the shape of its letter. k: how firmly
  hold(k, up = 0) {
    const { b, p } = this,
      at = this.roll;
    for (let i = 0; i < p.n; i++) {
      const X = at + p.x[i],
        Y = p.y[i] + up;
      b.x[i] += (X - b.x[i]) * k;
      b.y[i] += (Y - b.y[i]) * k;
      b.u[i] *= 1 - k * 2;
      b.v[i] *= 1 - k * 2;
    }
  }
  move(dt) {
    const { b } = this,
      n = Math.round(dt / STEP),
      o = this.how;
    this.clock -= dt;
    const s = this.state;
    if (s === 'stand' && this.clock <= 0 && b.g && !this.stay) {
      if (this.next) this.wear(this.next);
      this.state = 'go';
      this.since = 0;
      b.t = Math.random() * 2;
      this.from = b.mid;
    }
    if (s === 'down' && this.clock <= 0) {
      this.state = 'up';
      this.clock = 1.1;
      this.roll = b.mid;
      this.v = this.slow = 0;
    }
    if (s === 'up' && this.clock <= 0) {
      this.state = 'stand';
      this.clock = this.pause ?? 0.5;
      this.ease = 1;
      const m = this.roll;
      b.x.forEach((_, i) => {
        b.x[i] = b.x[i] - m;
      });
      this.old.length = 0;
      this.roll = 0;
    }
    if (s === 'go') {
      this.since += dt;
      if (this.stay || (this.next && this.since > 7)) this.halt(0.5);
    }
    for (let i = 0; i < n; i++) {
      if (this.held) {
        const h = this.held,
          k = h.i;
        b.u[k] += clamp((h.x - this.dx - b.x[k]) * 260 - b.u[k] * 16, -160, 160) * STEP * 3;
        b.v[k] += clamp((h.y - this.y - b.y[k]) * 260 - b.v[k] * 16, -160, 160) * STEP * 3;
      }
      b.step({ ...o, go: this.state === 'go' ? Math.min(1, this.since * 3) : 0, rate: this.rate });
      if (this.force) for (let k = 0; k < this.p.n; k++) b.u[k] += this.force * STEP;
      if (this.state === 'stand') {
        this.ease = Math.min(1, (this.ease ?? 1) + STEP * 2.5);
        this.hold(0.05 * this.ease);
      } else if (this.state === 'up') {
        const u = 1 - this.clock / 1.1;
        this.lift = 0.16 * Math.sin(Math.PI * smooth(0.1, 1, u));
        this.hold(0.004 + 0.05 * smooth(0, 0.7, u), this.lift);
      }
    }
    const m = b.mid;
    if (!this.shared) {
      const vm = (m - (this.m ?? m)) / dt;
      this.slow = mix(this.slow, Math.abs(vm) < 9 ? vm : 0, 1 - Math.exp(-dt * 2.2));
      this.v += ((m - this.roll) * 30 + (this.slow - this.v) * 11) * dt;
      if (this.state !== 'up') this.roll += this.v * dt;
    }
    this.m = m;
    if (
      (this.state === 'go' || (this.state === 'stand' && !this.held)) &&
      Math.abs(b.lean) > 0.95 &&
      !this.held
    )
      this.fall();
    if (!(b.high < 8 && b.high > -1)) {
      b.stand(this.roll);
      this.state = 'stand';
      this.clock = 0.6;
    }
    this.done = this.state === 'go' ? Math.max(0, m - this.from) : this.done || 0;
  }
  body() {
    return { b: this.b, dx: this.dx, dy: this.y, tint: this.tint, show: this.show };
  }
  belt(more) {
    return {
      x: this.x,
      y: this.y,
      w: this.p.w + 0.34,
      legs: this.y > 1 ? 0.1 : this.y - 0.165,
      roll: this.roll,
      num: Math.min(99.9, this.done || 0),
      tint: this.tint,
      glow: 0.7,
      ice: this.how.grip < 0.5 ? 1 : 0,
      bump: this.how.bump || 0,
      ...more,
    };
  }
  // the wire that lifts it, as lines for the hall
  wire(L, top = 9) {
    if (this.state !== 'up') return;
    const k = smooth(0, 0.2, 1.1 - this.clock) * smooth(0, 0.15, this.clock),
      b = this.b;
    let hi = 0;
    for (let i = 1; i < this.p.n; i++) if (b.y[i] > b.y[hi]) hi = i;
    const x = b.x[hi] + this.dx,
      y = b.y[hi] + this.y + R * 0.6;
    L.push(
      x,
      y,
      x,
      mix(top, y + 1e-3, 1 - k),
      0.006,
      0.9,
      0,
      0,
      x - 0.035,
      y,
      x + 0.035,
      y,
      0.012,
      0.9 * k,
      0,
      0,
    );
  }
  sticks(L, alpha, r = 0.009) {
    const b = this.b;
    for (const [i, j] of this.p.join)
      L.push(b.x[i] + this.dx, b.y[i] + this.y, b.x[j] + this.dx, b.y[j] + this.y, r, alpha, 0, 0);
  }
}
// letters set out in a row on belts of their own; returns where the row ends
export const row = (list, left, y, gap = 0.06) => {
  let x = left;
  for (const r of list) {
    const w = r.p.w + 0.34;
    r.x = x + w / 2;
    r.y = y;
    x += w + gap;
  }
  return x - gap;
};
export const wide = (list, gap = 0.06) => list.reduce((a, r) => a + r.p.w + 0.34 + gap, -gap);
