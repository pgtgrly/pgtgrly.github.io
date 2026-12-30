/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// From a place in the hall to a place in the window: four rows of numbers for the shaders, and the same sum for the script.
import { cross, dot, sub, unit } from './sums.js';

// `f` is how long the lens is, in px. `lift` moves the whole picture up, in px, so that what is upright stays upright
// and `aside` moves it to the right, for when the words stand on the left
export function camera({ at, to, f, W, H, roll = 0, lift = 0, aside = 0, near = 0.09, far = 110 }) {
  const z = unit(sub(at, to)),
    up = [Math.sin(roll), Math.cos(roll), 0],
    x = unit(cross(up, z)),
    y = cross(z, x);
  const a = (2 * f) / W,
    b = (2 * f) / H,
    c = (far + near) / (near - far),
    d = (2 * far * near) / (near - far),
    l = (2 * lift) / H,
    r = (2 * aside) / W;
  const w = [-z[0], -z[1], -z[2], dot(z, at)];
  const rows = [
    ...x.map((q, i) => q * a + w[i] * r),
    -dot(x, at) * a + w[3] * r,
    ...y.map((q, i) => q * b + w[i] * l),
    -dot(y, at) * b + w[3] * l,
    ...z.map((q) => q * c),
    -dot(z, at) * c + d,
    ...w,
  ];
  return {
    rows,
    eye: at,
    x,
    y,
    z,
    // [px from the left, px from the top, how far, px for a metre there]
    see(p) {
      const q = (i) => rows[i] * p[0] + rows[i + 1] * p[1] + rows[i + 2] * p[2] + rows[i + 3],
        e = q(12);
      return [((q(0) / e + 1) / 2) * W, ((1 - q(4) / e) / 2) * H, e, f / e];
    },
    // the way into the picture at a dot of the window
    ray: (px, py) => {
      const u = (px - W / 2 - aside) / f,
        v = -(py - H / 2 + lift) / f;
      return unit([0, 1, 2].map((i) => x[i] * u + y[i] * v - z[i]));
    },
    // where something has to stand to be seen there, `far` metres away
    put(px, py, deep) {
      const u = ((px - W / 2 - aside) / f) * deep,
        v = (-(py - H / 2 + lift) / f) * deep;
      return [0, 1, 2].map((i) => at[i] + x[i] * u + y[i] * v - z[i] * deep);
    },
  };
}
// Through a window in the wall z = 0, from [x0, y0] to [x1, y1]: what somebody at `at` sees behind it
export function window_(at, [x0, y0, x1, y1], far = 70) {
  // it sees a little in front of the window as well: there the engine bulges the cloth, before it comes out of it
  const near = at[2] - 1.4,
    n = at[2],
    a = (2 * n) / (x1 - x0),
    b = (2 * n) / (y1 - y0),
    p = (x0 + x1 - 2 * at[0]) / (x1 - x0),
    q = (y0 + y1 - 2 * at[1]) / (y1 - y0),
    c = (far + near) / (near - far),
    d = (2 * far * near) / (near - far);
  return [
    a, 0, p, -a * at[0] - p * at[2],
    0, b, q, -b * at[1] - q * at[2],
    0, 0, c, -c * at[2] + d,
    0, 0, -1, at[2],
  ]; // prettier-ignore
}
