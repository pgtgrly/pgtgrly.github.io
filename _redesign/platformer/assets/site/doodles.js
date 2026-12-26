/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// A page nobody has written on yet is not empty for long: Fetch has a pencil. One drawing for every page without a post.
import { TAU } from './kit/shape.js';
import { GREY, RED } from './pen.js';
const { sin, cos } = Math;

const o = { w: 0.07, press: 1.1 };
const rocket = (d, x, y, k) => {
  const at = (pts) => pts.map(([a, b]) => [x + a * k, y + b * k]);
  d.line(
    at([
      [-0.5, -0.9],
      [-0.55, 0.3],
      [0, 1.4],
      [0.55, 0.3],
      [0.5, -0.9],
      [-0.5, -0.9],
    ]),
    o,
  );
  d.line(
    at([
      [-0.53, -0.3],
      [-1.1, -1.2],
      [-0.48, -0.9],
    ]),
    o,
  );
  d.line(
    at([
      [0.53, -0.3],
      [1.1, -1.2],
      [0.48, -0.9],
    ]),
    o,
  );
  d.ring(x, y + 0.25 * k, 0.24 * k, o);
  for (const a of [-0.3, 0, 0.3])
    d.line(
      at([
        [a, -1.0],
        [a * 1.4, -1.5 - 0.3 * cos(a * 5)],
      ]),
      { ...o, ink: RED },
    );
  for (const [a, b] of [
    [-2, 0.9],
    [1.9, 0.5],
    [-1.7, -0.6],
    [2.3, -0.8],
  ])
    d.text('*', x + a * k, y + b * k, 0.4 * k, o);
};
const oxo = (d, x, y, k) => {
  const c = 0.75 * k;
  for (const s of [-0.5, 0.5]) {
    d.rule(x + s * c, y - 1.5 * c, x + s * c, y + 1.5 * c, o);
    d.rule(x - 1.5 * c, y + s * c, x + 1.5 * c, y + s * c, o);
  }
  [...'O XXO X O'].forEach((s, i) => {
    const [a, b] = [x + ((i % 3) - 1) * c, y + (1 - Math.floor(i / 3)) * c],
      r = 0.24 * c;
    if (s === 'O') d.ring(a, b, r, o);
    if (s === 'X') for (const v of [-1, 1]) d.rule(a - r, b - v * r, a + r, b + v * r, { ...o, ink: RED });
  });
};
const bone = (d, x, y, k) => {
  for (const s of [-1, 1])
    for (const v of [-1, 1])
      d.ring(x + s * 1.35 * k, y + v * 0.28 * k, 0.33 * k, { ...o, from: s > 0 ? 3 : 0 });
  for (const v of [-1, 1]) d.rule(x - 1.1 * k, y + v * 0.2 * k, x + 1.1 * k, y + v * 0.2 * k, o);
  for (let i = 0; i < 9; i++) {
    const a = (i / 9) * TAU;
    d.rule(x + cos(a) * 2.3 * k, y + sin(a) * 1.1 * k, x + cos(a) * 2.6 * k, y + sin(a) * 1.3 * k, {
      ...o,
      ink: RED,
    });
  }
};
const stairs = (d, x, y, k) => {
  const pts = [[-2.4, -1.1]];
  for (let i = 0; i < 6; i++)
    pts.push([-2.4 + i * 0.75, -0.75 + i * 0.36], [-1.65 + i * 0.75, -0.75 + i * 0.36]);
  d.line(
    [...pts, [2.1, -1.1], pts[0]].map(([a, b]) => [x + a * k, y + b * k]),
    o,
  );
  for (let i = 0; i < 6; i++)
    d.rule(x + (-2.3 + i * 0.75) * k, y - 1.05 * k, x + (-1.75 + i * 0.75) * k, y + (-0.85 + i * 0.36) * k, {
      ...o,
      w: 0.05,
      ink: GREY,
    });
  d.line(
    [
      [1.7, 1.05],
      [1.7, 1.9],
      [2.3, 1.7],
      [1.7, 1.5],
    ].map(([a, b]) => [x + a * k, y + b * k]),
    { ...o, ink: RED },
  );
};
const ALL = [rocket, oxo, bone, stairs];
export const doodle = (d, i, x, y, size) => ALL[i % ALL.length](d, x, y, size);
