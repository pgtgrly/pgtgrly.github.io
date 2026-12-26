/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The light, stop by stop.
import { now } from './now.js';
import { clamp, mix, smooth } from '../spray/gl.js';
import { H, N } from './room.js';

const AIR = [
  {
    sun: [-0.72, -0.5, 0.42],
    sunC: [3.9, 2.75, 1.55],
    sky: [0.4, 0.52, 0.8],
    low: [0.3, 0.23, 0.17],
    lampC: [0, 0, 0],
    mono: 0,
    uv: 0.1,
    leaves: 0.74,
    exp: 0.9,
    roof: 0.4,
    rain: 0,
    torch: 0,
    top: 0,
  },
  {
    sun: [-0.86, -0.26, 0.4],
    sunC: [3.7, 2.15, 1.05],
    sky: [0.44, 0.52, 0.78],
    low: [0.32, 0.22, 0.17],
    lampC: [0, 0, 0],
    mono: 0,
    uv: 0.1,
    leaves: 0.6,
    exp: 0.96,
    roof: 0.3,
    rain: 0,
    torch: 0,
    top: 0,
  },
  {
    sun: [-0.95, 0.05, 0.3],
    sunC: [0.55, 0.2, 0.12],
    sky: [0.62, 0.8, 1.42],
    low: [0.5, 0.26, 0.3],
    lampC: [1.5, 0.82, 0.26],
    mono: 0.2,
    uv: 0.16,
    leaves: 0,
    exp: 1.12,
    roof: 0.3,
    rain: 0,
    torch: 0,
    top: 1,
  },
  {
    sun: [0, -1, 0.3],
    sunC: [0, 0, 0],
    sky: [0.075, 0.1, 0.22],
    low: [0.05, 0.05, 0.08],
    lampC: [7.6, 3.9, 0.75],
    mono: 0.72,
    uv: 0.95,
    leaves: 0,
    exp: 1.18,
    roof: 0.3,
    rain: 0,
    torch: 1,
    top: 1,
  },
  {
    sun: [0.4, -0.8, 0.4],
    sunC: [0, 0, 0],
    sky: [0.38, 0.5, 0.72],
    low: [0.16, 0.17, 0.21],
    lampC: [2.7, 1.5, 0.46],
    mono: 0.3,
    uv: 0.2,
    leaves: 0,
    exp: 1.12,
    roof: 0.3,
    rain: 1,
    torch: 0.25,
    top: 1,
  },
  {
    sun: [0.8, -0.34, 0.42],
    sunC: [3.2, 1.95, 1.55],
    sky: [0.52, 0.6, 0.92],
    low: [0.34, 0.27, 0.26],
    lampC: [0, 0, 0],
    mono: 0,
    uv: 0.1,
    leaves: 0.55,
    exp: 0.94,
    roof: 0.46,
    rain: 0,
    torch: 0,
    top: 0,
  },
];
now.air = AIR[0];
export const mixAir = (p) => {
  const i = clamp(Math.floor(p), 0, N - 1),
    j = Math.min(N - 1, i + 1),
    f = smooth(0, 1, p - i),
    a = AIR[i],
    b = AIR[j],
    o = {};
  for (const k in a) o[k] = Array.isArray(a[k]) ? a[k].map((v, n) => mix(v, b[k][n], f)) : mix(a[k], b[k], f);
  return o;
};
export const tone = (c) => {
  c *= now.air.exp;
  return clamp((c * (2.51 * c + 0.03)) / (c * (2.43 * c + 0.59) + 0.14)) ** (1 / 2.2);
};
export const lightAt = (x, y, k = 1) => {
  const d = ((x - now.B.lamp[0]) ** 2 + (y - now.B.lamp[1]) ** 2) / (H * H * 0.16),
    I = now.lamp / (1 + d);
  return [0, 1, 2].map((i) =>
    tone(
      (now.air.sunC[i] * 0.3 +
        now.air.sky[i] * 0.62 +
        now.air.low[i] * 0.3 +
        now.air.lampC[i] * I * 0.42 +
        (now.flashy > 0.02 ? now.flashy * [2.4, 1.6, 0.8][i] : 0)) *
        k,
    ),
  );
};
