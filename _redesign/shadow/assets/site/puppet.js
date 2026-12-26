/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// A puppet is flat pieces on string hinges, worked by rods. This moves the pieces; the drawing is in cast.js.
import { clamp, TAU } from './kit/shape.js';
const wrap = (a) => a - TAU * Math.round(a / TAU);

export class Puppet {
  constructor({ scale = 1, d = 0.22, tilt = 0.0016 } = {}) {
    Object.assign(this, {
      x: 0,
      y: 0,
      a: 0,
      turn: 0,
      turnTo: 0,
      scale,
      d,
      tilt,
      lift: 0,
      list: [],
      by: {},
      vx: 0,
      vy: 0,
      fade: 1,
      rods: [],
      show: true,
      held: false,
    });
  }
  // at: where on the parent it hangs. rest: angle. swing: > 0 lets it dangle, bigger is quicker
  add(
    name,
    piece,
    parent,
    at = [0, 0],
    { a = 0, swing = 0, drag = 2.2, limit = 2.2, dz = 0, flip = 1 } = {},
  ) {
    const n = {
      name,
      piece,
      parent: parent ? this.by[parent] : null,
      at,
      a,
      rest: a,
      to: a,
      swing,
      drag,
      limit,
      v: 0,
      dz,
      k: 9,
      flip,
    };
    this.list.push(n);
    this.by[name] = n;
    return this;
  }
  // a chain of the same hinge, for tails, trunks, fuses
  chain(name, pieces, parent, at, step, o = {}) {
    pieces.forEach((p, i) =>
      this.add(name + i, p, i ? name + (i - 1) : parent, i ? [0, step] : at, {
        ...o,
        a: i ? o.curl || 0 : o.a || 0,
      }),
    );
    return this;
  }
  rod(name, at, len = 520, lean = 0) {
    this.rods.push({ n: this.by[name], at, len, lean, a: 0, v: 0 });
    return this;
  }
  set(name, a, k) {
    const n = this.by[name];
    if (n) {
      n.to = a;
      if (k) n.k = k;
    }
    return this;
  }
  snap(name, a) {
    const n = this.by[name];
    if (n) {
      n.to = n.a = a;
      n.v = 0;
    }
    return this;
  }
  step(dt, t) {
    const ax = (this.x - (this.px ?? this.x)) / Math.max(dt, 0.001),
      ay = (this.y - (this.py ?? this.y)) / Math.max(dt, 0.001);
    this.px = this.x;
    this.py = this.y;
    const jx = clamp((ax - this.vx) * 0.5, -6, 6),
      jy = clamp((ay - this.vy) * 0.5, -6, 6);
    this.vx += (ax - this.vx) * Math.min(1, dt * 14);
    this.vy += (ay - this.vy) * Math.min(1, dt * 14);
    const f = Math.cos(this.turn) < 0 ? -1 : 1;
    this.turn += (this.turnTo - this.turn) * Math.min(1, dt * 7);
    for (const n of this.list) {
      n.w = (n.parent ? n.parent.w : this.a) + n.a;
      if (n.swing) {
        const g = n.swing * (1 + jy * 0.1);
        n.v += (-Math.sin(wrap(n.w - n.rest * 0)) * g - n.v * n.drag + jx * f * n.swing * 0.16) * dt;
        n.a = clamp(n.a + n.v * dt, n.rest - n.limit, n.rest + n.limit);
      } else n.a += (n.to - n.a) * Math.min(1, dt * n.k);
    }
    for (const r of this.rods) {
      r.v += (-r.a * 26 - r.v * 3 + jx * 2) * dt;
      r.a += r.v * dt;
    }
  }
  // work out where every piece is. frames are [a, b, c, d, x, y] from piece units to puppet units
  pose() {
    for (const n of this.list) {
      const c = Math.cos(n.a),
        s = Math.sin(n.a),
        f = n.flip;
      if (!n.parent) {
        const C = Math.cos(this.a),
          S = Math.sin(this.a);
        n.m = mul([C, S, -S, C, 0, 0], [c * f, s * f, -s, c, n.at[0], n.at[1]]);
      } else n.m = mul(n.parent.m, [c * f, s * f, -s, c, n.at[0], n.at[1]]);
    }
    return this;
  }
  point(name, x = 0, y = 0) {
    const n = this.by[name],
      m = n.m || this.pose().by[name].m,
      q = [m[0] * x + m[2] * y + m[4], m[1] * x + m[3] * y + m[5]],
      k = this.scale / 100;
    return [this.x + q[0] * Math.cos(this.turn) * k, this.y - q[1] * k];
  }
  // put the end of a two-piece limb at a place on the stage. bend: which way the elbow goes
  reach(upper, lower, l1, l2, X, Y, bend = 1, k) {
    this.pose();
    const n = this.by[upper],
      pm = n.parent ? n.parent.m : [1, 0, 0, 1, 0, 0],
      c = Math.cos(this.turn) || 1e-3,
      s = this.scale / 100,
      qx = (X - this.x) / (Math.abs(c) < 0.3 ? 0.3 * Math.sign(c) : c) / s,
      qy = -(Y - this.y) / s,
      dx = qx - pm[4],
      dy = qy - pm[5],
      ip = [pm[0] * dx + pm[1] * dy, pm[2] * dx + pm[3] * dy],
      ex = ip[0] - n.at[0],
      ey = ip[1] - n.at[1],
      L = clamp(Math.hypot(ex, ey), Math.abs(l1 - l2) + 2, l1 + l2 - 1),
      a = Math.acos(clamp((l1 * l1 + L * L - l2 * l2) / (2 * l1 * L), -1, 1)),
      b = Math.acos(clamp((l1 * l1 + l2 * l2 - L * L) / (2 * l1 * l2), -1, 1)),
      dir = Math.atan2(-ex, ey);
    this.aim(upper, dir + a * bend, k);
    this.aim(lower, -(Math.PI - b) * bend, k);
    return this;
  }
  // bend a chain of n pieces so its end finds a place on the stage, a little closer each frame
  curl(name, n, len, X, Y, dt) {
    const k = 1 - Math.exp(-dt * 16);
    for (let pass = 0; pass < 3; pass++)
      for (let i = n - 1; i >= 0; i--) {
        this.pose();
        const e = this.point(name + (n - 1), 0, len),
          b = this.point(name + i),
          q = this.by[name + i],
          a = wrap(
            Math.atan2(e[1] - b[1], (e[0] - b[0]) * (Math.cos(this.turn) < 0 ? -1 : 1)) -
              Math.atan2(Y - b[1], (X - b[0]) * (Math.cos(this.turn) < 0 ? -1 : 1)),
          );
        q.a = q.to = clamp(q.a + a * k * 0.5, i ? -0.62 : -1.9, i ? 0.62 : 0.8);
      }
  }
  aim(name, a, k) {
    const n = this.by[name];
    n.to = n.a + wrap(a - n.a);
    if (k) n.k = k;
  }
  draw(light) {
    if (!this.show || this.fade < 0.01) return;
    this.pose();
    const s = this.scale / 100,
      c = Math.cos(this.turn),
      sn = Math.sin(this.turn),
      D = this.d + this.lift;
    for (const n of this.list) {
      if (n.hide) continue;
      let m = n.m,
        ox = 0,
        oy = 0,
        od = 0;
      const f = n.fx;
      if (f && f.k > 0.001) {
        const A = f.a * f.k,
          u = Math.cos(A),
          v = Math.sin(A);
        m = [u * m[0] - v * m[1], v * m[0] + u * m[1], u * m[2] - v * m[3], v * m[2] + u * m[3], m[4], m[5]];
        ox = f.x * f.k;
        oy = f.y * f.k;
        od = f.d * f.k;
      }
      light.draw(
        n.piece,
        [
          m[0] * c * s,
          -m[1] * s,
          m[2] * c * s,
          -m[3] * s,
          this.x + m[4] * c * s + ox,
          this.y - m[5] * s + oy,
        ],
        [
          D + od + n.dz - this.tilt * m[5] + sn * m[4] * s,
          sn * m[0] * s - this.tilt * m[1],
          sn * m[2] * s - this.tilt * m[3],
        ],
        this.fade * (n.fade ?? 1),
        n.tint,
      );
    }
    for (const r of this.rods) {
      if (r.n.hide || r.n.nor || r.n.fx) continue;
      const m = r.n.m,
        x = m[0] * r.at[0] + m[2] * r.at[1] + m[4],
        y = m[1] * r.at[0] + m[3] * r.at[1] + m[5],
        a = r.lean + r.a,
        L = r.len / 100;
      light.draw(
        Puppet.stick,
        [
          s * 0.9 + 0.1 * 0.01,
          0,
          Math.sin(a) * L * 0.01,
          -Math.cos(a) * L * 0.01,
          this.x + x * c * s,
          this.y - y * s,
        ],
        [D + 0.02 - this.tilt * y, 0, 0.024],
        this.fade * (r.n.fade ?? 1),
      );
    }
  }
  // is this place on the cloth on the puppet's shadow? lamp is [x, y, D]
  hit(X, Y, lamp, slack = 0.12) {
    if (!this.show || this.fade < 0.5) return false;
    const w = (lamp[2] - this.d - this.lift) / lamp[2],
      x = lamp[0] + (X - lamp[0]) * w,
      y = lamp[1] + (Y - lamp[1]) * w,
      s = this.scale / 100,
      c = Math.cos(this.turn) || 0.01;
    const qx = (x - this.x) / c / s,
      qy = -(y - this.y) / s;
    for (const n of this.list) {
      if (n.hide || !n.m) continue;
      const m = n.m,
        dx = qx - m[4],
        dy = qy - m[5],
        u = m[0] * dx + m[1] * dy,
        v = m[2] * dx + m[3] * dy,
        p = n.piece,
        e = slack / s;
      if (u > p.x + 6 - e && u < p.x + p.w - 6 + e && v > p.y + 6 - e && v < p.y + p.h - 6 + e) return n;
    }
    return false;
  }
}
export const mul = (p, q) => [
  p[0] * q[0] + p[2] * q[1],
  p[1] * q[0] + p[3] * q[1],
  p[0] * q[2] + p[2] * q[3],
  p[1] * q[2] + p[3] * q[3],
  p[0] * q[4] + p[2] * q[5] + p[4],
  p[1] * q[4] + p[3] * q[5] + p[5],
];
