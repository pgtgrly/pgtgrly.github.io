/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Botch and Fetch, out for a walk on somebody's back. Soft shapes, one unit high, feet at y = 0, facing +z.
import { bone, egg, smin } from '../kit/shape.js';
import { block, Heap } from './heap.js';

const SHELL = [0.96, 0.5, 0.16],
  RUST = [0.72, 0.28, 0.1],
  CREAM = [0.97, 0.94, 0.86],
  TEAL = [0.16, 0.5, 0.52],
  STEEL = [0.42, 0.46, 0.46],
  GLASS = [0.05, 0.07, 0.1, 3],
  LIT = [0.9, 1, 0.86, 3];

// each piece: how far away it is, and what it is painted
const nearest = (parts) => (x, y, z) => {
  let d = 1e9,
    c = CREAM;
  for (const [f, paint] of parts) {
    const e = f(x, y, z);
    if (e < d) {
      d = e;
      c = typeof paint === 'function' ? paint(x, y, z) : paint;
    }
  }
  return c;
};
const build = (parts, [w, h, l], cell) =>
  new Heap()
    .shape(
      (x, y, z) => {
        let d = 1e9;
        for (const [f] of parts) d = Math.min(d, f(x, y, z));
        return d;
      },
      [-w, -0.06, -l],
      [w, h, l],
      cell,
      nearest(parts),
    )
    .done();
// a screen with two eyes in it, on the front of a head
const face = (w, y0, y1, zMin, eye) => (x, y, z) => {
  const m = Math.abs(x);
  if (z < zMin || m > w || y < y0 || y > y1) return null;
  return Math.hypot((m - eye[0]) / eye[2], (y - eye[1]) / eye[3]) < 1 ? LIT : GLASS;
};
const or = (f, c) => (x, y, z) => f(x, y, z) ?? c;

export const fetch = () => {
  const screen = face(0.21, 0.67, 0.88, 0.14, [0.09, 0.78, 0.042, 0.075]);
  return build(
    [
      [(x, y, z) => egg(x, y, z, 0, 0.24, -0.12, 0.22, 0.21, 0.24), TEAL],
      [(x, y, z) => egg(x, y, z, 0, 0.36, 0.02, 0.17, 0.25, 0.17), CREAM],
      [
        (x, y, z) => bone(Math.abs(x), y, z, 0.1, 0.36, 0.1, 0.105, 0.05, 0.17, 0.06, 0.055),
        (x, y) => (y < 0.1 ? TEAL : CREAM),
      ],
      [(x, y, z) => egg(Math.abs(x), y, z, 0.2, 0.05, 0.04, 0.07, 0.055, 0.12), TEAL],
      [(x, y, z) => egg(x, y, z, 0, 0.55, 0.03, 0.165, 0.04, 0.155), SHELL],
      [(x, y, z) => block(x, y, z, 0, 0.77, 0.04, 0.265, 0.185, 0.17, 0.1), or(screen, CREAM)],
      [(x, y, z) => egg(x, y, z, 0, 0.655, 0.21, 0.1, 0.066, 0.085), CREAM],
      [(x, y, z) => egg(x, y, z, 0, 0.69, 0.285, 0.046, 0.034, 0.03), GLASS],
      [(x, y, z) => egg(Math.abs(x), y, z, 0.3, 0.74, 0.02, 0.05, 0.165, 0.09), TEAL],
      [
        (x, y, z) =>
          Math.min(
            bone(x, y, z, 0, 0.24, -0.32, 0.06, 0.36, -0.44, 0.045, 0.04),
            bone(x, y, z, 0.06, 0.36, -0.44, 0.12, 0.54, -0.4, 0.04, 0.034),
          ),
        TEAL,
      ],
      [(x, y, z) => egg(x, y, z, 0.08, 1.03, 0.02, 0.045, 0.045, 0.045), SHELL],
      [(x, y, z) => bone(x, y, z, 0.07, 0.92, 0.02, 0.08, 1.02, 0.02, 0.022, 0.022), STEEL],
    ],
    [0.4, 1.12, 0.52],
    0.028,
  );
};

export const botch = () => {
  const screen = face(0.265, 0.69, 0.95, 0.12, [0.1, 0.825, 0.045, 0.085]);
  return build(
    [
      [(x, y, z) => bone(Math.abs(x), y, z, 0.1, 0.3, 0, 0.105, 0.08, 0, 0.05, 0.05), STEEL],
      [(x, y, z) => egg(Math.abs(x), y, z, 0.115, 0.05, 0.03, 0.09, 0.055, 0.13), SHELL],
      [
        (x, y, z) => block(x, y, z, 0, 0.42, 0, 0.21, 0.17, 0.155, 0.09),
        (x, y, z) => (z > 0.1 && Math.hypot(x / 0.12, (y - 0.41) / 0.1) < 1 ? CREAM : SHELL),
      ],
      // one arm out for balance, the other up, waving
      [
        (x, y, z) =>
          smin(
            bone(x, y, z, -0.2, 0.5, 0, -0.36, 0.44, 0.05, 0.045, 0.042),
            bone(x, y, z, -0.36, 0.44, 0.05, -0.46, 0.34, 0.08, 0.042, 0.055),
            0.03,
          ),
        RUST,
      ],
      [
        (x, y, z) =>
          smin(
            bone(x, y, z, 0.2, 0.5, 0, 0.37, 0.56, 0.04, 0.045, 0.042),
            bone(x, y, z, 0.37, 0.56, 0.04, 0.45, 0.8, 0.06, 0.042, 0.06),
            0.03,
          ),
        RUST,
      ],
      [(x, y, z) => block(x, y, z, 0, 0.82, 0, 0.325, 0.215, 0.18, 0.1), or(screen, SHELL)],
      [(x, y, z) => egg(Math.abs(x), y, z, 0.335, 0.82, 0, 0.05, 0.095, 0.095), STEEL],
      [
        (x, y, z) =>
          Math.min(
            bone(x, y, z, 0.05, 1.0, 0, 0.06, 1.13, 0, 0.02, 0.02),
            bone(x, y, z, 0.06, 1.13, 0, 0.13, 1.18, 0, 0.02, 0.02),
          ),
        STEEL,
      ],
      [(x, y, z) => egg(x, y, z, 0.15, 1.19, 0, 0.05, 0.05, 0.05), [1, 0.82, 0.4, 3]],
    ],
    [0.56, 1.28, 0.32],
    0.028,
  );
};
