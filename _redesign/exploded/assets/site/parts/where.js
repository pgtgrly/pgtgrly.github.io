/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Where everything turns, worked out from the teeth, and a few outlines that more than one part needs.
import * as T from '../kit/three.min.js';
import { mix } from '../kit/shape.js';
import { join } from '../kit/geo.js';
export const P2 = (d, a) => [Math.cos((a / 180) * Math.PI) * d, Math.sin((a / 180) * Math.PI) * d];
// where things turn, worked out from the teeth
const m1 = 0.1,
  m2 = ((80 + 10) * m1) / (75 + 10),
  m3 = 0.09,
  mb = 0.13,
  C = [0, 0],
  THIRD = P2(((80 + 10) / 2) * m1, 160),
  ESC = P2(((80 + 8) / 2) * m3, -66),
  BAR = P2(((78 + 12) / 2) * mb, 60),
  PAL = [ESC[0] - 1.62, ESC[1] - 2.0],
  BAL = [PAL[0] - 2.75, PAL[1] - 1.75],
  CROWNW = [8.3, 2.95],
  BOMB = [7.9, -7.5],
  MOON = [0, -12.3];
export { m1, m2, m3, mb, C, THIRD, ESC, BAR, PAL, BAL, CROWNW, BOMB, MOON };
export const sector = (r0, r1, a0, a1, n = 30) => {
  const L = [];
  for (let i = 0; i <= n; i++) {
    const a = mix(a0, a1, i / n);
    L.push([Math.cos(a) * r1, Math.sin(a) * r1]);
  }
  for (let i = 0; i <= n; i++) {
    const a = mix(a1, a0, i / n);
    L.push([Math.cos(a) * r0, Math.sin(a) * r0]);
  }
  return L;
};
export const shift = (L, p) => L.map((q) => [q[0] + p[0], q[1] + p[1]]);
export const rr = (w, h, b) => {
  const L = [];
  for (const [x, y, a] of [
    [1, 1, 0],
    [-1, 1, 1],
    [-1, -1, 2],
    [1, -1, 3],
  ])
    for (let i = 0; i <= 6; i++) {
      const q = ((a + i / 6) * Math.PI) / 2;
      L.push([x * (w - b) + Math.cos(q) * b, y * (h - b) + Math.sin(q) * b]);
    }
  return L;
};
export const plateSquare = (s) => {
  const L = [];
  for (const [x, y] of [
    [1, 1],
    [-1, 1],
    [-1, -1],
    [1, -1],
  ])
    L.push([x * s, y * s]);
  return L;
};
export const inside = (p, L) => {
  let c = false;
  for (let i = 0, j = L.length - 1; i < L.length; j = i++)
    if (
      L[i][1] > p[1] !== L[j][1] > p[1] &&
      p[0] < ((L[j][0] - L[i][0]) * (p[1] - L[i][1])) / (L[j][1] - L[i][1]) + L[i][0]
    )
      c = !c;
  return c;
};
export const turnover = (gs) => {
  const g = join(gs);
  g.rotateX(Math.PI);
  return g;
};
// lying down: what went up now goes to the right
export const alongX = (g) => {
  g.applyMatrix4(new T.Matrix4().set(0, 0, 1, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 1));
  return g;
};
