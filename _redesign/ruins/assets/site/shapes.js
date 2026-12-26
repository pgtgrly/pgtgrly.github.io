/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The mason's vocabulary: mouldings, arches from every tradition, columns, eaves, domes, tiers. Buildings are sentences made of these.
import * as T from './kit/three.min.js';
import { clamp, mix, rng, fbm, TAU } from './kit/shape.js';
import { V, geo, at, pipe, turn, ball, sheet } from './kit/geo.js';
import { box, chip, faces } from './lean.js';

export const tag = (g, u, v = 0) => {
  const a = g.attributes.uv.array;
  for (let i = 0; i < a.length; i += 2) {
    a[i] = u;
    a[i + 1] = v;
  }
  return g;
};
// triangles with hard edges, from quads and fans
export class Facets {
  constructor() {
    this.P = [];
    this.U = [];
  }
  tri(a, b, c, ua = [0, 0], ub = [0, 0], uc = [0, 0]) {
    this.P.push(...a, ...b, ...c);
    this.U.push(...ua, ...ub, ...uc);
  }
  quad(a, b, c, d, ua, ub, uc, ud) {
    this.tri(a, b, c, ua, ub, uc);
    this.tri(a, c, d, ua, uc, ud);
  }
  done() {
    const g = geo(this.P, null, null, this.U);
    return g;
  }
}

/* footprints: a loop of [x, z], going anticlockwise seen from above */
export const rect = (w, d) => [
  [w / 2, d / 2],
  [w / 2, -d / 2],
  [-w / 2, -d / 2],
  [-w / 2, d / 2],
];
export const ngon = (n, r, turn = 0) =>
  Array.from({ length: n }, (_, i) => {
    const a = -(i / n) * TAU + turn;
    return [Math.cos(a) * r, Math.sin(a) * r];
  });
export const cut = (w, d, c) => [
  [w / 2, d / 2 - c],
  [w / 2, -d / 2 + c],
  [w / 2 - c, -d / 2],
  [-w / 2 + c, -d / 2],
  [-w / 2, -d / 2 + c],
  [-w / 2, d / 2 - c],
  [-w / 2 + c, d / 2],
  [w / 2 - c, d / 2],
];
export const starfoot = (w, d, k = 0.16) => {
  const a = w / 2,
    b = d / 2,
    x = a * (1 - k * 2),
    z = b * (1 - k * 2),
    p = a - k * w * 0.5,
    q = b - k * d * 0.5;
  return [
    [a, z],
    [a, -z],
    [p, -z],
    [p, -q],
    [x, -q],
    [x, -b],
    [-x, -b],
    [-x, -q],
    [-p, -q],
    [-p, -z],
    [-a, -z],
    [-a, z],
    [-p, z],
    [-p, q],
    [-x, q],
    [-x, b],
    [x, b],
    [x, q],
    [p, q],
    [p, z],
  ];
};
const grow = (foot, o) => {
    const n = foot.length;
    return foot.map((p, i) => {
      const a = foot[(i + n - 1) % n],
        b = foot[(i + 1) % n],
        n1 = nor(a, p),
        n2 = nor(p, b),
        k = 1 + n1[0] * n2[0] + n1[1] * n2[1],
        s = o / Math.max(k, 0.3);
      return [p[0] + (n1[0] + n2[0]) * s, p[1] + (n1[1] + n2[1]) * s];
    });
  },
  nor = (a, b) => {
    const x = b[0] - a[0],
      z = b[1] - a[1],
      l = Math.hypot(x, z) || 1;
    return [-z / l, x / l];
  };
// run a profile of [out, up] round a footprint. uv is metres along and metres up
export function mould(foot, prof, { cap = true, base = false, uv = 1 } = {}) {
  const f = new Facets(),
    n = foot.length,
    loops = prof.map(([o]) => grow(foot, o));
  let v = 0;
  for (let k = 0; k < prof.length - 1; k++) {
    const A = loops[k],
      B = loops[k + 1],
      y0 = prof[k][1],
      y1 = prof[k + 1][1],
      dv = Math.hypot(prof[k + 1][0] - prof[k][0], y1 - y0) * uv;
    let u = 0;
    for (let i = 0; i < n; i++) {
      const j = (i + 1) % n,
        l = Math.hypot(foot[j][0] - foot[i][0], foot[j][1] - foot[i][1]) * uv;
      f.quad(
        [A[i][0], y0, A[i][1]],
        [A[j][0], y0, A[j][1]],
        [B[j][0], y1, B[j][1]],
        [B[i][0], y1, B[i][1]],
        [u, v],
        [u + l, v],
        [u + l, v + dv],
        [u, v + dv],
      );
      u += l;
    }
    v += dv;
  }
  const lid = (L, y, up) => {
    const t = T.ShapeUtils.triangulateShape(
      L.map((p) => new T.Vector2(p[0], p[1])),
      [],
    );
    for (const [a, b, c] of t) {
      const q = [a, b, c].map((i) => [L[i][0], y, L[i][1]]);
      const cr = (q[1][2] - q[0][2]) * (q[2][0] - q[0][0]) - (q[1][0] - q[0][0]) * (q[2][2] - q[0][2]);
      cr > 0 === up ? f.tri(q[0], q[1], q[2]) : f.tri(q[0], q[2], q[1]);
    }
  };
  if (cap) lid(loops.at(-1), prof.at(-1)[1], true);
  if (base) lid(loops[0], prof[0][1], false);
  return f.done();
}
export const block = (foot, y0, y1, batter = 0, o) =>
  mould(
    foot,
    [
      [0, y0],
      [-batter, y1],
    ],
    o,
  );
// common sections: a cornice that steps out h high and o out
export const cornice = (h, o) => [
  [0, 0],
  [o * 0.2, 0],
  [o * 0.2, h * 0.16],
  [o * 0.45, h * 0.34],
  [o * 0.5, h * 0.5],
  [o * 0.85, h * 0.62],
  [o, h * 0.7],
  [o, h],
  [0, h],
];
export const plinth = (h, o) => [
  [o, 0],
  [o, h * 0.5],
  [o * 0.7, h * 0.62],
  [o * 0.75, h * 0.74],
  [o * 0.2, h * 0.9],
  [o * 0.2, h],
  [0, h],
];

/* openings: points from the left foot, over the top, to the right foot, round 0,0 at the middle of the sill */
export function arch(kind, w, h, { n = 22, foils = 7, round = 7 } = {}) {
  const r = w / 2,
    P = [];
  const L = (x, y) => P.push([x, y]);
  const arc = (cx, cy, R, a, b, m = n) => {
    for (let i = 0; i <= m; i++) {
      const t = ((a + ((b - a) * i) / m) * Math.PI) / 180;
      L(cx + R * Math.cos(t), cy + R * Math.sin(t));
    }
  };
  if (kind === 'flat') {
    L(-r, 0);
    L(-r, h);
    L(r, h);
    L(r, 0);
  } else if (kind === 'round') {
    L(-r, 0);
    arc(0, h - r, r, 180, 0);
    L(r, 0);
  } else if (kind === 'point') {
    const R = w * 1.02,
      s = h - Math.sqrt(Math.max(0.01, R * R - (R - r) * (R - r))),
      a = (Math.acos((R - r) / R) * 180) / Math.PI;
    L(-r, 0);
    arc(R - r, s, R, 180, 180 - a, n / 2);
    arc(r - R, s, R, a, 0, n / 2);
    L(r, 0);
  } else if (kind === 'horse') {
    const R = r * 1.14,
      cy = h - R * 1.08,
      a = Math.PI + Math.acos(r / R);
    L(-r, 0);
    for (let i = 0; i <= n; i++) {
      const t = mix(a, Math.PI - a, i / n),
        k = Math.pow(Math.max(0, Math.sin(t)), 6);
      L(R * Math.cos(t), cy + R * Math.sin(t) * (1 + 0.08 * k));
    }
    L(r, 0);
  } else if (kind === 'foil') {
    const R = r * 0.9,
      cy = h - r * 1.02,
      m = foils;
    L(-r, 0);
    for (let k = 0; k < m; k++) {
      const a0 = 180 - (k * 180) / m,
        a1 = 180 - ((k + 1) * 180) / m,
        am = (((a0 + a1) / 2) * Math.PI) / 180,
        q = R * Math.sin(Math.PI / 2 / m) * 1.12,
        cx = R * Math.cos(am),
        y = cy + R * Math.sin(am) * 1.04;
      for (let i = 0; i <= round; i++) {
        const t = am + (1 - (i / round) * 2) * 1.75;
        L(cx + q * Math.cos(t), y + q * Math.sin(t));
      }
    }
    L(r, 0);
    P[1] = [-r, Math.max(P[1][1], 0.2)];
  } else if (kind === 'step') {
    const m = 5,
      s = h * 0.42;
    L(-r, 0);
    for (let i = 0; i < m; i++) {
      const x = r * (1 - i / m),
        y = s + (((h - s) * i) / (m - 1)) * 0.999;
      L(-x, y);
      L(-r * (1 - (i + 1) / m) - (i === m - 1 ? r * 0.16 : 0), y);
    }
    for (let i = m - 1; i >= 0; i--) {
      const x = r * (1 - i / m),
        y = s + (((h - s) * i) / (m - 1)) * 0.999;
      L(r * (1 - (i + 1) / m) + (i === m - 1 ? r * 0.16 : 0), y);
      L(x, y);
    }
    L(r, 0);
  } else if (kind === 'ogee') {
    const s = h * 0.55;
    L(-r, 0);
    for (let i = 0; i <= n; i++) {
      const t = i / n,
        x = -r * (1 - t) * (1 + 0.22 * Math.sin(t * Math.PI)),
        y =
          s +
          (h - s) *
            (t < 0.62
              ? 0.62 * Math.sin(((t / 0.62) * Math.PI) / 2)
              : 0.62 + 0.38 * Math.pow((t - 0.62) / 0.38, 2.1));
      L(x, y);
    }
    for (let i = n - 1; i >= 0; i--) {
      const t = i / n,
        x = r * (1 - t) * (1 + 0.22 * Math.sin(t * Math.PI)),
        y =
          s +
          (h - s) *
            (t < 0.62
              ? 0.62 * Math.sin(((t / 0.62) * Math.PI) / 2)
              : 0.62 + 0.38 * Math.pow((t - 0.62) / 0.38, 2.1));
      L(x, y);
    }
    L(r, 0);
  }
  const out = [P[0]];
  for (const p of P) {
    const q = out.at(-1);
    if (Math.hypot(p[0] - q[0], p[1] - q[1]) > 1e-3) out.push(p);
  }
  return out;
}
const v2 = (p) => p.map((q) => new T.Vector2(q[0], q[1])),
  shift = (p, x, y) => p.map((q) => [q[0] + x, q[1] + y]);
// bare: without its back, and for a wall without its four outer sides, where nobody can see them
const slab = (shapes, d, bevel = 0, bare = false) => {
  const g = new T.ExtrudeGeometry(shapes, {
    depth: d - bevel * 2,
    bevelEnabled: bevel > 0,
    bevelThickness: bevel,
    bevelSize: bevel,
    bevelOffset: -bevel,
    bevelSegments: 1,
    curveSegments: 1,
  });
  g.translate(0, 0, bevel - d);
  g.deleteAttribute('uv');
  if (bare) {
    g.computeBoundingBox();
    const { min, max } = g.boundingBox,
      p = g.attributes.position.array,
      n = g.attributes.normal.array,
      P = [],
      N = [],
      all = (i, k, v, by = 1e-4) => [i + k, i + k + 3, i + k + 6].every((j) => Math.abs(p[j] - v) < by);
    for (let i = 0; i < p.length; i += 9) {
      if (all(i, 2, min.z, bevel + 1e-4)) continue;
      if (bare === 'sides' && [min, max].some((m) => all(i, 0, m.x) || all(i, 1, m.y))) continue;
      P.push(...p.slice(i, i + 9));
      N.push(...n.slice(i, i + 9));
    }
    return geo(P, N);
  }
  g.setAttribute('uv', new T.BufferAttribute(new Float32Array(g.attributes.position.count * 2), 2));
  return g;
};
// a wall standing on 0, its face at z = 0, going back d, with holes in it: { x, y, p } p from arch(), or loops: [[x, y], ...]
export function wall(w, h, d, holes = [], { bevel = 0, top = null, bare = false } = {}) {
  const s = new T.Shape(
    v2(
      top
        ? [[-w / 2, 0], [w / 2, 0], ...top]
        : [
            [-w / 2, 0],
            [w / 2, 0],
            [w / 2, h],
            [-w / 2, h],
          ],
    ),
  );
  for (const o of holes)
    s.holes.push(new T.Path(v2(o.p ? shift(o.p, o.x || 0, Math.max(0.012, o.y || 0)) : o)));
  return slab(s, d, bevel, bare);
}
export const plate = (loop, d, holes = [], bevel = 0, bare = false) => {
  const s = new T.Shape(v2(loop));
  for (const h of holes) s.holes.push(new T.Path(v2(h)));
  return slab(s, d, bevel, bare);
};
// what fills an opening: one flat face, looking forward
export const pane = (p) => new T.ShapeGeometry(new T.Shape(v2(p))).toNonIndexed();
// move the points of an open or closed line sideways
export function aside(p, o, closed = false) {
  const n = p.length;
  return p.map((q, i) => {
    const a = closed ? p[(i + n - 1) % n] : p[Math.max(0, i - 1)],
      b = closed ? p[(i + 1) % n] : p[Math.min(n - 1, i + 1)],
      u = nn(a, q),
      v = nn(q, b),
      A = u || v,
      B = v || u,
      k = Math.max(0.35, 1 + A[0] * B[0] + A[1] * B[1]);
    return [q[0] + ((A[0] + B[0]) * o) / k, q[1] + ((A[1] + B[1]) * o) / k];
  });
}
const nn = (a, b) => {
  const x = b[0] - a[0],
    y = b[1] - a[1],
    l = Math.hypot(x, y);
  return l < 1e-6 ? null : [-y / l, x / l];
};
// a strip between two lines that run side by side, inner and outer, from z0 to z1: its face, the side towards the inner line, and if wanted the outer side and the back
function band(p, o, z0, z1, { bevel = 0, outside = true, back = false } = {}) {
  const f = new Facets(),
    z = z1 - bevel,
    q = bevel ? aside(p, bevel) : p,
    e = bevel ? aside(o, -bevel) : o;
  if (bevel) {
    q[0][1] = p[0][1];
    q[q.length - 1][1] = p.at(-1)[1];
    e[0][1] = o[0][1];
    e[e.length - 1][1] = o.at(-1)[1];
  }
  for (let i = 0; i < p.length - 1; i++) {
    const j = i + 1,
      v = (l, k, h) => [l[k][0], l[k][1], h];
    f.quad(v(q, i, z1), v(q, j, z1), v(e, j, z1), v(e, i, z1));
    f.quad(v(p, i, z0), v(p, j, z0), v(p, j, z), v(p, i, z));
    if (outside) f.quad(v(o, i, z0), v(o, i, z), v(o, j, z), v(o, j, z0));
    if (back) f.quad(v(p, i, z0), v(o, i, z0), v(o, j, z0), v(p, j, z0));
    if (!bevel) continue;
    f.quad(v(p, i, z), v(p, j, z), v(q, j, z1), v(q, i, z1));
    if (outside) f.quad(v(e, i, z1), v(e, j, z1), v(o, j, z), v(o, i, z));
  }
  return f.done();
}
// the raised ring round an opening, w wide and standing d proud. Its back is against the wall
export const ringOf = (p, w, d, x = 0, y = 0, bevel = 0) => {
  const o = aside(p, w);
  o[0][1] = p[0][1];
  o[o.length - 1][1] = p.at(-1)[1];
  return band(p, o, 0, d, { bevel }).translate(x, y, 0);
};

/* pointed window tracery, w by h, bars t thick and d deep */
export function tracery(w, h, { t = 0.12, d = 0.2, lights = 2, back = false, plain = false } = {}) {
  const n = plain ? 6 : 14,
    o = arch('point', w, h, { n }),
    out = [],
    line = (p, by) => {
      const i = aside(p, -by);
      i[0][1] = i.at(-1)[1] = 0;
      return i;
    };
  out.push(band(line(o, t * 1.3), o, -d, 0, { outside: false, back }));
  const lw = w / lights,
    lh = h * 0.6;
  for (let i = 0; i < lights; i++) {
    const p = arch('point', lw - t, lh, { n });
    out.push(
      band(line(p, t * 0.7), p, -d * 0.9, -d * 0.1, { back, outside: !plain }).translate(
        -w / 2 + lw * (i + 0.5),
        0,
        0,
      ),
    );
  }
  const r = w * 0.19,
    cy = h * 0.7,
    m = plain ? 0 : 6;
  for (const [R, k, sides, round] of [
    [r, t * 0.55, 4, 18],
    [r * 0.42, t * 0.4, 4, 10],
  ].slice(0, plain ? 1 : 2)) {
    const g = plain ? new T.TorusGeometry(R, k, 3, 8) : new T.TorusGeometry(R, k, sides, round);
    g.translate(0, cy, -d * 0.5);
    out.push(g);
  }
  for (let k = 0; k < m; k++) {
    const a = (k / m) * TAU;
    const g = faces(r * 0.56, t * 0.6, d * 0.5, back ? 'tbfk' : 'tbf');
    g.rotateZ(a);
    g.translate(Math.cos(a) * r * 0.7, cy + Math.sin(a) * r * 0.7, -d * 0.5);
    out.push(g);
  }
  return out;
}

/* columns, h tall and r round, standing on 0 */

export function shaft(rings, sect, { n = 40, twist = 0 } = {}) {
  const P = [],
    U = [],
    I = [];
  rings.forEach(([r, y], j) => {
    for (let i = 0; i <= n; i++) {
      const a = (i / n) * TAU,
        t = y * twist,
        k = r * sect(a, j / (rings.length - 1), y);
      P.push(Math.cos(a + t) * k, y, Math.sin(a + t) * k);
      U.push(i / n, y);
    }
  });
  for (let j = 0; j < rings.length - 1; j++)
    for (let i = 0; i < n; i++) {
      const a = j * (n + 1) + i,
        b = a + n + 1;
      I.push(a, b, a + 1, a + 1, b, b + 1);
    }
  return T.toCreasedNormals(geo(P, null, I, U), 0.6);
}
// how wide the foot, the neck and the head of a column are, and how tall its head is, in its own radius
const ENDS = {
  lotus: [1.0, 0.86, 2.0, 3.4],
  doric: [1.04, 0.86, 1.4, 1.6],
  twist: [0.95, 0.95, 1.6, 1.9],
  stack: [1.0, 0.95, 1.4, 1.2],
};
const outline = (kind, h, r) => {
  const [foot, neck, head, cap] = ENDS[kind];
  return [
    mould(
      ngon(8, r, Math.PI / 8),
      [
        [r * (foot - 1), 0],
        [r * (neck - 1), h - r * cap],
        [r * (head - 1), h - r * 0.5],
      ],
      { cap: false },
    ),
    at(box(r * 3.1, r * 0.5, r * 3.1), 0, h - r * 0.25, 0),
  ];
};
// fine: how many sides, against the usual number. 0 gives the outline alone, for far away
export function column(kind, h, r, fine = 1) {
  if (!fine) return outline(kind, h, r);
  const n = Math.round(36 * fine),
    foot = mould(rect(r * 3, r * 3), [
      [0, 0],
      [0, r * 0.5],
      [-r * 0.12, r * 0.6],
    ]),
    top = (y) => at(box(r * 3.1, r * 0.5, r * 3.1), 0, y - r * 0.25, 0);
  if (kind === 'lotus') {
    const c = h - r * 0.5,
      k = [0, 1 / 12, 1].map((t) => [r * (t ? mix(1.08, 0.86, t) : 0.92), mix(r * 0.6, c - r * 3.4, t)]);
    return [
      foot,
      shaft(
        [
          ...k,
          [r * 1.0, c - r * 3.3],
          [r * 0.9, c - r * 3.0],
          [r * 1.0, c - r * 2.6],
          [r * 1.5, c - r * 1.2],
          [r * 1.9, c - r * 0.25],
          [r * 1.7, c],
        ],
        (a, t) => 1 + 0.12 * (Math.abs(Math.cos(a * 4)) - 0.5),
        { n },
      ),
      top(h),
    ];
  }
  if (kind === 'doric')
    return [
      foot,
      shaft(
        [
          [r * 1.06, r * 0.6],
          [r * 1.04, h * 0.3],
          [r * 0.98, h * 0.6],
          [r * 0.86, h - r * 1.7],
          [r * 0.86, h - r * 1.6],
          [r * 0.96, h - r * 1.5],
          [r * 1.42, h - r * 0.6],
          [r * 1.42, h - r * 0.5],
        ],
        (a, t, y) => (y < h - r * 1.65 ? 1 - 0.07 * Math.pow(Math.abs(Math.sin(a * 9)), 0.7) : 1),
        { n: Math.round(72 * fine) },
      ),
      top(h),
    ];
  if (kind === 'twist') {
    const m = 26,
      c = h - r * 1.9;
    return [
      foot,
      shaft(
        Array.from({ length: m }, (_, i) => [r * 0.95, mix(r * 0.7, c, i / (m - 1))]),
        (a) => 1 + 0.16 * Math.cos(a * 4),
        { n, twist: (1.5 / r) * 0.5 },
      ),
      turn(
        [
          [r * 1.1, c - 0.02],
          [r * 1.25, c + r * 0.2],
          [r * 1.0, c + r * 0.4],
          [r * 1.3, c + r * 0.9],
          [r * 1.65, c + r * 1.4],
        ],
        20,
      ),
      top(h),
    ];
  }
  if (kind === 'stack') {
    const oct = ngon(8, r * 1.02, Math.PI / 8),
      six = ngon(16, r * 0.95),
      sq = rect(r * 2, r * 2);
    return [
      foot,
      mould(sq, [
        [0, r * 0.5],
        [0, h * 0.22],
        [r * 0.08, h * 0.23],
        [r * 0.08, h * 0.25],
        [-r * 0.1, h * 0.26],
      ]),
      mould(oct, [
        [0, h * 0.25],
        [0, h * 0.48],
        [r * 0.12, h * 0.49],
        [r * 0.12, h * 0.515],
        [0, h * 0.53],
      ]),
      mould(six, [
        [0, h * 0.52],
        [0, h * 0.7],
        [r * 0.14, h * 0.715],
        [r * 0.14, h * 0.74],
        [0, h * 0.755],
      ]),
      turn(
        [
          [r * 0.85, h * 0.75],
          [r * 1.25, h * 0.8],
          [r * 1.35, h * 0.83],
          [r * 1.0, h * 0.865],
          [r * 0.9, h * 0.88],
        ],
        24,
      ),
      mould(sq, [
        [-r * 0.1, h * 0.87],
        [r * 0.3, h * 0.93],
        [r * 0.5, h * 0.95],
        [r * 0.5, h],
      ]),
    ];
  }
  return [
    foot,
    turn(
      [
        [r, r * 0.6],
        [r * 0.94, h * 0.5],
        [r * 0.86, h - r],
      ],
      24,
    ),
    top(h),
  ];
}

/* a hipped roof that turns up at the corners. w by d is the wall it covers, over is how far it reaches past it */
export function eave(
  w,
  d,
  { over = 1.6, rise = 2, topw = 0.3, curl = 0.9, sag = 1.7, thick = 0.16, nu = 14, nv = 7 } = {},
) {
  const roof = [],
    under = [],
    X = w / 2 + over,
    Z = d / 2 + over,
    tw = (w / 2) * topw,
    td = (d / 2) * topw,
    P = (s, u, v, lift = 0) => {
      const hx = mix(X, tw, v),
        hz = mix(Z, td, v),
        c = curl * Math.pow(Math.abs(u), 5) * (1 - v) * (1 - v),
        y = rise * Math.pow(v, sag) + c + lift,
        k = 1 + 0.045 * Math.pow(Math.abs(u), 6) * (1 - v);
      return s === 0
        ? [u * hx * k, y, hz * k]
        : s === 1
          ? [hx * k, y, -u * hz * k]
          : s === 2
            ? [-u * hx * k, y, -hz * k]
            : [-hx * k, y, u * hz * k];
    };
  for (let s = 0; s < 4; s++) {
    const L = s % 2 ? Z : X,
      sl = Math.hypot(rise, s % 2 ? X - tw : Z - td);
    const a = sheet(nu, nv, (i, j) => P(s, i * 2 - 1, j)),
      q = a.attributes.uv;
    for (let i = 0; i < q.count; i++) q.setXY(i, q.getX(i) * L * 2, -q.getY(i) * sl);
    roof.push(a);
    const b = sheet(nu, 1, (i, j) => P(s, 1 - i * 2, j * 0.5, -thick - 0.1 * j));
    under.push(b);
    const e = sheet(nu, 1, (i, j) => P(s, i * 2 - 1, 0, -thick * (1 - j)));
    under.push(e);
  }
  const hips = [0, 1, 2, 3].map((s) => {
    const pts = Array.from({ length: 7 }, (_, i) => V(...P(s, 1, 1 - i / 6, 0.1))),
      e = pts[6],
      d0 = e.clone().sub(pts[5]).setY(0).normalize();
    pts.push(
      e
        .clone()
        .addScaledVector(d0, 0.5)
        .add(V(0, 0.42, 0)),
    );
    return pipe(pts, (t) => 0.14 * (1 - 0.45 * Math.max(0, t - 0.7)), 5, 9);
  });
  return { roof, under, hips };
}
// a whole roof in its place, with a roll of metal along every hip. From far away it is laid out in bigger pieces and the rolls are left out
export function roof(b, w, d, o, { m = 'roof', fine = true } = {}) {
  const lay = (q, e) => {
    q.put(m, e.roof);
    q.put('wood', e.under);
    return q;
  };
  if (!fine) {
    lay(b.near, eave(w, d, { nu: 6, nv: 3, ...o }));
    return lay(b.far, eave(w, d, { ...o, nu: 4, nv: 2 }));
  }
  const e = eave(w, d, { nu: 12, nv: 6, ...o });
  lay(b.near, e).put('verd', e.hips);
  return lay(b.far, eave(w, d, { ...o, nu: 12, nv: 3 }));
}
// brackets under an eave: stepping blocks, all round
export function brackets(w, d, h, { gap = 1.1, out = 1 } = {}) {
  const L = [],
    one = (x, z, a) => {
      for (let i = 0; i < 3; i++) {
        const k = (i + 1) / 3;
        L.push(
          at(
            faces(0.18 + 0.3 * k, (h / 3) * 0.72, 0.2 + out * k, 'rlbf'),
            x + Math.sin(a) * out * k * 0.5,
            (h * (i + 0.5)) / 3,
            z + Math.cos(a) * out * k * 0.5,
            0,
            a,
          ),
        );
      }
    };
  for (let x = -w / 2 + gap / 2; x < w / 2; x += gap) {
    one(x, d / 2, 0);
    one(x, -d / 2, Math.PI);
  }
  for (let z = -d / 2 + gap / 2; z < d / 2; z += gap) {
    one(w / 2, z, Math.PI / 2);
    one(-w / 2, z, -Math.PI / 2);
  }
  return L;
}

export const onion = (r, h, n = 28, m = 16) =>
  turn(
    Array.from({ length: m + 1 }, (_, i) => {
      const t = i / m;
      return [
        r *
          (t < 0.55
            ? 0.86 + 0.22 * Math.sin((t / 0.55) * Math.PI * 0.8)
            : Math.pow(Math.cos((((t - 0.55) / 0.45) * Math.PI) / 2), 1.35) * 0.99 + 0.02),
        h * (t < 0.55 ? t * 0.92 : 0.506 + ((t - 0.55) / 0.45) * 0.494),
      ];
    }).concat([[0, h]]),
    n,
  );
export function gored(r, h, n = 16, k = 0.07, sharp = 1, m = 14) {
  const R = Array.from({ length: m + 1 }, (_, i) => {
    const t = ((i / m) * Math.PI) / 2;
    return [Math.max(0.001, r * Math.pow(Math.cos(t), sharp)), h * Math.sin(t)];
  });
  return shaft(R, (a) => 1 + k * Math.abs(Math.cos((a * n) / 2)) - k * 0.5, { n: n * (m > 8 ? 4 : 2) });
}
export const spire = (r, h, n = 8, bare = 0) => {
  if (bare)
    return [
      mould(
        ngon(4, r, Math.PI / 4),
        [
          [0, 0],
          [-r * 0.97, h],
        ],
        { cap: false },
      ),
    ];
  const out = [
      mould(
        ngon(n, r, Math.PI / n),
        [
          [0, 0],
          [-r * 0.97, h],
        ],
        { cap: false },
      ),
    ],
    m = Math.max(3, Math.round(h / 1.1));
  for (let i = 1; i < m; i++)
    for (let k = 0; k < n; k += 2) {
      const t = i / m,
        a = (k / n) * TAU + Math.PI / n,
        q = r * (1 - t) * 1.02,
        s = 0.1 + 0.18 * r * (1 - t);
      out.push(at(box(s, s * 1.1, s), Math.cos(a) * q, h * t, Math.sin(a) * q, 0.5, a, 0.6));
    }
  out.push(at(ball(r * 0.13, 6, 4), 0, h * 1.0, 0));
  return out;
};

/* the corner of a broken wall: loose blocks along a line that isn't level any more */
export function ragged(w, d, h, seed = 1, { bw = 1.5, bh = 0.75, keep = (x) => 1, plain = false } = {}) {
  const r = rng(seed * 311),
    L = [],
    nx = Math.max(1, Math.round(w / bw));
  for (let i = 0; i < nx; i++) {
    const x = (i + 0.5) / nx,
      n = Math.round((h / bh) * clamp(0.5 + fbm(x * 4 + seed, seed * 3.1, 0, 3) * 1.5) * keep(x));
    for (let j = 0; j < n; j++) {
      if (j === n - 1 && r() < 0.3) continue;
      const s = j > n - 3 ? 1 : 0.2,
        size = [(w / nx) * 0.985, bh * 0.985, d * (0.92 + r() * 0.08)];
      L.push(
        at(
          plain ? faces(...size, 'rlfk') : chip(...size, 0.05),
          (x - 0.5) * w +
            (r() - 0.5) * 0.08 * s +
            (j % 2 ? (w / nx) * 0.25 : 0) * (i > 0 && i < nx - 1 ? 1 : 0),
          (j + 0.5) * bh,
          (r() - 0.5) * 0.1 * s,
          0,
          (r() - 0.5) * 0.08 * s,
          0,
        ),
      );
    }
  }
  return L;
}
export function rubble(n, spread, size, seed = 2, mid = [0, 0]) {
  const r = rng(seed * 77),
    L = [];
  for (let i = 0; i < n; i++) {
    const a = r() * TAU,
      d = Math.pow(r(), 0.7),
      s = mix(size[0], size[1], r() * r());
    L.push(
      at(
        box(s * (1 + r()), s * (0.5 + r() * 0.5), s * (0.7 + r() * 0.6), s * 0.09, 1),
        mid[0] + Math.cos(a) * d * spread[0],
        s * 0.18,
        mid[1] + Math.sin(a) * d * spread[1],
        (r() - 0.5) * 0.9,
        r() * TAU,
        (r() - 0.5) * 0.9,
      ),
    );
  }
  return L;
}

/* stairs climbing away from you: n steps, each up by h and back by d */
export const stairs = (w, n, h, d) =>
  Array.from({ length: n }, (_, i) =>
    at(faces(w, h * (i + 1), d * 1.02, 'rltfk'), 0, (h * (i + 1)) / 2, -(i + 0.5) * d),
  );
