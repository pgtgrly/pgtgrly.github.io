/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Heads for the ones beside us: hair of every length, hats, hoods, scarves.
import { smin, egg, bone, ball } from './kit/shape.js';

export function heads({ headAt, tip }) {
  const skin = (hair) => (x, y, z) =>
      Math.min(headAt(x, y, z, 0, 1, hair)[0], bone(x, y, z, 0, -0.08, -0.015, 0, 0.05, -0.005, 0.056, 0.05)),
    hair0 = (x, y, z) => headAt(x, y, z, 0, 1, 0)[1],
    on = (f) => (x, y, z) => {
      const [Y, Z] = tip(y, z);
      return f(x, Y, Z);
    };
  const long = on((x, Y, Z) =>
      smin(
        Math.max(egg(x, Y, Z, 0, 0.186, -0.014, 0.094, 0.108, 0.11), -(Y - 0.205 + (0.055 - Z) * 0.9)),
        egg(x, Y, Z, 0, 0.045, -0.066, 0.104, 0.205, 0.062),
        0.04,
      ),
    ),
    wool = on((x, Y, Z) => {
      const cut = Y - 0.17 + (0.055 - Z) * 0.32;
      return Math.min(
        Math.max(egg(x, Y, Z, 0, 0.186, -0.012, 0.098, 0.13, 0.117), -cut),
        Math.max(egg(x, Y, Z, 0, 0.18, -0.012, 0.108, 0.14, 0.127), Math.abs(cut - 0.01) - 0.024),
      );
    });
  const H = {
    short: [
      [1, skin(0)],
      [2, hair0],
    ],
    long: [
      [1, skin(0)],
      [2, long],
    ],
    tail: [
      [1, skin(0)],
      [
        2,
        on((x, Y, Z) =>
          smin(
            smin(
              Math.max(egg(x, Y, Z, 0, 0.188, -0.012, 0.089, 0.105, 0.107), -(Y - 0.205 + (0.055 - Z) * 0.9)),
              bone(x, Y, Z, 0, 0.235, -0.1, 0, 0.245, -0.15, 0.026, 0.03),
              0.02,
            ),
            smin(
              bone(x, Y, Z, 0, 0.245, -0.15, 0, 0.13, -0.185, 0.034, 0.036),
              bone(x, Y, Z, 0, 0.13, -0.185, 0.012, -0.03, -0.16, 0.036, 0.012),
              0.02,
            ),
            0.012,
          ),
        ),
      ],
    ],
    bun: [
      [1, skin(0)],
      [
        2,
        on((x, Y, Z) =>
          Math.min(
            Math.max(egg(x, Y, Z, 0, 0.188, -0.012, 0.089, 0.105, 0.107), -(Y - 0.205 + (0.055 - Z) * 0.9)),
            ball(x, Y, Z, 0, 0.292, -0.075, 0.05),
          ),
        ),
      ],
    ],
    curls: [
      [1, skin(0)],
      [
        9,
        on((x, Y, Z) =>
          Math.max(
            egg(x, Y, Z, 0, 0.178, -0.03, 0.142, 0.142, 0.138),
            -egg(x, Y, Z, 0, 0.13, 0.115, 0.088, 0.115, 0.105),
          ),
        ),
      ],
    ],
    pom: [
      [1, skin(0)],
      [2, long],
      [4, wool],
      [6, on((x, Y, Z) => ball(x, Y, Z, 0, 0.345, -0.045, 0.044))],
    ],
    knit: [
      [1, skin(0)],
      [2, hair0],
      [4, wool],
    ],
    bear: [
      [1, skin(0)],
      [4, wool],
      [6, on((x, Y, Z) => egg(Math.abs(x), Y, Z, 0.078, 0.285, -0.015, 0.034, 0.036, 0.02))],
    ],
    hood: [
      [1, skin(0)],
      [
        5,
        on((x, Y, Z) =>
          Math.max(
            smin(
              egg(x, Y, Z, 0, 0.17, -0.036, 0.122, 0.152, 0.142),
              bone(x, Y, Z, 0, 0.05, -0.05, 0, -0.05, -0.03, 0.108, 0.125),
              0.06,
            ),
            -egg(x, Y, Z, 0, 0.145, 0.115, 0.086, 0.13, 0.115),
          ),
        ),
      ],
      [
        6,
        on((x, Y, Z) =>
          Math.max(
            egg(x, Y, Z, 0, 0.16, 0.05, 0.134, 0.17, 0.036),
            -egg(x, Y, Z, 0, 0.145, 0.09, 0.088, 0.13, 0.13),
          ),
        ),
      ],
    ],
    cap: [
      [1, skin(0)],
      [2, hair0],
      [
        7,
        on((x, Y, Z) =>
          Math.min(
            Math.max(egg(x, Y, Z, 0, 0.196, -0.008, 0.094, 0.108, 0.112), 0.192 - Y),
            egg(x, Y, Z, 0, 0.2, 0.13, 0.072, 0.009, 0.09),
          ),
        ),
      ],
    ],
    brim: [
      [1, skin(0)],
      [2, long],
      [
        7,
        on((x, Y, Z) =>
          smin(
            Math.hypot(Math.max(Math.hypot(x, Z + 0.008) - 0.15, 0), Y - 1.6 * x * x - 0.212) - 0.0125,
            Math.max(egg(x, Y, Z, 0, 0.215, -0.008, 0.094, 0.118, 0.11), Y - 0.312),
            0.016,
          ),
        ),
      ],
    ],
  };
  return { H };
}
