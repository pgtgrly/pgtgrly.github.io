/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
/* The ground the level is drawn on. Letters are drawn 960 high in their own numbers and at() moves them into the world:
   x goes right on the map, y goes down. Also how the level is packed to be sent from the worker to the page. */
import { Plan } from './view.js';
export const ONE = 1.25,
  TWO = 1.8125,
  DROP = 1362; // the size of each line of letters, and where the second starts
const { hypot, cos, sin, PI } = Math;
/* a letter's own ground: numbers in, world out */
export const at = (ox, line) => {
  const s = line ? TWO : ONE,
    X = ox * s,
    Y = line ? DROP : 0;
  return (p) => p.map(([x, y]) => [X + x * s, Y + y * s]);
};
/* a strip of ground from A to B: along, across, both in world units, so things can be stood in slanted halls */
export const strip = (A, B) => {
  const L = hypot(B[0] - A[0], B[1] - A[1]),
    u = [(B[0] - A[0]) / L, (B[1] - A[1]) / L];
  return ground({ A, u, L, a: Math.atan2(u[1], u[0]) });
};
const ground = (S) => {
  const { A, u } = S,
    n = [-u[1], u[0]],
    P = (a, c) => [A[0] + u[0] * a + n[0] * c, A[1] + u[1] * a + n[1] * c];
  return Object.assign(S, {
    P,
    box: (a, c, l, w) => [P(a, c), P(a + l, c), P(a + l, c + w), P(a, c + w)],
    oct: (a, c, r) =>
      Array.from({ length: 8 }, (_, i) => {
        const [x, y] = P(a, c);
        return [x + cos(((i + 0.5) * PI) / 4) * r, y + sin(((i + 0.5) * PI) / 4) * r];
      }),
  });
};
/* a leg of an A, from y0 up to y1; the left one or the right */
export const leg = (y0, y1, l = true) => {
  const o = (y) => ((960 - y) / 960) * 290,
    X = (y) => (l ? [o(y), o(y) + 190] : [760 - o(y) - 190, 760 - o(y)]);
  return [
    [X(y0)[0], y0],
    [X(y0)[1], y0],
    [X(y1)[1], y1],
    [X(y1)[0], y1],
  ];
};
/* the level is built in a worker. Only plain data can be posted, so the ground loses its functions on the way and gets them back here */
export const pack = (L) => {
  for (const g of Object.values(L.signs)) for (const k of ['P', 'box', 'oct']) delete g.S[k];
  return L;
};
export const unpack = (L) => {
  Object.setPrototypeOf(L.map, Plan.prototype);
  for (const g of Object.values(L.signs)) if (!g.S.P) ground(g.S);
  return L;
};
