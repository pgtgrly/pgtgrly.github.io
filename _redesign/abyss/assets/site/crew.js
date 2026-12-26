/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The studio's two, thirty minutes under the sea: Fetch, who swims with his ears, and Botch, who sinks unless he keeps rowing.
// Limbs 1 and 2 are the ones that beat (see the vertex shader): his ears, and the robot's arms.
import { TAU } from './kit/shape.js';
import { M, arc, pile } from './flesh.js';

const square = (p) => (d) => d.reduce((t, v) => t + Math.abs(v) ** p, 0) ** (-1 / p); // squares up a ball
const lids = (p, x, y, z, w, h) => {
  for (const s of [1, -1]) p.orb([s * x, y, z], [w, h, 0.025], [M.white, 1], 9, square(3));
};
export function fetch() {
  const p = pile();
  p.orb([0, -0.1, -0.02], [0.34, 0.44, 0.34], (d) => [d[2] > -0.2 ? M.white : M.blue], 20);
  p.orb([0, -0.36, -0.14], [0.4, 0.3, 0.36], [M.blue], 16);
  for (const s of [1, -1]) {
    p.tube(
      arc([s * 0.17, -0.12, 0.22], [s * 0.24, -0.3, 0.42], [s * 0.2, -0.52, 0.34], 7),
      (k) => 0.1 - 0.01 * k,
      10,
      [M.white],
    );
    p.orb([s * 0.2, -0.56, 0.38], [0.12, 0.08, 0.16], [M.blue], 9);
    p.orb([s * 0.26, -0.62, 0.06], [0.12, 0.08, 0.18], [M.blue], 9);
    p.orb([s * 0.56, 0.5, 0], [0.09, 0.32, 0.18], (d) => [M.blue, 0, 0.5 - d[1] * 0.5, s > 0 ? 1 : 2], 12);
  }
  // a collar with a lamp on it, because it is dark down here
  p.tube(
    Array.from({ length: 25 }, (_, i) => [
      0.27 * Math.cos((i / 24) * TAU),
      0.24,
      0.02 + 0.27 * Math.sin((i / 24) * TAU),
    ]),
    0.05,
    8,
    [M.orange],
  );
  p.orb([0, 0.16, 0.31], 0.07, [M.lure, 0, 0, 1], 9);
  p.orb([0, 0.6, 0.02], [0.47, 0.35, 0.37], [M.white], 24, square(4.2));
  p.orb([0, 0.66, 0.1], [0.37, 0.21, 0.32], [M.dark], 22, square(4.6));
  lids(p, 0.14, 0.68, 0.41, 0.04, 0.09);
  p.orb([0, 0.41, 0.37], [0.2, 0.13, 0.17], [M.white], 12);
  p.orb([0, 0.47, 0.52], [0.075, 0.055, 0.05], [M.dark], 9);
  p.tube(arc([0, -0.36, -0.44], [0.05, -0.2, -0.78], [0.16, 0.12, -0.72], 10), (k) => 0.055 - 0.015 * k, 8, [
    M.blue,
  ]);
  p.tube(arc([0.1, 0.92, 0], [0.12, 1.05, 0], [0.16, 1.12, 0], 5), 0.018, 5, [M.dark]);
  p.orb([0.17, 1.14, 0], 0.05, [M.orange], 7);
  return p.done();
}
export function botch() {
  const p = pile();
  p.orb([0, -0.3, 0], [0.36, 0.32, 0.29], [M.orange], 20, square(3.6));
  p.orb([0, -0.31, 0.16], [0.2, 0.19, 0.15], [M.white], 12);
  for (const s of [1, -1]) {
    p.tube(arc([s * 0.17, -0.58, 0], [s * 0.2, -0.76, -0.03], [s * 0.21, -0.88, -0.12], 6), 0.075, 8, [
      M.dark,
    ]);
    p.orb([s * 0.22, -0.95, -0.06], [0.15, 0.085, 0.24], [M.orange], 10, square(3));
    p.orb(
      [s * 0.52, -0.22, 0.02],
      [0.075, 0.34, 0.1],
      (d) => [M.orange, 0, 0.5 - d[1] * 0.5, s > 0 ? 1 : 2],
      12,
    );
    p.orb([s * 0.62, 0.42, 0], [0.08, 0.17, 0.17], [M.dark], 10, square(3.4));
  }
  p.orb([0, 0.42, 0], [0.58, 0.42, 0.38], [M.orange], 26, square(4.6));
  p.orb([0, 0.42, 0.14], [0.47, 0.31, 0.27], [M.dark], 22, square(5));
  lids(p, 0.17, 0.44, 0.405, 0.05, 0.11);
  p.tube(arc([0.12, 0.8, 0], [0.13, 1.0, 0], [0.34, 1.06, 0], 7), 0.024, 6, [M.dark]);
  p.orb([0.37, 1.07, 0], 0.075, [M.lure, 0, 0, 1], 9);
  // a small tank of air on his back, which he does not need
  p.orb([0, -0.24, -0.36], [0.17, 0.33, 0.15], [M.white], 12, square(2.8));
  p.tube(arc([0, 0.08, -0.36], [0.4, 0.2, -0.4], [0.5, 0.36, -0.1], 9), 0.025, 6, [M.dark]);
  return p.done();
}
