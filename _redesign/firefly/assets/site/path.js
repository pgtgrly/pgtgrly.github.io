/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The way through the valley: into the hill, along under its leaves, out to the rice fields and up over the ridge.
// Metres. x goes to the right, y down, and the way leads towards smaller z.
import { flight } from './stage/flight.js';
import { eye } from './eye.js';

export const HIGH = 10; // metres from top to bottom of the window, ten metres before the eye
//             u, x, y, z
const POINTS = [
  [0, 0, 0, 0],
  [0.1, 0.1, 0.5, -6],
  [0.2, 0.3, 4, -11],
  [0.3, 0.6, 7.4, -18],
  [0.45, 0.6, 7, -32],
  [0.62, 0.2, 4.6, -54],
  [0.8, -0.6, 3.4, -78],
  [1, 0, 3, -92],
  [1.25, 0.9, 3.4, -100],
  [1.5, 1.2, 3, -114],
  [1.78, 0.5, 2.7, -130],
  [2, 0, 3, -140],
  [2.3, 0.6, 2, -154],
  [2.55, 0.5, 1.2, -180],
  [2.8, -0.3, 1.6, -204],
  [3, 0, 2, -216],
  [3.3, 0.8, 0.5, -232],
  [3.6, 0.6, -9, -262],
  [3.82, 0.1, -13, -292],
  [4, 0, -13, -306],
];
export function way(W, H) {
  const f = flight(
      POINTS.map(([u, x, y, z]) => ({ u, at: [x, y, z], look: [x, y, z - 10], wide: (HIGH * W) / H })),
      { breath: 0.0016 },
    ),
    seen = (pose) => eye(pose.at, (W * 10) / pose.wide, W, H);
  // the way, by its depth
  const steps = Array.from({ length: 401 }, (_, i) => f.path((i / 400) * POINTS.at(-1)[0]).at);
  return {
    eye: (u) => seen(f.path(u)),
    now: (u, dt) => seen(f.at(u, dt)),
    near: (z) => steps.find((p) => p[2] <= z) ?? steps.at(-1),
  };
}
