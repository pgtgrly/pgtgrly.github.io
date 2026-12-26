/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The python. Its skin is worked out on a straight tube; the page lays the tube along a winding line.
import { mix, smooth } from '../kit/shape.js';
import { len, lin, lay } from '../sdf.js';

const { abs, sin, cos, PI } = Math;
const along = (A) => (d) => {
    for (let i = 1; i < A.length; i++)
      if (d < A[i][0]) return mix(A[i - 1][1], A[i][1], smooth(A[i - 1][0], A[i][0], d));
    return A[A.length - 1][1];
  },
  wide = along([
    [0, 0.02],
    [0.03, 0.14],
    [0.12, 0.215],
    [0.36, 0.31],
    [0.72, 0.5],
    [1.0, 0.56],
    [1.32, 0.42],
    [1.65, 0.33],
  ]),
  high = along([
    [0, 0.02],
    [0.03, 0.1],
    [0.12, 0.16],
    [0.36, 0.23],
    [0.72, 0.33],
    [1.0, 0.34],
    [1.32, 0.3],
    [1.65, 0.3],
  ]),
  bell = (x, w) => Math.exp(-((x / w) ** 2));
export const PY = {
  L: 31,
  n: 740,
  m: 72,
  w: (d) => (d < 1.65 ? wide(d) : mix(0.33, 0.5, smooth(1.65, 6, d)) * smooth(31.2, 20, d) + 0.012),
  h: (d) => (d < 1.65 ? high(d) : mix(0.3, 0.43, smooth(1.65, 6, d)) * smooth(31.2, 20, d) + 0.012),
  bump: (s, t) => {
    if (s > 1.6) return 1;
    const a = Math.abs(Math.atan2(cos(t), sin(t)));
    return (
      1 +
      0.2 * bell(s - 0.56, 0.16) * bell(a - 0.72, 0.26) -
      0.12 * bell(s - 0.36, 0.16) * bell(a - 0.95, 0.25) -
      0.07 * bell(s - 0.8, 0.4) * bell(a, 0.3) +
      0.07 * bell(s - 1.02, 0.22) * bell(a - 1.0, 0.4) +
      0.05 * bell(s - 0.1, 0.07) * bell(a - 0.5, 0.3)
    );
  },
}; // a brow, a dip before the eye, a groove down the crown, the jaw muscles
export const python = {
  wave: 0.62,
  ao: 0.3,
  hairs: 0,
  grows: 3.6,
  cell: 0.045,
  tube: PY,
  paint(x, y, z, nx, ny, nz, o) {
    const c = o.c,
      K = lin('#fff3cf');
    c[0] = K[0];
    c[1] = K[1];
    c[2] = K[2];
    const belly = smooth(-0.2, -0.8, nz);
    lay(c, lin('#ffffff'), belly);
    o.mask =
      (1 - belly * 0.8) * smooth(0.12, 0.5, x) * smooth(0.15, 0.24, len(x - 0.5, abs(y) - 0.3, z - 0.2));
    o.rough = 0.34;
    o.scale = x < 1.4 ? 0.5 : 1;
    o.hair = 0;
    o.w[0] = smooth(1.5, 0.9, x);
    o.w[1] = o.w[2] = 0;
    o.w[3] = 1;
    const g = o.comb;
    g[0] = -1;
    g[1] = g[2] = 0;
  },
  phase: (x) => (x * 2 * PI) / 0.7,
  grain: () => 0,
};
