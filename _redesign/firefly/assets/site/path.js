/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The way through the valley: through the hill, past the great tree, along under its leaves, over the rice fields to the
// lake, down the river and up over the ridge.
// Metres. x goes to the right, y down, and the way leads towards smaller z.
import { flight } from './stage/flight.js';
import { eye } from './eye.js';
import { mix, clip } from './paintbox.js';

export const HIGH = 10; // metres from top to bottom of the window, ten metres before the eye
//             u, x, y, z
// `up` is another y for an upright window: there the lake seems to rise more steeply, and the way goes along with it
const POINTS = [
  [0, 0, 0, 0],
  [0.1, 0.1, 0.5, -6],
  [0.2, 0.3, 4, -12],
  [0.3, 0.6, 7, -22],
  [0.4, 0.4, 5.6, -40],
  [0.5, 0, 4.4, -52],
  [0.62, -0.7, 4.6, -63],
  [0.78, -1, 4.2, -80],
  [1, 0, 3, -92],
  [1.25, 0.9, 3.4, -100],
  [1.5, 1.2, 3, -114],
  [1.78, 0.5, 2.7, -130],
  [2, 0, 3, -140],
  [2.3, 0.6, 2, -154],
  [2.55, 0.5, 1.2, -180],
  [2.8, -0.3, 1.6, -204],
  [3, 0, 2, -216],
  [3.2, 0.5, 0.4, -225, -2],
  [3.36, 0.2, -0.8, -234, -5.6],
  [3.52, -0.3, -1.8, -245, -9.4],
  [3.66, 0.2, -4, -259, -12.9],
  [3.82, 0.1, -11.4, -287, -13.6],
  [4, 0, -13, -306],
];
export function way(W, H) {
  const f = flight(
      POINTS.map(([u, x, wide, z, up = wide]) => {
        const y = mix(up, wide, clip((W / H - 0.5) / 0.9));
        return { u, at: [x, y, z], look: [x, y, z - 10], wide: (HIGH * W) / H };
      }),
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
