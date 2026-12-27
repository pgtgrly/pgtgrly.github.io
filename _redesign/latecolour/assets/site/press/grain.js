/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Mottling of the paper and four inks. Printed once with the town.
import { clamp, mix, rng } from '../kit/shape.js';
export function grain() {
  const n = 256,
    d = new Uint8Array(n * n * 4),
    r = rng(5),
    lay = (c) => {
      const g = Float32Array.from({ length: c * c }, r);
      return (x, y) => {
        x *= c / n;
        y *= c / n;
        const i = Math.floor(x),
          j = Math.floor(y),
          u = x - i,
          v = y - j,
          a = u * u * (3 - 2 * u),
          b = v * v * (3 - 2 * v),
          q = (p, o) => g[(o % c) * c + (p % c)];
        return mix(mix(q(i, j), q(i + 1, j), a), mix(q(i, j + 1), q(i + 1, j + 1), a), b);
      };
    },
    A = [8, 17, 37, 90].map(lay),
    B = [64, 128, 200].map(lay),
    C = [11, 29, 70].map(lay),
    F = lay(120);
  for (let y = 0, k = 0; y < n; y++)
    for (let x = 0; x < n; x++, k += 4) {
      d[k] =
        255 *
        clamp((A[0](x, y) * 0.4 + A[1](x, y) * 0.3 + A[2](x, y) * 0.2 + A[3](x, y) * 0.1 - 0.5) * 2.1 + 0.5);
      d[k + 1] = 255 * clamp((B[0](x, y) * 0.4 + B[1](x, y) * 0.35 + B[2](x, y) * 0.25 - 0.5) * 1.7 + 0.5);
      d[k + 2] = 255 * clamp((C[0](x, y) * 0.5 + C[1](x, y) * 0.3 + C[2](x, y) * 0.2 - 0.5) * 2 + 0.5);
      d[k + 3] = 255 * F(x, y);
    }

  return d;
}
