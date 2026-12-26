/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The studio's two, cast in plaster and coloured from the same litre: Botch the robot and Fetch the dog. Feet at (x, y), s = how tall Botch's body is
export function botch(p, x, y, s, skin, dark, light) {
  const X = (v) => x + v * s,
    Y = (v) => y - v * s,
    Z = 0.028,
    box = (cx, cy, w, h, o) =>
      p.box(X(cx - w / 2), Y(cy + h / 2), w * s, h * s, { hand: 0, bevel: 0.05 * s, ...o }),
    rod = (a, b, r, o) =>
      p.rod(X(a[0]), Y(a[1]), X(b[0]), Y(b[1]), r * s, { hand: 0, z: Z, h: 0.09 * s, ...o });
  for (const k of [-1, 1]) {
    rod([k * 0.13, 0.26], [k * 0.14, 0.08], 0.065);
    p.dome(X(k * 0.16), Y(0.05), 0.13 * s, 0.065 * s, { z: Z, h: 0.08 * s, id: skin, hand: 0 });
  }
  // one arm up, one round a mug
  rod([-0.27, 0.5], [-0.47, 0.56], 0.055);
  rod([-0.47, 0.56], [-0.5, 0.78], 0.055);
  p.dome(X(-0.5), Y(0.83), 0.085 * s, 0.085 * s, { z: Z, h: 0.12 * s, id: skin, hand: 0 });
  rod([0.27, 0.5], [0.42, 0.34], 0.055);
  box(0, 0.42, 0.5, 0.4, { z: Z, h: 0.17 * s, bevel: 0.09 * s, id: skin });
  p.dome(X(0), Y(0.4), 0.15 * s, 0.14 * s, { z: Z + 0.15 * s, h: 0.04 * s, hand: 0 });
  box(0.5, 0.42, 0.17, 0.2, { z: Z + 0.03 * s, h: 0.1 * s, bevel: 0.03 * s });
  p.dome(X(0.42), Y(0.36), 0.08 * s, 0.075 * s, { z: Z + 0.07 * s, h: 0.09 * s, id: skin, hand: 0 });
  // the head: a set with a dark glass, knobs at the sides, and an aerial that was bent once
  for (const k of [-1, 1]) box(k * 0.42, 0.94, 0.12, 0.22, { z: Z, h: 0.12 * s, bevel: 0.04 * s });
  box(0, 0.94, 0.78, 0.56, { z: Z, h: 0.22 * s, bevel: 0.1 * s, id: skin });
  box(0, 0.94, 0.58, 0.37, { z: Z + 0.22 * s, h: -0.05 * s, bevel: 0.03 * s, id: dark });
  for (const k of [-1, 1]) rod([k * 0.11, 0.98], [k * 0.11, 0.89], 0.036, { z: Z + 0.17 * s, h: 0.05 * s });
  rod([0.06, 1.22], [0.09, 1.33], 0.022, { h: 0.06 * s });
  rod([0.09, 1.33], [0.2, 1.38], 0.022, { h: 0.06 * s });
  box(0.24, 1.41, 0.12, 0.12, { z: Z, h: 0.11 * s, bevel: 0.03 * s, id: light });
}
// flip 1 looks left, -1 looks right
export function fetch(p, x, y, s, flip, skin, dark, light) {
  const X = (v) => x + v * s * flip,
    Y = (v) => y - v * s,
    Z = 0.028,
    dome = (cx, cy, rx, ry, o) => p.dome(X(cx), Y(cy), rx * s, ry * s, { z: Z, h: 0.12 * s, hand: 0, ...o }),
    box = (cx, cy, w, h, o) =>
      p.box(X(cx) - (w * s) / 2, Y(cy + h / 2), w * s, h * s, { hand: 0, bevel: 0.05 * s, ...o }),
    rod = (a, b, r, o) =>
      p.rod(X(a[0]), Y(a[1]), X(b[0]), Y(b[1]), r * s, { hand: 0, z: Z, h: 0.09 * s, ...o });
  rod([0.36, 0.16], [0.52, 0.32], 0.034, { id: skin });
  rod([0.52, 0.32], [0.53, 0.47], 0.034, { id: skin, r1: 0.05 * s });
  dome(0.17, 0.2, 0.26, 0.2, { h: 0.16 * s, id: skin });
  dome(0.05, 0.36, 0.21, 0.26, { h: 0.17 * s });
  for (const v of [-0.09, 0.08]) {
    rod([v, 0.34], [v - 0.02, 0.07], 0.055, { z: Z + 0.09 * s });
    dome(v - 0.05, 0.045, 0.09, 0.05, { z: Z + 0.09 * s, h: 0.08 * s, id: skin });
  }
  dome(0.24, 0.045, 0.13, 0.05, { z: Z + 0.08 * s, h: 0.07 * s, id: skin });
  box(0, 0.555, 0.34, 0.07, { z: Z + 0.08 * s, h: 0.1 * s, bevel: 0.03 * s, id: light });
  for (const k of [-1, 1])
    p.quad(
      [
        [k * 0.24, 0.99],
        [k * 0.38, 0.93],
        [k * 0.42, 0.62],
        [k * 0.31, 0.6],
      ].flatMap(([a, b]) => [X(a), Y(b)]),
      { z: Z, h: 0.12 * s, bevel: 0.04 * s, id: skin, hand: 0 },
    );
  box(0, 0.8, 0.58, 0.44, { z: Z + 0.03 * s, h: 0.2 * s, bevel: 0.09 * s });
  box(0, 0.86, 0.44, 0.22, { z: Z + 0.23 * s, h: -0.05 * s, bevel: 0.03 * s, id: dark });
  for (const k of [-1, 1])
    rod([k * 0.09 - 0.03, 0.89], [k * 0.09 - 0.03, 0.83], 0.03, { z: Z + 0.18 * s, h: 0.05 * s });
  dome(-0.03, 0.67, 0.15, 0.085, { z: Z + 0.16 * s, h: 0.1 * s });
  dome(-0.03, 0.705, 0.05, 0.036, { z: Z + 0.25 * s, h: 0.04 * s, id: dark });
  rod([0.1, 1.02], [0.12, 1.12], 0.018, { h: 0.06 * s });
  dome(0.125, 1.15, 0.05, 0.05, { h: 0.08 * s, id: light });
}
