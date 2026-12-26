/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Turning things: a turn is four numbers (a quaternion), and turns are put together with `both`.
import { RAD } from './page.js';

export const NONE = [0, 0, 0, 1];
// first b, then a
export const both = (a, b) => [
  a[3] * b[0] + a[0] * b[3] + a[1] * b[2] - a[2] * b[1],
  a[3] * b[1] - a[0] * b[2] + a[1] * b[3] + a[2] * b[0],
  a[3] * b[2] + a[0] * b[1] - a[1] * b[0] + a[2] * b[3],
  a[3] * b[3] - a[0] * b[0] - a[1] * b[1] - a[2] * b[2],
];
export const about = (x, y, z, angle) => {
  const l = Math.hypot(x, y, z) || 1,
    s = Math.sin(angle / 2) / l;
  return [x * s, y * s, z * s, Math.cos(angle / 2)];
};
export const back = (a) => [-a[0], -a[1], -a[2], a[3]];
// degrees about x, y and z
export const degrees = (x, y, z) =>
  both(about(1, 0, 0, x * RAD), both(about(0, 1, 0, y * RAD), about(0, 0, 1, z * RAD)));

export const between = (a, b, t) => {
  let d = a[0] * b[0] + a[1] * b[1] + a[2] * b[2] + a[3] * b[3];
  if (d < 0) {
    b = b.map((v) => -v);
    d = -d;
  }
  let u = 1 - t,
    v = t;
  if (d < 0.9995) {
    const o = Math.acos(d),
      s = Math.sin(o);
    u = Math.sin(u * o) / s;
    v = Math.sin(t * o) / s;
  }
  const r = a.map((x, i) => x * u + b[i] * v),
    l = Math.hypot(...r);
  return r.map((x) => x / l);
};
export const turned = ([x, y, z, w], v) => {
  const tx = 2 * (y * v[2] - z * v[1]),
    ty = 2 * (z * v[0] - x * v[2]),
    tz = 2 * (x * v[1] - y * v[0]);
  return [v[0] + w * tx + y * tz - z * ty, v[1] + w * ty + z * tx - x * tz, v[2] + w * tz + x * ty - y * tx];
};
// turned by q, s times as big, and with its own point c at p
export const matrix = (q, s, p, c = [0, 0, 0]) => {
  const X = turned(q, [s, 0, 0]),
    Y = turned(q, [0, s, 0]),
    Z = turned(q, [0, 0, s]),
    at = [0, 1, 2].map((i) => p[i] - X[i] * c[0] - Y[i] * c[1] - Z[i] * c[2]);
  return new Float32Array([...X, 0, ...Y, 0, ...Z, 0, ...at, 1]);
};
