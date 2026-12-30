/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The way down the page: along the foot of the cliff, low between the mirrors, up past the tower, and back for the eclipse.
// Metres. The rock stands at z = 0 and looks at us, x runs along it, the floor is at y = 0.
import { clip, mix } from './paintbox.js';

const NAME = 0, // where along the cliff each stop is
  SIGNAL = 46,
  STUDIO = 92,
  AIR = 132,
  LAST = 186;
export const TOWER = { x: 121, z: 11, high: 30 };
export const GIANT = { x: 23.4, y: 3.9, z: 8.5, size: 3.7 }; // the mirror that passes as tall as the window
export const DUSTY = { x: 71.5, y: 3.3, z: 7.2, size: 2.5 };
// where Fetch is about: between which places of the page, and how far he is from the rock. `floor`: the spot he is after lies
// on the ground beside him. `free`: what he leaves free on the left and on the right, as a share of a phone's width
export const CHASE = [
  { from: 0.19, to: 0.4, z: 17, floor: true, free: [0.5, 0.2] },
  { from: 1.1, to: 1.38, z: 6, beside: true, free: [0.48, 0.2] },
  { from: 1.38, to: 1.7, z: 8, post: true, free: [0.17, 0.17] },
  { from: 3.86, to: 4, z: 0, rim: true, free: [0.12, 0.12] },
];
export const SUNDIAL = { x: 74, y: 13.6 }; // the round field of spots above it

// [u, camera, where it looks, metres seen from top to bottom]: for a wide window, then for an upright one
const POINTS = [
  [0, [NAME, 7.5, 45], [NAME, 18.5, 0], 51, [NAME, 9, 46], [NAME, 17.5, 0], 55],
  [0.3, [9, 3.2, 27], [21, 7, 0], 30, [9, 3.4, 28], [20, 8, 0], 36],
  [0.5, [19.5, 2.9, 15.5], [27, 5.2, 0], 15, [20.6, 3.2, 15.2], [26, 6, 0], 20],
  [0.7, [32, 4.6, 21], [41, 10, 0], 24, [34, 5.6, 23], [42.5, 16.5, 0], 36],
  [1, [SIGNAL, 9, 38], [SIGNAL, 17, 0], 39, [SIGNAL, 11, 40], [SIGNAL, 19, 0], 48],
  [1.3, [61, 4, 24], [70, 9, 0], 25, [62, 4.4, 25], [72, 11, 0], 33],
  [1.5, [68, 3.6, 18.5], [73.2, 7.8, 0], 20, [70.2, 3.8, 19.5], [73.4, 9.6, 0], 28],
  [1.72, [79, 9, 26], [85, 17, 0], 28, [83, 19, 30], [90, 27, 0], 38],
  [2, [STUDIO, 21, 38], [STUDIO, 23, 0], 37, [STUDIO, 22, 40], [STUDIO, 23, 0], 46],
  [2.34, [111, 13, 36], [119, 25, 0], 40, [114, 15, 40], [121.5, 33, 0], 62],
  [2.6, [116, 21, 37], [121.5, 29, 0], 32, [118, 21, 40], [122.5, 28, 0], 47],
  [2.82, [124, 46, 35], [127, 44, 0], 33, [125, 45, 36], [127, 43, 0], 42],
  [3, [AIR, 66, 34], [AIR, 67, 0], 34, [AIR, 66, 34], [AIR, 66, 0], 42],
  [3.3, [145, 40, 30], [154, 30, 0], 26, [146, 40, 30], [154, 30, 0], 32],
  [3.56, [157, 17, 13], [161, 16.5, 0], 12, [158, 17, 14], [161, 16.5, 0], 16],
  [3.76, [166, 15, 20], [171, 17, 0], 20, [167, 15, 22], [172, 18, 0], 28],
  [4, [LAST, 9, 52], [LAST, 27, 0], 57, [LAST, 12, 54], [LAST, 27, 0], 66],
];
// `lower`: for each stop, how many metres the camera goes down with the words before it flies on. It starts that much higher
export function way(w, h, lower) {
  const tall = clip((h / w - 0.7) / 0.9);
  return POINTS.map(([u, a, b, high, c, d, higher]) => {
    const up = Number.isInteger(u) ? (lower[u] ?? 0) : 0;
    const at = a.map((v, i) => mix(v, c[i], tall)),
      look = b.map((v, i) => mix(v, d[i], tall));
    at[1] += up;
    look[1] += up;
    // `high` is asked for in the plane of the rock, and so is `wide`
    return { u, at, look, wide: (mix(high, higher, tall) * w) / h };
  });
}
// the stretches of the valley that somebody sees, with more mirrors where the camera is near them
export const FIELD = [
  { from: -34, to: 34, first: 7, deep: 36, many: 1.25 },
  { from: 34, to: 62, first: 7, deep: 30, many: 0.8 },
  { from: 62, to: 86, first: 10, deep: 24, many: 0.5 },
  { from: 100, to: 146, first: 14, deep: 34, many: 1 },
  { from: 160, to: 214, first: 7, deep: 44, many: 0.9 },
];
