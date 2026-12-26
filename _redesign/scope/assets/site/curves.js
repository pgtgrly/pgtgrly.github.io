/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Two ways to draw one line through a list of points: round, as a sine goes, and square, as a switch does.
import { mix } from './kit/shape.js';

// points at even distances along a line
export const even = (p, gap) => {
  const out = [p[0]];
  let left = gap;
  for (let i = 1; i < p.length; i++) {
    const [ax, ay] = p[i - 1],
      [bx, by] = p[i],
      long = Math.hypot(bx - ax, by - ay);
    let at = left;
    for (; at < long; at += gap) out.push([mix(ax, bx, at / long), mix(ay, by, at / long)]);
    left = at - long;
  }
  out.push(p.at(-1));
  return out;
};
// round: through every point, without a corner
export const flow = (p, gap = 0.1) => {
  const fine = [];
  for (let i = 0; i < p.length - 1; i++) {
    const [a, b, c, d] = [p[Math.max(0, i - 1)], p[i], p[i + 1], p[Math.min(p.length - 1, i + 2)]];
    for (let k = 0; k < 12; k++) {
      const t = k / 12,
        f = (j) =>
          0.5 *
          (2 * b[j] +
            (c[j] - a[j]) * t +
            (2 * a[j] - 5 * b[j] + 4 * c[j] - d[j]) * t * t +
            (3 * b[j] - a[j] - 3 * c[j] + d[j]) * t ** 3);
      fine.push([f(0), f(1)]);
    }
  }
  fine.push(p.at(-1));
  return even(fine, gap);
};
// square: every corner stays a corner
export const steps = (p, gap = 0.12) => {
  const out = [p[0]];
  for (let i = 1; i < p.length; i++) out.push(...even([p[i - 1], p[i]], gap).slice(1));
  return out;
};
