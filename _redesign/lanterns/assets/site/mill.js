/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The parts that things are made of. Seven numbers for each corner: where it is, which way it faces, and a mark.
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
// The hull of a rowing boat, 1 long from bow to stern along x, open above. The mark says which side of the wood it is
export function hull(n = 26, m = 7) {
  const g = stock();
  const beam = (s) => 0.125 * (1 - abs(s) ** 2.7) + 0.004,
    keel = (s) => 0.115 * abs(s) ** 3.2 - 0.022,
    edge = (s) => 0.072 + 0.115 * abs(s) ** 2.6;
  const at = (s, k, inside) => {
    const w = beam(s) * (inside ? 0.88 : 1),
      low = keel(s) + (inside ? 0.014 : 0),
      a = (k - 0.5) * PI;
    return [s / 2, low + (edge(s) - low) * (1 - cos(a) ** 0.72), w * Math.sign(sin(a)) * abs(sin(a)) ** 0.62];
  };
  const face = (inside) => {
    const rows = [];
    for (let i = 0; i <= n; i++) {
      const s = (2 * i) / n - 1,
        row = [];
      for (let j = 0; j <= m * 2; j++) {
        const k = j / (m * 2),
          p = at(s, k, inside),
          a = at(min(1, s + 0.02), k, inside),
          b = at(max(-1, s - 0.02), k, inside),
          c = at(s, min(1, k + 0.02), inside),
          d = at(s, max(0, k - 0.02), inside);
        const u = a.map((v, q) => v - b[q]),
          v = c.map((w, q) => w - d[q]);
        let x = u[1] * v[2] - u[2] * v[1],
          y = u[2] * v[0] - u[0] * v[2],
          z = u[0] * v[1] - u[1] * v[0];
        const turn = (inside ? 1 : -1) * (y >= 0 ? 1 : -1) || 1,
          l = (hypot(x, y, z) || 1) * turn;
        row.push(g.point(...p, x / l, y / l, z / l, inside ? 1 : 0));
      }
      rows.push(row);
    }
    for (let i = 0; i < n; i++)
      for (let j = 0; j < m * 2; j++) g.quad(rows[i][j], rows[i + 1][j], rows[i + 1][j + 1], rows[i][j + 1]);
  };
  face(false);
  face(true);
  // the board along the edge
  for (const side of [0, 1])
    for (let i = 0; i < n; i++) {
      const s = (2 * i) / n - 1,
        t = (2 * (i + 1)) / n - 1,
        up = 0.006;
      const p = (q, inside) => {
        const [x, y, z] = at(q, side, inside);
        return g.point(x, y + up, z * (inside ? 0.96 : 1.05), 0, 1, 0, 2);
      };
      g.quad(p(s, false), p(t, false), p(t, true), p(s, true));
    }
  return g;
}
