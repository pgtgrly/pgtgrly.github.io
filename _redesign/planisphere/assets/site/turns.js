/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Directions as three numbers, and turns as nine, rows first.
import { rad } from './sky.js';
export const mul = (A, B) => {
    const o = [];
    for (let i = 0; i < 3; i++)
      for (let j = 0; j < 3; j++) o.push(A[i * 3] * B[j] + A[i * 3 + 1] * B[3 + j] + A[i * 3 + 2] * B[6 + j]);
    return o;
  },
  turned = (M, v) => [0, 3, 6].map((i) => M[i] * v[0] + M[i + 1] * v[1] + M[i + 2] * v[2]),
  flip = (M) => [M[0], M[3], M[6], M[1], M[4], M[7], M[2], M[5], M[8]],
  unitv = (v) => {
    const l = Math.hypot(...v) || 1;
    return v.map((x) => x / l);
  },
  dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2],
  sn = (d) => Math.sin(d * rad),
  cs = (d) => Math.cos(d * rad);
export const local = (lst, lat) => {
  const c = cs(lst),
    s = sn(lst),
    a = cs(lat),
    b = sn(lat);
  return [-s, c, 0, -b * c, -b * s, a, a * c, a * s, b];
}; // equator -> east, north, up
export const looking = (az, alt) => [
  cs(az),
  -sn(az),
  0,
  -sn(alt) * sn(az),
  -sn(alt) * cs(az),
  cs(alt),
  cs(alt) * sn(az),
  cs(alt) * cs(az),
  sn(alt),
]; // east, north, up -> right, up, forward
export const EPS = 23.4392911,
  precess = (years) => {
    const p = (years * 50.29) / 3600,
      X = [1, 0, 0, 0, cs(EPS), sn(EPS), 0, -sn(EPS), cs(EPS)],
      Z = [cs(p), -sn(p), 0, sn(p), cs(p), 0, 0, 0, 1];
    return mul(flip(X), mul(Z, X));
  }; // the slow wobble, 50.29 seconds of arc a year
export const about = (ax, deg) => {
  const c = cs(deg),
    s = sn(deg),
    t = 1 - c,
    [x, y, z] = ax;
  return [
    t * x * x + c,
    t * x * y - s * z,
    t * x * z + s * y,
    t * x * y + s * z,
    t * y * y + c,
    t * y * z - s * x,
    t * x * z - s * y,
    t * y * z + s * x,
    t * z * z + c,
  ];
};
// the picture is a flat sheet that the round sky is unrolled on: a point of the sheet, and the direction it stands for
export const toDir = (x, y) => {
  const r = x * x + y * y;
  return [(4 * x) / (4 + r), (4 * y) / (4 + r), (4 - r) / (4 + r)];
};
export const turnBy = (f) => [cs(f), sn(f), 0, -sn(f), cs(f), 0, 0, 0, 1]; // the frame of a place -> east, north, up
