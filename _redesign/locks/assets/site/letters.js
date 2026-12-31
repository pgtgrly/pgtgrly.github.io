/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The letters of the key. Drawn for this lock: flat heads that a pin can stand on, thick stems, thin bars, feet like bolts.
// Each is a list of shapes, one on the other: what stands up, and what is cut back out. 0, 0 is the left end of its top.
const r1 = (v) => Math.round(v * 100) / 100;
const bar = (x, y, X, Y) => `M${r1(x)} ${r1(y)}H${r1(X)}V${r1(Y)}H${r1(x)}Z`;
const poly = (...p) => `M${p.map(([x, y]) => `${r1(x)} ${r1(y)}`).join('L')}Z`;
// a bar whose right end is round
function nose(x, y, X, Y, r) {
  r = Math.min(r, (Y - y) / 2, X - x);
  return `M${r1(x)} ${r1(y)}H${r1(X - r)}A${r1(r)} ${r1(r)} 0 0 1 ${r1(X)} ${r1(y + r)}V${r1(Y - r)}A${r1(r)} ${r1(r)} 0 0 1 ${r1(X - r)} ${r1(Y)}H${r1(x)}Z`;
}
// an egg with flat flanks
function egg(x, y, X, Y, k = 0.6) {
  const w = (X - x) / 2,
    h = (Y - y) / 2,
    cx = x + w,
    cy = y + h,
    a = w * k,
    b = h * (k + 0.06);
  const p = (...n) => n.map(r1).join(' ');
  return `M${p(cx, y)}C${p(cx + a, y, X, cy - b, X, cy)}C${p(X, cy + b, cx + a, Y, cx, Y)}C${p(cx - a, Y, x, cy + b, x, cy)}C${p(x, cy - b, cx - a, y, cx, y)}Z`;
}
const S = 17.5, // a stem
  T = 9.5, // a bar
  F = 4.5, // how far a foot stands out
  E = 8; // how thick a foot is
const up = (p) => ({ p, up: true }),
  cut = (p) => ({ p, up: false });

const SHAPES = {
  P(w, h) {
    const b = h * 0.57;
    return [
      up(bar(F, 0, F + S, h) + bar(0, h - E, S + 2 * F, h) + bar(0, 0, F + S, E)),
      up(nose(F, 0, w, b, 25)),
      cut(nose(F + S, T, w - S + 1.5, b - T, 13)),
    ];
  },
  R(w, h, { foot = 0 } = {}) {
    const b = h * 0.53;
    return [
      up(bar(F, 0, F + S, h) + bar(0, h - E, S + 2 * F, h) + bar(0, 0, F + S, E)),
      up(
        poly(
          [F + S + 1, b - T],
          [F + S + S * 0.9, b - T],
          [w - 1.5, h + foot - E],
          [w - S - 3, h + foot - E],
        ),
      ),
      up(bar(w - S - 5, h + foot - E, w + 2, h + foot)),
      up(nose(F, 0, w - 1, b, 25)),
      cut(nose(F + S, T, w - S + 0.5, b - T, 13)),
    ];
  },
  A(w, h, { left = 0, right = 0 } = {}) {
    const m = w * 0.47,
      a = S * 0.62;
    return [
      up(poly([m - a, 0], [m + a * 0.2, 0], [F + T * 1.02 + 1, h + left], [F, h + left])),
      up(poly([m - a * 0.75, 0], [m + a, 0], [w - F + 0.5, h + right], [w - F - S - 0.5, h + right])),
      up(bar(F + 5, h * 0.62, w - F - 9, h * 0.62 + T)),
      up(bar(0, h + left - E, T + 2 * F + 2, h + left)),
      up(bar(w - S - 2 * F, h + right - E, w, h + right)),
    ];
  },
  N(w, h, { rise = 0 } = {}) {
    return [
      up(bar(F, 0, F + T + 1, h) + bar(0, h - E, T + 2 * F + 1, h) + bar(-1, 0, F + T, E)),
      up(bar(w - F - T - 1, -rise, w - F, h) + bar(w - T - 2 * F - 1, -rise, w, E - rise)),
      up(poly([F - 1, 0], [F + S + 1, 0], [w - F, h], [w - F - S - 2, h])),
    ];
  },
  V(w, h, { rise = 0 } = {}) {
    const m = w * 0.52,
      a = S * 0.62;
    return [
      up(poly([F, 0], [F + S + 0.5, 0], [m + a * 0.7, h], [m - a, h])),
      up(poly([w - F - T, -rise], [w - F, -rise], [m + a, h], [m - a * 0.2, h])),
      up(bar(0, 0, S + 2 * F, E)),
      up(bar(w - T - 2 * F, -rise, w, E - rise)),
    ];
  },
  G(w, h) {
    const y = h * 0.5;
    return [
      up(egg(0, 0, w - 1, h)),
      cut(egg(S + 1, T, w - S + 1, h - T, 0.58)),
      cut(bar(w * 0.62, h * 0.29, w + 4, y)),
      up(bar(w - S - 1, y, w - 1, h - 3)),
      up(bar(w * 0.52, y, w + 3, y + E + 1)),
      up(bar(w - S * 0.62, 2, w - 1, h * 0.31)),
    ];
  },
};
export const shape = (letter, w, h, how) => (SHAPES[letter] ?? SHAPES.G)(w, h, how);
