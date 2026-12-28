/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Cuts an app's picture out of sheet metal. The outline in the data may cross or touch itself, so it is painted first and
// its edge is followed afterwards: whatever is painted comes out as clean pieces, with their holes.
import * as T from '../kit/three.min.js';
import { draw } from '../marks.js';

const N = 240; // the size of the painting
const FULL = 216; // the size of the picture on it
// which sides of a square the edge goes in and out by, with the paint on its left: 0 top, 1 right, 2 bottom, 3 left
const WAYS = [
  [],
  [[3, 0]],
  [[0, 1]],
  [[3, 1]],
  [[1, 2]],
  [
    [3, 0],
    [1, 2],
  ],
  [[0, 2]],
  [[3, 2]],
  [[2, 3]],
  [[2, 0]],
  [
    [0, 1],
    [2, 3],
  ],
  [[2, 1]],
  [[1, 3]],
  [[1, 0]],
  [[0, 3]],
  [],
];

function painting(app) {
  const c = Object.assign(document.createElement('canvas'), { width: N, height: N });
  const x = c.getContext('2d', { willReadFrequently: true });
  draw(x, app, N / 2, N / 2, FULL);
  const px = x.getImageData(0, 0, N, N).data;
  c.width = c.height = 1;
  return (i, j) => px[(j * N + i) * 4 + 3] / 255 - 0.5;
}
// all edges of the painting, as closed lists of points
function edges(at) {
  const next = new Map();
  const spot = new Map();
  const side = (i, j, s) => {
    const [x, y, down] = [i + (s === 1 ? 1 : 0), j + (s === 2 ? 1 : 0), s % 2];
    const key = (x + N * y) * 2 + down;
    if (!spot.has(key)) {
      const a = at(x, y);
      const f = a / (a - at(x + (down ? 0 : 1), y + (down ? 1 : 0)));
      spot.set(key, down ? [x, y + f] : [x + f, y]);
    }
    return key;
  };
  // Two samples pass from one square to the next. Only the mixed
  // squares have an edge. Wide spans of uncut metal cost no objects.
  for (let j = 0; j < N - 1; j++) {
    let left = +(at(0, j) > 0) + (at(0, j + 1) > 0 ? 8 : 0);
    for (let i = 0; i < N - 1; i++) {
      const top = at(i + 1, j) > 0,
        bottom = at(i + 1, j + 1) > 0;
      const code = left + (top ? 2 : 0) + (bottom ? 4 : 0);
      left = +top + (bottom ? 8 : 0);
      if (code === 0 || code === 15) continue;
      for (const [a, b] of WAYS[code]) next.set(side(i, j, a), side(i, j, b));
    }
  }
  const out = [];
  while (next.size) {
    const loop = [];
    let key = next.keys().next().value;
    while (next.has(key)) {
      const to = next.get(key);
      next.delete(key);
      loop.push(spot.get(key));
      key = to;
    }
    if (loop.length > 8) out.push(loop);
  }
  return out;
}
// leaves out every point that lies on the way anyway
function plain(points, off = 0.3) {
  const keep = (from, to) => {
    const [[ax, ay], [bx, by]] = [points[from], points[to]];
    const long = Math.hypot(bx - ax, by - ay) || 1;
    let [far, at] = [off, 0];
    for (let i = from + 1; i < to; i++) {
      const [x, y] = points[i];
      const d = Math.abs((bx - ax) * (ay - y) - (ax - x) * (by - ay)) / long;
      if (d > far) [far, at] = [d, i];
    }
    return at ? [...keep(from, at), ...keep(at, to)] : [points[from]];
  };
  const half = Math.floor(points.length / 2);
  return [...keep(0, half), ...keep(half, points.length - 1)];
}
const area = (l) =>
  l.reduce((n, [x, y], i) => n + x * l[(i + 1) % l.length][1] - y * l[(i + 1) % l.length][0], 0) / 2;
const holds = (loop, [x, y]) => {
  let odd = false;
  for (let i = 0, j = loop.length - 1; i < loop.length; j = i++) {
    const [[ax, ay], [bx, by]] = [loop[i], loop[j]];
    if (ay > y !== by > y && x < ((bx - ax) * (y - ay)) / (by - ay) + ax) odd = !odd;
  }
  return odd;
};

// the pieces, for a picture `size` high and centred on 0, 0
export function pieces(app, size) {
  const all = edges(painting(app)).map((l) =>
    plain(l).map(([x, y]) => [((x - N / 2) / FULL) * size, ((N / 2 - y) / FULL) * size]),
  );
  const path = (P, l) => new P(l.map(([x, y]) => new T.Vector2(x, y)));
  const solid = all.filter((l) => area(l) > 0).sort((a, b) => area(a) - area(b));
  const shapes = solid.map((l) => path(T.Shape, l));
  for (const l of all)
    if (area(l) < 0) {
      const i = solid.findIndex((s) => holds(s, l[0]));
      if (i >= 0) shapes[i].holes.push(path(T.Path, l));
    }
  return shapes;
}
