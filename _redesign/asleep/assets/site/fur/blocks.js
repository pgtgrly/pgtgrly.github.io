/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// A word may come from the initial studio list or a later selection.
import { smax } from '../kit/shape.js';
import { clamp } from './gl.js';
import { GLYPH } from '../kit/strokes.js';
import { block, Heap } from './heap.js';
function tile(l, c) {
  const S = GLYPH[l];
  const w = S[0],
    seg = [];
  for (const s of S[1]) for (let i = 1; i < s.length; i++) seg.push([s[i - 1], s[i]]);
  const line = (x, y) => {
    let m = 9;
    for (const [a, b] of seg) {
      const ax = (a[0] - w / 2) * 0.56,
        ay = (a[1] - 0.5) * 0.56,
        dx = (b[0] - a[0]) * 0.56,
        dy = (b[1] - a[1]) * 0.56,
        t = clamp(((x - ax) * dx + (y - ay) * dy) / (dx * dx + dy * dy || 1));
      m = Math.min(m, Math.hypot(x - ax - dx * t, y - ay - dy * t));
    }
    return m;
  };
  return new Heap()
    .shape(
      (x, y, z) =>
        Math.min(
          block(x, y, z, 0, 0, 0, 0.5, 0.5, 0.13, 0.1),
          smax(line(x, y) - 0.065, Math.abs(z - 0.13) - 0.035, 0.02),
        ),
      [-0.56, -0.56, -0.2],
      [0.56, 0.56, 0.24],
      0.038,
      (x, y, z) => (line(x, y) < 0.085 && z > 0.1 ? [0.07, 0.07, 0.08] : c),
    )
    .done();
}

export function blocks(word) {
  return [...word].map((l, i) =>
    GLYPH[l]?.[1]?.length
      ? tile(
          l,
          [
            [0.96, 0.94, 0.88],
            [1, 0.42, 0.16],
            [0.76, 0.95, 0.64],
            [0.98, 0.8, 0.3],
            [0.62, 0.78, 0.98],
          ][i % 5],
        )
      : null,
  );
}
