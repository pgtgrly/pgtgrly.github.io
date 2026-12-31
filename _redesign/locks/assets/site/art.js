/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The sums that everything here needs.
export { clip, ease, mix, min, max, abs, sin, cos, hypot, atan2, PI, TAU, random } from './paintbox.js';
export const { exp } = Math;

// the parts of a rectangle that none of `holes` covers, as rectangles: left, top, right, bottom
export function around([l, t, r, d], holes, use) {
  const [hole, ...rest] = holes;
  if (l >= r || t >= d) return;
  if (!hole) return use([l, t, r, d]);
  const [a, b, c, e] = [
    Math.max(l, hole[0]),
    Math.max(t, hole[1]),
    Math.min(r, hole[2]),
    Math.min(d, hole[3]),
  ];
  if (a >= c || b >= e) return around([l, t, r, d], rest, use);
  around([l, t, r, b], rest, use);
  around([l, e, r, d], rest, use);
  around([l, b, a, e], rest, use);
  around([c, b, r, e], rest, use);
}
