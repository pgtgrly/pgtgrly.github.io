/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Where the islands are, where to stand for each of them, and how far a place is from the nearest road.
import { clamp } from '../kit/shape.js';

export const AT = [
  { x: -8, z: -5.5, r: 16.5 },
  { x: 29, z: -4, r: 14 },
  { x: -5, z: -43, r: 17 },
  { x: -9, z: 31, r: 14 },
];
export const views = (narrow) =>
  narrow
    ? [
        [-5.7, 3.2, 14.9],
        [37.6, 2.4, 16.6],
        [-1.55, -32.3, 15],
        [0.3, 45.4, 17],
        [-6, 5, 20],
      ]
    : [
        [-10.4, -6.7, 10.2],
        [24.75, -4.35, 9.45],
        [-2.8, -45.5, 10],
        [-14.8, 31.7, 10],
        [-2, -1, 24],
      ];
export function roadAt(paths, x, z) {
  let m = 99;
  for (const p of paths) {
    if (p.guard) continue;
    for (let i = 1; i < p.pts.length; i++) {
      const [a, b] = p.pts[i - 1],
        [c, d] = p.pts[i],
        u = c - a,
        v = d - b,
        t = clamp(((x - a) * u + (z - b) * v) / (u * u + v * v));
      m = Math.min(m, Math.hypot(x - a - u * t, z - b - v * t));
    }
  }
  return m;
}
