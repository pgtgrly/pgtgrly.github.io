/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The lie of the land: a bay, a meadow, a rise, a hill. And the path across it.
import { clamp, mix, noise, smooth } from '../kit/shape.js';

// where the water starts
export const shore = (z) => 36 + 9 * Math.sin(z * 0.04 + 1.2) - 16 * Math.exp(-(((z + 150) / 26) ** 2));
export const HILL = [-36, -214]; // the bomb stands on it
export const ROW = { x: -25.4, z: -204.9, a: 0.862 }; // and at its feet, turned to face you: the studio's apps
export const JETTY = -147;

export function ground(x, z) {
  const inland = shore(z) - x;
  let y = inland < 0 ? Math.max(-5, inland * 0.16) : Math.min(4.2, inland * 0.2);
  // the rise that lifts the first half of the name over the second
  y += 15 * Math.exp(-(((z + 21) / 8.5) ** 2)) * smooth(-38, -26, x) * (1 - smooth(25, 34, x));
  if (x < -42) y += Math.min(46, (-42 - x) * 0.34) * (1 - 0.7 * Math.exp(-(((z + 214) / 40) ** 2)));
  y += 25 * Math.exp(-((x - HILL[0]) ** 2 + (z - HILL[1]) ** 2) / 900);
  if (inland > 0)
    y += noise(x * 0.07, z * 0.07, 3) * 1.3 * smooth(4, 18, inland) * (x < -26 ? 1 + (-26 - x) * 0.05 : 0.5);
  return y;
}

const PATH = [
  [-2, 66],
  [-14, 40],
  [-32, 14],
  [-38, -10],
  [-36, -24],
  [-22, -36],
  [-8, -39],
  [1, -40],
  [0, -56],
  [1, -75],
  [-1, -95],
  [1, -112],
  [4.5, -121],
  [12, -130],
  [20, -138],
  [25, -146],
  [16, -162],
  [4, -180],
  [-8, -190],
  [8, -198],
  [26, -205],
];
// how far a spot is from the path
export function offPath(x, z) {
  let least = Infinity;
  for (let i = 1; i < PATH.length; i++) {
    const [ax, az] = PATH[i - 1];
    const dx = PATH[i][0] - ax;
    const dz = PATH[i][1] - az;
    const t = clamp(((x - ax) * dx + (z - az) * dz) / (dx * dx + dz * dz));
    least = Math.min(least, Math.hypot(x - ax - dx * t, z - az - dz * t));
  }
  return least;
}
export const grid = { x: (u) => mix(-190, 70, u ** 0.62), z: (v) => mix(74, -420, v ** 1.25) };
