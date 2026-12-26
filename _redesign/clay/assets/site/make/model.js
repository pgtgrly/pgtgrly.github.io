/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Modelling by hand: a shape is a function that says how far a point is from it. Here it is squeezed, dented and baked.
// Everything in this folder runs in a worker, so that modelling a set never holds up the page.
import * as T from '../kit/three.min.js';
import { clamp, noise, rng, smin, smax, stitch, smooth, mix } from '../kit/shape.js';

export { smin, smax, clamp, noise, rng, smooth, mix };
export const fine = { k: 1.35 }; // bigger is coarser: a phone gets fewer triangles. The prints are in the paint, so they stay
export const rbox = (x, y, z, a, b, c, r) => {
  const p = Math.abs(x) - a + r,
    q = Math.abs(y) - b + r,
    s = Math.abs(z) - c + r;
  return Math.hypot(Math.max(p, 0), Math.max(q, 0), Math.max(s, 0)) + Math.min(Math.max(p, q, s), 0) - r;
};
export const ellip = (x, y, z, a, b, c) => {
  const k0 = Math.hypot(x / a, y / b, z / c),
    k1 = Math.hypot(x / (a * a), y / (b * b), z / (c * c));
  return k1 < 1e-9 ? -Math.min(a, b, c) : (k0 * (k0 - 1)) / k1;
};
export const disc = (x, y, z, R, h, r) => {
  // a round slab, its axis along y
  const p = Math.hypot(x, z) - R + r,
    q = Math.abs(y) - h + r;
  return Math.hypot(Math.max(p, 0), Math.max(q, 0)) + Math.min(Math.max(p, q), 0) - r;
};
export const ring = (x, y, z, R, r) => Math.hypot(Math.hypot(x, z) - R, y) - r;
export const rod = (x, y, z, a, b, r0, r1 = r0) => {
  const dx = b[0] - a[0],
    dy = b[1] - a[1],
    dz = b[2] - a[2],
    t = clamp(((x - a[0]) * dx + (y - a[1]) * dy + (z - a[2]) * dz) / (dx * dx + dy * dy + dz * dz));
  return Math.hypot(x - a[0] - dx * t, y - a[1] - dy * t, z - a[2] - dz * t) - mix(r0, r1, t);
};
export const turned = (x, y, z, ax, ay, az) => {
  // turn the point about x, then y, then z: for a piece that is stuck on at an angle
  let c = Math.cos(ax),
    s = Math.sin(ax);
  [y, z] = [y * c - z * s, y * s + z * c];
  c = Math.cos(ay);
  s = Math.sin(ay);
  [x, z] = [x * c + z * s, z * c - x * s];
  c = Math.cos(az);
  s = Math.sin(az);
  return [x * c - y * s, x * s + y * c, z];
};

// hands have been here: slow lumps all over, and scoops where a thumb pushed
export function handled(
  f,
  { box, thumbs = 10, deep = 0.02, wide = 0.17, lump = 0.013, slow = 2.1, seed = 1 } = {},
) {
  const r = rng(seed * 977 + 13),
    [a, b] = box,
    D = [],
    e = 0.01,
    o = seed * 7.31;
  for (let i = 0; i < thumbs * 5 && D.length < thumbs * 9; i++) {
    let p = [0, 1, 2].map((k) => a[k] + (b[k] - a[k]) * r()),
      n = [0, 1, 0];
    for (let j = 0; j < 7; j++) {
      const d = f(...p);
      n = [f(p[0] + e, p[1], p[2]) - d, f(p[0], p[1] + e, p[2]) - d, f(p[0], p[1], p[2] + e) - d];
      const l = Math.hypot(...n) || 1;
      n = n.map((v) => v / l);
      p = p.map((v, k) => v - n[k] * d);
    }
    if (Math.abs(f(...p)) > 0.02) continue;
    const w = wide * (0.7 + r() * 0.6);
    D.push(
      p[0] - n[0] * w * 0.1,
      p[1] - n[1] * w * 0.1,
      p[2] - n[2] * w * 0.1,
      1 / (w * w),
      deep * (0.35 + r() * 0.65),
      0,
      0,
      0,
      0,
    );
    if (D.length >= thumbs * 9) break;
  }
  return (x, y, z) => {
    let d = f(x, y, z);
    if (d > 0.12 || d < -0.12) return d;
    d += noise(x * slow + o, y * slow, z * slow) * lump + noise(x * 5.3, y * 5.3 + o, z * 5.3) * lump * 0.32;
    for (let i = 0; i < D.length; i += 9) {
      const X = x - D[i],
        Y = y - D[i + 1],
        Z = z - D[i + 2],
        q = (X * X + Y * Y + Z * Z) * D[i + 3];
      if (q < 3) {
        const k = Math.exp(-q * 1.6);
        d += D[i + 4] * (k - 0.42 * Math.exp(-(q - 1.25) * (q - 1.25) * 3.2)); // the scoop, and the lip it pushed up
      }
    }
    return d;
  };
}

/* From the function to a mesh. A rough look first, so that only the blocks near the surface are worked out in full. */
export function bake(f, min, max, size, { crease = 0.035 } = {}) {
  const cell = size * fine.k;
  const n = [0, 1, 2].map((k) => Math.ceil((max[k] - min[k]) / cell) + 1),
    [nx, ny, nz] = n,
    g = new Float32Array(nx * ny * nz),
    S = 5,
    reach = S * cell * 0.95;
  for (let k = 0; k < nz; k += S)
    for (let j = 0; j < ny; j += S)
      for (let i = 0; i < nx; i += S) {
        const d = f(min[0] + (i + S / 2) * cell, min[1] + (j + S / 2) * cell, min[2] + (k + S / 2) * cell),
          full = Math.abs(d) < reach * 1.25;
        for (let c = k; c < Math.min(nz, k + S); c++)
          for (let b = j; b < Math.min(ny, j + S); b++)
            for (let a = i, q = i + b * nx + c * nx * ny; a < Math.min(nx, i + S); a++, q++)
              g[q] = full ? f(min[0] + a * cell, min[1] + b * cell, min[2] + c * cell) : d;
      }
  const m = stitch(g, nx, ny, nz, min, cell, f, cell * 0.45),
    P = m.pos,
    N = m.nor,
    fold = new Float32Array(P.length / 3); // 0 in a crease, 1 on an edge
  for (let i = 0, j = 0; i < P.length; i += 3, j++) {
    const out = f(P[i] + N[i] * crease, P[i + 1] + N[i + 1] * crease, P[i + 2] + N[i + 2] * crease),
      into = f(P[i] - N[i] * crease, P[i + 1] - N[i + 1] * crease, P[i + 2] - N[i + 2] * crease);
    fold[j] = clamp(0.5 + ((out + into) / crease) * 0.9);
  }
  const G = new T.BufferGeometry();
  G.setAttribute('position', new T.BufferAttribute(P, 3));
  G.setAttribute('normal', new T.BufferAttribute(N, 3));
  G.setAttribute('fold', new T.BufferAttribute(fold, 1));
  G.setIndex(new T.BufferAttribute(m.idx, 1));
  return G;
}
// the usual way: a function, the half size of its box, how fine, and how it was handled
export function lump(f, [a, b, c], cell = 0.016, how = {}, mid = [0, 0, 0]) {
  const pad = 0.035,
    lo = [mid[0] - a - pad, mid[1] - b - pad, mid[2] - c - pad],
    hi = [mid[0] + a + pad, mid[1] + b + pad, mid[2] + c + pad];
  return bake(how === null ? f : handled(f, { box: [lo, hi], ...how }), lo, hi, cell);
}
// a roll of clay, or a wire, along a curve
export function roll(points, thick, { sides = 14, steps = 36, bumps = 0.05, seed = 1, ends = true } = {}) {
  const curve = new T.CatmullRomCurve3(
      points.map((p) => new T.Vector3(...p)),
      false,
      'centripetal',
    ),
    F = curve.computeFrenetFrames(steps, false),
    P = [],
    N = [],
    I = [],
    fold = [],
    r = typeof thick === 'function' ? thick : () => thick,
    c = new T.Vector3();
  const n = new T.Vector3();
  for (let i = 0; i <= steps; i++) {
    const t = i / steps;
    curve.getPointAt(t, c);
    let R = r(t);
    if (ends) R *= Math.sqrt(clamp(1 - Math.pow(Math.abs(t * 2 - 1), 24)));
    for (let j = 0; j <= sides; j++) {
      const a = ((j % sides) / sides) * Math.PI * 2;
      n.copy(F.normals[i]).multiplyScalar(Math.cos(a)).addScaledVector(F.binormals[i], Math.sin(a));
      const q =
        R *
        (1 +
          bumps *
            (noise(c.x * 6 + n.x * 1.3 + seed, c.y * 6 + n.y * 1.3, c.z * 6 + n.z * 1.3) +
              0.4 * noise(t * 30, a * 2, seed)));
      P.push(c.x + n.x * q, c.y + n.y * q, c.z + n.z * q);
      N.push(n.x, n.y, n.z);
      fold.push(0.52);
      if (i < steps && j < sides) {
        const k = i * (sides + 1) + j;
        I.push(k, k + sides + 1, k + 1, k + 1, k + sides + 1, k + sides + 2);
      }
    }
  }
  const G = new T.BufferGeometry();
  G.setAttribute('position', new T.Float32BufferAttribute(P, 3));
  G.setAttribute('normal', new T.Float32BufferAttribute(N, 3));
  G.setAttribute('fold', new T.Float32BufferAttribute(fold, 1));
  G.setIndex(I);
  if (bumps) G.computeVertexNormals();
  // the seam: both edges of the roll share their normals
  const A = G.attributes.normal;
  for (let i = 0; i <= steps; i++) {
    const a = i * (sides + 1),
      b = a + sides;
    n.set(A.getX(a) + A.getX(b), A.getY(a) + A.getY(b), A.getZ(a) + A.getZ(b)).normalize();
    A.setXYZ(a, n.x, n.y, n.z);
    A.setXYZ(b, n.x, n.y, n.z);
  }
  return G;
}

/* ---- putting a set together ---- */

// what a piece is made of, in plain words. film/stuff.js makes it real
export const stuff = (kind, tone, more = {}) => ({ kind, tone, ...more });
export const TONE = {
  orange: '#d8522a',
  rust: '#963816',
  honey: '#f3a63c',
  cream: '#f1dcae',
  black: '#0e0d11',
  pale: '#fbffe6',
  mint: '#9fd8b0',
  navy: '#22353f',
  ivory: '#e3dcbd',
  teal: '#1d6a68',
  sea: '#2f9088',
  wire: '#8b8782',
  nose: '#3b4a4c',
};
export const clay = (tone, more = {}) =>
  stuff('clay', TONE[tone] ?? tone, { print: 1.15, marble: 0.3, ...more });

export const G = (parent, x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0, name = '') => {
  const g = new T.Group();
  g.position.set(x, y, z);
  g.rotation.set(rx, ry, rz, 'YXZ');
  g.name = name;
  parent?.add(g);
  return g;
};
// a piece on the set. `more`: name, live (it moves), ghost (it throws no shadow), off (not to be seen yet)
export const put = (parent, geometry, spec, x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0, more = {}) => {
  const p = new T.Mesh(geometry);
  p.position.set(x, y, z);
  p.rotation.set(rx, ry, rz, 'YXZ');
  p.name = more.name ?? '';
  p.userData = { ...more, spec };
  if (spec.kind === 'glow' || spec.kind === 'film') p.userData.ghost = true;
  parent.add(p);
  return p;
};
const M = new T.Matrix4(),
  Q = new T.Quaternion(),
  E = new T.Euler(),
  A = new T.Vector3(),
  B = new T.Vector3();
export const place = (x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0, s = 1) =>
  M.compose(
    A.set(x, y, z),
    Q.setFromEuler(E.set(rx, ry, rz, 'YXZ')),
    Array.isArray(s) ? B.set(...s) : B.setScalar(s),
  );
// the same piece many times over: [x, y, z, rx, ry, rz, size, tone]
export function many(parent, geometry, spec, list, more = {}) {
  const at = new Float32Array(list.length * 16),
    hue = list[0]?.[7] ? new Float32Array(list.length * 3) : null,
    c = new T.Color();
  list.forEach((l, i) => {
    place(...l.slice(0, 7)).toArray(at, i * 16);
    if (hue) c.set(l[7]).toArray(hue, i * 3);
  });
  return Object.assign(put(parent, geometry, spec, 0, 0, 0, 0, 0, 0, more), { many: { at, hue } });
}
// many different pieces of one stuff, joined and drawn in one go
export class Pile {
  constructor() {
    this.list = [];
  }
  add(g, ...where) {
    this.list.push(g.applyMatrix4(place(...where)));
    return this;
  }
  into(parent, spec, more) {
    let n = 0,
      k = 0;
    for (const g of this.list) {
      n += g.attributes.position.count;
      k += (g.index ?? g.attributes.position).count;
    }
    const P = new Float32Array(n * 3),
      N = new Float32Array(n * 3),
      F = new Float32Array(n).fill(0.52),
      I = new Uint32Array(k);
    n = k = 0;
    for (const g of this.list) {
      P.set(g.attributes.position.array, n * 3);
      N.set(g.attributes.normal.array, n * 3);
      if (g.attributes.fold) F.set(g.attributes.fold.array, n);
      const c = g.attributes.position.count;
      if (g.index) for (let i = 0; i < g.index.count; i++) I[k++] = g.index.array[i] + n;
      else for (let i = 0; i < c; i++) I[k++] = i + n;
      n += c;
    }
    const g = new T.BufferGeometry();
    g.setAttribute('position', new T.BufferAttribute(P, 3));
    g.setAttribute('normal', new T.BufferAttribute(N, 3));
    g.setAttribute('fold', new T.BufferAttribute(F, 1));
    g.setIndex(new T.BufferAttribute(I, 1));
    return put(parent, g, spec, 0, 0, 0, 0, 0, 0, more);
  }
}

/* the finished set as plain arrays, which can be handed over to the page without a copy */
export function pack(root) {
  const nodes = [],
    shapes = [],
    seen = new Map(),
    move = [];
  const shape = (g) => {
    if (seen.has(g)) return seen.get(g);
    const { position, normal, uv } = g.attributes,
      n = position.count,
      N = new Int16Array(n * 4), // the way the surface looks, and how deep in a fold it is
      fold = g.attributes.fold?.array,
      a = normal.array;
    for (let i = 0; i < n; i++) {
      for (let c = 0; c < 3; c++) N[i * 4 + c] = Math.round(a[i * 3 + c] * 32767);
      N[i * 4 + 3] = Math.round((fold ? fold[i] : 0.52) * 32767);
    }
    const index = g.index
        ? n < 65536
          ? Uint16Array.from(g.index.array)
          : Uint32Array.from(g.index.array)
        : null,
      out = { at: new Float32Array(position.array), N, uv: uv && new Float32Array(uv.array), index };
    for (const v of [out.at, out.N, out.uv, out.index]) if (v) move.push(v.buffer);
    seen.set(g, shapes.push(out) - 1);
    return shapes.length - 1;
  };
  const walk = (o, up) => {
    const { spec, live, ghost, off } = o.userData,
      n = {
        up,
        name: o.name,
        at: o.position.toArray(),
        turn: o.quaternion.toArray(),
        size: o.scale.toArray(),
        spec,
        live,
        ghost,
        off,
      };
    if (o.isMesh) n.shape = shape(o.geometry);
    if (o.many) {
      n.many = o.many;
      move.push(o.many.at.buffer);
      if (o.many.hue) move.push(o.many.hue.buffer);
    }
    const i = nodes.push(n) - 1;
    o.children.forEach((c) => walk(c, i));
  };
  walk(root, -1);
  return { nodes, shapes, move };
}
