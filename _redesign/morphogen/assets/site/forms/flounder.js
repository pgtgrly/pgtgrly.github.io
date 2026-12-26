/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// A flounder, seen from above. Real ones copy the floor they lie on; this one copies the picture of the app you ask for.
import { smooth } from '../kit/shape.js';
import { smin, smax, len, egg, bone, lin, lay } from '../sdf.js';

const { abs, sqrt } = Math;
export const FLAT = {
  eyes: [
    [-1.42, 0.3, 0.3],
    [-1.3, -0.12, 0.33],
  ],
  r: 0.15,
  mark: { at: [0.12, 0.02], high: 1.36, halo: 0.1 },
};
// how wide he is at a place along him
const wide = (x) =>
  x < -1.95 || x > 1.6
    ? 0
    : 0.98 * sqrt(Math.max(0, 1 - ((x + 0.02) / 1.62) ** 2)) * (x > 0 ? 1 - 0.12 * x : 1);
export const flounder = {
  lo: [-2.2, -1.25, -0.4],
  hi: [2.2, 1.25, 0.6],
  cell: 0.032,
  wave: 0.27,
  ao: 0.25,
  hairs: 0,
  grows: 2.2,
  keep: (x, y, z) => z > -0.2,
  f(x, y, z) {
    let d = egg(x, y, z, 1.62, 0.98, 0.3);
    d = smin(d, egg(x + 1.25, y - 0.02, z, 0.55, 0.52, 0.27), 0.2);
    d = smin(d, bone(x, y, z, 1.35, 0, 0, 1.75, 0, 0, 0.26, 0.17), 0.16);
    for (const [ex, ey, ez] of FLAT.eyes) {
      d = smin(d, egg(x - ex, y - ey, z - ez + 0.06, 0.24, 0.22, 0.2), 0.09);
      d = smax(d, -(len(x - ex, y - ey, z - ez - 0.03) - FLAT.r * 1.02), 0.03);
    }
    d = smax(d, -bone(x, y, z, -1.95, -0.02, 0.1, -1.62, -0.24, 0.24, 0.02, 0.012), 0.05); // a crooked mouth
    return d;
  },
  paint(x, y, z, nx, ny, nz, o) {
    const c = o.c,
      k = lin('#ffe2a6');
    c[0] = k[0];
    c[1] = k[1];
    c[2] = k[2];
    const rim = smooth(0.72, 1.0, len(x / 1.62, y / 0.98, 0));
    lay(c, lin('#ffa53d'), rim * 0.8);
    const e = Math.min(...FLAT.eyes.map((q) => len(x - q[0], y - q[1], z - q[2])));
    o.mask =
      smooth(0.2, 0.28, e) * smooth(0.02, 0.08, bone(x, y, 0, -1.95, -0.02, 0, -1.62, -0.24, 0, 0.02, 0.012));
    o.rough = 0.36;
    o.scale = 1;
    o.hair = 0;
    o.w[0] = smooth(-0.6, 1.9, x); // how much it swings when he swims
    o.w[1] = smooth(0.5, 1.05, abs(y) / Math.max(0.2, wide(x)));
    o.w[2] = 0;
    o.w[3] = 1;
    o.comb[0] = 1;
    o.comb[1] = o.comb[2] = 0;
  },
  grain: () => 0,
};
