/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// A plane tree: a mottled trunk, limbs that fork, and leaves with five points.
import { add, sub, mul, unit, mix, rng, clamp, TAU, len } from './gl.js';
import { MAT } from './make.js';
// the shadow of a leaf: its outline without the notches, drawn in so that it covers as much as the leaf does
const SHADE = [
  [0, 0.86],
  [0.66, 0.5],
  [0.62, -0.16],
];
export const leafShade = () => {
  const p = [
    ...SHADE,
    ...SHADE.slice(1)
      .reverse()
      .map(([x, y]) => [-x, y]),
  ];
  return [1, 2, 3].flatMap((i) => [p[0], p[i], p[i + 1]].flatMap((q) => [...q, 0]));
};
// one leaf, as a fan of triangles. The third number is how far that point is from the leaf's edge
// 0: from close by. 1: from further off. 2: from very far off, only three of its points
export function leafShape(plain = 0) {
  const half = [
      [
        [0, 1],
        [0.15, 0.7],
        [0.28, 0.56],
        [0.8, 0.62],
        [0.6, 0.36],
        [0.48, 0.16],
        [0.76, -0.16],
        [0.28, -0.3],
        [0, -0.26],
      ],
      [
        [0, 1],
        [0.26, 0.56],
        [0.8, 0.62],
        [0.46, 0.16],
        [0.76, -0.16],
        [0, -0.28],
      ],
      [
        [0, 1.02],
        [0.33, 0.55],
        [0.9, 0.42],
        [0, -0.4],
      ],
    ][plain],
    out = [
      ...half,
      ...half
        .slice(1, -1)
        .reverse()
        .map(([x, y]) => [-x, y]),
    ],
    t = [];
  for (let i = 0; i < out.length; i++) {
    const a = out[i],
      b = out[(i + 1) % out.length],
      n = [-(b[1] - a[1]), b[0] - a[0]],
      l = Math.hypot(...n),
      d = Math.abs((0 - a[0]) * n[0] + (0.08 - a[1]) * n[1]) / l;
    t.push(0, 0.08, d, ...a, 0, ...b, 0);
  }
  return t;
}
export class Leaves {
  constructor() {
    this.a = [];
  }
  add(p, n, d, s, ph, deep, r) {
    this.a.push([p, n, d, s, ph, deep, r]);
  }
  bytes() {
    const b = new ArrayBuffer(this.a.length * 36),
      f = new Float32Array(b),
      i8 = new Int8Array(b);
    this.a.forEach(([p, n, d, s, ph, deep, r], i) => {
      f.set(p, i * 9);
      for (let k = 0; k < 3; k++) {
        i8[i * 36 + 12 + k] = Math.round(n[k] * 127);
        i8[i * 36 + 16 + k] = Math.round(d[k] * 127);
      }
      f[i * 9 + 5] = s;
      f[i * 9 + 6] = ph;
      f[i * 9 + 7] = deep;
      f[i * 9 + 8] = r;
    });
    return new Uint8Array(b);
  }
}
export function tree(
  mk,
  leaves,
  x,
  z,
  { seed = 3, trunk = 3, r0 = 0.27, size = 1, n = 7200, leaf = 0.15, lean = [0.06, 0], col = '#a39a7c' } = {},
) {
  const r = rng(seed),
    tips = [],
    limb = (p, d, l, w, k) => {
      const P = [p],
        W = [w],
        m = 5;
      let q = p,
        e = d;
      const bend = [(r() - 0.5) * 0.5, 0.12 + r() * 0.2, (r() - 0.5) * 0.5];
      for (let i = 1; i <= m; i++) {
        e = unit(add(e, bend, 0.28));
        q = add(q, e, l / m);
        P.push(q);
        W.push(w * mix(1, 0.58, i / m));
        if (k > 1 || i > 2) tips.push([q, k, w]);
      }
      mk.pipe(P, W, {
        col,
        mat: MAT.bark,
        n: k ? 7 : 9,
        ao: 0.8,
        dark: 0.12,
        ink: { gap: Math.max(0.05, w * 0.6), span: 1.2, along: k ? 2 : 7, layers: k > 1 ? 0 : k ? 1 : 2 },
        paint: k > 1 ? null : { size: Math.max(0.16, w * 2) },
      });
      if (k > 2) return;
      const c = k ? 2 : 3;
      for (let i = 0; i < c; i++) {
        const a = r() * TAU,
          s = unit(add(add(e, [Math.cos(a), 0.15, Math.sin(a)], 0.75 + r() * 0.3), [0, 1, 0], 0.12));
        limb(q, s, l * (0.62 + r() * 0.2), w * 0.55, k + 1);
      }
      if (k < 2 && r() < 0.8) {
        const a = r() * TAU;
        limb(P[3], unit(add(e, [Math.cos(a), 0.1, Math.sin(a)], 0.9)), l * 0.55, w * 0.4, k + 1);
      }
    };
  const T = [
      [x, -0.05, z],
      [x + lean[0] * 0.3, 0.18, z],
      [x + lean[0] * 0.6, trunk * 0.3, z + lean[1] * 0.4],
      [x + lean[0], trunk * 0.62, z + lean[1]],
      [x + lean[0] * 0.6, trunk, z + lean[1] * 1.4],
    ],
    W = [r0 * 1.62, r0 * 1.2, r0 * 1.02, r0 * 0.92, r0 * 0.72];
  mk.pipe(T, W, {
    col,
    mat: MAT.bark,
    n: 14,
    ao: 0.85,
    dark: 0.08,
    ink: { gap: 0.07, span: 0.95, along: 46, layers: 2 },
    paint: { size: 0.34 },
  });
  for (let i = 0; i < 34; i++) {
    const a = r() * TAU,
      h = 0.3 + r() * (trunk - 0.6),
      q = h / trunk,
      w = r0 * (q < 0.3 ? 1.12 : 1.0),
      c = [x + lean[0] * Math.min(1, q * 1.5), h, z + lean[1] * q],
      R = 0.05 + r() * 0.1;
    let was = null;
    for (let j = 0; j <= 6; j++) {
      const t = (j / 6) * TAU,
        b = a + Math.cos(t) * R * 1.7,
        hh = h + Math.sin(t) * R * (1.2 + r() * 0.7),
        p = [c[0] + Math.cos(b) * w * 1.01, hh, c[2] + Math.sin(b) * w * 1.01];
      if (was && j < 6)
        mk.line(was, mul(add(was, p), 0.5), p, [Math.cos(b), 0, Math.sin(b)], { wide: 1.3, kind: 1 });
      was = p;
    }
  }
  const top = add(T.at(-1), [0, -0.32, 0]),
    c = 4 + ((r() * 2) | 0);
  for (let i = 0; i < c; i++) {
    const a = (i / c) * TAU + r() * 0.7;
    limb(
      top,
      unit([Math.cos(a) * (0.62 + r() * 0.5), 1, Math.sin(a) * (0.62 + r() * 0.5)]),
      (1.7 + r() * 0.6) * size,
      r0 * 0.66,
      0,
    );
  }
  // leaves hang in bunches about the ends of the twigs
  const mid = mul(
      tips.reduce((s, t) => add(s, t[0]), [0, 0, 0]),
      1 / tips.length,
    ),
    far = Math.max(...tips.map((t) => len(sub(t[0], mid))));
  for (let i = 0; i < n; i++) {
    const [p] = tips[(r() * tips.length) | 0],
      a = r() * TAU,
      b = Math.acos(r() * 2 - 1),
      q = Math.cbrt(r()) * (0.62 * size),
      o = [Math.sin(b) * Math.cos(a) * q, Math.cos(b) * q * 0.8 - 0.08, Math.sin(b) * Math.sin(a) * q],
      P = add(p, o),
      out = unit(sub(P, mid)),
      N = unit(add(add(mul(out, 0.75), [0, 0.75, 0]), [r() - 0.5, r() - 0.5, r() - 0.5], 1.2)),
      D = unit(add(add(out, [0, -0.55, 0]), [r() - 0.5, r() - 0.5, r() - 0.5], 1.1)),
      inner = clamp(1 - len(sub(P, mid)) / (far + 0.3)),
      deep =
        0.42 -
        (out[0] * -0.45 + out[1] * 0.75 + out[2] * 0.2) * 0.42 +
        inner * 0.55 +
        (0.5 - (o[0] * -0.45 + o[1] * 0.8) / (0.62 * size)) * 0.3 -
        0.15;
    if (Math.abs(P[0]) < 12.85 || P[2] < 3)
      leaves.add(P, N, D, leaf * (0.62 + r() * 0.62), r(), clamp(deep), r());
  }
  return { mid, far, tips };
}
