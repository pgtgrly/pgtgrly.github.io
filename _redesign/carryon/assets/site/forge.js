/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Makes closed shapes out of numbers. Every shape is watertight and faces outwards, so the X-ray can add its thickness up.
import { slot } from './matter.js';

const { sin, cos, PI, hypot, sqrt, abs, max, min } = Math;
export const TAU = PI * 2;
export const mix = (a, b, t) => a + (b - a) * t;

// turn and move: a 3 by 4 matrix from { x, y, z, rx, ry, rz, s }
export function place({ x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0, s = 1, sx = s, sy = s, sz = s }) {
  const [a, b, c, d, e, f] = [cos(rx), sin(rx), cos(ry), sin(ry), cos(rz), sin(rz)];
  return [
    c * e * sx,
    c * f * sx,
    -d * sx,
    (b * d * e - a * f) * sy,
    (b * d * f + a * e) * sy,
    b * c * sy,
    (a * d * e + b * f) * sz,
    (a * d * f - b * e) * sz,
    a * c * sz,
    x,
    y,
    z,
  ];
}
export const times = (m, n) => {
  const o = new Array(12);
  for (let c = 0; c < 4; c++)
    for (let r = 0; r < 3; r++)
      o[c * 3 + r] =
        m[r] * n[c * 3] + m[3 + r] * n[c * 3 + 1] + m[6 + r] * n[c * 3 + 2] + (c === 3 ? m[9 + r] : 0);
  return o;
};

// lines to follow
export const arc = (cx, cy, rx, ry, from, to, n = 32, z = 0) =>
  Array.from({ length: n + 1 }, (_, i) => {
    const a = mix(from, to, i / n);
    return [cx + rx * cos(a), cy + ry * sin(a), z];
  });
export const coil = (r, from, to, turns, each = 12) => {
  const n = Math.ceil(turns * each);
  return Array.from({ length: n + 1 }, (_, i) => {
    const a = (i / n) * turns * TAU,
      q = typeof r === 'function' ? r(i / n) : r;
    return [q * cos(a), mix(from, to, i / n), q * sin(a)];
  });
};
// a smooth line through points
export function curve(pts, each = 8, closed = false) {
  const n = pts.length,
    out = [],
    at = (i) => (closed ? pts[(i + n) % n] : pts[max(0, min(n - 1, i))]);
  for (let i = 0; i < (closed ? n : n - 1); i++)
    for (let k = 0; k < each; k++) {
      const t = k / each,
        [a, b, c, d] = [at(i - 1), at(i), at(i + 1), at(i + 2)];
      out.push(
        [0, 1, 2].map((q) => {
          const [A, B, C, D] = [a[q] || 0, b[q] || 0, c[q] || 0, d[q] || 0];
          return (
            0.5 *
            (2 * B + (C - A) * t + (2 * A - 5 * B + 4 * C - D) * t * t + (3 * B - A - 3 * C + D) * t * t * t)
          );
        }),
      );
    }
  if (!closed) out.push([at(n - 1)[0], at(n - 1)[1], at(n - 1)[2] || 0]);
  return out;
}
export const rounded = (w, h, r = 0, n = 5) => {
  const out = [],
    q = min(r, w / 2, h / 2);
  if (!q)
    return [
      [-w / 2, -h / 2],
      [w / 2, -h / 2],
      [w / 2, h / 2],
      [-w / 2, h / 2],
    ];
  for (const [sx, sy, a] of [
    [1, 1, 0],
    [-1, 1, 1],
    [-1, -1, 2],
    [1, -1, 3],
  ])
    for (let i = 0; i <= n; i++) {
      const t = ((a + i / n) * PI) / 2;
      out.push([sx * (w / 2 - q) + q * cos(t), sy * (h / 2 - q) + q * sin(t)]);
    }
  return out;
};
export const round = (r, n = 24, ry = r, x = 0, y = 0) =>
  Array.from({ length: n }, (_, i) => [x + r * cos((i / n) * TAU), y + ry * sin((i / n) * TAU)]);

const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]],
  cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]],
  unit = (a) => {
    const l = hypot(...a) || 1;
    return [a[0] / l, a[1] / l, a[2] / l];
  };

export class Forge {
  constructor() {
    this.points = [];
    this.stuff = [];
    this.faces = [];
    this.m = place({});
  }
  // everything made inside `make` is turned and moved by `how`
  put(how, make) {
    const was = this.m;
    this.m = times(was, place(how));
    make(this);
    this.m = was;
    return this;
  }
  // one closed shape: corners, triangles. `hollow` takes its stuff away instead of adding it
  add(mat, pts, tris, hollow = false) {
    const m = this.m,
      base = this.points.length / 3,
      id = slot(mat),
      P = this.points,
      w = new Array(pts.length);
    for (let i = 0; i < pts.length; i++) {
      const [x, y, z = 0] = pts[i];
      w[i] = [
        m[0] * x + m[3] * y + m[6] * z + m[9],
        m[1] * x + m[4] * y + m[7] * z + m[10],
        m[2] * x + m[5] * y + m[8] * z + m[11],
      ];
      P.push(...w[i]);
      this.stuff.push(id);
    }
    let volume = 0;
    const o = w[0];
    for (let i = 0; i < tris.length; i += 3) {
      const [a, b, c] = [sub(w[tris[i]], o), sub(w[tris[i + 1]], o), sub(w[tris[i + 2]], o)];
      volume +=
        a[0] * (b[1] * c[2] - b[2] * c[1]) +
        a[1] * (b[2] * c[0] - b[0] * c[2]) +
        a[2] * (b[0] * c[1] - b[1] * c[0]);
    }
    const flip = volume < 0 !== hollow;
    for (let i = 0; i < tris.length; i += 3)
      this.faces.push(base + tris[i], base + tris[i + (flip ? 2 : 1)], base + tris[i + (flip ? 1 : 2)]);
    return this;
  }
  // rings of the same number of points, joined one to the next; the two ends are filled in unless they meet
  loft(mat, rings, { closed = false, hollow = false } = {}) {
    const n = rings[0].length,
      k = rings.length,
      pts = rings.flat(),
      tris = [];
    for (let i = 0; i < (closed ? k : k - 1); i++)
      for (let j = 0; j < n; j++) {
        const a = i * n + j,
          b = i * n + ((j + 1) % n),
          c = ((i + 1) % k) * n + j,
          d = ((i + 1) % k) * n + ((j + 1) % n);
        tris.push(a, b, d, a, d, c);
      }
    if (!closed)
      for (const [r, turn] of [
        [0, 1],
        [k - 1, 0],
      ]) {
        const q = rings[r],
          mid = [0, 1, 2].map((t) => q.reduce((s, p) => s + (p[t] || 0), 0) / n),
          at = pts.push(mid) - 1;
        for (let j = 0; j < n; j++) {
          const a = r * n + j,
            b = r * n + ((j + 1) % n);
          tris.push(at, turn ? b : a, turn ? a : b);
        }
      }
    return this.add(mat, pts, tris, hollow);
  }
  // turned on a lathe round the y axis: [radius, height] from one end to the other. `loop` joins the end to the start (a pipe, a ring)
  lathe(mat, line, sides = 24, { loop = false, ripple = null, hollow = false } = {}) {
    const p = [...line];
    if (!loop) {
      if (p[0][0] > 0) p.unshift([0, p[0][1]]);
      if (p.at(-1)[0] > 0) p.push([0, p.at(-1)[1]]);
    }
    const pts = [],
      tris = [],
      k = p.length;
    for (let i = 0; i < k; i++)
      for (let j = 0; j < sides; j++) {
        const a = (j / sides) * TAU,
          r = p[i][0] * (ripple ? ripple(a, p[i][1]) : 1);
        pts.push([r * cos(a), p[i][1], r * sin(a)]);
      }
    for (let i = 0; i < (loop ? k : k - 1); i++)
      for (let j = 0; j < sides; j++) {
        const a = i * sides + j,
          b = i * sides + ((j + 1) % sides),
          c = ((i + 1) % k) * sides + j,
          d = ((i + 1) % k) * sides + ((j + 1) % sides);
        tris.push(a, b, d, a, d, c);
      }
    return this.add(mat, pts, tris, hollow);
  }
  // a pipe: outside and inside radius, from one height to another
  pipe(mat, r, bore, from, to, sides = 24) {
    return this.lathe(
      mat,
      [
        [r, from],
        [r, to],
        [bore, to],
        [bore, from],
      ],
      sides,
      { loop: true },
    );
  }
  rod(mat, r, from, to, sides = 14) {
    return this.lathe(
      mat,
      [
        [r, from],
        [r, to],
      ],
      sides,
    );
  }
  // a flat outline carried along a line. The outline's x points to the side of the line, its y up out of the case
  sweep(mat, line, outline, { closed = false, size = null, up = [0, 0, 1] } = {}) {
    const n = line.length,
      rings = [];
    let was = null;
    for (let i = 0; i < n; i++) {
      const a = line[closed ? (i - 1 + n) % n : max(0, i - 1)],
        b = line[closed ? (i + 1) % n : min(n - 1, i + 1)],
        t = unit(sub([b[0], b[1], b[2] || 0], [a[0], a[1], a[2] || 0]));
      let v;
      if (up) v = up;
      else v = was || (abs(t[2]) < 0.9 ? [0, 0, 1] : [1, 0, 0]);
      const d = v[0] * t[0] + v[1] * t[1] + v[2] * t[2];
      v = unit([v[0] - d * t[0], v[1] - d * t[1], v[2] - d * t[2]]);
      was = v;
      const u = cross(t, v),
        q = size ? size(i / (n - 1)) : 1,
        p = line[i];
      rings.push(outline.map(([x, y]) => [0, 1, 2].map((k) => (p[k] || 0) + (u[k] * x + v[k] * y) * q)));
    }
    return this.loft(mat, rings, { closed });
  }
  // a wire or a hose
  wire(mat, line, r, sides = 7, { closed = false, size = null } = {}) {
    return this.sweep(mat, line, round(r, sides), { closed, size, up: null });
  }
  spring(mat, r, wire, from, to, turns, each = 12, sides = 5) {
    return this.wire(mat, coil(r, from, to, turns, each), wire, sides);
  }
  hoop(mat, x, y, z, R, r, { flat = true, n = 40, sides = 8, ry = R } = {}) {
    const line = Array.from({ length: n }, (_, i) => {
      const a = (i / n) * TAU;
      return flat ? [x + R * cos(a), y + ry * sin(a), z] : [x + R * cos(a), y, z + ry * sin(a)];
    });
    return this.wire(mat, line, r, sides, { closed: true });
  }
  // a flat outline with a thickness, and holes through it
  plate(mat, outline, low, high, holes = []) {
    const rings = [outline, ...holes],
      pts = rings.flatMap((q) => [...q.map(([x, y]) => [x, y, low]), ...q.map(([x, y]) => [x, y, high])]),
      flat = rings.flatMap((q) => q),
      tris = [];
    let at = 0,
      flatAt = 0;
    const where = []; // from a place in the flat list to a corner of the low face, and how far up its twin is
    rings.forEach((q, r) => {
      const n = q.length,
        ccw = q.reduce((s, p, i) => s + p[0] * q[(i + 1) % n][1] - q[(i + 1) % n][0] * p[1], 0) > 0 === !r;
      for (let i = 0; i < n; i++) {
        where[flatAt + i] = [at + i, at + i + n];
        const [a, b] = ccw ? [i, (i + 1) % n] : [(i + 1) % n, i];
        tris.push(at + a, at + b, at + b + n, at + a, at + b + n, at + a + n);
      }
      at += 2 * n;
      flatAt += n;
    });
    const t = triangles(
      flat,
      rings.map((q) => q.length),
    );
    for (let i = 0; i < t.length; i += 3) {
      const [a, b, c] = [where[t[i]], where[t[i + 1]], where[t[i + 2]]];
      tris.push(a[0], c[0], b[0], a[1], b[1], c[1]);
    }
    return this.add(mat, pts, tris);
  }
  box(mat, x, y, z, w, h, d, r = 0) {
    return this.plate(
      mat,
      rounded(w, h, r).map(([a, b]) => [a + x, b + y]),
      z - d / 2,
      z + d / 2,
    );
  }
  // a cushion, a cake of soap, a stone: from ball (e = 1) to brick (e near 0)
  lump(mat, x, y, z, w, h, d, e = 0.5, { hollow = false, n = 24 } = {}) {
    const pow = (v, q) => Math.sign(v) * abs(v) ** q,
      rings = [],
      m = n / 2;
    for (let i = 0; i <= m; i++) {
      const b = (i / m - 0.5) * PI;
      rings.push(
        Array.from({ length: n }, (_, j) => {
          const a = (j / n) * TAU;
          return [
            x + (w / 2) * pow(cos(b), e) * pow(cos(a), e),
            y + (h / 2) * pow(cos(b), e) * pow(sin(a), e),
            z + (d / 2) * pow(sin(b), e),
          ];
        }),
      );
    }
    return this.loft(mat, rings, { hollow });
  }
  ball(mat, x, y, z, r, sides = 16) {
    return this.lump(mat, x, y, z, 2 * r, 2 * r, 2 * r, 1, { n: sides });
  }
  // a sheet of cloth or paper: (u, v) from 0 to 1 gives a place; the thickness goes along z
  sheet(mat, at, nu, nv, thick) {
    const pts = [],
      tris = [],
      n = (nu + 1) * (nv + 1);
    for (const side of [0, 1])
      for (let i = 0; i <= nu; i++)
        for (let j = 0; j <= nv; j++) {
          const [x, y, z] = at(i / nu, j / nv);
          pts.push([x, y, z + side * thick]);
        }
    const id = (i, j) => i * (nv + 1) + j;
    for (let i = 0; i < nu; i++)
      for (let j = 0; j < nv; j++) {
        const [a, b, c, d] = [id(i, j), id(i + 1, j), id(i + 1, j + 1), id(i, j + 1)];
        tris.push(a, c, b, a, d, c, a + n, b + n, c + n, a + n, c + n, d + n);
      }
    const edge = [];
    for (let i = 0; i < nu; i++) edge.push(id(i, 0));
    for (let j = 0; j < nv; j++) edge.push(id(nu, j));
    for (let i = nu; i > 0; i--) edge.push(id(i, nv));
    for (let j = nv; j > 0; j--) edge.push(id(0, j));
    edge.forEach((a, i) => {
      const b = edge[(i + 1) % edge.length];
      tris.push(a, b, b + n, a, b + n, a + n);
    });
    return this.add(mat, pts, tris);
  }
}

// cuts a flat outline with holes into triangles, one ear at a time
function triangles(p, sizes) {
  const area = (r) =>
    r.reduce(
      (s, a, i) => s + p[a][0] * p[r[(i + 1) % r.length]][1] - p[r[(i + 1) % r.length]][0] * p[a][1],
      0,
    );
  let at = 0;
  const rings = sizes.map((n, k) => {
    const r = Array.from({ length: n }, (_, i) => at + i);
    at += n;
    return area(r) > 0 === !k ? r : r.reverse();
  });
  let ring = rings[0];
  const right = (r) => r.reduce((a, b) => (p[b][0] > p[a][0] ? b : a));
  for (const hole of rings.slice(1).sort((a, b) => p[right(b)][0] - p[right(a)][0])) {
    const m = right(hole),
      [mx, my] = p[m];
    let best = -1,
      far = Infinity;
    ring.forEach((a, i) => {
      // the nearest corner to the right that can be seen from here
      const [x, y] = p[a];
      const d = hypot(x - mx, y - my);
      if (x < mx || d >= far) return;
      const clear = [ring, hole].every((r) =>
        r.every((q, j) => {
          const e = r[(j + 1) % r.length];
          return (
            [q, e].some((c) => c === a || c === m || (p[c][0] === x && p[c][1] === y)) ||
            !meet(p[m], p[a], p[q], p[e])
          );
        }),
      );
      if (clear) [best, far] = [i, d];
    });
    if (best < 0) continue;
    const h = hole.indexOf(m);
    ring = [...ring.slice(0, best + 1), ...hole.slice(h), ...hole.slice(0, h + 1), ...ring.slice(best)];
  }
  const out = [],
    left = [...ring],
    turn = (a, b, c) => (p[b][0] - p[a][0]) * (p[c][1] - p[a][1]) - (p[b][1] - p[a][1]) * (p[c][0] - p[a][0]);
  let i = 0,
    tries = 0;
  while (left.length > 3 && tries < left.length) {
    const n = left.length,
      [a, b, c] = [left[(i + n - 1) % n], left[i % n], left[(i + 1) % n]],
      s = turn(a, b, c),
      ear =
        s > -1e-12 &&
        (s < 1e-12 ||
          !left.some((q) => {
            if (q === a || q === b || q === c) return false;
            const same = [a, b, c].some((k) => p[k][0] === p[q][0] && p[k][1] === p[q][1]);
            return !same && turn(a, b, q) >= 0 && turn(b, c, q) >= 0 && turn(c, a, q) >= 0;
          }));
    if (ear) {
      out.push(a, b, c);
      left.splice(i % n, 1);
      tries = 0;
    } else {
      i++;
      tries++;
    }
    i %= left.length;
  }
  for (let k = 1; k < left.length - 1; k++) out.push(left[0], left[k], left[k + 1]);
  return out;
}
const meet = (a, b, c, d) => {
  const s = (p, q, r) => (q[0] - p[0]) * (r[1] - p[1]) - (q[1] - p[1]) * (r[0] - p[0]);
  return s(a, b, c) * s(a, b, d) < 0 && s(c, d, a) * s(c, d, b) < 0;
};
export const dist = (a, b) => sqrt((a[0] - b[0]) ** 2 + (a[1] - b[1]) ** 2);
