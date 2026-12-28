/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Both faces of a break sample the same fault line. The gold can run along
// it in either direction. All distances are in radii of the unbroken piece.
import { sin, cos, mix, TAU, random } from './paintbox.js';

export function cracks(seed, n, steps) {
  const r = random(seed);
  const offsets = Array.from({ length: n }, () => r() - 0.5);
  const ends = Array.from({ length: n }, () => r() - 0.5);
  const spread = TAU / n;
  const lines = offsets.map((off, part) => {
    const a = spread * (part + 0.176 + off * 0.41),
      b = a + spread * ends[part] * 0.84;
    const kink = (r() - 0.5) * 0.22;
    return Array.from({ length: steps + 1 }, (_, i) => {
      const t = i / steps;
      return mix(a, b, t) + kink * sin(t * 3.14) + 0.026 * (r() - 0.5) + 0.023 * sin(t * 15 + part);
    });
  });
  const at = (i, j) => lines[(i + n) % n][j] + (i >= n ? TAU : 0);
  return (part, u, j) => mix(at(part, j), at(part + 1, j), u);
}
export function seam(n, columns) {
  const r = random(719);
  const lengths = Array.from({ length: n * columns }, (_, i) => {
    const a = (i * TAU) / (n * columns);
    return (
      0.643 +
      0.08 * sin(a * 3 + 0.34) +
      0.03 * cos(a * 7 - 0.54) +
      0.035 * sin(a * 5 - 0.13) +
      0.039 * (r() - 0.5)
    );
  });
  return (j, i) => lengths[(j * columns + i) % lengths.length];
}
