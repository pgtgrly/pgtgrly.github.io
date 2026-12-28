/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Printing on folded paper: a mark is placed on the finished model, and cut up and carried back to where it has to be on the flat sheet.

import { app } from './fold.js';

const inside = (P, x, y) => {
  let c = false;
  for (let i = 0, j = P.length - 1; i < P.length; j = i++)
    if (
      P[i][1] > y !== P[j][1] > y &&
      x < ((P[j][0] - P[i][0]) * (y - P[i][1])) / (P[j][1] - P[i][1]) + P[i][0]
    )
      c = !c;
  return c;
};
// from the paper to its picture, N dots wide
const toSheet = (p, N) => [((p[0] + p[1]) / 2 + 0.5) * N, (0.5 - (p[1] - p[0]) / 2) * N];
// which piece of the finished model shows at a place, seen from the front (or from behind)
// A folded model's finished facets do not move. Project the vertices
// once, including for all the different impressions of the app frame.
const tops = new WeakMap();
export function showing(m, x, y, front = true) {
  if (!tops.has(m))
    tops.set(
      m,
      m.end.map((g) => g.P.map((p) => app(g.M, p))),
    );
  const list = tops.get(m);
  for (let j = 0; j < list.length; j++) {
    const i = front ? list.length - j - 1 : j;
    if (inside(list[i], x, y)) return i;
  }
  return -1;
}
// the pieces that lie with their front up, or with their back
export const faces = (m, side) =>
  m.end
    .map((g, i) => i)
    .filter((i) => {
      const M = m.end[i].M;
      return (M[0] * M[4] - M[1] * M[3]) * side > 0;
    });
// C: the pictures of the side one sees and of the other. box: where it is looked for, or pick: which pieces. side: only this side of the paper
export function stamp(m, C, box, draw, front = true, pick, side = 0) {
  const hit = new Set(pick),
    [x0, y0, x1, y1] = box || [];
  if (!pick)
    for (let i = 0; i <= 14; i++)
      for (let j = 0; j <= 14; j++) {
        const k = showing(m, x0 + ((x1 - x0) * i) / 14, y0 + ((y1 - y0) * j) / 14, front);
        if (k >= 0) hit.add(k);
      }
  for (const k of hit) {
    const { P, M } = m.end[k],
      D = M[0] * M[4] - M[1] * M[3];
    if (D * side < 0) continue;
    const c = C[D > 0 === front ? 0 : 1];
    if (!c) continue;
    const N = c.canvas.width;
    c.facet = k;
    c.save();
    c.beginPath();
    P.forEach((p, i) => {
      const q = toSheet(p, N);
      i ? c.lineTo(q[0], q[1]) : c.moveTo(q[0], q[1]);
    });
    c.closePath();
    c.lineWidth = N * 0.004;
    c.clip();
    // model -> paper -> canvas, as one transform
    const o = [0, 0],
      inv = (q) => {
        const x = q[0] - M[2],
          y = q[1] - M[5];
        return toSheet([(M[4] * x - M[1] * y) / D, (M[0] * y - M[3] * x) / D], N);
      },
      a = inv(o),
      b = inv([1, 0]),
      d = inv([0, 1]);
    c.transform(b[0] - a[0], b[1] - a[1], d[0] - a[0], d[1] - a[1], a[0], a[1]);
    draw(c);
    c.restore();
  }
}

/* what marks are made of */
export const trace = (c, P) => {
    c.beginPath();
    P.forEach((p, i) => (i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1])));
    c.closePath();
  },
  dot = (c, x, y, r, f, ry = r, a = 0) => {
    c.fillStyle = f;
    c.beginPath();
    c.ellipse(x, y, r, ry, a, 0, 7);
    c.fill();
  },
  poly = (c, P, f) => {
    c.fillStyle = f;
    trace(c, P);
    c.fill();
  },
  line = (c, P, w, f) => {
    c.strokeStyle = f;
    c.lineWidth = w;
    c.lineCap = c.lineJoin = 'round';
    c.beginPath();
    P.forEach((p, i) => (i ? c.lineTo(...p) : c.moveTo(...p)));
    c.stroke();
  };
