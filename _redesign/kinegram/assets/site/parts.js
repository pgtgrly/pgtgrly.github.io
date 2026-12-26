/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// What the discs are made up from: rings painted in wedges, drums, stars and petals. All of it is geometry that carries its own paint.
import * as T from './kit/three.min.js';
import { V, at, ball, geo, join, paint, turn } from './kit/geo.js';
import { TAU, smooth } from './kit/shape.js';

const S = Math.sin,
  C = Math.cos;

export const PLASTER = '#f6efe0';

/* flat rings painted in wedges */
export function wedges(r0, r1, y, cols, n, rough = 0.55, seg = Math.max(2, Math.ceil(120 / n)), y1 = y) {
  const P = [],
    K = [],
    M = [],
    I = [],
    c = cols.map((v) => new T.Color(v));
  for (let w = 0; w < n; w++) {
    const k = c[w % c.length];
    for (let s = 0; s <= seg; s++) {
      const a = ((w + s / seg - 0.5) / n) * TAU,
        b = P.length / 3;
      P.push(r0 * S(a), y, r0 * C(a), r1 * S(a), y1, r1 * C(a));
      for (let q = 0; q < 2; q++) {
        K.push(k.r, k.g, k.b);
        M.push(rough, 0, 0);
      }
      if (s) I.push(b - 2, b - 1, b, b - 1, b + 1, b);
    }
  }
  const g = geo(P, null, I);
  g.setAttribute('color', new T.BufferAttribute(new Float32Array(K), 3));
  g.setAttribute('aM', new T.BufferAttribute(new Float32Array(M), 3));
  return g;
}
export const lathe = (pts, c, rough = 0.5, n = 120) => paint(turn(pts, n), c, rough);
// a drum: striped top, rounded lip, plain side
export const drum = (R, y0, y1, cols, n, side, r = 0.05) => [
  wedges(0, R - r, y1, cols, n),
  lathe(
    [
      [R, y0],
      [R, y1 - r],
      [R - r * 0.3, y1 - r * 0.3],
      [R - r, y1],
    ],
    side,
  ),
];
export const put = (g, x, y, z, a = 0) => at(g, x, y, z, 0, a, 0);

export function star(n, R, w, c, core, cc) {
  const L = [paint(ball(core, 18, 12), cc, 0.5, 0, 0.3)];
  for (let i = 0; i < n; i++) {
    const y = 1 - (2 * (i + 0.5)) / n,
      r = Math.sqrt(1 - y * y),
      a = i * 2.39996,
      l = R * (i % 2 ? 1 : 0.72),
      g = new T.ConeGeometry(w, l, 6);
    g.translate(0, l / 2 + core * 0.5, 0);
    g.applyQuaternion(new T.Quaternion().setFromUnitVectors(V(0, 1, 0), V(r * C(a), y, r * S(a))));
    L.push(paint(g.toNonIndexed(), c[i % c.length], 0.5, 0, 0.12));
  }
  L.forEach((g) => g.computeVertexNormals());
  return join(L);
}

// a petal: s goes up it, t across it. open is how far it has fallen back
export function petal(len, wide, open, curl, cup, c0, c1, ns = 7, nt = 4) {
  const P = [],
    K = [],
    M = [],
    I = [],
    a = new T.Color(c0),
    z = new T.Color(c1),
    k = new T.Color();
  let r = 0,
    y = 0;
  for (let i = 0; i <= ns; i++) {
    const s = i / ns,
      g = open + curl * s;
    if (i) {
      r += (S(g) * len) / ns;
      y += (C(g) * len) / ns;
    }
    const w = wide * Math.pow(S(Math.PI * Math.min(0.985, 0.08 + 0.9 * Math.pow(s, 0.8))), 0.7);
    k.copy(a).lerp(z, smooth(0.05, 0.9, s));
    for (let j = 0; j <= nt; j++) {
      const t = (j / nt) * 2 - 1,
        u = cup * t * t * w;
      P.push(t * w, y + u * S(g), r - u * C(g));
      K.push(k.r, k.g, k.b);
      M.push(0.5, 0, 0.04);
    }
  }
  for (let i = 0; i < ns; i++)
    for (let j = 0; j < nt; j++) {
      const p = i * (nt + 1) + j,
        q = p + nt + 1;
      I.push(p, p + 1, q, p + 1, q + 1, q);
    }
  const g = geo(P, null, I);
  g.setAttribute('color', new T.BufferAttribute(new Float32Array(K), 3));
  g.setAttribute('aM', new T.BufferAttribute(new Float32Array(M), 3));
  return g;
}
// put a sculpted figure's colours on
// put a sculpted figure's colours on: each is a colour, or a colour and how rough it is
export const dress = (m, pal, rough = 0.75) => {
  const g = geo(m.pos, m.nor, m.idx),
    n = m.col.length,
    K = new Float32Array(n * 3),
    M = new Float32Array(n * 3),
    c = pal.map((p) => new T.Color(Array.isArray(p) ? p[0] : p)),
    r = pal.map((p) => (Array.isArray(p) ? p[1] : rough));
  for (let i = 0; i < n; i++) {
    const k = c[m.col[i]];
    K[i * 3] = k.r;
    K[i * 3 + 1] = k.g;
    K[i * 3 + 2] = k.b;
    M[i * 3] = r[m.col[i]];
  }
  g.setAttribute('color', new T.BufferAttribute(K, 3));
  g.setAttribute('aM', new T.BufferAttribute(M, 3));
  return g;
};

/* A flat plate with round corners, standing up and facing z: screens and signs. */
export function plate(w, h, r, thick, bevel = Math.min(thick * 0.45, r * 0.5)) {
  const s = new T.Shape(),
    [x, y, q] = [w / 2 - bevel, h / 2 - bevel, Math.max(0.001, r - bevel)];
  s.moveTo(-x + q, -y);
  s.lineTo(x - q, -y).quadraticCurveTo(x, -y, x, -y + q);
  s.lineTo(x, y - q).quadraticCurveTo(x, y, x - q, y);
  s.lineTo(-x + q, y).quadraticCurveTo(-x, y, -x, y - q);
  s.lineTo(-x, -y + q).quadraticCurveTo(-x, -y, -x + q, -y);
  const g = new T.ExtrudeGeometry(s, {
    depth: thick - 2 * bevel,
    bevelThickness: bevel,
    bevelSize: bevel,
    bevelSegments: 2,
    curveSegments: 6,
  });
  g.translate(0, 0, bevel);
  return g;
}

/* Take pieces made round 0, 0, 0 to where a sculpted figure has its head: { side, up, face, at } */
export function fixed(list, { side, up, face, at: p }) {
  const m = new T.Matrix4().makeBasis(V(...side), V(...up), V(...face)).setPosition(...p);
  return list.map((g) => g.applyMatrix4(m));
}
