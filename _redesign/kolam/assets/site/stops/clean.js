/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Takes up what lies in the studio's yard, and leaves the one line that runs round it as it is.
import { live } from '../live.js';
import { flour } from '../stage.js';
import * as T from '../kit/three.min.js';

const FINE = 14; // cells from one dot of the pattern to the next
export const yard = { box: null, free: null, clear: null }; // made when it is first needed, see mark()

// p: the studio's place on the floor
export function mark(p) {
  const { x0, z0, x1, z1 } = live.plan.o.yard,
    U = live.U,
    box = [
      p.x + (x0 - 0.7) * U,
      p.y + (z0 - 0.8) * U,
      p.x + (x1 + 0.35) * U,
      p.y + (z1 + (live.plan.o.tall ? 0.2 : 0.6)) * U,
    ],
    [a, b, c, d] = box,
    k = FINE / U,
    w = Math.ceil((c - a) * k),
    h = Math.ceil((d - b) * k),
    taken = line([a, b, c, d], k, w, h);
  yard.box = box;
  yard.free = (x, z) => {
    const i = Math.floor((x - a) * k),
      j = Math.floor((z - b) * k);
    return i >= 0 && j >= 0 && i < w && j < h && !taken[(j * w + i) * 4 + 3];
  };
  yard.shape?.dispose();
  const g = (yard.shape = cells(taken, w, h, a, b, k));
  yard.clear = () => flour.clearShape(g, box);
}
// take up what lies in any other box, right up to the line
export function takeUp(box, previous) {
  const [a, b, c, d] = box,
    k = FINE / live.U,
    w = Math.ceil((c - a) * k),
    h = Math.ceil((d - b) * k),
    g = previous ?? cells(line(box, k, w, h, 0.22), w, h, a, b, k);
  flour.clearShape(g, box);
  return g;
}
// where the line is: every part of it that comes into the box, with its loops. wide: how much of the floor goes with it, in dots
function line([a, b, c, d], k, w, h, wide = 0.46) {
  const x = Object.assign(document.createElement('canvas'), { width: w, height: h }).getContext('2d', {
      willReadFrequently: true,
    }),
    U = live.U;
  x.scale(k, k);
  x.translate(-a, -b);
  x.lineWidth = U * wide;
  x.lineJoin = x.lineCap = 'round';
  for (const { pts, loops } of live.plan.parts) {
    if (!pts.some((q) => q[0] * U > a - U && q[0] * U < c + U && q[1] * U > b - U && q[1] * U < d + U))
      continue;
    const path = new Path2D();
    for (const q of pts) path.lineTo(q[0] * U, q[1] * U);
    x.stroke(path);
    if (!loops) x.fill(path, 'evenodd'); // a pattern's powder. A string has its own in every loop
    for (const { poly } of loops || []) {
      const loop = new Path2D();
      for (const q of poly) loop.lineTo(q[0] * U, q[1] * U);
      x.fill(loop);
    }
  }
  const pixels = x.getImageData(0, 0, w, h).data;
  x.canvas.width = x.canvas.height = 0;
  return pixels;
}
// all the other cells as one flat shape, a strip for every run of them
function cells(taken, w, h, a, b, k) {
  const P = [],
    g = new T.BufferGeometry();
  for (let j = 0; j < h; j++)
    for (let i = 0, from = -1; i <= w; i++) {
      const free = i < w && !taken[(j * w + i) * 4 + 3];
      if (free && from < 0) from = i;
      if (free || from < 0) continue;
      const [l, r, t, u] = [a + from / k, a + i / k, b + j / k, b + (j + 1) / k];
      P.push(l, u, r, u, r, t, l, u, r, t, l, t);
      from = -1;
    }
  g.setAttribute('position', new T.BufferAttribute(new Float32Array(P), 2));
  g.boundingSphere = new T.Sphere();
  return g;
}
