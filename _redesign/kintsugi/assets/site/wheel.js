/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Profiles are listed from the foot up to the lip and down into the well.
// The angle away from the viewer also gives the horizontal brush coordinate.
import { sin, cos, TAU, PI, hypot } from './paintbox.js';
import { clay } from './clay.js';

export const porcel = [1, 0.967, 0.88],
  blue = [0.058, 0.161, 0.336],
  iron = [0.24, 0.065, 0.044],
  red = [0.777, 0.18, 0.088],
  black = [0.065, 0.042, 0.065],
  brass = [0.89, 0.586, 0.153];

export function profile(rows) {
  const count = rows.length;
  const lengths = [0];
  for (let j = 1; j < count; j++) {
    const [a, b] = rows[j - 1],
      [x, y] = rows[j];
    lengths.push(lengths[j - 1] + hypot(x - a, y - b));
  }
  return rows.map(([y, r, t], j) => {
    const [a, b] = rows[j ? j - 1 : j];
    const [x, z] = rows[j < count - 1 ? j + 1 : j];
    const d = hypot(x - a, z - b) || 1;
    return { y, r, v: t ?? 1 - lengths[j] / lengths[count - 1], n: (x - a) / d, h: (b - z) / d };
  });
}
export function wheel(rows, steps = 64) {
  const data = clay();
  const points = profile(rows);
  data.grid(steps, rows.length - 1, (u, v, i, j) => {
    const a = (u - 0.5) * TAU;
    const p = points[j];
    return [
      [sin(a) * p.r, p.y, cos(a) * p.r],
      [sin(a) * p.n, p.h, cos(a) * p.n],
      [u, p.v],
    ];
  });
  return data;
}
export function orb(n = 32, k = 20) {
  const data = clay();
  data.grid(n, k, (u, v) => {
    const a = (u - 0.5) * TAU,
      b = (0.5 - v) * PI;
    const point = [cos(b) * sin(a), sin(b), cos(b) * cos(a)];
    return [point, point, [u, v]];
  });
  return data;
}
export function band(y, r, h, t = 0.017) {
  return [
    [y - h, r - t],
    [y - h, r - t * 0.53],
    [y - h * 0.61, r],
    [y + h * 0.62, r],
    [y + h, r - t * 0.43],
    [y + h, r - t],
  ];
}
export function coil(d, outerRadius = 1, wire = 0.04, n = 64) {
  const loop = [];
  for (let i = 0; i <= 12; i++) {
    const a = (i / 12 - 0.25) * TAU;
    loop.push([wire * sin(a), outerRadius + wire * cos(a)]);
  }
  return d.mesh(wheel(loop, n));
}
