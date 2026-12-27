/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// everything that can be knocked about. The line of a thing is where it is; each of its four colours hangs from it on two springs, a tight one and a loose one
const HZ = [2.1, 1.55, 1.12, 0.82],
  DAMP = [0.3, 0.26, 0.24, 0.3];
export class Things {
  constructor(max = 128) {
    this.max = max;
    this.data = new Float32Array(12 * 4 * max);
    this.n = 1;
    this.list = [null];
    for (let i = 0; i < max; i++) this.data[(i * 12 + 9) * 4 + 3] = 1;
  }
  add(x, y, z, extra = {}) {
    const id = this.n++,
      t = {
        id,
        x,
        y,
        z,
        dx: 0,
        dy: 0,
        dz: 0,
        a: 0,
        k: 1,
        px: 0,
        py: 0,
        pz: 0,
        pa: 0,
        o: new Float64Array(32),
        v: new Float64Array(32),
        boil: 0,
        shake: 0,
        awake: false,
        soft: 1,
        ...extra,
      };
    this.list.push(t);
    const d = this.data,
      k = (id * 12 + 9) * 4;
    d[k] = x;
    d[k + 1] = y;
    d[k + 2] = z;
    d[k + 3] = 1;
    return t;
  }
  kick(t, vx, vy, va = 0, rand = Math.random) {
    for (let i = 0; i < 8; i++) {
      const p = i >> 1,
        l = i & 1 ? 1.45 : 0.8,
        j = 0.7 + 0.6 * rand();
      t.v[i * 4] += vx * l * j;
      t.v[i * 4 + 1] += vy * l * j;
      t.v[i * 4 + 3] += va * l * j * (1 + 0.2 * p);
    }
    t.awake = true;
    t.shake = Math.min(1, t.shake + 0.5);
  }
  update(dt, beat, onHome) {
    let busy = 0;
    const n = Math.max(1, Math.ceil(dt / 0.009)),
      h = dt / n,
      D = this.data;
    for (let q = 1; q < this.n; q++) {
      const t = this.list[q],
        mx = t.dx - t.px,
        my = t.dy - t.py,
        mz = t.dz - t.pz,
        ma = t.a - t.pa;
      t.px = t.dx;
      t.py = t.dy;
      t.pz = t.dz;
      t.pa = t.a;
      if (t.snap) {
        // A fresh print has no previous position on any axis. In
        // particular the plate must not start behind the carriage.
        t.snap = false;
        t.o.fill(0);
        t.v.fill(0);
        t.shake = t.boil = 0;
        t.awake = true;
      } else if (mx || my || mz || ma) {
        for (let i = 0; i < 32; i += 4) {
          t.o[i] -= mx;
          t.o[i + 1] -= my;
          t.o[i + 2] -= mz;
          t.o[i + 3] -= ma;
        }
        t.awake = true;
        t.shake = Math.max(
          t.shake,
          Math.min(1, ((Math.abs(mx) + Math.abs(my) + Math.abs(ma) * 2) / Math.max(dt, 0.001)) * 0.12),
        );
      }
      const k = q * 48;
      if (t.awake) {
        let big = 0;
        for (let i = 0; i < 8; i++) {
          const p = i >> 1,
            w = 6.283 * HZ[p] * (i & 1 ? 0.66 : 1) * t.soft,
            c = 2 * DAMP[p] * w,
            e = i * 4;
          for (let s = 0; s < n; s++)
            for (let j = 0; j < 4; j++) {
              t.v[e + j] += (-w * w * t.o[e + j] - c * t.v[e + j]) * h;
              t.o[e + j] += t.v[e + j] * h;
            }
          for (let j = 0; j < 4; j++) big = Math.max(big, Math.abs(t.o[e + j]) + Math.abs(t.v[e + j]) * 0.08);
        }
        if (big < 0.012 && !(mx || my || ma)) {
          t.o.fill(0);
          t.v.fill(0);
          t.awake = false;
          onHome?.(t);
        }
        for (let i = 0; i < 8; i++) {
          const e = i * 4,
            l = Math.hypot(t.o[e], t.o[e + 1], t.o[e + 2]),
            cap = t.cap || 2.6,
            f = l > 1e-6 ? (Math.tanh(l / cap) * cap) / l : 1;
          D[k + e] = t.o[e] * f;
          D[k + e + 1] = t.o[e + 1] * f;
          D[k + e + 2] = t.o[e + 2] * f;
          D[k + e + 3] = Math.tanh(t.o[e + 3]);
        }
      }
      D[k + 32] = t.dx;
      D[k + 33] = t.dy;
      D[k + 34] = t.dz;
      D[k + 35] = t.a;
      D[k + 39] = t.k;
      if (t.shake > 0.02) {
        if (beat) t.boil = 1 + Math.floor(Math.random() * 900);
        t.shake *= Math.exp(-dt * 3.2);
      } else t.shake = 0;
      D[k + 40] = t.boil;
      D[k + 41] = t.boil ? 0.55 + 0.6 * t.shake : 0;
      if (t.kind !== 'sky' && (t.awake || t.shake)) busy++;
    }
    return busy;
  }
}
export const spring = (s, dt, hz, damp, to = 0) => {
  const n = Math.max(1, Math.ceil(dt / 0.009)),
    h = dt / n,
    w = 6.283 * hz;
  for (let i = 0; i < n; i++) {
    s.v += (-w * w * (s.x - to) - 2 * damp * w * s.v) * h;
    s.x += s.v * h;
  }
  if (Math.abs(s.x - to) + Math.abs(s.v) * 0.05 < (s.e || 1e-4)) {
    s.x = to;
    s.v = 0;
  }
  return s.x;
};
export { HZ, DAMP };
// Height of a washing line over the street. Keep only its four dimensions in the worker message.
export function lineAt({ a, b, y, sag }, x) {
  const t = Math.min(1, Math.max(0, (x - a) / (b - a)));
  return y - sag * 4 * t * (1 - t);
}
