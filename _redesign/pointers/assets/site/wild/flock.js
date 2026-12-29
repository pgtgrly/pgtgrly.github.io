/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The waders: white arrows. They stand up and to the left, feed, get startled, go up together, wheel so that the whole flock flashes white and then dark, and come back to where they stood.
import { TAU, clamp, mix, smooth, rng } from './gl.js';
export const LEAN = [-0.3827, 0.9239, 0],
  SIDE = [0.9239, 0.3827, 0];
export class Flock {
  constructor(n, rand) {
    this.n = n;
    this.r = rand;
    for (const k of [
      'x',
      'y',
      'z',
      'u',
      'v',
      'w',
      'hx',
      'hz',
      'hs',
      's',
      'g',
      'clock',
      'ox',
      'oy',
      'oz',
      'ph',
      'roll',
      'late',
      'dip',
      'sx',
      'sy',
    ])
      this[k] = new Float32Array(n);
    this.mode = new Uint8Array(n);
    this.team = new Uint8Array(n);
    this.lean = new Float32Array(n * 2);
    for (let i = 0; i < n; i++) {
      const j = (((i * 0.618) % 1) - 0.5) * 0.13;
      this.lean[i * 2] = LEAN[0] * Math.cos(j) - LEAN[1] * Math.sin(j);
      this.lean[i * 2 + 1] = LEAN[1] * Math.cos(j) + LEAN[0] * Math.sin(j);
      this.ph[i] = rand() * TAU;
      const a = rand() * TAU,
        q = Math.sqrt(rand()),
        b = (rand() - 0.5) * 2;
      this.ox[i] = Math.cos(a) * q;
      this.oz[i] = Math.sin(a) * q;
      this.oy[i] = b * Math.sqrt(1 - q * q * 0.8);
      this.dip[i] = -1 - rand() * 14;
    }
    this.t = 0;
    this.form = null;
    this.cam = { x: 0, wide: 26, far: 95, high: 14, rise: 2, size: 0.8 };
  }
  home(i, x, z, size, team = 0) {
    this.hx[i] = x;
    this.hz[i] = z;
    this.hs[i] = size;
    this.team[i] = team;
  }
  settle(i) {
    this.x[i] = this.hx[i];
    this.y[i] = 0;
    this.z[i] = this.hz[i];
    this.s[i] = this.hs[i];
    this.u[i] = this.v[i] = this.w[i] = 0;
    this.mode[i] = 0;
    this.g[i] = 0;
  }
  air(i, clock = 1e9) {
    this.mode[i] = 1;
    this.g[i] = 1;
    this.clock[i] = clock;
    const c = this.lead(this.team[i], 0);
    this.x[i] = c[0] + this.ox[i] * c[3];
    this.y[i] = Math.max(1, c[1] + this.oy[i] * c[4]);
    this.z[i] = c[2] + this.oz[i] * c[5];
    this.s[i] = this.hs[i] || 0.8;
  }
  // where a team is heading, a little in the past for those further back
  lead(team, late) {
    const t = this.t - late,
      c = this.cam,
      k = team * 2.4;
    const a = Math.sin(t * 0.23 + k) * 0.75 + Math.sin(t * 0.11 + k * 2) * 0.35;
    return [
      c.x + a * c.wide,
      c.high + Math.sin(t * 0.37 + k) * c.rise,
      c.far + Math.sin(t * 0.19 + 1 + k) * c.far * 0.33,
      c.far * 0.17,
      c.far * 0.036,
      c.far * 0.1,
    ];
  }
  up(i, from, hard = 1, wait = 0, stay = 0) {
    if (this.mode[i] === 1) return;
    this.mode[i] = 3;
    this.late[i] = wait;
    this.clock[i] = stay || 3.6 + this.r() * 1.8;
    const d = this.x[i] - from[0],
      l = Math.hypot(d, this.z[i] - from[1]) + 0.1;
    this.sx[i] = (d / l) * 7 * hard + (this.r() - 0.5) * 3;
    this.sy[i] = 5 + this.r() * 4 * hard;
  }
  step(dt, cam) {
    this.cam = cam;
    this.t += dt;
    const { n, x, y, z, u, v, w, mode, clock, late, s, hs, g, ph, roll, dip } = this,
      T = this.t,
      settleSize = 1 - Math.exp(-dt * 6),
      settleHome = 1 - Math.exp(-dt * 5),
      leads = [0, 1, 2].map((k) => [this.lead(k, 0), this.lead(k, 0.1)]);
    for (let i = 0; i < n; i++) {
      const m = mode[i];
      if (m === 3) {
        late[i] -= dt;
        if (late[i] <= 0) {
          mode[i] = 1;
          u[i] = this.sx[i];
          v[i] = this.sy[i];
          w[i] = 2 + this.r() * 5;
        }
        continue;
      }
      if (m === 0) {
        g[i] = Math.max(0, g[i] - dt * 4);
        dip[i] += dt;
        if (dip[i] > 1.1) dip[i] = -4 - this.r() * 22;
        s[i] = mix(s[i], hs[i], settleSize);
        x[i] = mix(x[i], this.hx[i], settleHome);
        z[i] = mix(z[i], this.hz[i], settleHome);
        y[i] = Math.max(0, y[i] - dt * 3);
        continue;
      }
      ph[i] += dt * (m === 2 ? 15 : 9 + 5 * smooth(0, 6, v[i]));
      g[i] = Math.min(1, g[i] + dt * 3.2);
      clock[i] -= dt;
      const size = m === 2 ? hs[i] : this.form ? this.form.size : cam.size;
      s[i] = mix(s[i], size, 1 - Math.exp(-dt * (m === 2 ? 2.4 : 1.2)));
      let tx,
        ty,
        tz,
        k = 2.0,
        c = 1.9,
        vx = 0,
        vy = 0,
        vz = 0;
      if (m === 1) {
        const f = this.form;
        if (f && this.slot && this.slot[i * 2] !== undefined && !Number.isNaN(this.slot[i * 2])) {
          const a = this.slot[i * 2],
            b = this.slot[i * 2 + 1];
          tx = f.x + a * f.k;
          ty = f.y + b * f.k;
          tz = f.z + Math.sin(ph[i] * 0.13 + i) * 0.8 - (this.edge[i] ? 2 : 0);
          k = 5.5;
          c = 3.9;
        } else {
          const L = leads[this.team[i]],
            A = L[0],
            B = L[1],
            q = T * 0.5,
            ca = Math.cos(q),
            sa = Math.sin(q),
            a = this.ox[i],
            b = this.oz[i],
            wob = Math.sin(T * 0.9 + a * 4 + b * 3);
          tx = A[0] + (a * ca - b * sa) * A[3] * (1 + 0.25 * wob);
          tz = A[2] + (a * sa + b * ca) * A[5];
          ty = Math.max(1.2, A[1] + this.oy[i] * A[4] + (a * ca - b * sa) * A[4] * 0.9 * Math.sin(T * 0.41));
          vx = (A[0] - B[0]) * 10;
          vy = (A[1] - B[1]) * 10;
          vz = (A[2] - B[2]) * 10;
        }
        if (clock[i] <= 0 && !this.keep) mode[i] = 2;
      }
      if (mode[i] === 2) {
        const dx = this.hx[i] - x[i],
          dz = this.hz[i] - z[i],
          l = Math.hypot(dx, dz);
        tx = this.hx[i];
        tz = this.hz[i];
        ty = Math.min(5, l * 0.3);
        k = 3.4 + 5 * smooth(3, 0, l);
        c = 3.2 + 3 * smooth(3, 0, l);
        vx = vy = vz = 0;
        if (l < 0.16 && y[i] < 0.22) {
          mode[i] = 0;
          u[i] = v[i] = w[i] = 0;
          continue;
        }
      }
      let ax = (tx - x[i]) * k + (vx - u[i]) * c,
        ay = (ty - y[i]) * k + (vy - v[i]) * c,
        az = (tz - z[i]) * k + (vz - w[i]) * c;
      const lim = this.form ? 220 : 52,
        al = Math.hypot(ax, ay, az);
      if (al > lim) {
        ax *= lim / al;
        ay *= lim / al;
        az *= lim / al;
      }
      u[i] += ax * dt;
      v[i] += ay * dt;
      w[i] += az * dt;
      x[i] += u[i] * dt;
      y[i] += v[i] * dt;
      z[i] += w[i] * dt;
      if (y[i] < 0.05 && v[i] < 0) {
        y[i] = 0.05;
        v[i] = Math.abs(v[i]) * 0.3;
      }
      if (z[i] < cam.near) {
        z[i] = cam.near;
        w[i] = Math.abs(w[i]) * 0.5;
      }
      roll[i] = mix(roll[i], clamp(ax * 0.035, -1, 1), 1 - Math.exp(-dt * 5));
    }
  }
  // put them on the picture
  show(B, x0, x1) {
    const { n, x, y, z, u, v, w, s, g, ph, roll, dip, mode } = this,
      T = this.t;
    for (let i = 0; i < n; i++) {
      if (x[i] < x0 - z[i] * 0.2 || x[i] > x1 + z[i] * 0.2) {
        const f = z[i] * 0.75;
        if (Math.abs(x[i] - (x0 + x1) / 2) > f + 3) continue;
      }
      const k = g[i];
      let fx = this.lean[i * 2],
        fy = this.lean[i * 2 + 1],
        fz = 0,
        sx = fy,
        sy = -fx,
        sz = 0,
        fold = 0,
        hop = 0;
      if (dip[i] > 0 && k < 0.5) {
        const a = Math.sin(clamp(dip[i] / 1.1) * Math.PI) * (1.05 + 0.12 * Math.sin(dip[i] * 26)),
          c = Math.cos(a),
          q = Math.sin(a),
          X = fx,
          Y = fy;
        fx = X * c - Y * q;
        fy = X * q + Y * c;
        sx = fy;
        sy = -fx;
      }
      if (k > 0.001) {
        const sp = Math.hypot(u[i], v[i], w[i]) + 0.6;
        let ax, ay, az, bx, by, bz;
        if (this.form && mode[i] === 1) {
          const a = 0.1 * Math.sin(ph[i] * 0.3);
          ax = LEAN[0];
          ay = LEAN[1];
          az = a;
          bx = SIDE[0];
          by = SIDE[1];
          bz = 0;
          fold = 0.42 * Math.sin(ph[i]) * (0.35 + 0.65 * clamp(sp / 9));
        } else {
          ax = u[i] / sp + 0.001;
          ay = (v[i] / sp) * 0.8 + 0.12;
          az = w[i] / sp;
          let l = Math.hypot(ax, ay, az);
          ax /= l;
          ay /= l;
          az /= l;
          bx = -az;
          by = 0;
          bz = ax;
          l = Math.hypot(bx, bz) || 1;
          bx /= l;
          bz /= l;
          const ux = ay * bz - az * by,
            uy = az * bx - ax * bz,
            uz = ax * by - ay * bx,
            sgn = uy < 0 ? -1 : 1;
          bx *= sgn;
          bz *= sgn;
          const Ux = ux * sgn,
            Uy = uy * sgn,
            Uz = uz * sgn,
            wave = Math.sin(T * 1.25 - this.ox[i] * 1.7 + this.team[i] * 2),
            tip =
              sgn *
                (ax > 0 ? 1 : -1) *
                (mode[i] === 1 && !this.form ? 1.25 * wave * Math.abs(wave) ** 0.3 : 0.5) +
              roll[i] * 0.7,
            c = Math.cos(tip),
            q = Math.sin(tip);
          const X = bx * c + Ux * q,
            Y = by * c + Uy * q,
            Z = bz * c + Uz * q;
          bx = X;
          by = Y;
          bz = Z;
          fold = 0.75 * Math.sin(ph[i]) + 0.12;
        }
        const e = smooth(0, 1, k);
        fx = mix(fx, ax, e);
        fy = mix(fy, ay, e);
        fz = mix(0, az, e);
        let l = Math.hypot(fx, fy, fz) || 1;
        fx /= l;
        fy /= l;
        fz /= l;
        if (this.form && mode[i] === 1) {
          sx = bx;
          sy = by;
          sz = bz;
        } else {
          sx = mix(sx, bx, e);
          sy = mix(sy, by, e);
          sz = mix(0, bz, e);
        }
        const d = sx * fx + sy * fy + sz * fz;
        sx -= d * fx;
        sy -= d * fy;
        sz -= d * fz;
        l = Math.hypot(sx, sy, sz) || 1;
        sx /= l;
        sy /= l;
        sz /= l;
        fold *= e;
      }
      B.put(
        x[i],
        y[i] + hop,
        z[i],
        s[i],
        fx,
        fy,
        fz,
        fold,
        sx,
        sy,
        sz,
        0,
        this.form && mode[i] === 1 && this.edge[i] ? 1 : 0,
        0,
        0,
        0,
        1,
        i,
      );
    }
  }
}
// places to stand along some lines, never closer than the gap
export function seats(seg, thick, gap, most) {
  // Reuse arclengths and normals across every placement. Each trial
  // used to remeasure the whole line from the first letter onward.
  let total = 0;
  const spans = [];
  for (const [x, y, X, Y] of seg) {
    const dx = X - x,
      dy = Y - y,
      length = Math.hypot(dx, dy);
    if (length === 0) continue;
    spans.push({ x, y, dx, dy, start: total, end: total + length, inv: 1 / length });
    total += length;
  }
  if (!spans.length) return [];
  const limit = gap * gap,
    r = rng(11),
    cell = gap,
    grid = new Map(),
    out = [];
  for (let k = 0; k < 26000 && out.length < most; k++) {
    const l = r() * total;
    let lo = 0,
      hi = spans.length - 1;
    while (lo < hi) {
      const mid = (lo + hi) >> 1;
      if (l < spans[mid].end) hi = mid;
      else lo = mid + 1;
    }
    const g = spans[lo],
      f = (l - g.start) * g.inv,
      e = (r() * 2 - 1) * thick * g.inv,
      px = g.x + g.dx * f - g.dy * e,
      py = g.y + g.dy * f + g.dx * e,
      cx = Math.floor(px / cell),
      cy = Math.floor(py / cell);
    let ok = true;
    for (let a = -1; a < 2 && ok; a++)
      for (let b = -1; b < 2; b++) {
        const near = grid.get((cx + a) * 9999 + cy + b);
        if (!near) continue;
        for (const [x, y] of near) {
          const dx = x - px,
            dy = (y - py) * 0.92;
          if (dx * dx + dy * dy < limit) {
            ok = false;
            break;
          }
        }
      }
    if (!ok) continue;
    const key = cx * 9999 + cy,
      p = [px, py];
    let list = grid.get(key);
    if (!list) grid.set(key, (list = []));
    list.push(p);
    out.push(p);
  }
  return out;
}
