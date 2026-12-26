/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// What happens when things on a table hit each other. Two shapes, a flat disc and a box, are enough for chips, dice, tiles and cards.
// Contacts are solved by pushing back a little at a time, many times a second. Whatever has come to rest is left alone until something moves it.
export const DISC = 0,
  BOX = 1,
  REST = 0,
  LIVE = 1,
  FLY = 2,
  HELD = 3;
const CELL = 2.3,
  key = (x, z) => (Math.floor(x / CELL) + 4096) * 8192 + Math.floor(z / CELL) + 4096;
const cos8 = [],
  sin8 = [];
for (let i = 0; i < 8; i++) {
  cos8.push(Math.cos((i * Math.PI) / 4 + 0.2));
  sin8.push(Math.sin((i * Math.PI) / 4 + 0.2));
}

export class Table {
  constructor(max, { g = 95, hz = 210 } = {}) {
    const f = (k) => new Float32Array(max * k);
    this.max = max;
    this.n = 0;
    this.p = f(3);
    this.q = f(4);
    this.v = f(3);
    this.w = f(3);
    this.m = f(9);
    this.half = f(3);
    this.im = f(1);
    this.ii = f(3);
    this.I = f(9);
    this.calm = f(1);
    this.rest = f(3);
    this.age = f(1);
    this.till = f(1);
    this.bounce = f(1);
    this.grip = f(1);
    this.kind = new Uint8Array(max);
    this.state = new Uint8Array(max);
    this.cell = new Int32Array(max).fill(-1);
    this.grid = new Map();
    this.live = [];
    this.moved = new Set();
    this.g = g;
    this.dt = 1 / hz;
    this.left = 0;
    this.pairs = [];
    this.hits = [];
    this.floor = null;
    this.walls = null;
    this.t = 0;
    this.push = [];
    this.C = [];
    this.nc = 0;
    this.heard = null;
    this.air = new Map();
  }
  add(kind, half, x, y, z, { mass = 1, bounce = 0.32, grip = 0.5, state = LIVE, q = null } = {}) {
    const i = this.n++;
    this.kind[i] = kind;
    this.half.set(half, i * 3);
    this.im[i] = 1 / mass;
    const [a, b, c] = half;
    this.bounce[i] = bounce;
    this.grip[i] = grip;
    if (kind === DISC) {
      const r2 = a * a;
      this.ii.set(
        [
          1 / ((mass * (3 * r2 + 4 * b * b)) / 12),
          1 / ((mass * r2) / 2),
          1 / ((mass * (3 * r2 + 4 * b * b)) / 12),
        ],
        i * 3,
      );
    } else
      this.ii.set(
        [3 / (mass * (b * b + c * c)), 3 / (mass * (a * a + c * c)), 3 / (mass * (a * a + b * b))],
        i * 3,
      );
    this.q[i * 4 + 3] = 1;
    this.put(i, x, y, z, q);
    this.set(i, state);
    return i;
  }
  put(i, x, y, z, q) {
    this.p[i * 3] = x;
    this.p[i * 3 + 1] = y;
    this.p[i * 3 + 2] = z;
    if (q) this.q.set(q, i * 4);
    this.turn(i);
    this.home(i);
    this.moved.add(i);
  }
  set(i, s) {
    const was = this.state[i];
    this.state[i] = s;
    if (s === LIVE || s === FLY) {
      if (!this.live.includes(i)) this.live.push(i);
      this.calm[i] = 0;
      this.age[i] = 0;
      for (let k = 0; k < 3; k++) this.rest[i * 3 + k] = this.p[i * 3 + k];
    } else {
      const at = this.live.indexOf(i);
      if (at >= 0) this.live.splice(at, 1);
      for (let k = 0; k < 3; k++) this.v[i * 3 + k] = this.w[i * 3 + k] = 0;
    }
    return was;
  }
  wake(i) {
    if (this.state[i] === REST) this.set(i, LIVE);
  }
  home(i) {
    const k = key(this.p[i * 3], this.p[i * 3 + 2]),
      old = this.cell[i];
    if (k === old) return;
    if (old >= 0) {
      const l = this.grid.get(old),
        a = l.indexOf(i);
      l[a] = l[l.length - 1];
      l.pop();
    }
    let l = this.grid.get(k);
    if (!l) this.grid.set(k, (l = []));
    l.push(i);
    this.cell[i] = k;
  }
  turn(i) {
    // matrix, and how hard it is to spin, seen from the room
    const q = this.q,
      a = i * 4,
      x = q[a],
      y = q[a + 1],
      z = q[a + 2],
      w = q[a + 3],
      m = this.m,
      o = i * 9;
    m[o] = 1 - 2 * (y * y + z * z);
    m[o + 1] = 2 * (x * y - z * w);
    m[o + 2] = 2 * (x * z + y * w);
    m[o + 3] = 2 * (x * y + z * w);
    m[o + 4] = 1 - 2 * (x * x + z * z);
    m[o + 5] = 2 * (y * z - x * w);
    m[o + 6] = 2 * (x * z - y * w);
    m[o + 7] = 2 * (y * z + x * w);
    m[o + 8] = 1 - 2 * (x * x + y * y);
    const I = this.I,
      A = this.ii[i * 3],
      B = this.ii[i * 3 + 1],
      C = this.ii[i * 3 + 2];
    for (let r = 0; r < 3; r++)
      for (let c = r; c < 3; c++)
        I[o + r * 3 + c] = I[o + c * 3 + r] =
          m[o + r * 3] * A * m[o + c * 3] +
          m[o + r * 3 + 1] * B * m[o + c * 3 + 1] +
          m[o + r * 3 + 2] * C * m[o + c * 3 + 2];
  }
  near(x, z, r, f) {
    const a = Math.floor((x - r) / CELL),
      b = Math.floor((x + r) / CELL),
      c = Math.floor((z - r) / CELL),
      d = Math.floor((z + r) / CELL);
    for (let i = a; i <= b; i++)
      for (let j = c; j <= d; j++) {
        const l = this.grid.get((i + 4096) * 8192 + j + 4096);
        if (l) for (let k = l.length - 1; k >= 0; k--) f(l[k]);
      }
  }
  kick(i, vx, vy, vz, wx = 0, wy = 0, wz = 0) {
    this.wake(i);
    if (this.state[i] !== LIVE) return;
    const a = i * 3;
    this.v[a] += vx;
    this.v[a + 1] += vy;
    this.v[a + 2] += vz;
    this.w[a] += wx;
    this.w[a + 1] += wy;
    this.w[a + 2] += wz;
    this.calm[i] = 0;
  }
  blast(x, y, z, r, s) {
    const L = [];
    this.near(x, z, r, (i) => {
      if (this.state[i] <= LIVE) L.push(i);
    });
    for (const i of L) {
      const a = i * 3,
        dx = this.p[a] - x,
        dy = this.p[a + 1] - y,
        dz = this.p[a + 2] - z,
        d = Math.hypot(dx, dy, dz) || 1;
      if (d > r) continue;
      const k = s * (1 - d / r) * (0.7 + 0.6 * Math.random()),
        R = () => (Math.random() - 0.5) * k * 0.9;
      this.kick(i, (dx / d) * k * 0.7, k * (0.5 + 0.5 * Math.random()), (dz / d) * k * 0.7, R(), R(), R());
    }
    return L.length;
  }

  step(dt) {
    this.left = Math.min(this.left + dt, 0.05);
    if (!this.live.length && !this.push.length) {
      this.left = 0;
      return;
    }
    {
      const n = this.live.length;
      this.dt = n > 260 ? 1 / 100 : n > 140 ? 1 / 140 : 1 / 210;
    }
    this.find();
    while (this.left >= this.dt) {
      this.left -= this.dt;
      this.tick(this.dt);
    }
    for (const i of this.live) {
      this.home(i);
      this.moved.add(i);
    }
  }
  find() {
    // who is close to whom. Done once a frame, with room to spare
    const { p, state, kind, half } = this,
      P = this.pairs;
    P.length = 0;
    const far = (i) =>
      kind[i] === DISC ? 1.02 * half[i * 3] : Math.hypot(half[i * 3], half[i * 3 + 1], half[i * 3 + 2]);
    for (const i of this.live) {
      if (state[i] !== LIVE) continue;
      const a = i * 3,
        ri = far(i),
        sp = Math.hypot(this.v[a], this.v[a + 1], this.v[a + 2]) * 0.02 + 0.1;
      this.near(p[a], p[a + 2], ri + 1.8 + sp, (j) => {
        if (j === i || state[j] === FLY || (state[j] === LIVE && j < i)) return;
        const b = j * 3,
          dx = p[b] - p[a],
          dy = p[b + 1] - p[a + 1],
          dz = p[b + 2] - p[a + 2],
          r = ri + far(j) + sp;
        if (dx * dx + dy * dy + dz * dz < r * r) P.push(i, j);
      });
    }
  }
  contact(a, b, x, y, z, nx, ny, nz, depth) {
    // n points from b towards a
    let c = this.C[this.nc];
    if (!c)
      c = this.C[this.nc] = {
        a: 0,
        b: 0,
        ax: 0,
        ay: 0,
        az: 0,
        bx: 0,
        by: 0,
        bz: 0,
        nx: 0,
        ny: 0,
        nz: 0,
        k: 0,
        aim: 0,
        jn: 0,
        jx: 0,
        jy: 0,
        jz: 0,
        mu: 0.5,
        kt: 0,
        fb: false,
      };
    const { p, v, w, I } = this,
      i = a * 3;
    c.a = a;
    c.b = b;
    c.ax = x - p[i];
    c.ay = y - p[i + 1];
    c.az = z - p[i + 2];
    c.nx = nx;
    c.ny = ny;
    c.nz = nz;
    c.jn = c.jx = c.jy = c.jz = 0;
    let vx = v[i] + w[i + 1] * c.az - w[i + 2] * c.ay,
      vy = v[i + 1] + w[i + 2] * c.ax - w[i] * c.az,
      vz = v[i + 2] + w[i] * c.ay - w[i + 1] * c.ax,
      e = this.bounce[a],
      mu = this.grip[a];
    const spin = (o, rx, ry, rz) => {
      const cx = ry * nz - rz * ny,
        cy = rz * nx - rx * nz,
        cz = rx * ny - ry * nx,
        O = o * 9;
      return (
        cx * (I[O] * cx + I[O + 1] * cy + I[O + 2] * cz) +
        cy * (I[O + 3] * cx + I[O + 4] * cy + I[O + 5] * cz) +
        cz * (I[O + 6] * cx + I[O + 7] * cy + I[O + 8] * cz)
      );
    };
    c.k = this.im[a] + spin(a, c.ax, c.ay, c.az);
    c.kt = this.im[a] * 2.2;
    c.fb = false;
    if (b >= 0) {
      const j = b * 3;
      c.bx = x - p[j];
      c.by = y - p[j + 1];
      c.bz = z - p[j + 2];
      mu = Math.min(mu, this.grip[b]);
      vx -= v[j] + w[j + 1] * c.bz - w[j + 2] * c.by;
      vy -= v[j + 1] + w[j + 2] * c.bx - w[j] * c.bz;
      vz -= v[j + 2] + w[j] * c.by - w[j + 1] * c.bx;
      const vn = vx * nx + vy * ny + vz * nz;
      if (this.state[b] === REST && vn < (Math.abs(ny) > 0.7 ? -46 : -1.6)) this.wake(b);
      if (this.state[b] === LIVE) {
        c.fb = true;
        c.k += this.im[b] + spin(b, c.bx, c.by, c.bz);
        c.kt += this.im[b] * 2.2;
      }
    }
    const vn = vx * nx + vy * ny + vz * nz;
    c.mu = mu;
    c.aim = depth < 0 ? depth / this.dt : Math.min(4, (Math.max(0, depth - 0.004) * 0.3) / this.dt);
    if (vn < -3) {
      c.aim = Math.max(c.aim, -vn * e);
      if (vn < -7 && this.heard) this.heard(a, b, -vn, x, z);
    }
    this.nc++;
  }
  touch(a, b) {
    // corners and rims of a that are inside b
    const { p, m, half, kind } = this,
      i = a * 3,
      j = b * 3,
      A = a * 9,
      B = b * 9,
      dx = p[j] - p[i],
      dy = p[j + 1] - p[i + 1],
      dz = p[j + 2] - p[i + 2],
      hx = half[i],
      hy = half[i + 1],
      hz = half[i + 2];
    const test = (lx, ly, lz) => {
      const rx = m[A] * lx + m[A + 1] * ly + m[A + 2] * lz,
        ry = m[A + 3] * lx + m[A + 4] * ly + m[A + 5] * lz,
        rz = m[A + 6] * lx + m[A + 7] * ly + m[A + 8] * lz,
        ux = rx - dx,
        uy = ry - dy,
        uz = rz - dz,
        x = m[B] * ux + m[B + 3] * uy + m[B + 6] * uz,
        y = m[B + 1] * ux + m[B + 4] * uy + m[B + 7] * uz,
        z = m[B + 2] * ux + m[B + 5] * uy + m[B + 8] * uz;
      let nx = 0,
        ny = 0,
        nz = 0,
        d;
      const Y = half[j + 1] - Math.abs(y);
      if (Y < 0) return;
      if (kind[b] === DISC) {
        const r = Math.hypot(x, z),
          X = half[j] - r;
        if (X < 0) return;
        const flat =
          Math.abs(m[B + 1] * -dx + m[B + 4] * -dy + m[B + 7] * -dz) > half[j + 1] * 1.15 && Y < 0.16;
        if (flat || Y < X) {
          ny = y < 0 ? -1 : 1;
          d = Y;
        } else {
          nx = x / (r || 1);
          nz = z / (r || 1);
          d = X;
        }
      } else {
        const X = half[j] - Math.abs(x),
          Z = half[j + 2] - Math.abs(z);
        if (X < 0 || Z < 0) return;
        if (Y <= X && Y <= Z) {
          ny = y < 0 ? -1 : 1;
          d = Y;
        } else if (X < Z) {
          nx = x < 0 ? -1 : 1;
          d = X;
        } else {
          nz = z < 0 ? -1 : 1;
          d = Z;
        }
      }
      this.contact(
        a,
        b,
        p[i] + rx,
        p[i + 1] + ry,
        p[i + 2] + rz,
        m[B] * nx + m[B + 1] * ny + m[B + 2] * nz,
        m[B + 3] * nx + m[B + 4] * ny + m[B + 5] * nz,
        m[B + 6] * nx + m[B + 7] * ny + m[B + 8] * nz,
        d,
      );
    };
    if (kind[a] === DISC) {
      const x = m[A] * dx + m[A + 3] * dy + m[A + 6] * dz,
        y = m[A + 1] * dx + m[A + 4] * dy + m[A + 7] * dz,
        z = m[A + 2] * dx + m[A + 5] * dy + m[A + 8] * dz,
        s = y > 0 ? hy : -hy,
        l = Math.hypot(x, z);
      for (let k = 0; k < 8; k++) test(cos8[k] * hx * 0.95, s, sin8[k] * hx * 0.95);
      if (l > 0.02) {
        test((x / l) * hx, 0, (z / l) * hx);
        test((x / l) * hx, s, (z / l) * hx);
      }
    } else for (let k = 0; k < 8; k++) test(k & 1 ? hx : -hx, k & 2 ? hy : -hy, k & 4 ? hz : -hz);
  }
  ground(i) {
    const { p, m, half, v } = this,
      a = i * 3,
      A = i * 9,
      y = p[a + 1],
      hx = half[a],
      hy = half[a + 1],
      hz = half[a + 2],
      off = this.floor;
    let f = 0;
    if (off) {
      f = off(p[a], p[a + 2]);
      if (f < -50) return;
    }
    const reach = Math.max(0, -v[a + 1] * this.dt) + 0.01;
    if (y - f > Math.hypot(hx, hy, hz) + reach) return;
    const put = (lx, ly, lz) => {
      const ry = m[A + 3] * lx + m[A + 4] * ly + m[A + 5] * lz,
        d = f - (y + ry);
      if (d > -reach)
        this.contact(
          i,
          -1,
          p[a] + m[A] * lx + m[A + 1] * ly + m[A + 2] * lz,
          y + ry,
          p[a + 2] + m[A + 6] * lx + m[A + 7] * ly + m[A + 8] * lz,
          0,
          1,
          0,
          d,
        );
    };
    if (this.kind[i] === DISC) {
      let x = -m[A + 3],
        z = -m[A + 5],
        l = Math.hypot(x, z);
      if (l < 0.004) {
        x = 1;
        z = 0;
        l = 1;
      }
      x *= hx / l;
      z *= hx / l;
      const s = m[A + 4] > 0 ? -hy : hy;
      put(x, s, z);
      put(-z, s, x);
      put(z, s, -x);
      put(-x, s, -z);
      put(x, -s, z);
    } else for (let k = 0; k < 8; k++) put(k & 1 ? hx : -hx, k & 2 ? hy : -hy, k & 4 ? hz : -hz);
  }
  tick(h) {
    const { p, v, w, q, state, live } = this;
    this.t += h;
    const drag = Math.exp(-h * 0.5);
    let again = false;
    for (const i of live) {
      const a = i * 3;
      this.age[i] += h;
      v[a + 1] -= this.g * h;
      if (state[i] === FLY && this.age[i] >= this.till[i]) {
        this.land(i);
        state[i] = LIVE;
        this.age[i] = 0;
        again = true;
      }
      const s = Math.hypot(v[a], v[a + 1], v[a + 2]);
      const top = state[i] === FLY ? 90 : 34;
      if (s > top) {
        const k = top / s;
        v[a] *= k;
        v[a + 1] *= k;
        v[a + 2] *= k;
      }
      w[a] *= drag;
      w[a + 1] *= drag;
      w[a + 2] *= drag;
    }
    if (again) this.find();
    this.nc = 0;
    for (let i = live.length - 1; i >= 0; i--) if (state[live[i]] === LIVE) this.ground(live[i]);
    const P = this.pairs;
    for (let k = 0; k < P.length; k += 2) {
      if (state[P[k]] !== LIVE) continue;
      this.touch(P[k], P[k + 1]);
      this.touch(P[k + 1], P[k]);
    }
    for (const f of this.push) f(this, h);
    const C = this.C,
      n = this.nc;
    for (let it = 0; it < 7; it++)
      for (let k = 0; k < n; k++) {
        const c = C[it & 1 ? n - 1 - k : k],
          a = c.a,
          b = c.b,
          fa = state[a] === LIVE,
          fb = b >= 0 && state[b] === LIVE;
        if (!fa && !fb) continue;
        const i = a * 3,
          j = b * 3;
        let vx = 0,
          vy = 0,
          vz = 0;
        if (fa) {
          vx = v[i] + w[i + 1] * c.az - w[i + 2] * c.ay;
          vy = v[i + 1] + w[i + 2] * c.ax - w[i] * c.az;
          vz = v[i + 2] + w[i] * c.ay - w[i + 1] * c.ax;
        }
        if (fb) {
          vx -= v[j] + w[j + 1] * c.bz - w[j + 2] * c.by;
          vy -= v[j + 1] + w[j + 2] * c.bx - w[j] * c.bz;
          vz -= v[j + 2] + w[j] * c.by - w[j + 1] * c.bx;
        }
        const vn = vx * c.nx + vy * c.ny + vz * c.nz;
        let dj = (c.aim - vn) / c.k;
        const old = c.jn;
        c.jn = Math.max(0, old + dj);
        dj = c.jn - old;
        let jx = c.nx * dj,
          jy = c.ny * dj,
          jz = c.nz * dj;
        const tx = vx - c.nx * vn,
          ty = vy - c.ny * vn,
          tz = vz - c.nz * vn,
          ox = c.jx,
          oy = c.jy,
          oz = c.jz;
        let nx = ox - tx / c.kt,
          ny = oy - ty / c.kt,
          nz = oz - tz / c.kt;
        const lim = c.mu * c.jn,
          l = Math.hypot(nx, ny, nz);
        if (l > lim) {
          const s = lim / (l || 1);
          nx *= s;
          ny *= s;
          nz *= s;
        }
        c.jx = nx;
        c.jy = ny;
        c.jz = nz;
        jx += nx - ox;
        jy += ny - oy;
        jz += nz - oz;
        if (fa) this.hit(a, c.ax, c.ay, c.az, jx, jy, jz);
        if (fb) this.hit(b, c.bx, c.by, c.bz, -jx, -jy, -jz);
      }
    for (let k = 0; k < n; k++) {
      const c = C[k];
      if (c.jn > 0 && state[c.a] === LIVE) {
        const i = c.a * 3,
          e = v[i] * v[i] + v[i + 1] * v[i + 1] + v[i + 2] * v[i + 2],
          s = 1 - h * (e < 5 ? 2.2 : 0.35);
        if (e < 5) {
          v[i] *= s;
          v[i + 1] *= s;
          v[i + 2] *= s;
        }
        w[i] *= s;
        w[i + 1] *= s;
        w[i + 2] *= s;
      }
    }
    for (let e = live.length - 1; e >= 0; e--) {
      const i = live[e],
        a = i * 3,
        b = i * 4;
      p[a] += v[a] * h;
      p[a + 1] += v[a + 1] * h;
      p[a + 2] += v[a + 2] * h;
      if (state[i] === FLY) {
        this.glide(i);
        this.turn(i);
        continue;
      }
      const x = q[b],
        y = q[b + 1],
        z = q[b + 2],
        s = q[b + 3],
        X = w[a] * h * 0.5,
        Y = w[a + 1] * h * 0.5,
        Z = w[a + 2] * h * 0.5;
      let nx = x + X * s + Y * z - Z * y,
        ny = y + Y * s + Z * x - X * z,
        nz = z + Z * s + X * y - Y * x,
        ns = s - X * x - Y * y - Z * z;
      const l = 1 / Math.hypot(nx, ny, nz, ns);
      q[b] = nx * l;
      q[b + 1] = ny * l;
      q[b + 2] = nz * l;
      q[b + 3] = ns * l;
      this.turn(i);
      const sp = v[a] ** 2 + v[a + 1] ** 2 + v[a + 2] ** 2,
        sw = w[a] ** 2 + w[a + 1] ** 2 + w[a + 2] ** 2;
      const slack = 1 + Math.max(0, this.age[i] - 1.4) * 5;
      if (sp < 0.16 * slack && sw < 0.3 * slack) {
        this.calm[i] += h;
        if (this.calm[i] > 0.22) this.set(i, REST);
      } else this.calm[i] = Math.max(0, this.calm[i] - h * 2);
      if (
        (p[a] - this.rest[a]) ** 2 + (p[a + 1] - this.rest[a + 1]) ** 2 + (p[a + 2] - this.rest[a + 2]) ** 2 >
        0.004
      ) {
        for (let k = 0; k < 3; k++) this.rest[a + k] = p[a + k];
        this.near(p[a], p[a + 2], 2.1, (j) => {
          if (
            state[j] === REST &&
            Math.abs(p[j * 3 + 1] - p[a + 1]) < 0.62 &&
            p[j * 3 + 1] > p[a + 1] + 0.03 &&
            Math.hypot(p[j * 3] - p[a], p[j * 3 + 2] - p[a + 2]) < 2.02
          )
            this.wake(j);
        });
      } // whatever leaned on it loses its rest
      if (p[a + 1] < -30) {
        this.set(i, REST);
        this.lost?.(i);
      }
    }
  }
  hit(i, rx, ry, rz, jx, jy, jz) {
    const a = i * 3,
      o = i * 9,
      { v, w, I } = this,
      m = this.im[i],
      x = ry * jz - rz * jy,
      y = rz * jx - rx * jz,
      z = rx * jy - ry * jx;
    v[a] += jx * m;
    v[a + 1] += jy * m;
    v[a + 2] += jz * m;
    w[a] += I[o] * x + I[o + 1] * y + I[o + 2] * z;
    w[a + 1] += I[o + 3] * x + I[o + 4] * y + I[o + 5] * z;
    w[a + 2] += I[o + 6] * x + I[o + 7] * y + I[o + 8] * z;
  }
  // throw i so that it comes down flat at x, y, z after t seconds. Until it is nearly there it passes over everything
  toss(i, x, y, z, t, { flips = 0, spin = 0, late = 0.014, yaw = null } = {}) {
    const a = i * 3,
      { p, v, m, q } = this,
      o = i * 9,
      b = i * 4;
    this.set(i, FLY);
    this.till[i] = Math.max(0, t - late);
    const n = Math.max(1, Math.round(t / this.dt));
    v[a] = (x - p[a]) / t;
    v[a + 2] = (z - p[a + 2]) / t;
    v[a + 1] = (y - p[a + 1]) / t + (0.5 * this.g * t * (n + 1)) / n;
    const ux = m[o + 1],
      uy = m[o + 4],
      uz = m[o + 7];
    let ax = uz,
      az = -ux,
      l = Math.hypot(ax, az),
      lean = Math.atan2(l, uy);
    if (l < 1e-3) {
      const r = Math.random() * 6.283;
      ax = Math.cos(r);
      az = Math.sin(r);
      lean = uy > 0 ? 0 : Math.PI;
    } else {
      ax /= l;
      az /= l;
    }
    const s = Math.sin(-lean / 2),
      c = Math.cos(lean / 2),
      Y = c * q[b + 1] - (az * s * q[b] - ax * s * q[b + 2]) * 1,
      W = c * q[b + 3] - (ax * s * q[b] + az * s * q[b + 2]);
    const own = 2 * Math.atan2(Y, W),
      end = (lean > Math.PI / 2 ? 1 : 0) + flips;
    this.air.set(i, {
      ax,
      az,
      lean,
      end: end * Math.PI,
      own,
      spin: yaw == null ? spin : yaw - own,
      t: this.till[i] || 0.01,
    });
  }
  glide(i) {
    const f = this.air.get(i);
    if (!f) return;
    let s = Math.min(1, this.age[i] / f.t);
    const e = s * (1.35 - 0.35 * s),
      a = (f.lean + (f.end - f.lean) * e) / 2,
      y = (f.own + f.spin * s) / 2,
      sa = Math.sin(a),
      ca = Math.cos(a),
      sy = Math.sin(y),
      cy = Math.cos(y),
      b = i * 4;
    this.q[b] = f.ax * sa * cy - f.az * sa * sy;
    this.q[b + 1] = ca * sy;
    this.q[b + 2] = f.az * sa * cy + f.ax * sa * sy;
    this.q[b + 3] = ca * cy;
  }
  land(i) {
    const f = this.air.get(i),
      a = i * 3;
    this.air.delete(i);
    if (!f) return;
    const k = ((f.end - f.lean) * 0.3) / f.t;
    const vy = this.v[a + 1];
    if (vy < -19) this.v[a + 1] = -19;
    this.v[a] *= 0.35;
    this.v[a + 2] *= 0.35;
    this.w[a] = f.ax * k + (Math.random() - 0.5) * 2;
    this.w[a + 1] = (f.spin / f.t) * 0.5;
    this.w[a + 2] = f.az * k + (Math.random() - 0.5) * 2;
  }
}
