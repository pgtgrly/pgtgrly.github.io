/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Arrows and turns in three dimensions. A turn is kept as three columns: where x, y and z point after it.
export const add = (a, b, s = 1) => [a[0] + b[0] * s, a[1] + b[1] * s, a[2] + b[2] * s];
export const mul = (a, s) => [a[0] * s, a[1] * s, a[2] * s];
export const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
export const cross = (a, b) => [
  a[1] * b[2] - a[2] * b[1],
  a[2] * b[0] - a[0] * b[2],
  a[0] * b[1] - a[1] * b[0],
];
export const unit = (a) => mul(a, 1 / (Math.hypot(...a) || 1));
export const between = (a, b, k) => a.map((v, i) => v + (b[i] - v) * k);

export const by = (M, v) => add(add(mul(M[0], v[0]), M[1], v[1]), M[2], v[2]);
export const times = (A, B) => B.map((c) => by(A, c));
export const back = (M, v) => M.map((c) => dot(c, v));
export const about = ([x, y, z], a) => {
  const c = Math.cos(a);
  const s = Math.sin(a);
  const t = 1 - c;
  return [
    [t * x * x + c, t * x * y + s * z, t * x * z - s * y],
    [t * x * y - s * z, t * y * y + c, t * y * z + s * x],
    [t * x * z + s * y, t * y * z - s * x, t * z * z + c],
  ];
};
export const RX = (a) => about([1, 0, 0], a);
export const RY = (a) => about([0, 1, 0], a);
export const RZ = (a) => about([0, 0, 1], a);
export const D = Math.PI / 180;
