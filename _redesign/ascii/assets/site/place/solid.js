/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Letters and other flat outlines with a front, a back and sides.
import * as T from '../kit/three.min.js';
import { write, distance } from '../kit/strokes.js';
import { M } from './mould.js';

// the lines where f is nought, as closed loops: outer ones run one way, holes the other
function outline(f, x0, y0, x1, y1, c) {
  const nx = Math.ceil((x1 - x0) / c) + 1,
    ny = Math.ceil((y1 - y0) / c) + 1,
    g = [];
  for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) g.push(f(x0 + i * c, y0 + j * c) || 1e-6);
  const next = new Map(),
    pt = new Map(),
    H = (i, j) => {
      const k = 'h' + i + ',' + j,
        a = g[j * nx + i],
        b = g[j * nx + i + 1];
      pt.set(k, [x0 + (i + a / (a - b)) * c, y0 + j * c]);
      return k;
    },
    W = (i, j) => {
      const k = 'v' + i + ',' + j,
        a = g[j * nx + i],
        b = g[(j + 1) * nx + i];
      pt.set(k, [x0 + i * c, y0 + (j + a / (a - b)) * c]);
      return k;
    },
    E = [
      [],
      ['B', 'L'],
      ['R', 'B'],
      ['R', 'L'],
      ['T', 'R'],
      ['B', 'L', 'T', 'R'],
      ['T', 'B'],
      ['T', 'L'],
      ['L', 'T'],
      ['B', 'T'],
      ['R', 'B', 'L', 'T'],
      ['R', 'T'],
      ['L', 'R'],
      ['B', 'R'],
      ['L', 'B'],
      [],
    ];
  for (let j = 0; j < ny - 1; j++)
    for (let i = 0; i < nx - 1; i++) {
      const e =
          E[
            (g[j * nx + i] < 0) |
              ((g[j * nx + i + 1] < 0) << 1) |
              ((g[(j + 1) * nx + i + 1] < 0) << 2) |
              ((g[(j + 1) * nx + i] < 0) << 3)
          ],
        F = { B: () => H(i, j), T: () => H(i, j + 1), L: () => W(i, j), R: () => W(i + 1, j) };
      for (let k = 0; k < e.length; k += 2) next.set(F[e[k]](), F[e[k + 1]]());
    }
  const L = [];
  while (next.size) {
    let k = next.keys().next().value;
    const l = [];
    while (next.has(k)) {
      const q = next.get(k);
      next.delete(k);
      l.push(pt.get(k));
      k = q;
    }
    if (l.length > 5) L.push(l);
  }
  return { out: L.filter((l) => area(l) > 0), holes: L.filter((l) => area(l) < 0) };
}
export function letters(word, h, w, { gap = 0.3 } = {}) {
  const t = write(word, { height: h, gap });
  return t.letters.map((l, i) => {
    const S = t.strokes.filter((_, k) => t.of[k] === i).map((s) => s.map(([a, b]) => [a - l.x, b - l.y])),
      D = distance(S),
      sharp = !'GCSO'.includes(l.c),
      f = (x, y) => Math.max(D(x, y) - w / 2, sharp ? Math.abs(y) - h / 2 : -9),
      q = outline(f, -h * 0.75, -h * 0.7, h * 0.75, h * 0.7, h / 34);
    return { c: l.c, x: l.x, y: l.y, ...q };
  });
}

const area = (loop) =>
  loop.reduce((sum, p, i) => {
    const q = loop[(i + 1) % loop.length];
    return sum + p[0] * q[1] - q[0] * p[1];
  }, 0);
const inside = ([x, y], loop) => {
  let is = false;
  loop.forEach(([ax, ay], i) => {
    const [bx, by] = loop[(i + 1) % loop.length];
    if (ay > y !== by > y && x < ((bx - ax) * (y - ay)) / (by - ay) + ax) is = !is;
  });
  return is;
};
// a drawing as a heap of loops, sorted into pieces: each an outside and its own holes
export function pieces(loops) {
  const deep = loops.map((loop, i) => loops.filter((other, k) => k !== i && inside(loop[0], other)).length);
  const run = (loop, way) => (Math.sign(area(loop)) === way ? loop : [...loop].reverse());
  return loops.flatMap((loop, i) => {
    if (deep[i] % 2) return [];
    const holes = loops.filter((other, k) => deep[k] === deep[i] + 1 && inside(other[0], loop));
    return [{ out: [run(loop, 1)], holes: holes.map((hole) => run(hole, -1)) }];
  });
}

const turned = (g) => {
  const b = g.clone();
  b.scale(1, 1, -1);
  const I = b.index.array;
  for (let i = 0; i < I.length; i += 3) [I[i], I[i + 1]] = [I[i + 1], I[i]];
  b.computeVertexNormals();
  return b;
};
function edge(loops, z) {
  const P = [];
  const N = [];
  for (const loop of loops)
    loop.forEach(([x0, y0], i) => {
      const [x1, y1] = loop[(i + 1) % loop.length];
      const n = Math.hypot(x1 - x0, y1 - y0) || 1;
      P.push(x0, y0, z, x0, y0, -z, x1, y1, -z, x0, y0, z, x1, y1, -z, x1, y1, z);
      for (let k = 0; k < 6; k++) N.push((y1 - y0) / n, -(x1 - x0) / n, 0);
    });
  const g = new T.BufferGeometry();
  g.setAttribute('position', new T.BufferAttribute(new Float32Array(P), 3));
  g.setAttribute('normal', new T.BufferAttribute(new Float32Array(N), 3));
  return g;
}
// one piece with a front, a back and sides, into a mould
export function solid(mould, piece, depth, face, side, m = M()) {
  const points = (loop) => loop.map((p) => new T.Vector2(...p));
  const shape = new T.Shape(points(piece.out[0]));
  shape.holes = piece.holes.map((loop) => new T.Path(points(loop)));
  const g = new T.ShapeGeometry(shape);
  const at = (z) => m.clone().multiply(M(0, 0, z));
  mould.put(g, at(depth / 2), face);
  mould.put(turned(g), at(-depth / 2), side);
  mould.put(edge([...piece.out, ...piece.holes], depth / 2), m, side);
}
