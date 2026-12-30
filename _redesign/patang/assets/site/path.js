/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The way of the eye, which is the way along the string: up from our own roof to the kites, down to Botch's, after a kite
// that was cut to the roof with the drum, through the washing into the last sun, and home over the lamps of the town.
import { clip, ease, mix, PI } from './paintbox.js';

// the ledges on which somebody stands. The eye stops a few steps in front of them
export const PLACES = {
  home: { x: 0, y: 12, z: 0 },
  studio: { x: 7, y: 16.4, z: -96 },
  talks: { x: -30, y: 15.4, z: -196 },
  writing: { x: 17, y: 16.6, z: -292 },
  lamps: { x: -1.45, y: 14.3, z: -8.6 },
};
const { studio: A, talks: B, writing: C } = PLACES;
// [u, x, y, z, to the right from -z and up in degrees, how much is seen up and down (tan), how far away it is sharp]
const WAY = [
  [0, 0, 13.62, 2.3, 0, 8, 0.55, 8.5],
  [0.12, 0.2, 14.6, 0.2, 1, 14, 0.56, 12],
  [0.32, -3, 44, -22, -4, 9, 0.62, 24],
  [0.55, -8, 88, -46, 3, -40, 0.66, 60],
  [0.76, 1, 46, -76, 8, -50, 0.62, 30],
  [0.92, A.x + 0.6, 21.5, A.z + 6.4, 2, -26, 0.57, 6],
  [1, A.x, A.y - 0.3, A.z + 5.3, 0, 2.5, 0.55, 5.2],
  [1.16, A.x - 2.6, A.y + 4.4, A.z + 0.5, -10, 10, 0.58, 18],
  [1.36, -8, 27, -126, -14, 13, 0.62, 16],
  [1.56, -17, 24.5, -146, -9, 1, 0.62, 14],
  [1.8, -28, 18.4, -178, -6, -8, 0.6, 12],
  [2, B.x, B.y - 0.3, B.z + 5.3, 0, 2.5, 0.55, 5.2],
  [2.14, B.x + 0.4, B.y + 2.3, B.z + 0.6, 6, 2, 0.58, 9],
  [2.34, B.x + 7, 17.6, B.z - 22, 9, 3, 0.62, 9],
  [2.6, -4, 22, -248, 10, 5, 0.6, 40],
  [2.82, 9, 20, -274, 6, 1, 0.58, 14],
  [3, C.x, C.y - 0.3, C.z + 5.3, 0, 2.5, 0.55, 5.2],
  [3.2, C.x - 4, 24, -262, -5, -6, 0.6, 26],
  [3.5, 6, 40, -150, 0, -13, 0.66, 60],
  [3.78, 0, 22, -34, 0, 2, 0.6, 40],
  [4, 0, 13.62, 2.3, 0, 9.5, 0.55, 20],
];
// smooth through all points: the speed at a point comes from its neighbours, and at a stop it is zero
function along(table, u, n) {
  let i = 0;
  while (i < table.length - 2 && u > table[i + 1][0]) i++;
  const a = table[i],
    b = table[i + 1],
    long = b[0] - a[0],
    k = clip((u - a[0]) / long);
  const slope = (m) => {
    const c = table[m],
      l = table[m - 1],
      r = table[m + 1];
    return Number.isInteger(c[0]) || !l || !r ? 0 : (r[n] - l[n]) / (r[0] - l[0]);
  };
  const s = slope(i) * long,
    t = slope(i + 1) * long,
    k2 = k * k,
    k3 = k2 * k;
  return (2 * k3 - 3 * k2 + 1) * a[n] + (k3 - 2 * k2 + k) * s + (3 * k2 - 2 * k3) * b[n] + (k3 - k2) * t;
}
export const during = (u, a, b) => ease((u - a) / (b - a));
// how close the page is to one of its stops
export const by = (u, stop, edge = 0.2) => ease(1 - Math.abs(u - stop) / edge);

export function way(u, aspect) {
  const of = (n) => along(WAY, u, n),
    rad = PI / 180,
    wide = clip((aspect - 0.6) / 0.9);
  // in a wide window the words lie on one side, so who stands there moves to the other
  const aside = wide * (by(u, 1, 0.3) * -0.36 + by(u, 2, 0.3) * 0.34 + by(u, 3, 0.3) * -0.34);
  const high = of(6) * mix(1, 0.88, wide),
    lift = of(5) * rad - wide * 0.02 + wide * (by(u, 1) + by(u, 2) + by(u, 3)) * 0.1;
  return {
    at: [of(1), of(2), of(3)],
    turn: of(4) * rad + Math.atan(aside * high * aspect),
    lift,
    high,
    focus: of(7),
    // how much the lens blurs: less where the whole town is the picture
    open: 0.0024 * (1 - during(u, 3.3, 3.7)) * (1 - 0.7 * during(u, 0.3, 0.5) * (1 - during(u, 0.85, 0.97))),
    wide,
  };
}
// How high a roof may be here without standing in the way
const seen = [];
export function clear(x, z, w, d) {
  if (!seen.length) for (let u = 0; u <= 4; u += 0.01) seen.push([along(WAY, u, 1), along(WAY, u, 2), along(WAY, u, 3), u]);
  let low = 99;
  for (const [a, y, c, u] of seen) {
    const out = Math.max(Math.abs(a - x) - w, Math.abs(c - z) - d),
      ahead = c - z; // what stands close in front of a stop must leave its picture free
    if (out < 1.5) low = Math.min(low, y - 1.7);
    else if (Number.isInteger(Math.round(u * 100) / 100) && ahead > 0 && ahead < 34 && Math.abs(a - x) < w + 3 + ahead * 0.34)
      low = Math.min(low, y - 2.6 + ahead * 0.035);
  }
  return low;
}; // prettier-ignore
