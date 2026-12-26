/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The track: one closed loop. A marble's place is worked out once for every sixtieth of a second of the whole trip,
// so any number of marbles can share it, and the machine can be run backwards.
import { clamp, mix } from '../kit/shape.js';

export const R = 0.36; // a marble's radius
export const GAUGE = 0.34; // half the width between the two rails
export const SEAT = 0.29; // how far the rails sit behind the marble's middle
export const STEP = 1 / 60; // the seconds between two places on the track
export const G = 24; // how hard things fall
export const GAP = 0.3; // the seconds between two marbles
const add = (a, b, k = 1) => [a[0] + b[0] * k, a[1] + b[1] * k, a[2] + b[2] * k],
  sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]],
  dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2],
  len = (a) => Math.hypot(a[0], a[1], a[2]);
export const norm = (a) => {
  const l = len(a) || 1;
  return [a[0] / l, a[1] / l, a[2] / l];
};
export const cross = (a, b) => [
  a[1] * b[2] - a[2] * b[1],
  a[2] * b[0] - a[0] * b[2],
  a[0] * b[1] - a[1] * b[0],
];

// round the corners of a line, the way wire bends round a peg
function bend(pts, r) {
  const out = [pts[0]];
  for (let i = 1; i < pts.length - 1; i++) {
    const a = pts[i - 1],
      b = pts[i],
      c = pts[i + 1],
      u = sub(a, b),
      v = sub(c, b),
      lu = len(u),
      lv = len(v),
      k = Math.min(b[3] ?? r, lu * 0.48, lv * 0.48);
    if (k < 0.02 || lu < 0.02 || lv < 0.02) {
      out.push(b);
      continue;
    }
    const p = add(b, norm(u), k),
      q = add(b, norm(v), k);
    for (let j = 0; j <= 7; j++) {
      const t = j / 7;
      out.push([0, 1, 2].map((n) => (1 - t) * (1 - t) * p[n] + 2 * t * (1 - t) * b[n] + t * t * q[n]));
    }
  }
  out.push(pts.at(-1));
  return out;
}
const DS = 0.1;
function even(pts) {
  // equal steps along the line, then ironed a little
  const L = [0];
  for (let i = 1; i < pts.length; i++) L.push(L[i - 1] + len(sub(pts[i], pts[i - 1])));
  const n = Math.max(2, Math.round(L.at(-1) / DS)),
    out = [];
  let k = 1;
  for (let i = 0; i <= n; i++) {
    const s = (L.at(-1) * i) / n;
    while (k < L.length - 1 && L[k] < s) k++;
    const t = clamp((s - L[k - 1]) / (L[k] - L[k - 1] || 1));
    out.push([0, 1, 2].map((j) => mix(pts[k - 1][j], pts[k][j], t)));
  }
  for (let p = 0; p < 5; p++)
    for (let i = 1; i < out.length - 1; i++)
      for (let j = 0; j < 3; j++) out[i][j] = out[i][j] * 0.5 + (out[i - 1][j] + out[i + 1][j]) * 0.25;
  return out;
}

export class Track {
  constructor() {
    this.P = [];
    this.N = [];
    this.S = [];
    this.v = 6;
    this.s = 0;
    this.wires = [];
    this.marks = {};
    this.last = null;
    this.nn = [0, 0, 1];
  }
  get t() {
    return this.P.length * STEP;
  }
  mark(name) {
    this.marks[name] = this.t;
    return this;
  }
  push(p, n) {
    if (this.last) this.s += len(sub(p, this.last));
    this.last = p;
    this.P.push(p);
    this.N.push(n);
    this.S.push(this.s);
  }
  // a stretch of rail. "face" true: the wire lies flat against the wall and the marble runs in front of it (the letters)
  rail(pts, { r = 0.7, face = false, vmin = 3.2, vmax = 17, drag = 0.012, style = 0, times = {} } = {}) {
    const q = even(bend(pts, r)),
      n = q.length,
      T = q.map((_, i) => norm(sub(q[Math.min(n - 1, i + 1)], q[Math.max(0, i - 1)]))),
      V = new Float32Array(n),
      N = [];
    let v = clamp(this.v, vmin, vmax),
      nn = this.nn;
    for (let i = 0; i < n; i++) {
      V[i] = v;
      if (i < n - 1) {
        const dy = q[i + 1][1] - q[i][1];
        let e = v * v - 2 * G * (5 / 7) * dy - 2 * drag * v * v * DS;
        v = clamp(Math.sqrt(Math.max(e, 0)), vmin, vmax);
      }
    }
    for (let i = 0; i < n; i++) {
      const t = T[i];
      let w;
      if (face) {
        w = [0, 0, nn[2] < -0.05 ? -1 : 1];
        if (q[i][2] > -0.6) w = [0, 0, 1];
      } else {
        const a = T[Math.max(0, i - 4)],
          b = T[Math.min(n - 1, i + 4)],
          ds = DS * (Math.min(n - 1, i + 4) - Math.max(0, i - 4)) || 1,
          k = (V[i] * V[i]) / ds;
        w = norm([(b[0] - a[0]) * k, (b[1] - a[1]) * k + G * 0.8, (b[2] - a[2]) * k]);
      }
      nn = add(nn, w, face ? 0.07 : 0.09);
      nn = add(nn, t, -dot(nn, t));
      if (len(nn) < 1e-3) nn = Math.abs(t[2]) > 0.7 ? [0, 1, 0] : [0, 0, 1];
      nn = norm(nn);
      N.push(nn);
    }
    this.nn = nn;
    this.wires.push({ q, N, T, face, style });
    let s = 0,
      base = this.t;
    for (let guard = 0; guard < 36000; guard++) {
      const f = s / DS,
        i = f | 0;
      if (i >= n - 1) break;
      const k = f - i,
        vv = mix(V[i], V[i + 1], k);
      this.push(
        [0, 1, 2].map((j) => mix(q[i][j], q[i + 1][j], k)),
        norm([0, 1, 2].map((j) => mix(N[i][j], N[i + 1][j], k))),
      );
      s += vv * STEP;
    }
    this.v = v;
    return { t0: base, t1: this.t, q, V };
  }
  // through the air to a place, arriving after "time" seconds
  fly(to, time) {
    const a = this.last,
      n = Math.max(1, Math.round(time / STEP)),
      T = n * STEP,
      vy = (to[1] - a[1] + 0.5 * G * T * T) / T;
    for (let i = 1; i <= n; i++) {
      const t = i * STEP;
      this.push(
        [mix(a[0], to[0], t / T), a[1] + vy * t - 0.5 * G * t * t, mix(a[2], to[2], t / T)],
        [0, 1, 0],
      );
    }
    this.v = Math.hypot((to[0] - a[0]) / T, (to[2] - a[2]) / T);
    return this;
  }
  along(f, time) {
    const n = Math.max(1, Math.round(time / STEP));
    for (let i = 1; i <= n; i++) {
      const [p, m = [0, 0, 1]] = f(i / n);
      this.push(p, m);
    }
    return this;
  }
  freeze() {
    const n = this.P.length,
      a = (this.a = new Float32Array(n * 7));
    for (let i = 0; i < n; i++) {
      a.set(this.P[i], i * 7);
      a.set(this.N[i], i * 7 + 3);
      a[i * 7 + 6] = this.S[i];
    }
    this.n = n;
    this.T = n * STEP;
    return this;
  }
  at(t, o) {
    const n = this.n;
    let f = (t / STEP) % n;
    if (f < 0) f += n;
    const i = f | 0,
      k = f - i,
      a = this.a,
      p = i * 7,
      q = ((i + 1) % n) * 7,
      j = i + 1 === n && Math.abs(a[p + 1] - a[q + 1]) > 3 ? 0 : k;
    o.x = a[p] + (a[q] - a[p]) * j;
    o.y = a[p + 1] + (a[q + 1] - a[p + 1]) * j;
    o.z = a[p + 2] + (a[q + 2] - a[p + 2]) * j;
    o.nx = a[p + 3];
    o.ny = a[p + 4];
    o.nz = a[p + 5];
    o.i = i;
    return o;
  }
}
