/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The way of the eye, down the whole page. It looks at the plate as it breaks, goes round behind the pieces to the window,
// sinks into the crack while they close, runs along it over the gold, comes up on the glaze, and steps back in the dark.
import { clip, ease, mix, PI } from './paintbox.js';

// [u, x, y, z, to the right from -z and up in degrees, how much is seen up and down, near]
const WAY = [
  [0, 0, 88, 392, 0, 5, 0.5, 4],
  [0.25, 104, 102, 292, -19, 5, 0.54, 3],
  [0.5, 208, 124, 84, -76, -1, 0.6, 2],
  [0.75, 142, 150, -128, -137, -6, 0.6, 2],
  [1, 0, 166, -196, -180, -4, 0.54, 3],
  [1.28, 0, 200, -92, -180, -42, 0.6, 3],
  [1.5, 0, 96, -30, -180, -56, 0.72, 1],
  [2.75, 0, 34, 40, -180, 4, 0.8, 0.4],
  [3, 0, 35, 34, -180, 5, 0.72, 0.4],
  [3.3, 0, 62, -40, -180, -10, 0.62, 1],
  [3.62, 0, 108, -190, -180, -7, 0.54, 3],
  [4, 0, 116, -330, -180, 0, 0.5, 4],
];
// inside the crack: [u, how far along it, how high over the glaze, up in degrees, how much is seen, near]
const IN = [
  [1.4, 60, 34, -58, 0.72, 0.6],
  [1.56, 66, 7, -46, 0.84, 0.3],
  [1.7, 74, -8, -8, 0.95, 0.12],
  [1.85, 84, -12, 12, 0.95, 0.1],
  [2, 94, -12, 9, 0.92, 0.1],
  [2.2, 106, -10.6, 7, 0.95, 0.1],
  [2.42, 118, -4, 10, 0.95, 0.12],
  [2.58, 104, 5, 4, 0.9, 0.3],
  [2.8, 92, 11, 4, 0.8, 0.4],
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

// `crack` says where the crack runs, see gorge.js
export function way(u, aspect, crack) {
  const of = (n) => along(WAY, u, n),
    rad = PI / 180;
  let at = [of(1), of(2), of(3)],
    turn = of(4) * rad,
    lift = of(5) * rad,
    high = of(6),
    near = of(7);
  const inside = during(u, 1.4, 1.56) * (1 - during(u, 2.58, 2.8));
  if (inside > 0) {
    const s = along(IN, u, 1),
      here = crack.place(s),
      a = crack.place(s + 5),
      b = crack.place(s + 16),
      on = [0, 2].map((i) => (a.at[i] + b.at[i]) / 2 - here.at[i]),
      t = -PI + Math.atan2(-on[0], on[1]);
    at = at.map((v, i) => mix(v, here.at[i] + (i === 1 ? along(IN, u, 2) : 0), inside));
    turn = mix(turn, t, inside);
    lift = mix(lift, along(IN, u, 3) * rad, inside);
    high = mix(high, along(IN, u, 4), inside);
    near = mix(near, along(IN, u, 5), inside);
  }
  const wide = clip((aspect - 0.6) / 0.9);
  // at the end the name goes from one side of a narrow window to the other, and in a wide one it stands over the words
  const last = during(u, 3.42, 4);
  if (last > 0) {
    const all = Math.max(92 / aspect / 370, 0.47 / mix(1, 0.8, wide));
    at = at.map((v, i) => mix(v, [0, 119 - 370 * all * mix(0.225, 0.15, wide), -330][i], last));
    lift = mix(lift, 0, last);
    high = mix(high, all, last);
  }
  // a narrow window sees the two of them only when it sees more
  high *= 1 + 0.24 * (1 - wide) * during(u, 2.45, 2.6) * (1 - during(u, 3.3, 3.5));
  // a wide window has the pieces on its right, beside the words that come. A narrow one has them in the middle
  turn += 0.13 * (1 - wide) * during(u, 0.28, 0.5) * (1 - during(u, 0.6, 0.95));
  // and the dog only when it turns a little to him
  turn += 0.1 * (1 - wide) * during(u, 2.42, 2.52) * (1 - during(u, 2.6, 2.75));
  // beside the words there is room for both of them in a wide one
  turn -= 0.085 * wide * during(u, 2.76, 2.96) * (1 - during(u, 3.1, 3.3));
  // a wide window sees less up and down
  return { at, turn, lift, near, high: high * mix(1, mix(0.8, 0.62, inside), wide) };
}
