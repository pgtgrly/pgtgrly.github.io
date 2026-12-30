/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Small sums that everything here uses.
export const TAU = Math.PI * 2;
export const clamp = (v, a = 0, b = 1) => (v < a ? a : v > b ? b : v);
export const mix = (a, b, t) => a + (b - a) * t;
export const smooth = (v) => (v = clamp(v)) * v * (3 - 2 * v);
export const step = (a, b, v) => smooth((v - a) / (b - a));
// the same number for the same place, from 0 to 1
export const luck = (n) => {
  const q = Math.sin(n * 127.1 + 311.7) * 43758.5453;
  return q - Math.floor(q);
};
export const over = (a, b, t) => a.map((q, i) => q + (b[i] - q) * t);

/* ---- a place and a turn, as three rows of four ---- */
export const HERE = [1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0];
export function times(a, b, out = new Array(12)) {
  for (let r = 0; r < 12; r += 4) {
    const [x, y, z, w] = [a[r], a[r + 1], a[r + 2], a[r + 3]];
    for (let c = 0; c < 4; c++) out[r + c] = x * b[c] + y * b[4 + c] + z * b[8 + c];
    out[r + 3] += w;
  }
  return out;
}
export const move = (x, y, z) => [1, 0, 0, x, 0, 1, 0, y, 0, 0, 1, z];
export const scale = (x, y = x, z = x) => [x, 0, 0, 0, 0, y, 0, 0, 0, 0, z, 0];
export function turn(axis, a) {
  const s = Math.sin(a),
    c = Math.cos(a);
  if (axis === 'x') return [1, 0, 0, 0, 0, c, -s, 0, 0, s, c, 0];
  if (axis === 'y') return [c, 0, s, 0, 0, 1, 0, 0, -s, 0, c, 0];
  return [c, -s, 0, 0, s, c, 0, 0, 0, 0, 1, 0];
}
export const chain = (...all) => all.reduce((a, b) => times(a, b));
export const through = (m, [x, y, z]) => [
  m[0] * x + m[1] * y + m[2] * z + m[3],
  m[4] * x + m[5] * y + m[6] * z + m[7],
  m[8] * x + m[9] * y + m[10] * z + m[11],
];

/* ---- arrows ---- */
export const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
export const add = (a, b, k = 1) => [a[0] + b[0] * k, a[1] + b[1] * k, a[2] + b[2] * k];
export const cross = (a, b) => [
  a[1] * b[2] - a[2] * b[1],
  a[2] * b[0] - a[0] * b[2],
  a[0] * b[1] - a[1] * b[0],
];
export const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
export const unit = (a) => {
  const l = Math.hypot(...a) || 1;
  return [a[0] / l, a[1] / l, a[2] / l];
};
// a rod's place: from a to b, its length along y
export function along(a, b) {
  const y = sub(b, a),
    l = Math.hypot(...y) || 1e-6,
    n = y.map((q) => q / l),
    x = unit(cross(Math.abs(n[1]) > 0.94 ? [1, 0, 0] : [0, 1, 0], n)),
    z = cross(x, n);
  return [x[0], y[0], z[0], a[0], x[1], y[1], z[1], a[1], x[2], y[2], z[2], a[2]];
}
