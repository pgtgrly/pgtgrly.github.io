/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Botch and Fetch, painted tin, about as tall as a boot. They were out for a walk too. Both stand on y = 0, face +z, one unit high.
import { TAU } from './kit/shape.js';
import { SOLID } from './solid.js';
import { norm } from './see.js';
import { egg, gridOf, tube, weld } from './forms.js';

const SHELL = [0.86, 0.27, 0.05],
  RUST = [0.4, 0.11, 0.025],
  CREAM = [0.86, 0.77, 0.56],
  TEAL = [0.03, 0.27, 0.27],
  GLASS = [0.006, 0.01, 0.014],
  STEEL = [0.16, 0.19, 0.19],
  LIT = [1.6, 2.1, 1.5],
  LAMP = [2.4, 1.3, 0.3];
const pow = (v, p) => Math.sign(v) * Math.abs(v) ** p;
// a box with soft corners: e near 0 is square, 1 is an egg
const block = (c, r, colour, { e = 0.42, tilt = 0, nu = 32, nv = 22 } = {}) =>
  gridOf(
    nu,
    nv,
    (u, w) => {
      const a = u * TAU,
        b = (w - 0.5) * Math.PI,
        f = (q) => [
          pow(Math.cos(a), q) * Math.abs(Math.cos(b)) ** q,
          pow(Math.sin(b), q),
          pow(Math.sin(a), q) * Math.abs(Math.cos(b)) ** q,
        ],
        p = f(e).map((v, i) => v * r[i]),
        n = norm(f(2 - e).map((v, i) => v / r[i])),
        k = [Math.cos(tilt), Math.sin(tilt)];
      for (const q of [p, n]) [q[1], q[2]] = [q[1] * k[0] - q[2] * k[1], q[1] * k[1] + q[2] * k[0]];
      return [
        [p[0] + c[0], p[1] + c[1], p[2] + c[2], u * 2],
        [...n, w],
        [SOLID.paint, ...colour],
      ];
    },
    3,
  );
const pipe = (pts, colour, nu = 10) => {
  const [p, i] = tube(pts, nu, SOLID.paint);
  for (let k = 0; k < p[2].length; k += 4) p[2].splice(k, 4, SOLID.paint, ...colour);
  return [p, i];
};
const both = (f) => [f(-1), f(1)];
const plain = ([p, i]) => [p.map((x) => Array.from(x)), Array.from(i)];
const pair = (f) => ({ pair: both(f) });
const all = (list) => weld(list.flatMap((g) => g.pair ?? [g]).map(plain));

export const fetch = () =>
  all([
    egg([0, 0.2, -0.1], [0.2, 0.19, 0.21], TEAL),
    egg([0, 0.33, 0.02], [0.155, 0.23, 0.15], CREAM, { nu: 28, nv: 20 }),
    pair((s) =>
      pipe(
        [
          [s * 0.085, 0.36, 0.1, 0.05],
          [s * 0.09, 0.2, 0.15, 0.048],
          [s * 0.09, 0.05, 0.16, 0.046],
        ],
        CREAM,
      ),
    ),
    pair((s) => egg([s * 0.09, 0.035, 0.19], [0.062, 0.04, 0.085], TEAL)),
    pair((s) => egg([s * 0.17, 0.035, 0.05], [0.06, 0.04, 0.1], TEAL)),
    block([0, 0.52, 0.035], [0.135, 0.03, 0.125], SHELL, { e: 0.8 }),
    egg([0, 0.475, 0.16], [0.034, 0.034, 0.014], LAMP),
    block([0, 0.72, 0.07], [0.235, 0.175, 0.17], CREAM, { tilt: -0.08 }),
    block([0, 0.75, 0.155], [0.185, 0.105, 0.095], GLASS, { tilt: -0.08 }),
    pair((s) => egg([s * 0.075, 0.757, 0.248], [0.022, 0.05, 0.011], LIT)),
    egg([0, 0.625, 0.25], [0.095, 0.06, 0.07], CREAM),
    egg([0, 0.655, 0.312], [0.036, 0.026, 0.022], GLASS),
    pair((s) => egg([s * 0.262, 0.69, 0.05], [0.042, 0.15, 0.085], TEAL, { lean: s * 0.16 })),
    pipe(
      [
        [0, 0.2, -0.28, 0.03],
        [0.05, 0.27, -0.37, 0.028],
        [0.11, 0.39, -0.38, 0.026],
        [0.13, 0.48, -0.33, 0.02],
      ],
      TEAL,
    ),
    pipe(
      [
        [0.07, 0.88, 0.05, 0.009],
        [0.08, 0.95, 0.05, 0.008],
        [0.1, 0.99, 0.05, 0.007],
      ],
      STEEL,
      7,
    ),
    egg([0.105, 1.005, 0.05], [0.024, 0.024, 0.024], SHELL, { nu: 14, nv: 10 }),
  ]);

export const botch = () =>
  all([
    pair((s) =>
      pipe(
        [
          [s * 0.09, 0.26, 0, 0.042],
          [s * 0.095, 0.15, 0, 0.04],
          [s * 0.095, 0.05, 0, 0.042],
        ],
        STEEL,
      ),
    ),
    pair((s) => block([s * 0.1, 0.045, 0.035], [0.078, 0.045, 0.115], SHELL, { e: 0.6 })),
    block([0, 0.36, 0], [0.19, 0.155, 0.145], SHELL),
    egg([0, 0.355, 0.1], [0.11, 0.1, 0.055], CREAM),
    // one arm down, and one up to keep the sun off his glass
    pipe(
      [
        [-0.2, 0.44, 0, 0.034],
        [-0.27, 0.34, 0.03, 0.034],
        [-0.265, 0.23, 0.07, 0.036],
      ],
      RUST,
    ),
    egg([-0.26, 0.19, 0.08], [0.05, 0.055, 0.05], SHELL),
    pipe(
      [
        [0.2, 0.44, 0, 0.034],
        [0.33, 0.47, 0.05, 0.034],
        [0.37, 0.62, 0.1, 0.034],
        [0.33, 0.76, 0.17, 0.034],
      ],
      RUST,
    ),
    egg([0.3, 0.82, 0.2], [0.055, 0.05, 0.055], SHELL),
    block([0, 0.72, 0], [0.285, 0.2, 0.18], SHELL, { e: 0.36 }),
    block([0, 0.72, 0.095], [0.235, 0.145, 0.095], GLASS, { e: 0.36 }),
    pair((s) => egg([s * 0.09, 0.735, 0.188], [0.028, 0.062, 0.012], LIT)),
    pair((s) => egg([s * 0.3, 0.72, 0], [0.036, 0.085, 0.085], STEEL)),
    pipe(
      [
        [0.06, 0.9, 0, 0.011],
        [0.065, 0.99, 0, 0.01],
        [0.13, 1.04, 0, 0.009],
      ],
      STEEL,
      7,
    ),
    egg([0.15, 1.045, 0], [0.034, 0.034, 0.034], LAMP, { nu: 14, nv: 10 }),
  ]);
