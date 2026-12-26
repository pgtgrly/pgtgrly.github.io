/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The studio's bomb, if it were a pufferfish.
import { mix, smooth } from '../kit/shape.js';
import { smin, smax, len, egg, bone, lin, lay } from '../sdf.js';

const { sqrt, abs } = Math;
export const puffer = {
  lo: [-1.9, -1.8, -2.3],
  hi: [1.9, 1.8, 1.9],
  cell: 0.034,
  wave: 0.33,
  ao: 0.4,
  hairs: 0,
  grows: 3,
  f(x, y, z) {
    const X = abs(x);
    let d = egg(X, y, z, 1.3, 1.24, 1.3);
    d = smin(d, bone(X, y, z, 0, 0.05, -0.9, 0, 0.1, -1.75, 0.55, 0.16), 0.4); // body and tail root
    d = smin(d, egg(X - 0.55, y + 0.16, z - 0.86, 0.42, 0.36, 0.4), 0.2);
    d = smin(d, egg(X, y + 0.12, z - 1.2, 0.27, 0.2, 0.24), 0.14); // cheeks and mouth
    {
      const m = sqrt(X * X + ((y + 0.1) * 1.35) ** 2),
        t = sqrt((m - 0.145) ** 2 + (z - 1.44) ** 2) - 0.062;
      d = smin(d, t, 0.05);
      d = smax(d, -egg(X, y + 0.1, z - 1.5, 0.12, 0.07, 0.2), 0.03);
    }
    d = smin(d, egg(X - 0.56, y - 0.42, z - 0.92, 0.33, 0.33, 0.28), 0.1);
    d = smax(d, -(len(X - 0.6, y - 0.44, z - 1.02) - 0.275), 0.04);
    return d;
  },
  paint(x, y, z, nx, ny, nz, o) {
    const X = abs(x),
      c = o.c,
      K = lin('#111215');
    c[0] = K[0];
    c[1] = K[1];
    c[2] = K[2];
    const m = sqrt(X * X + ((y + 0.1) * 1.35) ** 2),
      lips = smooth(0.24, 0.19, m) * smooth(1.2, 1.36, z);
    lay(c, lin('#3b3e47'), lips);
    o.rough = mix(0.5, 0.32, lips);
    const e = len(X - 0.6, y - 0.44, z - 1.02);
    o.mask = (1 - lips) * smooth(0.3, 0.42, e);
    o.scale = 1;
    o.w[0] = smooth(-1.1, -1.7, z);
    o.w[1] = smooth(0.55, 0.3, e);
    o.w[2] = smooth(0.7, 0.3, len(X, y + 0.1, z - 1.4));
    o.w[3] = 1;
    const g = o.comb;
    g[0] = 0;
    g[1] = 0;
    g[2] = -1;
    o.hair = 0;
  },
  grain: () => 0,
};
