/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// A folding engine. The sheet is a list of flat facets; every fold cuts the facets it crosses along one straight line and mirrors the paper beyond it,
// and only the paper that is really joined to the corner being held may move. Nothing is ever stretched, cut or swapped for something else.
const EPS = 1e-6;
export const app = (M, p) => [M[0] * p[0] + M[1] * p[1] + M[2], M[3] * p[0] + M[4] * p[1] + M[5]],
  mul = (A, B) => [
    A[0] * B[0] + A[1] * B[3],
    A[0] * B[1] + A[1] * B[4],
    A[0] * B[2] + A[1] * B[5] + A[2],
    A[3] * B[0] + A[4] * B[3],
    A[3] * B[1] + A[4] * B[4],
    A[3] * B[2] + A[4] * B[5] + A[5],
  ],
  det = (M) => M[0] * M[4] - M[1] * M[3];
const line = (a, b) => {
    const l = Math.hypot(b[0] - a[0], b[1] - a[1]);
    return { p: a, d: [(b[0] - a[0]) / l, (b[1] - a[1]) / l] };
  },
  off = (L, q) => (q[0] - L.p[0]) * -L.d[1] + (q[1] - L.p[1]) * L.d[0];
const mirror = (L) => {
  const [x, y] = L.d,
    a = x * x - y * y,
    b = 2 * x * y,
    [px, py] = L.p;
  return [a, b, px - a * px - b * py, b, -a, py - b * px + a * py];
};
export const inside = (P, q) => {
  let s = 0;
  for (let i = 0; i < P.length; i++) {
    const a = P[i],
      b = P[(i + 1) % P.length],
      c = (b[0] - a[0]) * (q[1] - a[1]) - (b[1] - a[1]) * (q[0] - a[0]);
    if (Math.abs(c) < 1e-9) continue;
    if (s && Math.sign(c) !== s) return false;
    s = Math.sign(c);
  }
  return true;
};
export const shared = (a, b, c, d) => {
  const l = Math.hypot(b[0] - a[0], b[1] - a[1]),
    ux = (b[0] - a[0]) / l,
    uy = (b[1] - a[1]) / l,
    f = (q) => Math.abs((q[0] - a[0]) * uy - (q[1] - a[1]) * ux);
  if (f(c) > EPS * 20 || f(d) > EPS * 20) return 0;
  const s = (c[0] - a[0]) * ux + (c[1] - a[1]) * uy,
    t = (d[0] - a[0]) * ux + (d[1] - a[1]) * uy;
  return Math.min(l, Math.max(s, t)) - Math.max(0, Math.min(s, t));
};
export const overlap = (A, B) => {
  for (const P of [A, B])
    for (let i = 0; i < P.length; i++) {
      const a = P[i],
        b = P[(i + 1) % P.length],
        nx = b[1] - a[1],
        ny = a[0] - b[0],
        l = Math.hypot(nx, ny);
      if (l < 1e-9) continue;
      let a0 = 1e9,
        a1 = -1e9,
        b0 = 1e9,
        b1 = -1e9;
      for (const q of A) {
        const v = (q[0] * nx + q[1] * ny) / l;
        a0 = Math.min(a0, v);
        a1 = Math.max(a1, v);
      }
      for (const q of B) {
        const v = (q[0] * nx + q[1] * ny) / l;
        b0 = Math.min(b0, v);
        b1 = Math.max(b1, v);
      }
      if (a1 < b0 + 1e-4 || b1 < a0 + 1e-4) return false;
    }
  return true;
};

export class Sheet {
  // a square standing on its corner, half a diagonal is 1. up: 1 shows the front, -1 the back. turn: degrees
  constructor(up = 1, turn = 0) {
    const a = (turn * Math.PI) / 180,
      c = Math.cos(a),
      s = Math.sin(a);
    this.f = [
      {
        P: [
          [0, 1],
          [-1, 0],
          [0, -1],
          [1, 0],
        ],
        M: [c * up, -s, 0, s * up, c, 0],
        past: [],
        ops: [],
      },
    ];
    this.steps = [];
    this.flat = []; // how it lies after each of them
  }
  split(g, L) {
    const D = g.P.map((p) => off(L, app(g.M, p)));
    if (Math.min(...D) > -1e-5 || Math.max(...D) < 1e-5) return [g];
    const A = [],
      B = [];
    g.P.forEach((p, i) => {
      const q = g.P[(i + 1) % g.P.length],
        a = D[i],
        b = D[(i + 1) % D.length];
      if (a >= -1e-5) A.push(p);
      if (a <= 1e-5) B.push(p);
      if ((a > 1e-5 && b < -1e-5) || (a < -1e-5 && b > 1e-5)) {
        const t = a / (a - b),
          m = [p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t];
        A.push(m);
        B.push(m);
      }
    });
    const mk = (P) => ({ P, M: g.M, past: g.past.slice(), ops: g.ops.slice() }),
      out = [mk(A), mk(B)];
    this.f.splice(this.f.indexOf(g), 1, ...out);
    return out;
  }
  // everything joined to the paper at "seed" without crossing the line
  reach(seed, L) {
    const side = Math.sign(off(L, app(this.f.find((g) => inside(g.P, seed)).M, seed))),
      got = new Set(),
      todo = [this.f.find((g) => inside(g.P, seed))];
    while (todo.length) {
      let g = todo.pop();
      if (!this.f.includes(g) || got.has(g)) continue;
      const mine = this.split(g, L).find((h) => {
        const c = h.P.reduce((s, p) => s + off(L, app(h.M, p)), 0);
        return Math.sign(c) === side;
      });
      if (!mine || got.has(mine)) continue;
      got.add(mine);
      mine.P.forEach((a, i) => {
        const b = mine.P[(i + 1) % mine.P.length];
        if (Math.abs(off(L, app(mine.M, a))) < 1e-5 && Math.abs(off(L, app(mine.M, b))) < 1e-5) return;
        for (const h of [...this.f])
          if (
            h !== mine &&
            !got.has(h) &&
            h.P.some((c, j) => shared(a, b, c, h.P[(j + 1) % h.P.length]) > 1e-4)
          )
            todo.push(h);
      });
    }
    return this.f.filter((g) => got.has(g));
  }
  // way: 1 towards you, -1 away. how: 'over' a plain fold, 'keep' the same but the layers keep their order, 'in' and 'out' reverse folds. angle: how far, in degrees
  fold(seed, a, b, way = 1, how = 'over', angle = 180, tag = '') {
    const seeds = Array.isArray(seed[0]) ? seed : [seed],
      L = line(a, b),
      go = seeds.map((q) => this.reach(q, L)).flat(),
      s0 = seeds[0];
    return this.turn(
      L,
      Math.sign(off(L, app(go.find((g) => inside(g.P, s0)).M, s0))),
      go,
      way,
      how,
      angle,
      tag,
    );
  }
  // every layer on the side of the line where q is
  beyond(q, a, b, way = 1, how = 'over', angle = 180, tag = '') {
    const L = line(a, b),
      side = Math.sign(off(L, q));
    for (const g of [...this.f]) this.split(g, L);
    return this.turn(
      L,
      side,
      this.f.filter((g) => g.P.reduce((s, p) => s + off(L, app(g.M, p)), 0) * side > 0),
      way,
      how,
      angle,
      tag,
    );
  }
  // the paper under a place on the table: from the top, or from below
  at(q, up = true) {
    const list = up ? [...this.f].reverse() : this.f,
      g = list.find((g) =>
        inside(
          g.P.map((p) => app(g.M, p)),
          q,
        ),
      );
    if (!g) return null;
    const [a, b, c, d, e, f] = g.M,
      D = a * e - b * d,
      x = q[0] - c,
      y = q[1] - f;
    return [(e * x - b * y) / D, (a * y - d * x) / D];
  }
  turn(L, side, go, way, how, angle, tag) {
    go = this.f.filter((g) => go.includes(g));
    const R = mirror(L),
      n = go.length,
      half = (g, i) => (i >= n / 2 ? 1 : -1);
    go.forEach((g, i) => {
      const s = how === 'in' ? -half(g, i) : how === 'out' ? half(g, i) : way;
      g.ops.push([L, s * side, (angle * Math.PI) / 180, tag]);
    });
    if (angle !== 180) return this;
    let rest = this.f.filter((g) => !go.includes(g));
    const mate = (list, pick) => {
      const m = rest
        .filter((h) =>
          list.some((g) =>
            g.P.some((p, i) => {
              const q = g.P[(i + 1) % g.P.length];
              return (
                Math.abs(off(L, app(g.M, p))) < 1e-5 &&
                Math.abs(off(L, app(g.M, q))) < 1e-5 &&
                h.P.some((c, j) => shared(p, q, c, h.P[(j + 1) % h.P.length]) > 1e-4)
              );
            }),
          ),
        )
        .map((h) => rest.indexOf(h));
      return pick(...m);
    };
    if (how === 'over')
      rest = way > 0 ? [...rest, ...go.slice().reverse()] : [...go.slice().reverse(), ...rest];
    else if (how === 'keep') rest = way > 0 ? [...rest, ...go] : [...go, ...rest];
    else {
      const D = go.slice(0, n / 2),
        U = go.slice(n / 2);
      if (how === 'in') {
        const u = mate(U, Math.min),
          d = mate(D, Math.max);
        rest = [
          ...rest.slice(0, d + 1),
          ...D.reverse(),
          ...rest.slice(d + 1, u),
          ...U.reverse(),
          ...rest.slice(u),
        ];
      } else {
        const u = mate(U, Math.max),
          d = mate(D, Math.min);
        rest = [
          ...rest.slice(0, d),
          ...D.reverse(),
          ...rest.slice(d, u + 1),
          ...U.reverse(),
          ...rest.slice(u + 1),
        ];
      }
    }
    for (const g of go) g.M = mul(R, g.M);
    this.f = rest;
    return this;
  }
  // one step of the instructions: what "make" folds happens together. soft: the paper has to give a little on the way, so the path is solved
  step(make, soft = false) {
    for (const g of this.f) {
      g.past.push({ M: g.M });
      g.ops = [];
    }
    make(this);
    for (const g of this.f) g.past[g.past.length - 1] = { M: g.past.at(-1).M, ops: g.ops };
    this.steps.push({ soft });
    this.flat.push(this.f.map((g) => ({ P: g.P, M: g.M })));
    return this;
  }
}
