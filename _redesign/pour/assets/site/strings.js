/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Falling liquid. Each thread is a line of small weights joined by thick liquid: gravity stretches it, stickiness holds it back,
// surface tension pulls the ends into drops. When a thread gets too thin it snaps, and the end becomes a drop.
import { clamp, mix, smooth, rng } from './kit/shape.js';
const G = 3.1,
  NU = 0.16,
  SKIN = 0.0052,
  SNAP = 0.0034,
  LONG = 0.085,
  PI = Math.PI;
const rad = (v, l) => Math.sqrt(v / (PI * Math.max(l, 0.004))),
  ballR = (v) => Math.cbrt(v * 0.238732);
let seed = 1;
const rnd = rng(77);
export class Thread {
  // it hangs from (x, y, z). flow is in world volume a second; land is the height where it meets something, or null
  constructor(x, y, z, { land = null, onland = null, wide = 0, held = true, mine = false } = {}) {
    Object.assign(this, { x, y, z, land, onland, wide, held, mine, id: seed++, hang: 0, near: 0 });
    this.Y = [y];
    this.V = [0];
    this.X = [x];
    this.Z = [z];
    this.vol = [];
    this.head = 0;
    this.gone = false;
    this.wave = rnd() * 9;
    this.inn = 0;
    this.live = 0;
  }
  feed(v) {
    this.inn += v;
  }
  get tip() {
    return this.Y[this.Y.length - 1];
  }
  step(dt, out, up = 1) {
    const { Y, V, X, Z, vol } = this;
    this.live += dt;
    let n = Y.length;
    if (this.held) {
      // new liquid comes in at the top
      const v = this.inn;
      this.inn = 0;
      this.rate = mix(this.rate || 0, v / dt, 1 - Math.exp(-dt * 5));
      X[0] = this.x;
      Y[0] = this.y;
      Z[0] = this.z;
      if (this.flip) this.jet = clamp(this.rate / 0.0011, 0, 1.5);
      V[0] = -(this.jet || 0);
      if (n === 1) {
        this.hang += v;
        const R = ballR(this.hang),
          need = 0.021 + (this.id % 5) * 0.0022;
        if (R > need || (this.rate > 9e-4 && this.hang > 2e-5)) {
          Y.push(this.y - 0.012);
          V.push(-0.02);
          X.push(this.x);
          Z.push(this.z);
          vol.push(this.hang * 0.22);
          this.head = this.hang * 0.78;
          this.hang = 0;
          n = 2;
        }
      } else {
        vol[0] += v;
        const len = Y[0] - Y[1];
        if (len > LONG * 0.5) {
          const y = Y[0] - len * 0.45,
            a = vol[0];
          Y.splice(1, 0, y);
          V.splice(1, 0, V[1] * 0.45);
          X.splice(1, 0, this.x);
          Z.splice(1, 0, this.z);
          vol.splice(0, 1, a * 0.45, a * 0.55);
          n++;
        }
      }
    }
    if (n < 2) return;
    const h = this.held ? 1 : 0,
      m = (this.m ||= new Float64Array(64)),
      a = (this.a ||= new Float64Array(64)),
      b = (this.b ||= new Float64Array(64)),
      c = (this.c ||= new Float64Array(64)),
      f = (this.f ||= new Float64Array(64));
    for (let i = 0; i < n; i++)
      m[i] = ((i ? vol[i - 1] : 0) + (i < n - 1 ? vol[i] : 0)) * 0.5 + (i === n - 1 ? this.head : 0) + 1e-9;
    for (let i = 0; i < n; i++) {
      a[i] = c[i] = 0;
      b[i] = m[i];
      f[i] = m[i] * (V[i] - G * up * dt);
    }
    for (let i = 0; i < n - 1; i++) {
      const len = Math.max(0.004, Y[i] - Y[i + 1]),
        A = Math.min(vol[i] / len, 0.0022),
        k = ((3 * NU * A) / Math.max(len, 0.03)) * dt,
        T = PI * SKIN * rad(vol[i], len) * dt * 0.35;
      b[i] += k;
      b[i + 1] += k;
      c[i] -= k;
      a[i + 1] -= k;
      f[i] -= T;
      f[i + 1] += T;
    }
    if (h) {
      b[0] = 1;
      c[0] = 0;
      f[0] = V[0];
    }
    for (let i = 1; i < n; i++) {
      const w = a[i] / b[i - 1];
      b[i] -= w * c[i - 1];
      f[i] -= w * f[i - 1];
    }
    V[n - 1] = f[n - 1] / b[n - 1];
    for (let i = n - 2; i >= 0; i--) V[i] = (f[i] - c[i] * V[i + 1]) / b[i];
    for (let i = h; i < n; i++) {
      V[i] = clamp(V[i], -5.5, 5.5);
      Y[i] += V[i] * dt;
      if (i && Y[i] > Y[i - 1] - 0.003) Y[i] = Y[i - 1] - 0.003;
    }
    // pulled back up by its own weight: what it is made of goes back where it came from
    if (up < 0 && this.held) {
      while (n > 2 && Y[0] - Y[1] < 0.02) {
        this.back = (this.back || 0) + vol.shift();
        for (const q of [Y, V, X, Z]) q.splice(1, 1);
        n--;
      }
      if (n === 2 && Y[0] - Y[1] < 0.02) {
        this.back = (this.back || 0) + vol[0] + this.head;
        for (const q of [Y, V, X, Z]) q.length = 1;
        vol.length = 0;
        this.head = 0;
        this.pour = 0;
        return;
      }
      if (n === 1) return;
    }
    // where it lands, it goes in
    if (this.land !== null)
      while (n > 1 && Y[n - 1] <= this.land + (this.head ? ballR(this.head) * 0.5 : 0)) {
        let v = this.head;
        const sp = -V[n - 1];
        this.onland?.(X[n - 1], this.land, Z[n - 1], v, sp, this);
        this.head = 0;
        if (n > (this.held ? 2 : 1)) {
          const y0 = Y[n - 2],
            y1 = Y[n - 1],
            over = clamp((this.land - y1) / Math.max(0.004, y0 - y1));
          if (over >= 0.999 || y0 <= this.land) {
            this.onland?.(X[n - 1], this.land, Z[n - 1], vol[n - 2], 0, this);
            Y.pop();
            V.pop();
            X.pop();
            Z.pop();
            vol.pop();
            n--;
          } else {
            const u = vol[n - 2] * over;
            vol[n - 2] -= u;
            Y[n - 1] = this.land;
            this.onland?.(X[n - 1], this.land, Z[n - 1], u, 0, this);
            this.pour = 1;
            break;
          }
        } else {
          if (n === 2) {
            const u = vol[0] * 0.5;
            vol[0] -= u;
            this.onland?.(X[1], this.land, Z[1], u, 0, this);
            Y[1] = Math.max(Y[1], this.land);
            this.pour = 1;
          }
          break;
        }
      }
    n = Y.length;
    if (this.land === null && Y[0] < this.floor) this.gone = true;
    if (!this.held && n < 2) {
      this.gone = true;
      return;
    }
    if (n > 2 && Y[n - 2] < this.floor) {
      Y.pop();
      V.pop();
      X.pop();
      Z.pop();
      this.head = 0;
      vol.pop();
      n--;
    }
    // stretched too far: cut in two pieces
    for (let i = 0; i < n - 1; i++) {
      const len = Y[i] - Y[i + 1],
        R = rad(vol[i], len);
      if (len > LONG && n < 60) {
        const v = vol[i] * 0.5;
        Y.splice(i + 1, 0, (Y[i] + Y[i + 1]) / 2);
        V.splice(i + 1, 0, (V[i] + V[i + 1]) / 2);
        X.splice(i + 1, 0, (X[i] + X[i + 1]) / 2);
        Z.splice(i + 1, 0, (Z[i] + Z[i + 1]) / 2);
        vol.splice(i, 1, v, v);
        n++;
        i++;
      } else if (R < SNAP && len > 0.012 && (i || !this.held || vol[i] < 1e-6)) {
        this.snap(i, out);
        return;
      }
    }
    if (n > 40)
      for (let i = 1; i < n - 1; i++)
        if (Y[i - 1] - Y[i + 1] < LONG * 0.4) {
          const v = vol[i - 1] + vol[i];
          vol.splice(i - 1, 2, v);
          Y.splice(i, 1);
          V.splice(i, 1);
          X.splice(i, 1);
          Z.splice(i, 1);
          n--;
          i--;
        }
  }
  snap(i, out) {
    const { Y, V, X, Z, vol } = this,
      t = new Thread(X[i + 1], Y[i + 1], Z[i + 1], {
        land: this.land,
        onland: this.onland,
        held: false,
        mine: this.mine,
      });
    t.floor = this.floor;
    const half = vol[i] / 2;
    t.Y = Y.slice(i + 1);
    t.V = V.slice(i + 1);
    t.X = X.slice(i + 1);
    t.Z = Z.slice(i + 1);
    t.vol = vol.slice(i + 1);
    t.head = this.head + (t.Y.length === 1 ? half : 0);
    if (t.Y.length === 1) {
      t.Y.unshift(t.Y[0] + 0.006);
      t.V.unshift(t.V[0]);
      t.X.unshift(t.X[0]);
      t.Z.unshift(t.Z[0]);
      t.vol.unshift(1e-7);
    }
    t.flip = this.flip;
    t.y = this.y;
    if (t.head + t.vol.reduce((a, b) => a + b, 0) > 6e-7) out.push(t);
    let left = half;
    for (let k = 1; k < i; k++) left += vol[k];
    if (this.held && i < 3) {
      this.hang += left + (vol[0] || 0);
      this.Y.length = this.V.length = this.X.length = this.Z.length = 1;
      this.vol.length = 0;
      this.head = 0;
      this.pour = 0;
      return;
    }
    this.Y.length = this.V.length = this.X.length = this.Z.length = i + 1;
    this.vol.length = i;
    this.head = half;
    if (i === 0) this.gone = !this.held;
    this.pour = 0;
  }
  // half-width at every height, written into the row this thread has in the picture. row: r, x, z, wide
  // a flipped thread falls upwards: worked out hanging down, written upside down
  draw(row, y0, dy, n) {
    const flip = this.flip;
    if (flip) y0 = 2 * this.y - y0 + (n - 1) * dy;
    const { Y, X, Z, vol } = this,
      N = Y.length,
      R = ballR(this.head),
      top = Y[0],
      tip = Y[N - 1],
      put = (k, r, x, z, w) => {
        const o = (flip ? n - 1 - k : k) * 4,
          a = row[o];
        if (a > 0.002 && r > 0) {
          const h = Math.max(0.012 - Math.abs(a - r), 0) / 0.012;
          r = Math.max(a, r) + h * h * 0.003;
          if (a > r) return;
        }
        if (r > a) {
          row[o] = r;
          row[o + 1] = x;
          row[o + 2] = z;
          row[o + 3] = w;
        }
      };
    const k0 = Math.max(0, Math.floor((y0 - top) / dy) - 3),
      k1 = Math.min(n - 1, Math.ceil((y0 - tip + R * 1.3) / dy) + 3);
    if (this.held && (this.hang > 0 || N > 1)) {
      const v = N > 1 ? 0 : this.hang,
        H = ballR(v),
        f = Math.max(H * 1.15, N > 1 ? Math.min(0.03, rad(vol[0], Y[0] - Y[1]) * 1.6 + 0.006) : 0),
        c = top - H * 0.55;
      for (let k = Math.max(0, k0 - 4); k < Math.min(n, k0 + 24); k++) {
        const y = y0 - k * dy,
          u = (y - c) / Math.max(H, 0.001);
        let r = 0;
        if (N === 1) {
          r =
            u < 0
              ? u > -1.15
                ? H * Math.sqrt(Math.max(0, 1 - (u * u) / 1.32))
                : 0
              : H * (1 + 0.25 * Math.min(u, 1.4));
          if (y > top + 0.01) r = 0;
        } else r = f * Math.exp(-Math.max(0, top - y) / 0.022) * (y < top + 0.012 ? 1 : 0);
        if (r > 0.001) put(k, r, this.x, this.z, 0);
      }
    }
    if (N > 1) {
      let i = 0;
      const e = (this.e ||= new Float32Array(66));
      for (let q = 0; q < N - 1; q++)
        e[q] = Math.min(
          0.05,
          rad(vol[q], Math.max(0.03, Y[q] - Y[q + 1])) * Math.min(1, (top - tip) / 0.024),
        );
      for (let q = N - 1; q < 66; q++) e[q] = 0;
      for (let k = k0; k <= k1; k++) {
        const y = y0 - k * dy;
        if (y > top + dy || y < tip - R * 1.3) continue;
        while (i < N - 2 && y < Y[i + 1]) i++;
        const len = Math.max(0.004, Y[i] - Y[i + 1]),
          t = clamp((Y[i] - y) / len),
          l = i ? (e[i - 1] + e[i]) / 2 : e[0],
          g = i < N - 2 ? (e[i] + e[i + 1]) / 2 : e[i],
          m = e[i],
          s = t < 0.5 ? mix(l, m, smooth(0, 1, t * 2)) : mix(m, g, smooth(0, 1, t * 2 - 1));
        let r = y >= tip ? s : 0;
        if (!this.held && !i) r *= Math.sqrt(clamp(t * 1.2 + 0.02));
        if (R > 0.001) {
          const u = (y - tip) / R,
            q = u < 0 ? (u > -1 ? R * Math.sqrt(1 - u * u) : 0) : u < 1 ? R * Math.sqrt(1 - u * u) : 0,
            tear = u > 0 && u < 3.4 ? R * 0.78 * Math.pow(1 - u / 3.4, 2.2) : 0;
          r = Math.max(r, q, tear * (R > 0.012 ? 1 : 0));
        }
        if (this.near && this.pour) {
          /* a rope that piles up coils as it lands */ const u = (y - this.land) / 0.11;
          if (u < 1 && u > -0.1) {
            const c = (1 - u) * (1 - u) * 0.016 * this.near;
            put(
              k,
              r * (1 + 0.35 * (1 - u)),
              mix(X[i], X[i + 1], t) + Math.cos(this.live * 13 + y * 60) * c,
              mix(Z[i], Z[i + 1], t) + Math.sin(this.live * 13 + y * 60) * c,
              0,
            );
            continue;
          }
        }
        const w = this.wide ? this.wide * Math.pow(clamp(1 - (top - y) / (this.neck || 0.9)), 1.35) : 0;
        if (r > 0.0012) put(k, r, mix(X[i], X[i + 1], t), mix(Z[i], Z[i + 1], t), w);
      }
    }
  }
}
// fill the gaps in a row: above and below liquid, minus the distance to it, so the rounded ends stay round
export function close(row, n, dy) {
  let d = 9,
    x = 0,
    z = 0;

  for (let k = 0; k < n; k++) {
    const o = k * 4;
    if (row[o] > 0) {
      d = 0;
      x = row[o + 1];
      z = row[o + 2];
    } else {
      d += dy;
      row[o] = -Math.min(d, 0.5);
      row[o + 1] = x;
      row[o + 2] = z;
      row[o + 3] = 0;
    }
  }
  d = 9;
  for (let k = n - 1; k >= 0; k--) {
    const o = k * 4;
    if (row[o] > 0) {
      d = 0;
      x = row[o + 1];
      z = row[o + 2];
    } else {
      d += dy;
      if (d < -row[o]) {
        row[o] = -Math.min(d, 0.5);
        row[o + 1] = x;
        row[o + 2] = z;
      }
    }
  }
}
export { ballR };
