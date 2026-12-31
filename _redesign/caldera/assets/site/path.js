/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The way of the eye: at each place on the page where it is, what it looks at, and how much it sees up and down. It goes from
// the letters down along the lava to the sea, along the shore into the workshop, through a crack into the mountain, up its
// empty throat and out, and waits over it until it is gone.
import { hypot, atan2, clip, ease, mix, PI } from './paintbox.js';

// [u, eye x y z, looks at x y z, how much is seen]
const WAY = [
  [0, 0, 29, 172, 0, 54, 60, 0.92],
  [0.16, 5, 36, 122, 1, 50, 60, 0.94],
  [0.28, 13, 34, 108, 24, 24, 146, 0.96],
  [0.42, 25, 25.4, 140, 29, 14, 172, 0.98],
  [0.55, 28, 18, 172, 23, 9, 200, 0.98],
  [0.66, 23.6, 13.4, 198, 30, 1, 226, 0.98],
  [0.78, 33, 9, 228, 52, 4, 272, 0.96],
  [0.9, 60, 10, 276, 20, 22, 190, 0.92],
  [1, 60, 13, 296, 13, 62, 60, 0.9],
];
function along(u, n) {
  let i = 0;
  while (i < WAY.length - 2 && u > WAY[i + 1][0]) i++;
  const a = WAY[i],
    b = WAY[i + 1],
    long = b[0] - a[0],
    k = clip((u - a[0]) / long);
  const slope = (m) => {
    const c = WAY[m],
      l = WAY[m - 1],
      r = WAY[m + 1];
    return Number.isInteger(c[0]) || !l || !r ? 0 : (r[n] - l[n]) / (r[0] - l[0]);
  };
  const s = slope(i) * long,
    t = slope(i + 1) * long,
    k2 = k * k,
    k3 = k2 * k;
  return (2 * k3 - 3 * k2 + 1) * a[n] + (k3 - 2 * k2 + k) * s + (3 * k2 - 2 * k3) * b[n] + (k3 - k2) * t;
}
export const during = (u, a, b) => ease((u - a) / (b - a));
const near = (u, stop, room = 0.3) => ease(1 - Math.abs(u - stop) / room);

// start: 0 to 1, how far the opening is
export function way(u, aspect, { start = 1 } = {}) {
  const wide = clip((aspect - 0.6) / 0.9);
  const at = [along(u, 1), along(u, 2), along(u, 3)],
    to = [along(u, 4), along(u, 5), along(u, 6)];
  if (u < 0.2 && start < 1) {
    // it begins close to the first stone that breaks
    const k = 1 - ease(start),
      o = [1, 27, 118],
      q = [0.6, 34, 72];
    for (let i = 0; i < 3; i++) {
      at[i] = mix(at[i], o[i], k);
      to[i] = mix(to[i], q[i], k);
    }
  }
  let d = to.map((v, i) => v - at[i]),
    turn = atan2(d[0], -d[2]),
    lift = atan2(d[1], hypot(d[0], d[2]));
  // a wide window sees less up and down, and has the words at its side
  const high = along(u, 7) * mix(1, 0.62, wide);
  lift += wide * (0.02 * near(u, 0) - 0.03 * near(u, 1)) ;
  turn += (wide * 9 * PI * near(u, 1)) / 180;
  return { at, turn, lift, high, roll: 0, near: 0.4, wide };
}
