/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// How an insect is grown from its measurements: body, jaws, legs and wings.
import * as T from './kit/three.min.js';
import { clamp, mix, smooth, rng, noise, nets, TAU } from './shape.js';
import { C, m, SPECIES } from './species.js';

/* ---------- building a body ---------- */
const PART = {
  meso: 0,
  head: 1,
  jawL: 2,
  jawR: 3,
  scapeL: 4,
  scapeR: 5,
  funL: 6,
  funR: 7,
  waist: 8,
  gaster: 9,
};
class Builder {
  p = [];
  n = [];
  c = [];
  k = [];
  i = [];
  vert(p, n, col, part, mat, ao = 1) {
    this.p.push(p[0], p[1], p[2]);
    this.n.push(n[0], n[1], n[2]);
    this.c.push(col[0], col[1], col[2], col[3]);
    this.k.push(part, mat, ao);
    return this.p.length / 3 - 1;
  }
  solid(f, min, max, cell, part, col, mat = 0) {
    const r = nets(f, min, max, cell, { grad: Math.min(cell * 0.5, 0.006) }),
      b = this.p.length / 3;
    for (let i = 0; i < r.pos.length; i += 3) {
      const x = r.pos[i],
        y = r.pos[i + 1],
        z = r.pos[i + 2],
        nx = r.nor[i],
        ny = r.nor[i + 1],
        nz = r.nor[i + 2],
        e = 0.035,
        ao = clamp(0.25 + (0.75 * f(x + nx * e, y + ny * e, z + nz * e)) / e);
      this.vert([x, y, z], [nx, ny, nz], col(x, y, z), part, mat, ao);
    }
    for (const i of r.idx) this.i.push(b + i);
    return r;
  }
  // what is left of a body part that is only a few pixels long: a plain ball in its average colour,
  // which casts the same shadow as the part does from above, from the side and from the front
  ball({ pos, idx }, part, col) {
    const area = [0, 0, 0],
      mid = [0, 0, 0],
      tint = [0, 0, 0, 0],
      at = (i) => [pos[i * 3], pos[i * 3 + 1], pos[i * 3 + 2]];
    let all = 0;
    for (let i = 0; i < idx.length; i += 3) {
      const [a, b, c] = [at(idx[i]), at(idx[i + 1]), at(idx[i + 2])],
        n = cross(
          b.map((v, k) => v - a[k]),
          c.map((v, k) => v - a[k]),
        ),
        w = Math.hypot(...n);
      all += w;
      col(...a).forEach((v, k) => (tint[k] += v * w));
      for (let k = 0; k < 3; k++) {
        area[k] += m(n[k]) / 4;
        mid[k] += ((a[k] + b[k] + c[k]) / 3) * w;
      }
    }
    const r = [0, 1, 2].map((k) =>
        Math.sqrt((area[(k + 1) % 3] * area[(k + 2) % 3]) / (area[k] * Math.PI * 0.68)),
      ), // so few sides cover less than a round ball would
      g = new T.SphereGeometry(1, 6, 3),
      P = g.attributes.position,
      first = this.p.length / 3;
    for (let i = 0; i < P.count; i++) {
      const n = [P.getX(i), P.getY(i), P.getZ(i)],
        p = n.map((v, k) => mid[k] / all + r[k] * v);
      this.vert(
        p,
        norm(n.map((v, k) => v / r[k])),
        tint.map((v) => v / all),
        part,
        0,
        0.8,
      );
    }
    for (const i of g.index.array) this.i.push(first + i);
  }
  // a tube along one leg segment, stored as (across, across, along) so the vertex shader can aim it
  tube(part, shape, sides, rings, col, cap = 0.05) {
    const b = this.p.length / 3,
      round = (t) => (rings < 5 ? 1 : Math.sqrt(1 - Math.pow(1 - clamp(Math.min(t, 1 - t) / cap), 2))),
      radius = (t) => shape(t) * round(t);
    if (this.speck) {
      // a bare stick, as thick and as bright as the whole joint is on average (its ends are thin and dark)
      const mean = (f) => (f(0) + 2 * f(0.5) + f(1)) / 4,
        thick = 1.09 * mean(shape), // three sides cover a little less than four
        tint = [0, 1, 2, 3].map((i) => mean((t) => col(t)[i]));
      shape = () => thick;
      col = () => tint;
    }
    for (let r = 0; r <= rings; r++) {
      const u = r / rings,
        t = rings < 5 ? u : mix(u, 0.5 - 0.5 * Math.cos(u * Math.PI), 0.85),
        R = Math.max(1e-5, radius(t)),
        d = (radius(Math.min(1, t + 0.01)) - radius(Math.max(0, t - 0.01))) / 0.02;
      for (let s = 0; s < sides; s++) {
        const a = (s / sides) * TAU,
          x = Math.cos(a),
          y = Math.sin(a),
          nz = clamp(-d * 5, -0.9, 0.9),
          q = Math.sqrt(1 - nz * nz);
        this.vert([x * R, y * R, t], [x * q, y * q, nz], col(t), part, 0, 0.9);
      }
    }
    for (let r = 0; r < rings; r++)
      for (let s = 0; s < sides; s++) {
        const a = b + r * sides + s,
          c = b + r * sides + ((s + 1) % sides);
        this.i.push(a, c, a + sides, c, c + sides, a + sides);
      }
  }
  hairs(count, len, col, R, surf, part, first) {
    // little curved bristles rooted on a surface already built
    const N = surf.pos.length / 3;
    for (let h = 0; h < count; h++) {
      const v = ((R() * N) | 0) * 3,
        k = R(),
        x = surf.pos[v],
        y = surf.pos[v + 1],
        z = surf.pos[v + 2];
      let nx = surf.nor[v],
        ny = surf.nor[v + 1],
        nz = surf.nor[v + 2] - 0.45 + (R() - 0.5) * 0.5;
      nx += (R() - 0.5) * 0.5;
      ny += (R() - 0.5) * 0.3;
      const l = Math.hypot(nx, ny, nz) || 1;
      this.bristle(
        [x, y, z],
        [nx / l, ny / l, nz / l],
        len * (0.3 + 1.1 * k * k),
        col,
        part,
        0.0006 + 0.0007 * k,
      );
    }
  }
  bristle(o, d, len, col, part, w = 0.001, bends = this.bends) {
    const up = m(d[1]) < 0.9 ? [0, 1, 0] : [1, 0, 0],
      a = norm(cross(up, d)),
      b = cross(d, a),
      B = this.p.length / 3,
      g = [0, -0.35, -0.5];
    for (let r = 0; r <= bends; r++)
      for (let s = 0; s < 3; s++) {
        const q = (s / 3) * TAU,
          cx = Math.cos(q),
          cy = Math.sin(q),
          t = r * 0.5,
          W = w * (1 - t * 0.55),
          n = [a[0] * cx + b[0] * cy, a[1] * cx + b[1] * cy, a[2] * cx + b[2] * cy];
        this.vert(
          [0, 1, 2].map((i) => o[i] + d[i] * len * t + g[i] * len * t * t * 0.75 + n[i] * W),
          n,
          [...col, 0.9],
          part,
          2,
        );
      }
    const tip = this.vert(
      [0, 1, 2].map((i) => o[i] + d[i] * len + g[i] * len * 0.75),
      d,
      [...col, 0.9],
      part,
      2,
    );
    for (let s = 0; s < 3; s++) {
      const u = (s + 1) % 3;
      if (bends) this.i.push(B + s, B + u, B + 3 + s, B + u, B + 3 + u, B + 3 + s);
      this.i.push(B + bends * 3 + s, B + bends * 3 + u, tip);
    }
  }
  geometry() {
    const g = new T.InstancedBufferGeometry();
    g.setAttribute('position', new T.Float32BufferAttribute(this.p, 3));
    g.setAttribute('normal', new T.Float32BufferAttribute(this.n, 3));
    g.setAttribute('aCol', new T.Float32BufferAttribute(this.c, 4));
    g.setAttribute('aKind', new T.Float32BufferAttribute(this.k, 3));
    g.setIndex(
      this.p.length / 3 > 65535
        ? new T.BufferAttribute(new Uint32Array(this.i), 1)
        : new T.BufferAttribute(new Uint16Array(this.i), 1),
    );
    return g;
  }
}
const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]],
  norm = (a) => {
    const l = Math.hypot(...a) || 1;
    return a.map((v) => v / l);
  };
const BOX = {
  meso: [
    [-0.38, 0.03, -0.45],
    [0.38, 0.46, 0.3],
  ],
  waist: [
    [-0.26, 0.03, -0.26],
    [0.26, 0.34, 0.38],
  ],
  gaster: [
    [-0.2, 0.02, -0.64],
    [0.2, 0.38, -0.1],
  ],
  head: [
    [-0.24, 0.04, 0.12],
    [0.24, 0.36, 0.48],
  ],
};
const bounds = (f, [lo, hi]) => {
  // shrink the box to the part, so the grid is spent on the animal
  const n = 20,
    a = [9, 9, 9],
    b = [-9, -9, -9],
    s = [0, 1, 2].map((i) => (hi[i] - lo[i]) / n);
  for (let i = 0; i <= n; i++)
    for (let j = 0; j <= n; j++)
      for (let k = 0; k <= n; k++) {
        const p = [lo[0] + i * s[0], lo[1] + j * s[1], lo[2] + k * s[2]];
        if (f(...p) < Math.max(...s) * 0.9)
          for (let q = 0; q < 3; q++) {
            a[q] = Math.min(a[q], p[q] - s[q]);
            b[q] = Math.max(b[q], p[q] + s[q]);
          }
      }
  return [a, b];
};
// how finely an animal is made: filling the picture, close, near, far, and a speck. "bends" is for the hairs
const LEVEL = [
  { cell: 0.0088, legs: [10, 12], ant: [8, 24], eye: [16, 10], hair: 1, bends: 1, tooth: 1 },
  { cell: 0.0145, legs: [7, 8], ant: [6, 12], eye: [11, 7], hair: 0.55, bends: 0, tooth: 1 },
  { cell: 0.031, legs: [5, 4], ant: [4, 6], eye: [7, 5], hair: 0.07, bends: 0, tooth: 0 },
  { cell: 0.034, legs: [4, 2], ant: [3, 3], eye: [5, 3], hair: 0, tooth: 0 },
  { cell: 0.034, legs: [3, 1], ant: [3, 1], hair: 0 },
];
export const LEVELS = LEVEL.length;
export function* growInsect(name, level) {
  // in steps, so that a page can keep moving while animals are being made
  const s = SPECIES[name],
    L = LEVEL[level],
    B = new Builder(),
    R = rng(name.length * 77 + 5),
    hc = C(s.hair.col),
    H = Math.round(s.hair.n * L.hair);
  B.bends = L.bends;
  B.speck = level === LEVELS - 1;
  const part = (f, id, key, share) => {
    if (!f) return;
    const [a, b] = bounds(f, BOX[key]),
      cell =
        level > 2
          ? Math.min(L.cell, Math.max(b[0] - a[0], b[1] - a[1], b[2] - a[2]) / 7)
          : L.cell * (Math.max(b[0] - a[0], b[2] - a[2]) > 0.5 ? 1.5 : 1),
      tint = (x, y, z) => {
        const c = s.col(key, x, y, z),
          v = 1 + 0.22 * noise(x * 26, y * 26, z * 26);
        return [c[0] * v, c[1] * v, c[2] * v, c[3]];
      },
      grid = [f, a.map((v) => v - cell), b.map((v) => v + cell), cell];
    if (B.speck) return B.ball(nets(...grid), id, tint);
    const r = B.solid(...grid, id, tint);
    if (H) B.hairs(Math.round(H * share), s.hair.len, hc, R, r, id);
  };
  part(s.meso, PART.meso, 'meso', 0.3);
  yield;
  part(s.waistF, PART.waist, 'waist', 0.06);
  part(s.gaster, PART.gaster, 'gaster', 0.4);
  yield;
  part(s.head, PART.head, 'head', 0.24);
  yield;
  for (const [ex, ey, ez, er, a = 0.62, b = 1, c = 1.15] of L.eye ? s.eyes : [])
    for (const side of [1, -1]) {
      const g = new T.SphereGeometry(1, L.eye[0], L.eye[1]),
        P = g.attributes.position,
        b0 = B.p.length / 3;
      for (let i = 0; i < P.count; i++) {
        const n = [P.getX(i), P.getY(i), P.getZ(i)];
        B.vert(
          [side * ex + n[0] * er * a, ey + n[1] * er * b, ez + n[2] * er * c],
          n,
          name === 'wasp' ? [0.03, 0.018, 0.01, 0] : [0.008, 0.007, 0.007, 0],
          PART.head,
          1,
        );
      }
      for (const i of g.index.array) B.i.push(b0 + i);
    }
  if (s.jaws && L.eye) for (const side of [1, -1]) jaw(B, s, side, L, (x, y, z) => s.col('jaw', x, y, z));
  const ac = s.col('ant', 0, 0, 0),
    lc = s.col('leg', 0, 0, 0),
    dark = (c) => [c[0] * 0.55, c[1] * 0.5, c[2] * 0.5, c[3] * 0.7];
  for (const side of [0, 1]) {
    const w = s.funR;
    B.tube(
      PART.scapeL + side,
      (t) => w * (0.72 + 0.5 * t * t) * (t > 0.985 ? 0.5 : 1),
      L.ant[0],
      Math.max(Math.min(2, L.ant[1]), L.ant[1] >> 2),
      (t) => (t < 0.06 ? dark(ac) : ac),
    );
    const beads = 10;
    B.tube(
      PART.funL + side,
      (t) =>
        w *
        (0.62 + 0.62 * smooth(0.3, 0.95, t)) *
        (level < 3 ? 0.8 + 0.2 * m(Math.sin(t * beads * Math.PI)) : 1) *
        (t > 0.97 ? 0.55 : 1),
      L.ant[0],
      level ? L.ant[1] : 44,
      () => ac,
    );
    if (!level)
      for (let h = 0; h < 110; h++) {
        const t = R(),
          a = R() * TAU,
          r = w * 0.8;
        B.bristle(
          [Math.cos(a) * r, Math.sin(a) * r, t],
          [Math.cos(a) * 0.75, Math.sin(a) * 0.75, 1.6],
          0.012,
          hc,
          PART.funL + side,
          0.0008,
        );
      }
  }
  const [r1, r2, r3] = s.legR,
    sides = L.legs[0],
    rings = L.legs[1];
  for (let leg = 0; leg < 6; leg++) {
    const id = 20 + leg * 4,
      k = leg > 3 ? 1.12 : 1;
    // the short first joint hides under the body: a speck of an animal does without it
    if (level < 4)
      B.tube(
        id,
        (t) => r1 * 1.15 * (1.05 - 0.35 * t),
        sides,
        Math.min(2, rings),
        () => lc,
      );
    B.tube(
      id + 1,
      (t) =>
        k *
        r1 *
        (0.52 + 0.5 * Math.sin(clamp(t * 1.12) * Math.PI * 0.86 + 0.22)) *
        (t < 0.03 || t > 0.985 ? 0.75 : 1),
      sides,
      rings,
      (t) =>
        t > 0.93
          ? dark(lc)
          : t < 0.08
            ? dark(lc)
            : [...s.col('leg', 0, 1, 0)].map((v, i) => (i < 3 ? mix(lc[i], v, 0.5) : lc[3])),
    );
    B.tube(
      id + 2,
      (t) => k * r2 * (0.66 + 0.5 * smooth(0, 0.75, t)) * (t > 0.985 ? 0.7 : 1),
      sides,
      rings,
      (t) => (t < 0.06 ? dark(lc) : lc),
    );
    B.tube(
      id + 3,
      (t) => r3 * (t < 0.42 ? 1.1 : 0.82 + 0.3 * m(Math.sin((t - 0.42) * 13.5))) * (t > 0.97 ? 0.6 : 1),
      Math.max(3, sides - 3),
      [14, 7, 3, 1, 1][level],
      () => lc,
    );
    if (H)
      for (let h = 0; h < [70, 40, 6][level]; h++) {
        const seg = 1 + ((R() * 2.4) | 0),
          t = R() * 0.95,
          a = R() * TAU,
          r = [0, r1 * 0.8, r2 * 0.9, r3][Math.min(3, seg)];
        B.bristle(
          [Math.cos(a) * r, Math.sin(a) * r, t],
          [Math.cos(a) * 0.7, Math.sin(a) * 0.7, 2.4],
          s.hair.len * 0.55,
          hc,
          id + Math.min(3, seg),
          0.0011,
        );
      }
    if (level === 0)
      for (const c of [1, -1])
        B.bristle([c * r3 * 0.4, 0, 0.98], [c * 0.55, -0.35, 2.2], 0.03, [0.1, 0.04, 0.02], id + 3, 0.0034);
  }
  return B.geometry();
}
function jaw(B, s, side, L, col) {
  // a flat curved blade with teeth on the inner edge, drawn as an outline and given thickness
  const { len, w, teeth, trap } = s.jaws,
    [jx, jy, jz] = s.jaw,
    N = L.tooth ? teeth * 6 + 8 : 4,
    id = side > 0 ? PART.jawL : PART.jawR,
    out = [],
    inn = [];
  for (let i = 0; i <= N; i++) {
    const t = i / N;
    if (trap) {
      out.push([w * (0.6 - 0.5 * t), len * t]);
      inn.push([
        -w * (0.5 - 0.1 * t) -
          (t > 0.9 ? (t - 0.9) * len * 1.6 : 0) -
          (L.tooth ? 0.1 * w * m(Math.sin(t * 22)) : 0),
        len * t,
      ]);
    } else {
      const curve = Math.sin(t * Math.PI * 0.5);
      out.push([w * 0.62 * (1 - curve * curve * 1.5), len * t]);
      const tooth = L.tooth ? (1 - ((t * teeth) % 1)) * len * 0.1 * smooth(0.25, 0.4, t) : 0;
      inn.push([-w * (0.25 + 0.75 * smooth(0, 0.4, t)) - tooth - w * 0.1 * t, len * (t * 0.93 + 0.02)]);
    }
  }
  const b = B.p.length / 3,
    th = trap ? w * 0.55 : w * 0.36;
  for (const face of [1, -1])
    for (let i = 0; i <= N; i++) {
      const t = i / N,
        h = th * (1 - t * 0.7);
      for (const [q, e] of [
        [out[i], 0.1],
        [inn[i], 0.12],
        [[(out[i][0] + inn[i][0]) / 2, out[i][1]], 1],
      ])
        B.vert(
          [side * (jx + q[0]), jy + face * h * e, jz + q[1]],
          norm([side * (e === 1 ? 0 : q === out[i] ? 0.7 : -0.7), face, 0]),
          col(0, 0, q[1]),
          id,
          0,
          0.8,
        );
    }
  const row = 3 * (N + 1),
    quad = (a, c, d, e, f) => (f ? B.i.push(a, c, d, a, d, e) : B.i.push(a, d, c, a, e, d));
  for (let i = 0; i < N; i++) {
    const o = b + i * 3;
    for (let f = 0; f < 2; f++) {
      const q = o + f * row,
        flip = (f === 0) === side > 0;
      quad(q, q + 2, q + 5, q + 3, !flip);
      quad(q + 2, q + 1, q + 4, q + 5, !flip);
    }
    quad(o, o + 3, o + row + 3, o + row, side > 0);
    quad(o + 1, o + 4, o + row + 4, o + row + 1, side < 0);
  }
}
export function buildWings(name, level = 0) {
  // four panes with veins; "aKind" says which wing
  const w = SPECIES[name].wing;
  if (!w) return null;
  const P = [],
    N = [],
    U = [],
    K = [],
    I = [];
  for (const [id, len, chord, z] of [
    [0, w.fore, w.fore * 0.3, 0],
    [1, w.fore, w.fore * 0.3, 0],
    [2, w.hind, w.hind * 0.32, -0.06],
    [3, w.hind, w.hind * 0.32, -0.06],
  ]) {
    const [nx, nz] = [
        [22, 7],
        [16, 4],
        [12, 3],
        [8, 2],
        [5, 1],
      ][level],
      b = P.length / 3;
    for (let i = 0; i <= nx; i++)
      for (let k = 0; k <= nz; k++) {
        const t = i / nx,
          v = k / nz,
          lead = chord * 0.18 * Math.sin(t * 2.2),
          width = chord * Math.pow(Math.sin(Math.PI * clamp(0.06 + t * 0.9)), 0.62) * (0.35 + 0.75 * t);
        P.push(t * len, 0.006 * Math.sin(v * 9 + t * 5), z + lead - width * v);
        N.push(0, 1, 0);
        U.push(t, v);
        K.push(id, len, chord);
      }
    for (let i = 0; i < nx; i++)
      for (let k = 0; k < nz; k++) {
        const a = b + i * (nz + 1) + k;
        I.push(a, a + 1, a + nz + 1, a + 1, a + nz + 2, a + nz + 1);
      }
  }
  const g = new T.InstancedBufferGeometry();
  g.setAttribute('position', new T.Float32BufferAttribute(P, 3));
  g.setAttribute('normal', new T.Float32BufferAttribute(N, 3));
  g.setAttribute('uv', new T.Float32BufferAttribute(U, 2));
  g.setAttribute('aKind', new T.Float32BufferAttribute(K, 3));
  g.setIndex(I);
  return g;
}
