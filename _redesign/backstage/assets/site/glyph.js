/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Turns whatever typeface the page is set in into real things: the letter is drawn once, its outline is followed, and the outline is sawn out of timber.
import * as T from './kit/three.min.js';
import { geo } from './kit/geo.js';
import { piece, KIND } from './wood.js';
const SEG = {
    1: ['L', 'T'],
    2: ['T', 'R'],
    3: ['L', 'R'],
    4: ['R', 'B'],
    5: ['L', 'T', 'R', 'B'],
    6: ['T', 'B'],
    7: ['L', 'B'],
    8: ['B', 'L'],
    9: ['B', 'T'],
    10: ['T', 'R', 'B', 'L'],
    11: ['B', 'R'],
    12: ['R', 'L'],
    13: ['R', 'T'],
    14: ['T', 'L'],
  },
  SIZE = 640;
function thin(p, eps) {
  // fewer points, same line
  let a = 0,
    b = 0,
    m = -1;
  for (let i = 1; i < p.length; i++) {
    const d = Math.hypot(p[i][0] - p[0][0], p[i][1] - p[0][1]);
    if (d > m) {
      m = d;
      b = i;
    }
  }
  const run = (q) => {
    const n = q.length - 1,
      keep = new Uint8Array(n + 1),
      st = [[0, n]];
    keep[0] = keep[n] = 1;
    while (st.length) {
      const [s, e] = st.pop(),
        ux = q[e][0] - q[s][0],
        uy = q[e][1] - q[s][1],
        L = Math.hypot(ux, uy) || 1;
      let k = -1,
        w = eps;
      for (let i = s + 1; i < e; i++) {
        const d = Math.abs((q[i][0] - q[s][0]) * uy - (q[i][1] - q[s][1]) * ux) / L;
        if (d > w) {
          w = d;
          k = i;
        }
      }
      if (k > 0) {
        keep[k] = 1;
        st.push([s, k], [k, e]);
      }
    }
    return q.filter((_, i) => keep[i]);
  };
  return [...run(p.slice(a, b + 1)).slice(0, -1), ...run([...p.slice(b), p[0]]).slice(0, -1)];
}
export const area = (r) => {
  let s = 0;
  for (let i = 0, n = r.length; i < n; i++) {
    const a = r[i],
      b = r[(i + 1) % n];
    s += a[0] * b[1] - b[0] * a[1];
  }
  return s / 2;
};
const inside = (p, r) => {
  let c = false;
  for (let i = 0, j = r.length - 1; i < r.length; j = i++)
    if (
      r[i][1] > p[1] !== r[j][1] > p[1] &&
      p[0] < ((r[j][0] - r[i][0]) * (p[1] - r[i][1])) / (r[j][1] - r[i][1]) + r[i][0]
    )
      c = !c;
  return c;
};
let pen;
const known = new Map();
// the outline of one letter, one em = 1, y up from the baseline: [{ out, holes }]
export function outline(ch, face) {
  // Every outline is traced at SIZE. A resize reuses the same letters.
  const fixed = face.replace(/[\d.]+px(\/[\d.]+\w*)?/, SIZE + 'px');
  const key = fixed + ch;
  if (known.has(key)) return known.get(key);
  pen ||= document.createElement('canvas').getContext('2d', { willReadFrequently: true });
  const S = SIZE,
    w = Math.ceil(S * 1.7),
    h = Math.ceil(S * 1.6),
    ox = S * 0.3,
    oy = S * 1.15;
  if (pen.canvas.width !== w || pen.canvas.height !== h) {
    pen.canvas.width = w;
    pen.canvas.height = h;
  } else pen.clearRect(0, 0, w, h);
  pen.font = fixed;
  pen.fillStyle = '#000';
  pen.fillText(ch, ox, oy);
  const d = pen.getImageData(0, 0, w, h).data,
    A = (x, y) => d[(y * w + x) * 4 + 3] - 127.5,
    next = new Map(),
    at = new Map();
  for (let y = 0; y < h - 1; y++)
    for (let x = 0; x < w - 1; x++) {
      const a = A(x, y),
        b = A(x + 1, y),
        c = A(x + 1, y + 1),
        e = A(x, y + 1),
        k = (a > 0) | ((b > 0) << 1) | ((c > 0) << 2) | ((e > 0) << 3),
        s = SEG[k];
      if (!s) continue;
      const id = {
          T: 2 * (y * w + x),
          B: 2 * ((y + 1) * w + x),
          L: 2 * (y * w + x) + 1,
          R: 2 * (y * w + x + 1) + 1,
        },
        pt = {
          T: () => [x + a / (a - b), y],
          B: () => [x + e / (e - c), y + 1],
          L: () => [x, y + a / (a - e)],
          R: () => [x + 1, y + b / (b - c)],
        };
      for (let i = 0; i < s.length; i += 2) {
        next.set(id[s[i]], id[s[i + 1]]);
        if (!at.has(id[s[i]])) at.set(id[s[i]], pt[s[i]]());
      }
    }
  const rings = [];
  for (const k0 of [...next.keys()]) {
    if (!next.has(k0)) continue;
    const r = [];
    let k = k0;
    while (next.has(k)) {
      r.push(at.get(k));
      const n = next.get(k);
      next.delete(k);
      k = n;
    }
    if (r.length > 8) rings.push(thin(r, 0.22).map((p) => [(p[0] + 0.5 - ox) / S, (oy - p[1] - 0.5) / S]));
  }
  const big = rings.filter(
      (r) => area(r) * area(rings.reduce((a, b) => (Math.abs(area(a)) > Math.abs(area(b)) ? a : b))) > 0,
    ),
    small = rings.filter((r) => !big.includes(r)),
    out = big.map((o) => ({
      out: area(o) < 0 ? [...o].reverse() : o,
      holes: small.filter((q) => inside(q[0], o)).map((q) => (area(q) > 0 ? [...q].reverse() : q)),
    }));
  known.set(key, out);
  return out;
}
const vec = (r) => r.map((p) => new T.Vector2(p[0], p[1]));
// a flat face with holes, looking along +z (or -z)
export function plate(out, holes = [], z = 0, back = false) {
  const s = new T.Shape(vec(out));
  s.holes = holes.map((h) => new T.Path(vec(h)));
  const g = new T.ShapeGeometry(s),
    p = g.attributes.position,
    n = g.attributes.normal;
  for (let i = 0; i < p.count; i++) {
    p.setZ(i, z);
    if (back) n.setXYZ(i, 0, 0, -1);
  }
  if (back) {
    const x = g.index.array;
    for (let i = 0; i < x.length; i += 3) [x[i], x[i + 1]] = [x[i + 1], x[i]];
  }
  return g;
}
// the sawn side between two depths. grow makes the far end a hair bigger, as cast type is, so no light leaks past a letter that sits true
export function side(ring, z0, z1, { grow = 0, sharp = 0.72 } = {}) {
  const n = ring.length,
    N = ring.map((p, i) => {
      const q = ring[(i + 1) % n],
        dx = q[0] - p[0],
        dy = q[1] - p[1],
        L = Math.hypot(dx, dy) || 1;
      return [dy / L, -dx / L, L];
    }),
    P = [],
    Q = [],
    U = [],
    I = [];
  let s = 0;
  const blend = (a, b) => {
    if (a[0] * b[0] + a[1] * b[1] < sharp) return null;
    const x = a[0] + b[0],
      y = a[1] + b[1],
      L = Math.hypot(x, y);
    return [x / L, y / L];
  };
  for (let i = 0; i < n; i++) {
    const a = ring[i],
      b = ring[(i + 1) % n],
      e = N[i],
      na = blend(N[(i + n - 1) % n], e) || e,
      nb = blend(e, N[(i + 1) % n]) || e,
      k = P.length / 3;
    for (const [p, q, u] of [
      [a, na, s],
      [b, nb, s + e[2]],
    ])
      for (const [z, g] of [
        [z0, 0],
        [z1, grow],
      ]) {
        P.push(p[0] + q[0] * g, p[1] + q[1] * g, z);
        Q.push(q[0], q[1], 0);
        U.push(u, Math.abs(z - z0));
      }
    s += e[2];
    I.push(k, k + 1, k + 2, k + 2, k + 1, k + 3);
  }
  return geo(P, Q, I, U);
}
export const ply = (g, T0) => {
  const u = g.attributes.uv.array;
  piece(g, { k: 'edge', rough: 0.85 });
  const G = g.attributes.aG.array;
  for (let i = 0; i < u.length / 2; i++) {
    G[i * 4] = u[i * 2];
    G[i * 4 + 1] = 0;
    G[i * 4 + 2] = (u[i * 2 + 1] / T0) * 5;
    G[i * 4 + 3] = KIND.edge;
  }
  return g;
};
export const scaled = (r, k, x = 0, y = 0) => r.map((p) => [p[0] * k + x, p[1] * k + y]);
export const rect = (x0, y0, x1, y1) => [
  [x0, y0],
  [x1, y0],
  [x1, y1],
  [x0, y1],
];
