// A folding engine. The sheet is a list of flat facets; every fold cuts the facets it crosses along one straight line and mirrors the paper beyond it,
// and only the paper that is really joined to the corner being held may move. Nothing is ever stretched, cut or swapped for something else.
const EPS = 1e-6;
const app = (M, p) => [M[0] * p[0] + M[1] * p[1] + M[2], M[3] * p[0] + M[4] * p[1] + M[5]],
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
const inside = (P, q) => {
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
const shared = (a, b, c, d) => {
  const l = Math.hypot(b[0] - a[0], b[1] - a[1]),
    ux = (b[0] - a[0]) / l,
    uy = (b[1] - a[1]) / l,
    f = (q) => Math.abs((q[0] - a[0]) * uy - (q[1] - a[1]) * ux);
  if (f(c) > EPS * 20 || f(d) > EPS * 20) return 0;
  const s = (c[0] - a[0]) * ux + (c[1] - a[1]) * uy,
    t = (d[0] - a[0]) * ux + (d[1] - a[1]) * uy;
  return Math.min(l, Math.max(s, t)) - Math.max(0, Math.min(s, t));
};
const overlap = (A, B) => {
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
    const before = this.f.map((g) => g.M);
    for (const g of this.f) {
      g.past.push({ M: g.M });
      g.ops = [];
    }
    make(this);
    for (const g of this.f) g.past[g.past.length - 1] = { M: g.past.at(-1).M, ops: g.ops };
    this.f.forEach((g, i) => (g.rank = i));
    this.steps.push({ soft, order: null });
    this.mark();
    return this;
  }
  mark() {
    const n = this.steps.length;
    for (const g of this.f) {
      g.ranks ||= [];
    }
    this.f.forEach((g, i) => {
      g.at = i;
    });
    this.snap ||= [];
    this.snap.push(this.f.map((g) => ({ P: g.P, M: g.M })));
    return n;
  }
}

/* how high each facet lies in a flat state: facets that share a plane share a height, and one that covers another is above it */
function levels(F) {
  const n = F.length,
    up = F.map((_, i) => i),
    root = (i) => (up[i] === i ? i : (up[i] = root(up[i]))),
    same = (A, B) => A.every((v, i) => Math.abs(v - B[i]) < 1e-5),
    Q = F.map((g) => g.P.map((p) => app(g.M, p)));
  for (let i = 0; i < n; i++)
    for (let j = 0; j < i; j++)
      if (
        same(F[i].M, F[j].M) &&
        F[i].P.some((a, k) =>
          F[j].P.some(
            (c, m) => shared(a, F[i].P[(k + 1) % F[i].P.length], c, F[j].P[(m + 1) % F[j].P.length]) > 1e-4,
          ),
        )
      )
        up[root(i)] = root(j);
  const lev = new Float32Array(n),
    over = [];
  for (let i = 0; i < n; i++)
    for (let j = 0; j < i; j++) if (root(i) !== root(j) && overlap(Q[i], Q[j])) over.push([root(j), root(i)]);
  for (let k = 0; k < 40; k++) {
    let ch = 0;
    for (const [a, b] of over)
      if (lev[b] < lev[a] + 1) {
        lev[b] = lev[a] + 1;
        ch = 1;
      }
    if (!ch) break;
  }
  return F.map((_, i) => Math.min(24, lev[root(i)]));
}

/* turn a recipe into something that can be played: every corner's path through every step */
export function bake(sheet, { K = 16 } = {}) {
  const F = sheet.f,
    S = sheet.steps.length,
    V = [],
    id = (p) => {
      let i = V.findIndex((q) => Math.abs(q[0] - p[0]) < 1e-4 && Math.abs(q[1] - p[1]) < 1e-4);
      if (i < 0) i = V.push(p) - 1;
      return i;
    };
  for (const g of F) g.P.forEach(id);
  const loops = F.map((g) => {
    const out = [];
    g.P.forEach((a, i) => {
      const b = g.P[(i + 1) % g.P.length],
        l = Math.hypot(b[0] - a[0], b[1] - a[1]);
      if (l < 1e-4) return;
      out.push(id(a));
      const on = [];
      V.forEach((q, k) => {
        const t = ((q[0] - a[0]) * (b[0] - a[0]) + (q[1] - a[1]) * (b[1] - a[1])) / l / l,
          e = Math.abs((q[0] - a[0]) * (b[1] - a[1]) - (q[1] - a[1]) * (b[0] - a[0])) / l;
        if (e < 1e-4 && t * l > 2e-4 && (1 - t) * l > 2e-4) on.push([t, k]);
      });
      on.sort((x, y) => x[0] - y[0]).forEach((o) => out.push(o[1]));
    });
    return out.filter((v, i) => v !== out[(i + 1) % out.length]);
  });
  const states = Array.from({ length: S + 1 }, (_, k) => {
    const list = k < S ? sheet.snap0(k) : null;
    return list;
  }); // [facet] -> { M, level }
  const cons = new Map();
  loops.forEach((l) => {
    for (let i = 0; i < l.length; i++)
      for (let j = 0; j < i; j++) {
        const a = Math.min(l[i], l[j]),
          b = Math.max(l[i], l[j]);
        cons.set(a * 1e4 + b, [a, b, Math.hypot(V[a][0] - V[b][0], V[a][1] - V[b][1])]);
      }
  });
  const C = [...cons.values()],
    n = V.length,
    path = [];
  const spin = (p, [L, s, A], t) => {
    const a = s * A * t,
      dx = p[0] - L.p[0],
      dy = p[1] - L.p[1],
      u = dx * L.d[0] + dy * L.d[1],
      v = -dx * L.d[1] + dy * L.d[0],
      z = p[2],
      c = Math.cos(a),
      q = Math.sin(a),
      w = v * c - z * q,
      h = v * q + z * c;
    return [L.p[0] + u * L.d[0] - w * L.d[1], L.p[1] + u * L.d[1] + w * L.d[0], h];
  };
  for (let k = 0; k < S; k++) {
    const guess = (t) => {
      const X = new Float32Array(n * 3),
        w = new Float32Array(n);
      F.forEach((g, i) => {
        const h = g.past[k];
        for (const v of loops[i]) {
          let p = [...app(h.M, V[v]), 0];
          for (const o of h.ops) p = spin(p, o, t);
          X[v * 3] += p[0];
          X[v * 3 + 1] += p[1];
          X[v * 3 + 2] += p[2];
          w[v]++;
        }
      });
      for (let v = 0; v < n; v++) for (let j = 0; j < 3; j++) X[v * 3 + j] /= w[v] || 1;
      return X;
    };
    const frames = [];
    if (!sheet.steps[k].soft) {
      path.push(frames);
      continue;
    }
    const firm = new Uint8Array(n);
    F.forEach((g, i) => {
      if (!g.past[k].ops.length) for (const v of loops[i]) firm[v] = 1;
    });
    /* what is not being folded stays on the table */ let last = null,
      was = null;
    for (let i = 0; i <= K; i++) {
      const g = guess(i / K);
      let X = g;
      if (sheet.steps[k].soft && i && i < K) {
        X = new Float32Array(n * 3);
        const pull = Math.min(1, 0.25 + (0.75 * i) / K);
        for (let j = 0; j < X.length; j++)
          X[j] = (last[j] + g[j] - was[j]) * (1 - pull * 0.6) + g[j] * pull * 0.6;
        for (let it = 0; it < 220; it++)
          for (const [a, b, r] of C) {
            const A = a * 3,
              B = b * 3,
              x = X[B] - X[A],
              y = X[B + 1] - X[A + 1],
              z = X[B + 2] - X[A + 2],
              d = Math.sqrt(x * x + y * y + z * z) || 1e-6,
              h = 2 - firm[a] - firm[b];
            if (!h) continue;
            const q = (d - r) / d / h,
              s = firm[a] ? 0 : q,
              t = firm[b] ? 0 : q;
            X[A] += x * s;
            X[A + 1] += y * s;
            X[A + 2] += z * s;
            X[B] -= x * t;
            X[B + 1] -= y * t;
            X[B + 2] -= z * t;
          }
      }
      frames.push(X);
      last = X;
      was = g;
    }
    path.push(frames);
  }
  const joins = [];
  F.forEach((g, i) => {
    const l = loops[i];
    l.forEach((a, k) => {
      const b = l[(k + 1) % l.length];
      let mate = -1;
      for (let j = 0; j < F.length; j++)
        if (j !== i) {
          const m = loops[j];
          for (let q = 0; q < m.length; q++) if (m[q] === b && m[(q + 1) % m.length] === a) mate = j;
        }
      if (mate < 0) joins.push([i, a, b, -1]);
      else if (i < mate) joins.push([i, a, b, mate]);
    });
  });
  // every fold line, with the step that made it: what the paper remembers
  const creases = joins
    .filter((j) => j[3] >= 0)
    .map(([i, a, b, m]) => {
      const A = F[i],
        B = F[m];
      let step = -1;
      for (let k = 0; k < S; k++) {
        const e = k + 1 < S ? [A.past[k + 1].M, B.past[k + 1].M] : [A.M, B.M];
        if (
          e[0].some((v, q) => Math.abs(v - e[1][q]) > 1e-5) ||
          A.past[k].ops.length !== B.past[k].ops.length
        ) {
          step = k;
          break;
        }
      }
      if (step < 0) return null;
      const la = F.indexOf(A),
        lb = F.indexOf(B);
      return { a: V[a], b: V[b], step, hill: det(A.M) > 0 === la > lb ? 1 : -1 };
    })
    .filter(Boolean);
  const lev = Array.from({ length: S + 1 }, (_, k) => sheet.lift(k)),
    sign = Array.from({ length: S + 1 }, (_, k) => F.map((g) => Math.sign(det(k < S ? g.past[k].M : g.M))));
  let worst = 0;
  for (const fr of path)
    for (const X of fr)
      for (const [a, b, r] of C) {
        const d = Math.hypot(X[a * 3] - X[b * 3], X[a * 3 + 1] - X[b * 3 + 1], X[a * 3 + 2] - X[b * 3 + 2]);
        worst = Math.max(worst, Math.abs(d - r));
      }
  const soft = sheet.steps.map((x) => x.soft),
    M0 = F.map((g) => g.past[0].M)[0];
  return {
    V,
    loops,
    joins,
    creases,
    path: path.map((p, k) => (soft[k] ? p : null)),
    ops: Array.from({ length: S }, (_, k) => F.map((g) => ({ M: g.past[k].M, ops: g.past[k].ops }))),
    end: F.map((g) => ({ P: g.P, M: g.M })),
    first: M0,
    lev,
    sign,
    K,
    steps: S,
    worst,
  };
}
// heights of today's facets in an earlier state: found from the facet each one was part of then
Sheet.prototype.lift = function (k) {
  const now = k === 0 ? null : this.snap[k - 1];
  if (!now) return this.f.map(() => 0);
  const lv = levels(now);
  return this.f.map((g) => {
    const c = g.P.reduce((s, p) => [s[0] + p[0] / g.P.length, s[1] + p[1] / g.P.length], [0, 0]),
      i = now.findIndex((h) => inside(h.P, c));
    return lv[i];
  });
};
Sheet.prototype.snap0 = () => null;

/* the instructions. Corners of the paper: T top, L left, B bottom, R right (with the front showing) */
const T = [0, 0.999],
  B = [0, -0.999],
  L = [-0.999, 0],
  R = [0.999, 0];
export const RECIPES = {
  crane() {
    const s = new Sheet(1),
      k = 0.41421356 / 1.41421356,
      K = [k, -k],
      J = [-k, -k],
      O = [0, 0],
      tip = [0, -1],
      c = (q) => [q[0] * 0.5, q[1] * 0.5];
    s.step(
      (o) =>
        o.fold(T, [-1, 0], [1, 0], -1).fold(R, O, [0.5, -0.5], 1, 'in').fold(L, O, [-0.5, -0.5], 1, 'in'),
      true,
    ); // the square base
    s.step(
      (o) => o.fold([0.495, -0.5], tip, K, 1).fold([-0.495, -0.5], tip, J, 1).fold(B, J, K, 1, 'keep'),
      true,
    ); // one petal
    s.step(
      (o) => o.fold([0.495, 0.5], tip, K, -1).fold([-0.495, 0.5], tip, J, -1).fold(T, J, K, -1, 'keep'),
      true,
    ); // and the other
    s.step((o) => o.fold(R, [0, -0.13], [0.285, -0.302], 1, 'in'), true).step(
      (o) => o.fold(L, [0, -0.13], [-0.285, -0.302], 1, 'in'),
      true,
    ); // neck and tail
    s.step((o) => {
      const g = o.f.find((h) => inside(h.P, R)),
        n = app(g.M, [1, 0]),
        m = app(g.M, [0.8, 0]),
        d = [n[0] - m[0], n[1] - m[1]];
      const p = app(g.M, [0.74, 0]),
        q = [d[1] + d[0] * 0.55, -d[0] + d[1] * 0.55];
      o.fold(R, p, [p[0] + q[0], p[1] + q[1]], 1, 'in');
    }, true); // head
    return s.step((o) => {
      for (const [y, a] of [
        [0.28, 7],
        [0.17, 8],
        [0.07, 9],
        [-0.02, 10],
        [-0.12, 70],
      ])
        o.fold(B, [-1, y], [1, y], 1, 'over', a, 'wing').fold(T, [-1, y], [1, y], -1, 'over', a, 'wing');
    });
  }, // wings
  fox() {
    const s = new Sheet(-1);
    s.step((o) => o.fold(T, [-1, 0], [1, 0], 1))
      .step((o) => o.fold(L, [0, 0], [0.5, -0.5], 1))
      .step((o) => o.fold(R, [0, 0], [-0.5, -0.5], 1)); // a triangle, its corners brought down
    s.step((o) => o.fold(L, [0.5, -0.5], [0, -0.33], 1)).step((o) => o.fold(R, [-0.5, -0.5], [0, -0.33], 1)); // and up again: ears
    s.step((o) => o.fold([0.02, 0.03], [-1, -0.2], [1, -0.2], -1)).step((o) =>
      o.fold(T, [-1, -0.87], [1, -0.87], 1),
    );
    return s.step((o) =>
      o
        .fold(L, [0.34, -0.44], [0.2, 0.2], 1, 'over', 26, 'right')
        .fold(R, [-0.34, -0.44], [-0.2, 0.2], 1, 'over', 26, 'left')
        .beyond([0.4, -0.5], [0.02, -1], [0.02, 1], -1, 'over', 15)
        .beyond([-0.4, -0.5], [-0.02, -1], [-0.02, 1], -1, 'over', 15),
    );
  },
  boat() {
    const s = new Sheet(1);
    s.step((o) => o.fold(B, [-1, -0.56], [1, -0.56], 1))
      .step((o) => o.beyond([0, -0.5], [-1, -0.28], [1, -0.28], 1))
      .step((o) => o.fold(T, [-1, 0], [1, 0], -1));
    return s
      .step((o) => o.fold(T, [-1, -0.19], [1, -0.13], -1))
      .step((o) => o.fold(T, [-0.02, -1], [0.02, 1], 1, 'over', 14, 'sail'));
  },
  frog() {
    const h = Math.SQRT1_2,
      s = new Sheet(-1, 45),
      both = (f) => {
        for (const q of [1, -1]) f((x, y) => [x * q, y - h]);
      },
      way = (P, x, y, deg) => {
        const a = (deg * Math.PI) / 180;
        return [P(x, y), P(x + Math.cos(a), y + Math.sin(a))];
      };
    s.step((o) => o.beyond([0, 0.5], [-1, 0], [1, 0], 1)).step(
      (o) => both((P) => o.beyond(P(h, h), P(0, h), P(h, 0), 1, 'in')),
      true,
    ); // a triangle with four free corners
    s.step((o) =>
      both((P) => {
        const q = P(h - 0.02, 0.008);
        o.fold(o.at(q), ...way(P, 0, 0, 33), 1);
      }),
    ); // front legs
    s.step((o) =>
      both((P) => {
        const q = P(h - 0.02, 0.008);
        o.fold(o.at(q), ...way(P, 0.47, 0, 112), 1);
      }),
    ); // back legs, knees
    s.step((o) =>
      both((P) => {
        const q = P(0.3, 0.56);
        o.fold(o.at(q), ...way(P, 0.28, 0.43, 38), 1);
      }),
    ); // front feet
    s.step((o) => o.beyond([0, 0], [-1, -0.13], [1, -0.13], -1)); // a blunt nose
    return s.step((o) => {
      for (const [x, a] of [
        [0.3, 16],
        [0.16, 12],
        [0.03, 9],
      ])
        both((P) => o.beyond(P(1, 0), P(x, 0), P(x, 1), -1, 'over', a, 'back'));
    });
  },
  bomb() {
    const s = new Sheet(-1),
      k = Math.tan(Math.PI / 10),
      c = -0.45,
      r = (1 - c) * k * Math.cos(Math.PI / 10),
      top = c + r,
      cut = (o, d) => {
        const a = (d * Math.PI) / 180,
          x = Math.cos(a),
          y = Math.sin(a),
          p = [x * r, c + y * r];
        o.beyond([x, c + y], p, [p[0] - y, p[1] + x], -1);
      };
    s.step((o) => o.beyond([1, 0], T, [k, 0], -1).beyond([-1, 0], T, [-k, 0], -1))
      .step((o) => [-12, 192, -90].forEach((d) => cut(o, d)))
      .step((o) => [-37, -63, -117, -143].forEach((d) => cut(o, d)))
      .step((o) => o.beyond([0, 0.9], [-1, top], [1, top], -1))
      .step((o) => [44, 136, 67, 113].forEach((d) => cut(o, d)));
    s.step((o) => o.fold([0, 0.9], [-1, top - 0.15], [1, top - 0.15], -1));
    s.step((o) => o.fold(T, [0, top + 0.3], [0.9, top + 0.3 + 0.46], 1));
    return s.step((o) => {
      for (const [x, a] of [
        [0.3, 15],
        [0.19, 13],
        [0.07, 11],
      ])
        for (const q of [1, -1]) o.beyond([q, 0], [q * x, 0], [q * x, 1], -1, 'over', a, 'round');
    });
  },
  penguin() {
    const s = new Sheet(1),
      side = (f) => {
        for (const q of [1, -1]) f((x, y) => [x * q, y], q);
      },
      A = [0.45, 0.55],
      D = [0.55, -0.5];
    s.step((o) => o.beyond([0, 0.9], [-1, 0.6], [1, 0.6], 1)).step((o) =>
      side((P) => o.beyond(P(0.42, 0.62), P(0.28, 0.6), P(0.45, 0.55), -1)),
    ); // the head
    s.step((o) => {
      o.beyond([0.99, 0], [0.84, 1], [0.87, -1], 1);
      o.beyond([-0.99, 0], [-0.78, 1], [-0.81, -1], 1);
    }); // the coat
    s.step((o) => side((P, q) => q > 0 && o.beyond([P(1, 0)[0], 0], P(...A), P(...D), 1))).step((o) =>
      side((P, q) => q < 0 && o.beyond([P(1, 0)[0], 0], P(...A), P(...D), 1)),
    );
    s.step((o) => o.beyond([0, -0.9], [-1, -0.7], [1, -0.7], -1)); // and it can stand
    return s.step((o) => {
      side((P, q) => o.fold(o.at(P(0.42, -0.1)), P(...A), P(...D), 1, 'over', 14, q > 0 ? 'right' : 'left'));
      for (const [x, a] of [
        [0.36, 13],
        [0.22, 11],
        [0.07, 8],
      ])
        side((P) => o.beyond([P(1, 0)[0], 0], P(x, 0), P(x, 1), -1, 'over', a, 'round'));
    });
  },
};
export const make = (name) => {
  const m = bake(RECIPES[name]());
  m.name = name;
  return m;
};

const spun = (p, L, a) => {
  const dx = p[0] - L.p[0],
    dy = p[1] - L.p[1],
    u = dx * L.d[0] + dy * L.d[1],
    v = -dx * L.d[1] + dy * L.d[0],
    z = p[2],
    c = Math.cos(a),
    q = Math.sin(a),
    w = v * c - z * q;
  p[0] = L.p[0] + u * L.d[0] - w * L.d[1];
  p[1] = L.p[1] + u * L.d[1] + w * L.d[0];
  p[2] = v * q + z * c;
};
// where every corner of the paper is, t of the way through step k. amp: how far the loose parts are moved, by name
export function pose(m, k, t, amp = {}, X = new Float32Array(m.V.length * 3)) {
  const n = m.V.length;
  if (m.path[k]) {
    const s = Math.min(0.9999, Math.max(0, t)) * m.K,
      i = Math.floor(s),
      f = s - i,
      A = m.path[k][i],
      B = m.path[k][i + 1];
    for (let j = 0; j < n * 3; j++) X[j] = A[j] + (B[j] - A[j]) * f;
    return X;
  }
  X.fill(0);
  const w = new Uint8Array(n),
    p = [0, 0, 0];
  m.loops.forEach((l, i) => {
    const { M, ops } = m.ops[k][i];
    for (const v of l) {
      const q = m.V[v];
      p[0] = M[0] * q[0] + M[1] * q[1] + M[2];
      p[1] = M[3] * q[0] + M[4] * q[1] + M[5];
      p[2] = 0;
      for (const [L, s, a, tag] of ops) spun(p, L, s * a * t * (tag in amp ? amp[tag] : 1));
      X[v * 3] += p[0];
      X[v * 3 + 1] += p[1];
      X[v * 3 + 2] += p[2];
      w[v]++;
    }
  });
  for (let v = 0; v < n; v++) for (let j = 0; j < 3; j++) X[v * 3 + j] /= w[v] || 1;
  return X;
}
if (typeof WorkerGlobalScope !== 'undefined' && self instanceof WorkerGlobalScope) {
  for (const n of ['crane', 'fox', 'boat', 'frog', 'bomb', 'penguin']) postMessage(make(n));
}
