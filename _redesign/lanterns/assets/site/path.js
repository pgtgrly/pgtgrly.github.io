/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The way of the eye. Metres: the lake lies round the middle at y = 0, the peaks stand to the north (-z), the clouds lie at
// about 150. Between two stops it flies, at a stop it hangs still, like the lanterns do.
import { clip, ease, mix } from './paintbox.js';

// [u, where, which way: to the side and up in degrees, how much is seen up and down (tan), upright windows: more of it]
const WAY = [
  [0, [0, 2.5, 70], [0, 3.6], 0.55],
  [0.16, [0, 5, 58], [0, 6], 0.56],
  [0.42, [2, 19, -16], [4, 9], 0.6],
  [0.62, [8, 34, -58], [-10, 17], 0.6],
  [1, [4, 64, -96], [0, 9], 0.55],
  [1.36, [-10, 112, -120], [-16, 15], 0.6],
  [1.62, [-18, 160, -136], [-7, 9], 0.6],
  [2, [-14, 196, -140], [2, -4.5], 0.55],
  [2.4, [10, 203, -196], [12, -6], 0.57],
  [2.7, [34, 196, -232], [15, -3], 0.57],
  [3, [40, 197, -236], [11, 1.5], 0.55],
  [3.3, [34, 176, -170], [9, -16], 0.6],
  [3.58, [18, 96, -20], [6, -17], 0.6],
  [3.8, [5, 48, 76], [3, -18], 0.57],
  [4, [0, 34, 104], [2, -17.5], 0.55],
];
export const CLOUDS = [118, 176];

// smooth through all points: the speed at a point comes from its neighbours, and at a stop it is zero
function along(u, pick) {
  let i = 0;
  while (i < WAY.length - 2 && u > WAY[i + 1][0]) i++;
  const a = WAY[i],
    b = WAY[i + 1],
    long = b[0] - a[0],
    k = clip((u - a[0]) / long);
  const slope = (n) => {
    const c = WAY[n];
    if (Number.isInteger(c[0])) return 0;
    const l = WAY[n - 1],
      r = WAY[n + 1];
    return (pick(r) - pick(l)) / (r[0] - l[0]);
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
  const at = [0, 1, 2].map((i) => along(u, (w) => w[1][i]));
  const turn = (along(u, (w) => w[2][0]) * Math.PI) / 180,
    lift = (along(u, (w) => w[2][1]) * Math.PI) / 180;
  const front = [Math.sin(turn) * Math.cos(lift), Math.sin(lift), -Math.cos(turn) * Math.cos(lift)];
  // a wide window sees less up and down
  const wide = clip((aspect - 0.6) / 0.9);
  return { at, look: at.map((v, i) => v + front[i]), high: along(u, (w) => w[3]) * mix(1, 0.86, wide) };
}
export const near = (u, a, b, edge = 0.12) => ease((u - a) / edge) * ease((b - u) / edge);
