/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The light of the hour. The way down the page is one night: dusk over the lake, deep night among the lanterns, stars above
// the clouds, the first light, and the sun on the water.
import { clip, ease, mix, sin, cos, PI } from './paintbox.js';

const SUNWAY = -1.5; // radians: where it comes up, in the gap between the two peaks
export const way = [cos(SUNWAY), 0, sin(SUNWAY)];
// [u, sun over the horizon in degrees, sun, zenith, horizon, glow, moon, air, bright, stars]
const HOURS = [
  [
    0,
    -5,
    [0.5, 0.16, 0.08],
    [0.012, 0.024, 0.075],
    [0.075, 0.068, 0.15],
    [0.46, 0.15, 0.1],
    [0.3, 0.38, 0.62],
    0.00085,
    1,
    0.5,
  ],
  [
    0.5,
    -8,
    [0.2, 0.06, 0.04],
    [0.008, 0.016, 0.055],
    [0.04, 0.045, 0.11],
    [0.2, 0.07, 0.07],
    [0.3, 0.38, 0.62],
    0.001,
    1,
    0.8,
  ],
  [
    1,
    -10,
    [0, 0, 0],
    [0.006, 0.012, 0.045],
    [0.022, 0.034, 0.085],
    [0.06, 0.03, 0.05],
    [0.34, 0.44, 0.7],
    0.0011,
    1,
    1,
  ],
  [
    2,
    -9,
    [0, 0, 0],
    [0.006, 0.013, 0.05],
    [0.022, 0.042, 0.115],
    [0.04, 0.04, 0.08],
    [0.46, 0.58, 0.92],
    0.0006,
    1.05,
    1,
  ],
  [
    2.45,
    -5,
    [0.4, 0.13, 0.08],
    [0.012, 0.03, 0.115],
    [0.085, 0.075, 0.19],
    [0.55, 0.17, 0.13],
    [0.3, 0.38, 0.62],
    0.0006,
    1,
    0.8,
  ],
  [
    3,
    2.4,
    [7, 2.5, 0.8],
    [0.045, 0.125, 0.38],
    [0.4, 0.26, 0.4],
    [1.5, 0.5, 0.2],
    [0.06, 0.08, 0.14],
    0.0006,
    0.74,
    0.05,
  ],
  [
    3.5,
    5,
    [8.5, 3.6, 1.3],
    [0.035, 0.17, 0.56],
    [0.22, 0.31, 0.62],
    [3, 1.35, 0.6],
    [0, 0, 0],
    0.0011,
    0.66,
    0,
  ],
  [
    4,
    5.6,
    [9, 4.2, 1.6],
    [0.035, 0.19, 0.62],
    [0.2, 0.34, 0.68],
    [2.9, 1.34, 0.6],
    [0, 0, 0],
    0.0011,
    0.66,
    0,
  ],
];
const between = (a, b, k) => (Array.isArray(a) ? a.map((v, i) => mix(v, b[i], k)) : mix(a, b, k));
const MOON = [-0.36, 0.42, -0.72];

export function hour(u) {
  const i = Math.max(
    0,
    Math.min(
      HOURS.length - 2,
      HOURS.findIndex((h, n) => u < (HOURS[n + 1]?.[0] ?? 99)),
    ),
  );
  const k = ease((u - HOURS[i][0]) / (HOURS[i + 1][0] - HOURS[i][0]));
  const [, high, sunCol, zenith, horizon, glowCol, moonCol, thick, bright, stars] = HOURS[i].map((v, n) => between(v, HOURS[i + 1][n], k)); // prettier-ignore
  const a = (high * PI) / 180,
    long = Math.hypot(...MOON);
  return {
    sunDir: [way[0] * cos(a), sin(a), way[2] * cos(a)],
    moonDir: MOON.map((v) => v / long),
    sunCol,
    zenith,
    horizon,
    glowCol,
    moonCol,
    thick,
    bright,
    stars,
    day: clip((high + 4) / 9),
  };
}
// from the light of one hour to that of another
export const blend = (a, b, k) =>
  k ? Object.fromEntries(Object.keys(a).map((n) => [n, between(a[n], b[n], k)])) : { ...a };
