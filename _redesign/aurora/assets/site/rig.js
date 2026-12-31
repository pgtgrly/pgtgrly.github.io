/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Bones. A bone is where it begins, where it ends and which side is its left. From how it lies now and how it lay when the
// body was made comes the movement that the skin follows, as three rows of four numbers.
const { hypot, sin, cos, acos, atan2, min, max } = Math;

export const add = (a, b, k = 1) => [a[0] + b[0] * k, a[1] + b[1] * k, a[2] + b[2] * k];
export const less = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
export const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
export const cross = (a, b) => [
  a[1] * b[2] - a[2] * b[1],
  a[2] * b[0] - a[0] * b[2],
  a[0] * b[1] - a[1] * b[0],
];
export const unit = (a) => {
  const n = hypot(a[0], a[1], a[2]) || 1;
  return [a[0] / n, a[1] / n, a[2] / n];
};
export const between = (a, b, t) => [
  a[0] + (b[0] - a[0]) * t,
  a[1] + (b[1] - a[1]) * t,
  a[2] + (b[2] - a[2]) * t,
];

// three axes: along the bone, up from it, and to its side
function axes(a, b, side) {
  const x = unit(less(b, a)),
    y = unit(cross(side, x));
  return [x, y, cross(x, y)];
}

// the movement from the bone `was` to the bone `is`, each [begin, end, side], written into `out` at 12 * i
export function carry(out, i, was, is) {
  const p = axes(...was),
    q = axes(...is),
    o = i * 12;
  for (let r = 0; r < 3; r++) {
    let shift = is[0][r];
    for (let c = 0; c < 3; c++) {
      const m = q[0][r] * p[0][c] + q[1][r] * p[1][c] + q[2][r] * p[2][c];
      out[o + r * 4 + c] = m;
      shift -= m * was[0][c];
    }
    out[o + r * 4 + 3] = shift;
  }
}

// everything that was written, once more moved as a whole: turned round the upright axis, made larger, and put at a place
export function place(out, bones, { at = [0, 0, 0], turn = 0, lean = 0, size = 1 }) {
  const c = cos(turn),
    s = sin(turn),
    lc = cos(lean),
    ls = sin(lean);
  // first the lean (nose up or down), then the turn
  const m = [
    [c * lc, -c * ls, s],
    [ls, lc, 0],
    [-s * lc, s * ls, c],
  ];
  for (let i = 0; i < bones; i++) {
    const o = i * 12,
      r = Array.from(out.subarray(o, o + 12));
    for (let a = 0; a < 3; a++)
      for (let b = 0; b < 4; b++)
        out[o + a * 4 + b] =
          size * (m[a][0] * r[b] + m[a][1] * r[4 + b] + m[a][2] * r[8 + b]) + (b === 3 ? at[a] : 0);
  }
  return m;
}

// where the middle joint of two rods is that reach from `a` to `b`, bent towards `to`
export function joint(a, b, long, short, to) {
  const way = less(b, a),
    d = min(hypot(...way), (long + short) * 0.999),
    x = unit(way);
  const away = unit(less(to, [x[0] * dot(to, x), x[1] * dot(to, x), x[2] * dot(to, x)]));
  const c = min(1, max(-1, (long * long + d * d - short * short) / (2 * long * d || 1))),
    s = sin(acos(c));
  return add(add(a, x, long * c), away, long * s);
}
export const turned = (v, a) => [v[0] * cos(a) - v[1] * sin(a), v[0] * sin(a) + v[1] * cos(a), v[2]];
export const heading = (v) => atan2(v[1], v[0]);
