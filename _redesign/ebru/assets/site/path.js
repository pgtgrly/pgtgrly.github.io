/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The way of the eye, and the hour. The tray lies along z at y = 0: the visitor starts at 0 and looks towards minus z. One
// unit is half of what the window shows from top to bottom in the beginning. Between two stops the eye flies low behind the
// comb. After the last words everything goes backwards, in one long pull.
import { clip, ease, mix } from './paintbox.js';

// [u, where, what it looks at, how much is seen up and down (tan)]
const WAY = [
  [0, [0, 1.86, 0.66], [0, 0, -0.04], 0.52],
  [0.12, [0, 1.84, 0.64], [0, 0, -0.1], 0.52],
  [0.36, [-0.4, 0.62, -0.25], [0.1, 0.14, -1.7], 0.56],
  [0.66, [0.1, 0.42, -1.9], [0, 0.42, -4.6], 0.56],
  [1, [0, 1.72, -3.7], [0, 0, -4.55], 0.52],
  [1.2, [0.1, 0.78, -3.6], [0, 0, -5.2], 0.56],
  [1.42, [0.8, 0.46, -5.3], [-0.35, 0.2, -7.3], 0.56],
  [1.66, [0.2, 0.5, -6.5], [-0.05, 0.5, -9.2], 0.56],
  [2, [0, 1.8, -8.1], [0, 0, -8.85], 0.52],
  [2.26, [-0.3, 0.17, -9.3], [0.1, 0.42, -11.2], 0.56],
  [2.6, [0, 0.3, -10.8], [0, 0.4, -13.8], 0.56],
  [3, [0, 1.95, -12.6], [0, 0, -13.35], 0.52],
  [3.12, [0, 2.7, -12], [0, 0, -13.4], 0.54],
  [3.32, [0, 3.1, -5.4], [0, 0, -7.6], 0.56],
  [3.5, [0, 2.3, 0.4], [0, 0, -0.9], 0.54],
  [3.58, [0, 1.95, 0.72], [0, 0, -0.1], 0.52],
  [3.72, [0, 1.5, 1.5], [0, 0.2, -0.5], 0.52],
  [3.82, [0, 1.35, 1.6], [0, 0.14, -0.6], 0.54],
  [4, [0, 0.82, 1.95], [0, 0.4, -1.14], 0.6],
];
// how far the ink is combed. The comb is there too, until it is lifted out at the end
const COMB = [
  [0, 0.34],
  [0.06, 0.3],
  [0.3, -1],
  [0.4, -1.75],
  [0.66, -4.4],
  [0.86, -5.9],
  [1, -6.9],
  [1.2, -7.1],
  [1.42, -7.4],
  [1.66, -9],
  [2, -10.4],
  [2.26, -10.9],
  [2.6, -14.6],
  [3, -15.4],
  [3.1, -14.5],
  [3.32, -6.9],
  [3.46, -1.25],
  [3.56, 0.36],
  [4, 0.36],
];
export const LAST = -1.14; // here the beam stands when it lays the paper on the water and lifts it off
const BEAM = [
  [3.56, 0.36, 0.26],
  [3.6, 0.3, 0.5],
  [3.68, LAST, 1.6],
  [3.7, LAST, 1.6],
  [3.8, LAST, 0.1],
  [3.84, LAST, 0.1],
  [4, LAST, 1.56],
];

// smooth through all points: the speed at a point comes from its neighbours. Whole ones are stops, there it is zero
export function through(list, u, pick) {
  let i = 0;
  while (i < list.length - 2 && u > list[i + 1][0]) i++;
  const a = list[i],
    b = list[i + 1],
    long = b[0] - a[0],
    k = clip((u - a[0]) / long);
  const slope = (n) => {
    const l = list[n - 1],
      m = list[n],
      r = list[n + 1];
    if (!l || !r || Number.isInteger(m[0])) return 0;
    const p = (pick(m) - pick(l)) / (m[0] - l[0]),
      q = (pick(r) - pick(m)) / (r[0] - m[0]);
    // never past a point and back again
    return p * q <= 0 ? 0 : (2 * p * q) / (p + q);
  };
  const p = pick(a),
    q = pick(b),
    s = slope(i) * long,
    t = slope(i + 1) * long,
    k2 = k * k,
    k3 = k2 * k;
  return (2 * k3 - 3 * k2 + 1) * p + (k3 - 2 * k2 + k) * s + (3 * k2 - 2 * k3) * q + (k3 - k2) * t;
}
export function way(u, aspect) {
  const three = (n) => [0, 1, 2].map((i) => through(WAY, u, (w) => w[n][i]));
  const wide = clip((aspect - 0.6) / 0.9),
    at = three(1),
    look = three(2);
  // from less far to the side where the window is narrow, or the two are cut off
  at[0] *= mix(0.5, 1, wide);
  look[0] *= mix(0.1, 1, wide);
  return { at, look, high: through(WAY, u, (w) => w[3]) * mix(1, 0.94, wide) };
}
export const comb = (u) => through(COMB, u, (w) => w[1]);
// the beam with the two on it: z and height, and how far the teeth are drawn up
export const beam = (u) =>
  u < 3.56
    ? { z: comb(u), high: 0.26, lift: 0 }
    : {
        z: through(BEAM, u, (w) => w[1]),
        high: through(BEAM, u, (w) => w[2]),
        lift: ease((u - 3.55) / 0.04),
      };

/* the light: [u, sun: height and turn in degrees, sun, zenith, horizon, bars of the roof, night, lamp] */
const HOURS = [
  [0, 50, 24, [1.22, 1.04, 0.76], [0.16, 0.28, 0.42], [0.52, 0.56, 0.56], [0.045, 0.055, 0.065], 0, 0],
  [1, 58, -18, [1.3, 1.14, 0.86], [0.14, 0.29, 0.46], [0.5, 0.58, 0.6], [0.05, 0.06, 0.07], 0, 0],
  [1.5, 30, -10, [1.9, 1.1, 0.46], [0.15, 0.2, 0.36], [0.72, 0.44, 0.26], [0.06, 0.04, 0.04], 0, 0],
  [2, 17, 8, [3.0, 1.2, 0.34], [0.12, 0.1, 0.27], [0.86, 0.32, 0.15], [0.05, 0.022, 0.035], 0, 0.02],
  [2.26, 6, 6, [2.9, 0.75, 0.2], [0.05, 0.045, 0.18], [0.6, 0.15, 0.13], [0.02, 0.012, 0.03], 0.35, 0.1],
  [2.5, 38, -20, [0.34, 0.46, 0.8], [0.012, 0.024, 0.085], [0.024, 0.044, 0.12], [0.003, 0.005, 0.014], 1, 0.26],
  [3.1, 44, -26, [0.42, 0.56, 0.95], [0.016, 0.032, 0.105], [0.028, 0.052, 0.135], [0.004, 0.006, 0.016], 1, 0.26],
  [3.34, 17, 8, [2.9, 1.2, 0.4], [0.13, 0.12, 0.28], [0.84, 0.35, 0.18], [0.05, 0.024, 0.035], 0, 0.02],
  [3.6, 46, 14, [1.35, 1.1, 0.76], [0.17, 0.28, 0.42], [0.54, 0.54, 0.5], [0.05, 0.055, 0.06], 0, 0],
  [4, 17, 3, [1.75, 1.15, 0.55], [0.15, 0.25, 0.4], [0.66, 0.47, 0.29], [0.045, 0.036, 0.034], 0, 0],
]; // prettier-ignore
const between = (a, b, k) => (Array.isArray(a) ? a.map((v, i) => mix(v, b[i], k)) : mix(a, b, k));
export function hour(u) {
  let i = 0;
  while (i < HOURS.length - 2 && u > HOURS[i + 1][0]) i++;
  const k = ease((u - HOURS[i][0]) / (HOURS[i + 1][0] - HOURS[i][0]));
  const [, high, turn, sunCol, zenith, horizon, bars, night, lamp] = HOURS[i].map((v, n) => between(v, HOURS[i + 1][n], k)); // prettier-ignore
  const a = (high * Math.PI) / 180,
    b = (turn * Math.PI) / 180;
  return {
    sunDir: [Math.sin(b) * Math.cos(a), Math.sin(a), -Math.cos(b) * Math.cos(a)],
    sunCol,
    zenith,
    horizon,
    bars,
    night,
    lamp,
  };
}
