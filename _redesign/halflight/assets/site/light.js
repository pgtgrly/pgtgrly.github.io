/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// One day. Where the sun stands, when the lamps come on, and where the clouds put their edges.
import { clamp, mix, smooth, PI } from './gl.js';
// smooth through every key, without overshooting. A key is [stop, ...numbers]
export function lane(keys) {
  const n = keys.length,
    U = keys.map((k) => k[0]),
    F = keys.map((k) => k.slice(1).flat()),
    S = F.map((f, i) =>
      f.map((v, j) => {
        if (!i || i === n - 1) return 0;
        const a = (v - F[i - 1][j]) / (U[i] - U[i - 1]),
          b = (F[i + 1][j] - v) / (U[i + 1] - U[i]);
        return a * b <= 0 ? 0 : (2 * a * b) / (a + b);
      }),
    );
  return (u) => {
    let i = 0;
    while (i < n - 2 && u > U[i + 1]) i++;
    const h = U[i + 1] - U[i],
      t = clamp((u - U[i]) / h),
      t2 = t * t,
      t3 = t2 * t,
      a = 2 * t3 - 3 * t2 + 1,
      b = t3 - 2 * t2 + t,
      c = 1 - a,
      d = t3 - t2;
    return F[i].map((_, j) => F[i][j] * a + S[i][j] * h * b + F[i + 1][j] * c + S[i + 1][j] * h * d);
  };
}
//            stop  round  up     the light itself      the sky's own light   exposure  overhead            low down             round the sun
const DAY = [
  [
    0,
    48,
    24,
    [3.45, 2.72, 1.9],
    [0.36, 0.48, 0.74],
    0.54,
    [0.075, 0.2, 0.5],
    [0.6, 0.66, 0.7],
    [0.9, 0.62, 0.34],
  ],
  [
    1,
    46,
    40,
    [3.45, 3.05, 2.45],
    [0.36, 0.5, 0.76],
    0.5,
    [0.055, 0.19, 0.54],
    [0.46, 0.64, 0.82],
    [0.6, 0.5, 0.35],
  ],
  [
    1.5,
    0,
    60,
    [3.4, 3.1, 2.6],
    [0.38, 0.52, 0.78],
    0.48,
    [0.05, 0.18, 0.54],
    [0.42, 0.62, 0.82],
    [0.5, 0.45, 0.35],
  ],
  [
    2,
    -56,
    31,
    [3.6, 2.75, 1.85],
    [0.36, 0.46, 0.7],
    0.52,
    [0.07, 0.19, 0.48],
    [0.66, 0.66, 0.62],
    [1, 0.66, 0.32],
  ],
  [
    2.45,
    -74,
    10,
    [3.9, 2.05, 0.95],
    [0.34, 0.38, 0.58],
    0.56,
    [0.09, 0.15, 0.38],
    [1.05, 0.62, 0.34],
    [1.5, 0.7, 0.2],
  ],
  [
    2.68,
    -80,
    -1,
    [3.4, 1.35, 0.5],
    [0.28, 0.3, 0.5],
    0.58,
    [0.07, 0.1, 0.28],
    [0.95, 0.42, 0.24],
    [1.2, 0.45, 0.12],
  ],
  [3, -84, -8, [3, 1, 0.4], [0.2, 0.22, 0.4], 0.58, [0.03, 0.05, 0.16], [0.34, 0.16, 0.16], [0.3, 0.1, 0.05]],
];
const day = lane(DAY),
  moon = lane([
    [3.18, 62, 2],
    [3.6, 48, 20],
    [4, 36, 33],
  ]);
export function hour(st, u) {
  const v = day(Math.min(u, 3)),
    night = u > 3,
    m = night ? moon(Math.max(u, 3.18)) : v,
    a = (m[0] * PI) / 180,
    e = (m[1] * PI) / 180;
  st.key = [Math.sin(a) * Math.cos(e), Math.sin(e), Math.cos(a) * Math.cos(e)];
  st.isSun = !night;
  st.keyOn = m[1] > 0.6 && (!night || u > 3.18);
  st.sunC = v.slice(2, 5);
  st.skyC = v.slice(5, 8);
  st.exp = v[8];
  st.zen = v.slice(9, 12);
  st.hor = v.slice(12, 15);
  st.glow = v.slice(15, 18);
  if (st.key[1] < 0.02) st.key[1] = 0.02;
  const n = smooth(2.7, 3.0, u);
  st.night = u < 2.7 ? -9 : mix(-1.5, 34, n * n * 0.7 + n * 0.3);
}
// The rim of a cloud's shadow, laid so that it goes through one point of the square exactly. n: which way the lit side is, along the ground
export function rim(draw, key, P, n, i, R = 46) {
  const k = Math.max(0.12, key[1]),
    q = [P[0] - (key[0] / k) * P[1], P[2] - (key[2] / k) * P[1]],
    l = Math.hypot(n[0], n[1]) || 1,
    x = n[0] / l,
    z = n[1] / l,
    s = R / Math.hypot(x / 0.72, z),
    w = draw.wobble(q[0], q[1], i);
  return [q[0] - (x * s) / 0.5184, q[1] - z * s, R - w * 2.2, R - w * 2.2];
}
// the direction along the ground that makes that rim lean as far as you want on a wall. Walls look down the square, or across it
export const leanN = (key, s) => {
    const k = Math.max(0.12, key[1]);
    return [1, (s - key[0] / k) / (key[2] / k)];
  },
  leanE = (key, s) => {
    const k = Math.max(0.12, key[1]),
      a = key[0] / k;
    return [(s - key[2] / k) / (Math.abs(a) < 0.05 ? 0.05 : a), 1];
  };
