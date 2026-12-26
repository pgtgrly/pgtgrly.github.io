/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The few sums it takes to turn a thing: four numbers say which way it hangs.
import { clamp } from './kit/shape.js';

export const between = (a, b, t) => a + (b - a) * t;
/* from 0 to 1 while v goes from a to b, and as gently as it can */
export const ever = (a, b, v) => {
  const t = clamp((v - a) / (b - a));
  return t * t * t * (t * (t * 6 - 15) + 10);
};
export const norm = (q) => {
  const l = 1 / Math.hypot(...q);
  for (let k = 0; k < 4; k++) q[k] *= l;
  return q;
};
/* one turn after another */
export const both = (a, b) => [
  a[3] * b[0] + a[0] * b[3] + a[1] * b[2] - a[2] * b[1],
  a[3] * b[1] - a[0] * b[2] + a[1] * b[3] + a[2] * b[0],
  a[3] * b[2] + a[0] * b[1] - a[1] * b[0] + a[2] * b[3],
  a[3] * b[3] - a[0] * b[0] - a[1] * b[1] - a[2] * b[2],
];
export const blend = (a, b, t) => {
  const k = a[0] * b[0] + a[1] * b[1] + a[2] * b[2] + a[3] * b[3] < 0 ? -1 : 1;
  return norm([0, 1, 2, 3].map((i) => a[i] + (b[i] * k - a[i]) * t));
};
/* round its own thread */
export const spun = (angle, q) => both([0, Math.sin(angle / 2), 0, Math.cos(angle / 2)], q);
/* where a point goes when it is turned */
export const turned = (q, v) => {
  const [x, y, z, w] = q,
    a = y * v[2] - z * v[1] + w * v[0],
    b = z * v[0] - x * v[2] + w * v[1],
    c = x * v[1] - y * v[0] + w * v[2];
  return [v[0] + 2 * (y * c - z * b), v[1] + 2 * (z * a - x * c), v[2] + 2 * (x * b - y * a)];
};
