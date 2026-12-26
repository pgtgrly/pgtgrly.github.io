/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The face that comes up in the curtains, as a map of heights.
import * as T from './kit/three.min.js';
import { clamp, mix, smooth } from './kit/shape.js';
import { half } from './type.js';

/* The face that comes up in the curtains, as heights: red is the face at rest, green what an open mouth adds, blue what shut eyes add. */
export function face(N = 160) {
  const M = Math.round(N * 1.3),
    d = new Uint16Array(N * M * 4),
    g = (x, y, a, b) => Math.exp(-(x * x) / (a * a) - (y * y) / (b * b)),
    S = smooth;
  for (let j = 0; j < M; j++)
    for (let i = 0; i < N; i++) {
      const x = ((i / (N - 1)) * 2 - 1) * 1.05,
        y = ((j / (M - 1)) * 2 - 1) * 1.36,
        ax = Math.abs(x),
        jaw = y < 0 ? 1 + y * y * 0.22 : 1 + y * y * 0.05,
        e = Math.hypot((x * jaw) / 0.8, (y - 0.02) / 1.12),
        dome = Math.sqrt(Math.max(0, 1 - e * e)) * 0.52;
      let h = dome;
      h += 0.1 * g(ax - 0.3, y - 0.4, 0.26, 0.085) * (1 - 0.3 * g(x, y - 0.4, 0.1, 0.2));
      h -= 0.15 * g(ax - 0.33, y - 0.2, 0.2, 0.13);
      const lid = Math.max(0, 1 - ((ax - 0.33) / 0.155) ** 2 - ((y - 0.19) / 0.1) ** 2);
      h += 0.085 * Math.sqrt(lid);
      const nz = clamp((0.42 - y) / 0.58),
        nw = mix(0.055, 0.125, nz * nz);
      h +=
        y > -0.22 && y < 0.5
          ? (0.07 + 0.24 * nz) * Math.exp(-(x * x) / (nw * nw)) * S(-0.2, -0.12, y) * S(0.5, 0.3, y)
          : 0;
      h += 0.075 * g(ax - 0.115, y + 0.105, 0.055, 0.06);
      h += 0.05 * g(ax - 0.46, y + 0.02, 0.2, 0.2);
      h -= 0.035 * g(x, y + 0.24, 0.04, 0.07);
      const lw = 1 - S(0.18, 0.3, ax),
        my = y + 0.44 - 0.03 * g(x, 0, 0.1, 9) + 0.05 * ax;
      h +=
        lw *
        (0.095 * Math.exp(-((my - 0.058) ** 2) / 0.0022) * (1 - 0.25 * g(x, 0, 0.035, 9)) +
          0.115 * Math.exp(-((my + 0.062) ** 2) / 0.003));
      h -= 0.05 * Math.exp(-(my * my) / 0.0005) * (1 - S(0.22, 0.32, ax));
      h -= 0.05 * g(x, y + 0.66, 0.22, 0.05);
      h += 0.1 * g(x, y + 0.84, 0.2, 0.12);
      const edge = 1 - S(0.84, 1, e);
      h *= edge;
      const open =
          -0.3 * g(x, y + 0.5, 0.15, 0.105) * edge -
          0.02 * dome * S(-0.3, -0.8, y) +
          0.06 * g(x, y + 0.66, 0.2, 0.06) * edge,
        shut =
          -0.03 *
          Math.exp(-((y - 0.15 + 0.1 * (1 - ((ax - 0.33) / 0.16) ** 2)) ** 2) / 0.0004) *
          (Math.abs(ax - 0.33) < 0.16 ? 1 : 0) *
          edge;
      d.set([half(h), half(open), half(shut), half(edge)], (j * N + i) * 4);
    }
  const t = new T.DataTexture(d, N, M, T.RGBAFormat, T.HalfFloatType);
  t.minFilter = t.magFilter = T.LinearFilter;
  t.needsUpdate = true;
  return t;
}
