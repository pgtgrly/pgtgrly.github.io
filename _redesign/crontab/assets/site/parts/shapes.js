/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Shapes for the case: a bell, frames that follow a rounded opening, a barley-sugar column.
import * as T from '../kit/three.min.js';
import { TAU } from '../kit/shape.js';
import { at, turn, geo } from '../kit/geo.js';

// a turned shape faces outwards whichever way its outline was written
export const lathe = (p, n) => turn(p[0][1] > p.at(-1)[1] ? [...p].reverse() : p, n);
export const bellShape = (r = 0.6) =>
  at(
    lathe(
      [
        [0, 1.02],
        [0.2, 1.0],
        [0.36, 0.93],
        [0.46, 0.78],
        [0.52, 0.5],
        [0.62, 0.25],
        [0.82, 0.06],
        [0.98, 0],
        [1, -0.03],
        [0.93, -0.03],
        [0.78, 0.05],
        [0.56, 0.24],
        [0.46, 0.5],
        [0.4, 0.76],
        [0.3, 0.87],
        [0, 0.93],
      ],
      56,
    ),
    0,
    0,
    0,
    0,
    0,
    0,
    r,
  );
export const rounded = (x, y, w, h, r) => {
  const s = new T.Shape(),
    a = x - w / 2,
    b = x + w / 2,
    c = y - h / 2,
    d = y + h / 2;
  s.moveTo(a + r, c);
  s.lineTo(b - r, c);
  s.absarc(b - r, c + r, r, -Math.PI / 2, 0);
  s.lineTo(b, d - r);
  s.absarc(b - r, d - r, r, 0, Math.PI / 2);
  s.lineTo(a + r, d);
  s.absarc(a + r, d - r, r, Math.PI / 2, Math.PI);
  s.lineTo(a, c + r);
  s.absarc(a + r, c + r, r, Math.PI, Math.PI * 1.5);
  return s;
};
export const bezel = (x, y, w, h, r, z, t) => {
  const p = rounded(x, y, w, h, r).getPoints(8);
  const n = p.length - (p[0].distanceTo(p.at(-1)) < 1e-4 ? 1 : 0),
    P = [],
    N = [],
    I = [],
    S = 10;
  for (let i = 0; i < n; i++) {
    const a = p[(i + n - 1) % n],
      b = p[i],
      c = p[(i + 1) % n],
      d1 = b.clone().sub(a).normalize(),
      d2 = c.clone().sub(b).normalize(),
      d = d1.add(d2).normalize(),
      nx = d.y,
      ny = -d.x;
    for (let j = 0; j < S; j++) {
      const q = (j / S) * TAU,
        k = Math.cos(q),
        l = Math.sin(q);
      P.push(b.x + nx * k * t, b.y + ny * k * t, z + l * t);
      N.push(nx * k, ny * k, l);
    }
  }
  for (let i = 0; i < n; i++)
    for (let j = 0; j < S; j++) {
      const a = i * S + j,
        b = ((i + 1) % n) * S + j,
        c = i * S + ((j + 1) % S),
        e = ((i + 1) % n) * S + ((j + 1) % S);
      I.push(a, b, c, c, b, e);
    }
  return geo(P, N, I);
};
/* a barley-sugar column */
export function barley(r, h, turns = 6) {
  const n = 120,
    s = 28,
    P = [],
    I = [];
  for (let i = 0; i <= n; i++) {
    const y = i / n,
      k = Math.min(1, Math.min(y, 1 - y) * 14),
      a = y * turns * TAU;
    for (let j = 0; j <= s; j++) {
      const q = (j / s) * TAU,
        R = r * (0.8 + 0.2 * k * Math.cos(2 * (q - a / 2)));
      P.push(Math.cos(q) * R, y * h, Math.sin(q) * R);
    }
  }
  for (let i = 0; i < n; i++)
    for (let j = 0; j < s; j++) {
      const a = i * (s + 1) + j,
        b = a + s + 1;
      I.push(a, b, a + 1, a + 1, b, b + 1);
    }
  return geo(P, null, I);
}
