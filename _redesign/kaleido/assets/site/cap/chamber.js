/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The end cap: a flat box of thick oil, walled by the mirrors. Things in it sink, roll, lean on one another and are carried round when you turn it.
import { clamp, mix, TAU, rng } from '../tools.js';
const r = rng(23);
export function rot(m, x, y, z) {
  // turn a 3 by 3 matrix (columns) a little about an axis in the room
  const l = Math.hypot(x, y, z);
  if (l < 1e-5) return;
  const a = x / l,
    b = y / l,
    c = z / l,
    s = Math.sin(l),
    k = 1 - Math.cos(l);
  for (let i = 0; i < 9; i += 3) {
    const u = m[i],
      v = m[i + 1],
      w = m[i + 2],
      d = a * u + b * v + c * w;
    m[i] = u + s * (b * w - c * v) + k * (a * d - u);
    m[i + 1] = v + s * (c * u - a * w) + k * (b * d - v);
    m[i + 2] = w + s * (a * v - b * u) + k * (c * d - w);
  }
}
export class Chamber {
  constructor() {
    this.all = [];
    this.t = 0;
    this.knock = 0;
  }
  add(t) {
    const a = r() * TAU;
    Object.assign(t, {
      x: 0,
      y: 0,
      a,
      vx: 0,
      vy: 0,
      w: 0,
      px: 0,
      py: 0,
      loose: 0,
      tx: r() * 6,
      ty: r() * 6,
      m: [1, 0, 0, 0, 1, 0, 0, 0, 1],
      s: t.size || t.base,
      home: null,
      grab: null,
      in: true,
      k: 1,
      seed: r(),
      ...t,
    });
    rot(t.m, (r() - 0.5) * 0.9, (r() - 0.5) * 0.9, a);
    this.all.push(t);
    return t;
  }
  // walls: [nx, ny, d]. boxes: words, which are solid. om: how fast the cap is turning
  step(dt, { walls, round, boxes, om, down = 1, stir = null, pull = 0 }) {
    if (dt <= 0) return;
    this.t += dt;
    const T = this.all,
      n = T.length,
      turning = Math.min(1, Math.abs(om) * 1.3),
      t0 = this.t;
    for (const t of T) {
      if (!t.in && t.k < 0.02) continue;
      t.k += ((t.in ? 1 : 0) - t.k) * Math.min(1, dt * 5);
      t.s += (t.size * t.k - t.s) * Math.min(1, dt * 4);
      let ox = -om * t.y * 0.9,
        oy = om * t.x * 0.9;
      ox += Math.sin(t.y * 0.011 + t0 * 0.23) * 3.2;
      oy += Math.cos(t.x * 0.009 - t0 * 0.19) * 3.2;
      let vx = ox - t.x * pull * 3,
        vy = oy - t.y * pull * 3 + down * t.sink * (1 - 0.35 * turning),
        stiff = 4.5 + pull * 6;
      const g = t.grab || (turning < 0.5 || t.keep ? t.home : null);
      if (t.grab) {
        vx = (g.x - t.x) * 11;
        vy = (g.y - t.y) * 11;
        stiff = 16;
      } else if (g) {
        const k = 1 - turning;
        vx = mix(vx, clamp((g.x - t.x) * 3.6, -900, 900), k);
        vy = mix(vy, clamp((g.y - t.y) * 3.6, -900, 900), k);
        stiff = 7;
      }
      if (stir && !g) {
        const dx = t.x - stir.x,
          dy = t.y - stir.y,
          d2 = dx * dx + dy * dy,
          R = stir.r;
        if (d2 < R * R) {
          const f = (1 - Math.sqrt(d2) / R) ** 2;
          vx += stir.vx * f * 1.5 + dx * f * 0.7;
          vy += stir.vy * f * 1.5 + dy * f * 0.7;
        }
      }
      t.loose = Math.max(0, t.loose - dt);
      const q = t.loose > 0 ? 0.8 : stiff,
        e = 1 - Math.exp(-dt * q);
      t.vx += (vx - t.vx) * e;
      t.vy += (vy - t.vy) * e;
      t.px = t.x;
      t.py = t.y;
      t.x += t.vx * dt;
      t.y += t.vy * dt;
      let w = om * 0.8;
      if (g && !t.grab) {
        let d = (g.a || 0) - t.a;
        d -= Math.round(d / TAU) * TAU;
        w = d * 5 * (1 - turning);
      }
      t.w += (w - t.w) * Math.min(1, dt * (g ? 9 : 2.4));
    }
    // nothing may be in the same place
    for (let it = 0; it < 4; it++) {
      for (let i = 0; i < n; i++) {
        const a = T[i];
        if (a.k < 0.1) continue;
        const ca = Math.cos(a.a),
          sa = Math.sin(a.a);
        for (let j = i + 1; j < n; j++) {
          const b = T[j];
          if (b.k < 0.1 || (a.layer !== b.layer && !a.home && !b.home)) continue;
          const R = (a.reach || 1) * a.s + (b.reach || 1) * b.s,
            X = b.x - a.x,
            Y = b.y - a.y;
          if (X > R || X < -R || Y > R || Y < -R) continue;
          if (a.home && b.home) continue;
          const cb = Math.cos(b.a),
            sb = Math.sin(b.a),
            wa = a.grab ? 0.02 : a.home ? 0.0004 : 1 / (a.heavy || 1),
            wb = b.grab ? 0.02 : b.home ? 0.0004 : 1 / (b.heavy || 1);
          for (const p of a.cs) {
            const ax = (ca * p[0] - sa * p[1]) * a.s,
              ay = (sa * p[0] + ca * p[1]) * a.s;
            for (const q of b.cs) {
              const bx = (cb * q[0] - sb * q[1]) * b.s,
                by = (sb * q[0] + cb * q[1]) * b.s;
              let dx = b.x + bx - a.x - ax,
                dy = b.y + by - a.y - ay;
              const m = p[2] * a.s + q[2] * b.s,
                d2 = dx * dx + dy * dy;
              if (d2 >= m * m) continue;
              const d = Math.sqrt(d2) || 0.01,
                o = ((m - d) * 0.55) / (wa + wb);
              dx *= o / d;
              dy *= o / d;
              a.x -= dx * wa;
              a.y -= dy * wa;
              b.x += dx * wb;
              b.y += dy * wb;
              if (!a.home) a.w -= ((ax * dy - ay * dx) / (a.s * a.s)) * 2.2;
              if (!b.home) b.w += ((bx * dy - by * dx) / (b.s * b.s)) * 2.2;
            }
          }
        }
      }
      for (const t of T) {
        if (t.k < 0.1) continue;
        const free = !t.home || t.loose > 0 || turning > 0.5,
          R = t.s * 0.52;
        if (round) {
          const d = Math.hypot(t.x, t.y),
            m = round + t.s * 0.3 - R;
          if (d > m) {
            t.x *= m / d;
            t.y *= m / d;
          }
        } else
          for (const [nx, ny, d] of walls) {
            const o = t.x * nx + t.y * ny - d + R * 0.3;
            if (o > 0) {
              t.x -= nx * o;
              t.y -= ny * o;
            }
          }
        if (free)
          for (const [x0, y0, x1, y1] of boxes) {
            const s = t.s * (t.flat || 0.97),
              X0 = x0 - s,
              X1 = x1 + s,
              Y0 = y0 - s,
              Y1 = y1 + s;
            if (t.x > X0 && t.x < X1 && t.y > Y0 && t.y < Y1) {
              const l = t.x - X0,
                q = X1 - t.x,
                u = t.y - Y0,
                v = Y1 - t.y,
                m = Math.min(l, q, u, v),
                f = it > 2 ? 0.92 : 0.5;
              if (m === u) t.y -= u * f;
              else if (m === v) t.y += v * f;
              else if (m === l) t.x -= l * f;
              else t.x += q * f;
            }
          }
      }
    }
    let bump = 0;
    for (const t of T) {
      const vx = (t.x - t.px) / dt,
        vy = (t.y - t.py) / dt,
        hit = Math.hypot(vx - t.vx, vy - t.vy);
      if (hit > 60 && t.k > 0.5) bump = Math.max(bump, hit);
      t.vx = mix(t.vx, vx, 0.7);
      t.vy = mix(t.vy, vy, 0.7);
      const sp = Math.hypot(t.vx, t.vy);
      if (sp > 1500) {
        t.vx *= 1500 / sp;
        t.vy *= 1500 / sp;
      }
      t.w = clamp(t.w, -7, 7);
      t.a += t.w * dt;
      const roll = t.home && !t.grab ? 0.1 : 1,
        lx = (-t.vy / Math.max(12, t.s)) * dt * 0.55 * roll,
        ly = (t.vx / Math.max(12, t.s)) * dt * 0.55 * roll;
      if (t.kind !== 'baked') rot(t.m, -lx, ly, -t.w * dt);
      else {
        t.tx += ly * 0.7;
        t.ty += lx * 0.7;
      }
    }
    this.knock = bump;
  }
}
