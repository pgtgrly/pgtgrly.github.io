/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Boxfish, carved in one go: one for each letter, side by side, with the letter grown into its flank.
import { clamp, smooth } from '../kit/shape.js';
import { smin, smax, len, egg, bone, lin, lay } from '../sdf.js';

const { sqrt, abs, min, max } = Math;
export const GAP = 3;
// where the fish with number i lies while it is being carved
export const berth = (i, n) => (i - (n - 1) / 2) * GAP;
export const box = (letters) => {
  const n = letters.length,
    end = berth(n - 1, n),
    which = (x) => clamp(Math.round(x / GAP + (n - 1) / 2), 0, n - 1);
  return {
    lo: [-end - 1.4, -1.15, -0.95],
    hi: [end + 1.4, 1.15, 0.95],
    cell: 0.034 * Math.max(1, Math.sqrt(n / 5)), // a long word gets a slightly coarser net, so the reaction keeps up
    wave: 0.3,
    ao: 0.3,
    hairs: 0,
    grows: 2.6,
    keep: (x, y, z) => z > -0.75,
    words: [...letters].map((letter, i) => ({
      at: [berth(i, n) + 0.14, -0.02],
      from: berth(i, n) - GAP / 2,
      to: berth(i, n) + GAP / 2,
      z: 0.2,
      height: 0.74,
      weight: 0.25,
      sx: 1,
      gap: 0.2,
      halo: 0.3,
      lines: [letter],
    })),
    f(x, y, z) {
      x -= berth(which(x), n);
      const tz = 1 - 0.1 * smooth(0, 1, x),
        q0 = abs(x - 0.04) - 0.52,
        q1 = abs(y) / tz - 0.42,
        q2 = abs(z) / tz - 0.36,
        r = 0.3;
      let d = len(max(q0, 0), max(q1, 0), max(q2, 0)) + min(max(q0, q1, q2), 0) - r;
      d *= 0.95;
      d = smin(d, bone(x, y, z, -0.72, -0.12, 0, -0.98, -0.14, 0, 0.3, 0.12), 0.2);
      {
        const m = sqrt((y + 0.14) ** 2 + z * z),
          t = sqrt((m - 0.085) ** 2 + (x + 1.08) ** 2) - 0.045;
        d = smin(d, t, 0.05);
      } // snout and lips
      d = smin(d, bone(x, y, z, 0.75, 0.02, 0, 1.12, 0.03, 0, 0.2, 0.1), 0.16);
      d = smin(d, egg(x + 0.5, y - 0.3, abs(z) - 0.56, 0.2, 0.2, 0.16), 0.08);
      d = smax(d, -(len(x + 0.52, y - 0.3, abs(z) - 0.66) - 0.165), 0.03);
      return d;
    },
    paint(x, y, z, nx, ny, nz, o) {
      const i = which(x),
        c = o.c;
      x -= berth(i, n);
      const K = lin(i % 2 ? '#fff8ea' : '#ffbe1a');
      c[0] = K[0];
      c[1] = K[1];
      c[2] = K[2];
      lay(c, lin('#ff9a1a'), smooth(-0.3, -0.8, y) * (i & 1 ? 0.25 : 0.6));
      const m = len(x + 1.08, y + 0.14, z);
      lay(c, lin('#ff7f50'), smooth(0.2, 0.12, m));
      const e = len(x + 0.52, y - 0.3, abs(z) - 0.62);
      o.mask = smooth(0.22, 0.3, e) * smooth(0.2, 0.32, m);
      o.rough = 0.34;
      o.scale = 1;
      o.hair = 0;
      o.w[0] = i / 7;
      o.w[1] = smooth(0.7, 1.1, x);
      o.w[2] = smooth(-0.8, -1.1, x);
      o.w[3] = 1;
      const g = o.comb;
      g[0] = 1;
      g[1] = g[2] = 0;
    },
    grain: () => 0,
  };
};
