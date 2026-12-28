/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Machining. Axis Z points out through the face of the mirror.
// Meshes share the same seven numbers per vertex, even the rim of a letter.
import { PI, TAU, cos, sin, hypot, abs, min, max } from './paintbox.js';

function stock() {
  const vertices = [],
    indices = [];
  const point = (x, y, z, nx, ny, nz, finish = 0) => {
    const id = vertices.length / 7;
    vertices.push(x, y, z, nx, ny, nz, finish);
    return id;
  };
  function quad(a, b, c, d) {
    indices.push(a, b, c, a, c, d);
  }
  return { vertices, indices, point, quad };
}

// A circular profile may have a hollow middle. A polygonal one has flat facets.
export function lathe(path, n = 32, facets = false) {
  const g = stock();
  for (let j = 1; j < path.length; j++) {
    const [r, z] = path[j - 1],
      [s, w, finish] = path[j];
    const run = s - r,
      rise = w - z;
    const d = hypot(run, rise);
    if (!d) continue;
    const mark = (u, v, t, a) =>
      g.point(u * cos(t), u * sin(t), v, (-rise * cos(a)) / d, (-rise * sin(a)) / d, run / d, finish);
    let a, b;
    for (let i = 0; i <= n; i++) {
      const t = (TAU * i) / n,
        m = t - PI / n;
      if (i && facets) {
        a = mark(r, z, t - TAU / n, m);
        b = mark(s, w, t - TAU / n, m);
      }
      const c = mark(r, z, t, facets ? m : t);
      const f = mark(s, w, t, facets ? m : t);
      // At the centre of a closed cap one side of this quad is a point.
      if (i && s) g.indices.push(a, b, f);
      if (i && r) g.indices.push(a, f, c);
      a = c;
      b = f;
    }
  }
  return g;
}
export function post() {
  return lathe(
    [
      [0, 0.5],
      [0.5, 0.5, 1],
      [0.5, -0.5, 3],
      [0, -0.5, 3],
    ],
    7,
    true,
  );
}
export function wheel(n = 26, flat = false) {
  return lathe(
    [
      [0, 0.5],
      [0.455, 0.5, 1],
      [0.5, 0.32, 2],
      [0.5, -0.31, 3],
      [0.455, -0.5, 2],
      [0, -0.5, 3],
    ],
    n,
    flat,
  );
}
export function ring(n = 48, hole = 0.443) {
  return lathe(
    [
      [hole, 0.32],
      [hole + 0.012, 0.5, 2],
      [0.485, 0.5, 1],
      [0.5, 0.26, 2],
      [0.5, -0.3, 3],
      [0.48, -0.5],
      [hole, -0.5],
      [hole, 0.32, 3],
    ],
    n,
  );
}
export function ball(n = 24) {
  const g = stock();
  for (let j = 0; j <= n / 2; j++) {
    const phi = (TAU * j) / n,
      z = cos(phi),
      r = sin(phi);
    for (let i = 0; i <= n; i++) {
      const t = (TAU * i) / n,
        x = cos(t) * r,
        y = sin(t) * r;
      const k = g.point(0.5 * x, 0.5 * y, 0.5 * z, x, y, z);
      if (i && j && j < n / 2) g.indices.push(k - n - 2, k - 1, k);
      if (i && j > 1) g.indices.push(k - n - 2, k, k - n - 1);
    }
  }
  return g;
}

function cutFace(g, paths, z) {
  const edges = [],
    heights = new Set();
  for (const path of paths) {
    path.forEach(([x, y], i) => {
      const [u, v] = path[(i + 1) % path.length];
      heights.add(y);
      if (abs(y - v) < 1e-8) return;
      edges.push({ lo: min(y, v), hi: max(y, v), at: (h) => x + ((u - x) * (h - y)) / (v - y) });
    });
  }
  const levels = Array.from(heights).sort((a, b) => a - b);
  const v = (p, h) => g.point(p.at(h), h, z, 0, 0, Math.sign(z), z > 0 ? 1 : 3);
  for (let j = 1; j < levels.length; j++) {
    const low = levels[j - 1],
      high = levels[j],
      h = (low + high) / 2;
    if (high - low < 1e-7) continue;
    const span = edges.filter((e) => h > e.lo && h < e.hi).sort((a, b) => a.at(h) - b.at(h));
    for (let i = 1; i < span.length; i += 2) {
      const l = span[i - 1],
        r = span[i];
      g.quad(v(l, low), v(r, low), v(r, high), v(l, high));
    }
  }
}
function rim(g, path, bevel, depth) {
  const n = path.length;
  const normals = path.map(([x, y], i) => {
    const [a, b] = path[(i + 1) % n],
      len = hypot(a - x, b - y) || 1;
    return [(b - y) / len, (x - a) / len];
  });
  const cap = path.map(([x, y], i) => {
    const [u, v] = normals[i],
      [l, t] = normals[(i + n - 1) % n];
    const amount = bevel / max(0.26, 1 + u * l + v * t);
    return [x - (u + l) * amount, y - (v + t) * amount];
  });
  for (let i = 0; i < n; i++) {
    const j = (i + 1) % n,
      [x, y] = normals[i];
    const vertex = (p, z, e = 0) => g.point(p[0], p[1], z, x, y, e, e ? 2 : 3);
    const a = vertex(path[i], -depth),
      b = vertex(path[j], -depth);
    const head = depth - min(depth * 0.48, bevel);
    g.quad(a, b, vertex(path[j], head), vertex(path[i], head));
    if (bevel)
      g.quad(
        vertex(path[i], head, 1),
        vertex(path[j], head, 1),
        vertex(cap[j], depth, 1),
        vertex(cap[i], depth, 1),
      );
  }
  return cap;
}
export function cast(paths, bevel = 0.016, depth = 0.5) {
  const g = stock();
  cutFace(g, paths, -depth);
  cutFace(
    g,
    paths.map((path) => rim(g, path, bevel, depth)),
    depth,
  );
  return g;
}
export function bar(chamfer = 0.025) {
  const a = 0.5 - chamfer,
    b = 0.5;
  return cast(
    [
      [
        [-a, -b],
        [a, -b],
        [b, -a],
        [b, a],
        [a, b],
        [-a, b],
        [-b, a],
        [-b, -a],
      ],
    ],
    0.011,
  );
}
export function pane() {
  const g = stock();
  for (const [x, y] of [
    [-1, -1],
    [1, -1],
    [1, 1],
    [-1, 1],
  ])
    g.point(x * 0.5, y * 0.5, 0, 0, 0, 1, 1);
  g.quad(0, 1, 2, 3);
  return g;
}
