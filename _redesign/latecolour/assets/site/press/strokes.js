/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// A few strokes the whole town is drawn with: shadows, beams, boxes.
import { box } from './pen.js';

export function strokes({ p }) {
  const inside = (S, x, y) => {
    let n = 0;
    for (const s of S)
      for (let i = 0, j = s.length - 1; i < s.length; j = i++) {
        const [a, b] = s[i],
          [c, d] = s[j];
        if (b > y !== d > y && x < ((c - a) * (y - b)) / (d - b) + a) n ^= 1;
      }
    return n;
  };
  const shadow = (q, z = 0.015, k = 0.6) => p.fill(q, [0, 0, 0, k], { only: 3, z });
  const seg = (a, b, w, opt = {}) => {
    const d = [b[0] - a[0], b[1] - a[1], b[2] - a[2]],
      l = Math.hypot(...d) || 1,
      O = [p.O, p.A, p.B];
    p.on(
      a,
      d.map((v) => v / l),
      Math.abs(d[1] / l) > 0.9 ? [1, 0, 0] : [0, 1, 0],
    );
    p.line(
      [
        [0, 0],
        [l, 0],
      ],
      w,
      { z: 0, over: Math.min(0.06, w), ...opt },
    );
    p.on(...O);
  };
  const quad = (a, b, d, ink, opt) => {
    p.on(
      a,
      b.map((v, i) => v - a[i]),
      d.map((v, i) => v - a[i]),
    );
    p.fill(
      [
        [0, 0],
        [1, 0],
        [1, 1],
        [0, 1],
      ],
      ink,
      { z: 0, ...opt },
    );
  };
  const block = (x, y, z, w, h, d, front, side, top, lw = 0.05) => {
    p.front(z).fill(box(x, y, x + w, y + h), front);
    p.edges(box(x, y, x + w, y + h), lw);
    p.right(x + w).fill(box(-z, y, -z + d, y + h), side);
    p.edges(box(-z, y, -z + d, y + h), lw);
    p.left(x).fill(box(z - d, y, z, y + h), side);
    p.edges(box(z - d, y, z, y + h), lw);
    p.top(y + h).fill(box(x, -z, x + w, -z + d), top);
    p.edges(box(x, -z, x + w, -z + d), lw);
  };
  return { inside, shadow, seg, quad, block };
}
