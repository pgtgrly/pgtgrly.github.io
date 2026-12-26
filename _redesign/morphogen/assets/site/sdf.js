/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Soft clay for the animals: the few shapes everything here is modelled from. Each gives the distance from a point to its skin.
import { clamp } from './kit/shape.js';

const { sqrt, max, min, abs } = Math;
export const smin = (a, b, k) => {
    const h = max(k - abs(a - b), 0) / k;
    return min(a, b) - h * h * k * 0.25;
  },
  smax = (a, b, k) => {
    const h = max(k - abs(a - b), 0) / k;
    return max(a, b) + h * h * k * 0.25;
  };
export const len = (x, y, z) => sqrt(x * x + y * y + z * z);
export const egg = (x, y, z, a, b, c) => {
  const X = x / a,
    Y = y / b,
    Z = z / c,
    k0 = sqrt(X * X + Y * Y + Z * Z),
    p = X / a,
    q = Y / b,
    r = Z / c,
    k1 = sqrt(p * p + q * q + r * r);
  return k1 < 1e-7 ? -min(a, b, c) : (k0 * (k0 - 1)) / k1;
};
export const bone = (x, y, z, ax, ay, az, bx, by, bz, ra, rb) => {
  const dx = bx - ax,
    dy = by - ay,
    dz = bz - az,
    X = x - ax,
    Y = y - ay,
    Z = z - az,
    t = clamp((X * dx + Y * dy + Z * dz) / (dx * dx + dy * dy + dz * dz));
  return len(X - dx * t, Y - dy * t, Z - dz * t) - ra - (rb - ra) * t;
};
export const lin = (c) => {
  const n = parseInt(c.slice(1), 16),
    f = (v) => {
      v /= 255;
      return v < 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4;
    };
  return [f(n >> 16), f((n >> 8) & 255), f(n & 255)];
};
export const lay = (c, d, k) => {
  k = clamp(k);
  c[0] += (d[0] - c[0]) * k;
  c[1] += (d[1] - c[1]) * k;
  c[2] += (d[2] - c[2]) * k;
};

// a limb or a tail: bones through a list of [x, y, z, radius], as one
export const chain = (x, y, z, P) => {
  let m = 1e9;
  for (let i = 1; i < P.length; i++) {
    const a = P[i - 1],
      b = P[i];
    m = min(m, bone(x, y, z, a[0], a[1], a[2], b[0], b[1], b[2], a[3], b[3]));
  }
  return m;
};
// the same list, rounded: a smooth curve through the points
export const curve = (P, n) => {
  const o = [],
    c = (a, b, c, d, t) =>
      0.5 * (2 * b + (c - a) * t + (2 * a - 5 * b + 4 * c - d) * t * t + (3 * b - a - 3 * c + d) * t * t * t),
    N = P.length - 1;
  for (let i = 0; i < N; i++)
    for (let k = 0; k < n; k++)
      o.push(
        [0, 1, 2, 3].map((q) => c(P[max(0, i - 1)][q], P[i][q], P[i + 1][q], P[min(N, i + 2)][q], k / n)),
      );
  o.push(P[N]);
  return o;
};
// where a point is in a frame of three directions standing at c
export const inside = (x, y, z, c, F) => {
  x -= c[0];
  y -= c[1];
  z -= c[2];
  return [x * F[0] + y * F[1] + z * F[2], x * F[3] + y * F[4] + z * F[5], x * F[6] + y * F[7] + z * F[8]];
};
// that frame: forward f, up u (need not be exact), and the side
export const frame = (f, u) => {
  const n = (v) => {
      const l = len(...v);
      return v.map((q) => q / l);
    },
    X = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
  f = n(f);
  const s = n(X(f, u));
  return [...f, ...X(s, f), ...s];
};
// An eye is a ball under a lid of real skin. The lid is part of the animal; the page cuts the opening out of it: almond, w wide, up and down high, as sines of the angle.
// Gives the distance from the middle of the ball, and which way: along the lids, across them, out of the head.
export const eyeOf = (E) => {
  const c = Math.cos(E.yaw),
    s = Math.sin(E.yaw),
    C = Math.cos(E.tilt),
    S = Math.sin(E.tilt);
  return (X, y, z) => {
    const a0 = X - E.at[0],
      b0 = y - E.at[1],
      c0 = z - E.at[2],
      a = a0 * c - c0 * s,
      f = a0 * s + c0 * c,
      l = len(a0, b0, c0) || 1e-6;
    return [l, (a * C + b0 * S) / l, (-a * S + b0 * C) / l, f / l];
  };
};
