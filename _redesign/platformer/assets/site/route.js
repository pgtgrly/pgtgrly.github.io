/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// What can be stood on, and the way through it. A platform is a line you can land on from above. A route is a list of moves, each a function of its own time, so it can be played, scrubbed or run backwards.
import { clamp, mix } from './kit/shape.js';

export class Ledge {
  constructor(pts, o = {}) {
    this.p = pts[0][0] <= pts[pts.length - 1][0] ? pts : [...pts].reverse();
    this.x0 = this.p[0][0];
    this.x1 = this.p[this.p.length - 1][0];
    this.dip = null;
    this.on = true;
    Object.assign(this, o);
  }
  at(x) {
    const p = this.p;
    let i = 1;
    while (i < p.length - 1 && p[i][0] < x) i++;
    const a = p[i - 1],
      b = p[i],
      k = b[0] > a[0] ? clamp((x - a[0]) / (b[0] - a[0])) : 0;
    return mix(a[1], b[1], k) + (this.dip ? this.dip(x) : 0);
  }
  has(x, slack = 0) {
    return this.on && x >= this.x0 - slack && x <= this.x1 + slack;
  }
}
const ease = (k) => k * k * (3 - 2 * k);
export class Route {
  constructor() {
    this.legs = [];
    this.t = 0;
    this.x = this.y = 0;
    this.f = 1;
  }
  leg(d, fn, o = {}) {
    this.legs.push({ t0: this.t, t1: (this.t += d), fn, ...o });
    return this;
  }
  from(x, y) {
    this.x = x;
    this.y = y;
    return this;
  }
  // on foot. y is a number, or a ledge to follow
  walk(x, y = this.y, v = 5.4) {
    const x0 = this.x,
      y0 = this.y,
      on = typeof y === 'object' ? y : null,
      y1 = on ? on.at(x) : y,
      L = Math.hypot(x - x0, y1 - y0),
      f = Math.sign(x - x0) || 1;
    this.x = x;
    this.y = y1;
    this.on = on;
    return this.leg(
      L / v,
      (k) => {
        const X = mix(x0, x, k);
        return { x: X, y: on ? on.at(X) : mix(y0, y1, k), pose: 'run', f, v: v * f, ground: 1 };
      },
      { on },
    );
  }
  // an arc through the air. "to" can be a ledge that moves
  jump(x, y, up = 1.1, o = {}) {
    const x0 = this.x,
      y0 = this.y,
      on = typeof y === 'object' ? y : null,
      y1 = on ? on.at(x) : y,
      h = Math.max(0.35, up),
      top = Math.max(y0, y1) + h,
      a = Math.sqrt(2 * 46 * (top - y0)),
      t1 = a / 46,
      t2 = Math.sqrt((2 * (top - y1)) / 46),
      D = t1 + t2,
      f = Math.sign(x - x0) || 1,
      from = this.on;
    this.x = x;
    this.y = y1;
    this.on = on;
    return this.leg(
      D,
      (k) => {
        const t = k * D,
          d0 = from ? from.at(x0) - y0 : 0,
          d1 = on ? on.at(x) - y1 : 0;
        return {
          x: mix(x0, x, k),
          y: y0 + a * t - 23 * t * t + mix(d0, d1, k),
          pose: k < (t1 / D) * 1.05 ? 'up' : 'down',
          f,
          v: (x - x0) / D,
          air: 1,
        };
      },
      { on, ...o },
    );
  }
  climb(y, v = 3.4, x = this.x) {
    const x0 = this.x,
      y0 = this.y;
    this.x = x;
    this.y = y;
    this.on = null;
    return this.leg(Math.abs(y - y0) / v, (k) => ({
      x: mix(x0, x, k),
      y: mix(y0, y, k),
      pose: 'climb',
      f: 1,
      v,
      climb: 1,
    }));
  }
  slide(y, v = 8, x = this.x) {
    const x0 = this.x,
      y0 = this.y;
    this.x = x;
    this.y = y;
    this.on = null;
    return this.leg(Math.abs(y - y0) / v, (k) => ({
      x: mix(x0, x, k),
      y: mix(y0, y, k * k * 0.5 + k * 0.5),
      pose: 'climb',
      f: 1,
      v: 0.05,
      climb: 1,
    }));
  }
  // hang from a rope: n half swings, letting go at the end
  swing(rope, n, x, y, up = 0.5) {
    this.on = null;
    const s = Math.sign(this.x - rope.x) || 1,
      a0 = 0.74,
      X0 = this.x,
      Y0 = this.y,
      p0 = rope.hand(s * a0);
    this.leg(0.24, (k) => ({
      x: mix(X0, p0[0], ease(k)),
      y: mix(Y0, p0[1], ease(k)) + Math.sin(k * 3.14) * 0.2,
      pose: 'up',
      f: -s,
      v: 0,
      air: 1,
    }));
    this.leg(n * rope.beat, (k) => {
      const a = s * a0 * Math.cos(k * n * Math.PI),
        p = rope.hand(a);
      return { x: p[0], y: p[1], pose: 'swing', f: -s, v: 0, swing: a, rope };
    });
    const e = rope.hand(s * a0 * Math.cos(n * Math.PI));
    this.x = e[0];
    this.y = e[1];
    return this.jump(x, y, up);
  }
  do(pose, d, o = {}) {
    const { x, y, on } = this,
      f0 = o.f;
    return this.leg(d, (k) => ({ x, y: on ? on.at(x) : y, pose, f: f0 ?? 0, v: 0, ground: 1, k }), {
      on,
      ...o,
    });
  }
  mark(name) {
    (this.marks ||= {})[name] = this.t;
    return this;
  }
  at(t) {
    const L = this.legs;
    t = clamp(t, 0, this.t - 1e-4);
    let a = 0,
      b = L.length - 1;
    while (a < b) {
      const m = (a + b + 1) >> 1;
      if (L[m].t0 <= t) a = m;
      else b = m - 1;
    }
    const l = L[a],
      k = clamp((t - l.t0) / Math.max(1e-4, l.t1 - l.t0)),
      r = l.fn(k);
    r.i = a;
    r.leg = l;
    r.k = k;
    r.on = l.on;
    return r;
  }
}
export class Rope {
  constructor(x, y, L, zone, hold) {
    Object.assign(this, { x, y, L, zone, hold, a: 0, w: 0, beat: 0.95 + L * 0.06, hx: x, hy: y - L });
  }
  hand(a) {
    return [this.x + Math.sin(a) * this.L, this.y - Math.cos(a) * this.L - this.hold];
  }
}
