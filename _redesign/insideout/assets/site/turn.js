/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// A ball turned inside out, through itself, with no cut and no crease.
// A point is named by phi (round the ball) and tau (pole to pole). At any moment t the cloth is Turn(phi) · V(tau, a), a = folds × phi, where V is a short sum of waves in a. One slice of the ball is worked out and the others are the same slice turned.
import path from './path.js';
const { cos, sin, PI, min, max, hypot, floor } = Math,
  { folds: N, slices: K, waves: M, low: LO, high: HI, scale, data } = path,
  NC = 3 * LO + M * 6 * HI;
const raw = Uint8Array.from(atob(data), (c) => c.charCodeAt(0)),
  q = new Int16Array(raw.buffer),
  C = new Float32Array(K * NC);
for (let i = 0; i < C.length; i++) {
  const k = i % NC;
  C[i] = (q[i] / 32767) * scale[k < 3 * LO ? (k / LO) | 0 : 3 + (((k - 3 * LO) / HI) | 0)];
}
// a smooth curve through time: uniform cubic pieces with the ends held
const knot = (i) => min(1, max(0, (i - 3) / (K - 3)));
function weights(t) {
  const k = min(K - 1, 3 + floor(min(0.999999, max(0, t)) * (K - 3))),
    w = [1, 0, 0, 0];
  for (let d = 1; d <= 3; d++) {
    let s = 0;
    for (let r = 0; r < d; r++) {
      const a = knot(k + r + 1),
        b = knot(k + 1 - d + r),
        f = w[r] / (a - b);
      w[r] = s + (a - t) * f;
      s = (t - b) * f;
    }
    w[d] = s;
  }
  return [k - 3, w];
}
const now = new Float32Array(NC);
let at = -1;
export function slice(t) {
  t = min(1, max(0, t));
  if (t === at) return now;
  at = t;
  const [k, w] = weights(t);
  now.fill(0);
  for (let j = 0; j < 4; j++) {
    const o = (k + j) * NC,
      f = w[j];
    for (let i = 0; i < NC; i++) now[i] += f * C[o + i];
  }
  return now;
}
// the profile functions of tau: value and slope
function row(tau) {
  const c = cos(tau),
    s = sin(tau),
    c3 = c * c * c,
    d3 = -3 * c * c * s,
    r = { x: [], y: [], z: [], e: [], o: [], dx: [], dy: [], dz: [], de: [], do: [] };
  for (let j = 0; j < LO; j++) {
    const a = 2 * j + 1,
      b = 2 * j + 2;
    r.x.push(cos(a * tau));
    r.dx.push(-a * sin(a * tau));
    r.y.push(sin(b * tau));
    r.dy.push(b * cos(b * tau));
    r.z.push(sin(a * tau));
    r.dz.push(a * cos(a * tau));
  }
  for (let i = 0; i < HI; i++) {
    const a = 2 * i,
      b = a + 2;
    r.e.push(c3 * cos(a * tau));
    r.de.push(d3 * cos(a * tau) - a * c3 * sin(a * tau));
    r.o.push(c3 * sin(b * tau));
    r.do.push(d3 * sin(b * tau) + b * c3 * cos(b * tau));
  }
  return r;
}
const dot = (o, n, f) => {
  let s = 0;
  for (let i = 0; i < n; i++) s += now[o + i] * f[i];
  return s;
};
// for one tau: 1 + 2 M vectors for the place and as many for the slope: [middle, cos 1, sin 1, cos 2, sin 2, …]
function fill(out, o, stride, r, d) {
  const x = d ? r.dx : r.x,
    y = d ? r.dy : r.y,
    z = d ? r.dz : r.z,
    e = d ? r.de : r.e,
    p = d ? r.do : r.o;
  out[o] = dot(0, LO, x);
  out[o + 1] = dot(LO, LO, y);
  out[o + 2] = dot(2 * LO, LO, z);
  for (let m = 0; m < M; m++) {
    const b = 3 * LO + m * 6 * HI,
      c = o + stride * (1 + 2 * m),
      s = c + stride;
    out[c] = dot(b, HI, e);
    out[s] = dot(b + HI, HI, p);
    out[s + 1] = dot(b + 2 * HI, HI, e);
    out[c + 1] = dot(b + 3 * HI, HI, p);
    out[s + 2] = dot(b + 4 * HI, HI, e);
    out[c + 2] = dot(b + 5 * HI, HI, p);
  }
}
export const FOLDS = N,
  WAVES = M,
  ROWS = 2 * (1 + 2 * M),
  EDGE = 4e-4;
export function table(T) {
  // T+1 columns from pole to pole, ROWS rows of vec4
  const w = T + 1,
    rows = [],
    px = new Float32Array(w * ROWS * 4);
  for (let i = 0; i <= T; i++) {
    const s = (i / T) * 2 - 1;
    rows.push(row(s * (PI / 2 - EDGE)));
  }
  return {
    w,
    h: ROWS,
    px,
    at(t) {
      slice(t);
      for (let i = 0; i < w; i++) {
        fill(px, i * 4, w * 4, rows[i], 0);
        fill(px, i * 4 + w * 4 * (1 + 2 * M), w * 4, rows[i], 1);
      }
      return px;
    },
  };
}
const buf = new Float64Array(3 * (1 + 2 * M)),
  dbl = new Float64Array(3 * (1 + 2 * M));
// one point of the cloth: place, and the way it faces (outwards at t = 1, inwards at t = 0)
export function point(t, phi, tau) {
  slice(t);
  const r = row(tau);
  fill(buf, 0, 3, r, 0);
  fill(dbl, 0, 3, r, 1);
  const V = [buf[0], buf[1], buf[2]],
    Y = [dbl[0], dbl[1], dbl[2]],
    P = [0, 0, 0];
  for (let m = 1; m <= M; m++) {
    const c = cos(m * N * phi),
      s = sin(m * N * phi),
      a = 3 * (2 * m - 1),
      b = a + 3;
    for (let i = 0; i < 3; i++) {
      V[i] += buf[a + i] * c + buf[b + i] * s;
      Y[i] += dbl[a + i] * c + dbl[b + i] * s;
      P[i] += m * (buf[b + i] * c - buf[a + i] * s);
    }
  }
  const X = [N * P[0] - V[1], N * P[1] + V[0], N * P[2]],
    n = [X[1] * Y[2] - X[2] * Y[1], X[2] * Y[0] - X[0] * Y[2], X[0] * Y[1] - X[1] * Y[0]],
    l = hypot(...n) || 1,
    c = cos(phi),
    s = sin(phi),
    go = (v) => [c * v[0] - s * v[1], s * v[0] + c * v[1], v[2]];
  return { p: go(V), n: go(n.map((v) => v / l)), x: go(X), y: go(Y) };
}
// how the cloth is held in the picture at t: how much wider, how much taller, and how far its furthest point then is from the middle (worked out beforehand)
const fit = path.fit,
  FN = fit.length / 3 - 1;
export const shapeAt = (t) => {
  const x = min(1, max(0, t)) * FN,
    i = min(FN - 1, floor(x)) * 3,
    f = x - i / 3;
  return [0, 1, 2].map((k) => fit[i + k] + (fit[i + 3 + k] - fit[i + k]) * f);
};
