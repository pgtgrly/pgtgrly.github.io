/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// From a folded sheet to something that can be played: where every corner of the paper is at any moment of any step.
import { app, det, inside, overlap, shared } from './fold.js';

const FRAMES = 16, // how many pictures of a soft step are kept
  ROUNDS = 220, // how often a soft step pulls every length right again
  HIGHEST = 24; // layers that are told apart

/* how high each facet lies in a flat state: facets that share a plane share a height, and one that covers another is above it */
function levels(F) {
  const n = F.length,
    up = F.map((_, i) => i),
    root = (i) => (up[i] === i ? i : (up[i] = root(up[i]))),
    same = (A, B) => A.every((v, i) => Math.abs(v - B[i]) < 1e-5),
    Q = F.map((g) => g.P.map((p) => app(g.M, p))),
    touch = (A, B) =>
      A.some((a, k) => B.some((c, m) => shared(a, A[(k + 1) % A.length], c, B[(m + 1) % B.length]) > 1e-4));
  for (let i = 0; i < n; i++)
    for (let j = 0; j < i; j++) if (same(F[i].M, F[j].M) && touch(F[i].P, F[j].P)) up[root(i)] = root(j);
  const lev = new Float32Array(n),
    over = [];
  for (let i = 0; i < n; i++)
    for (let j = 0; j < i; j++) if (root(i) !== root(j) && overlap(Q[i], Q[j])) over.push([root(j), root(i)]);
  for (let k = 0, moved = true; k < 40 && moved; k++) {
    moved = false;
    for (const [a, b] of over)
      if (lev[b] < lev[a] + 1) {
        lev[b] = lev[a] + 1;
        moved = true;
      }
  }
  return F.map((_, i) => Math.min(HIGHEST, lev[root(i)]));
}
// heights of today's facets in an earlier state: found from the facet each one was part of then
function lift({ f, flat }, k) {
  if (!k) return f.map(() => 0);
  const then = flat[k - 1],
    high = levels(then);
  return f.map((g) => {
    const c = g.P.reduce((s, p) => [s[0] + p[0] / g.P.length, s[1] + p[1] / g.P.length], [0, 0]);
    return high[then.findIndex((h) => inside(h.P, c))];
  });
}

// every corner of the paper once, and each facet as a list of them, with the corners that others have along its edges
function corners(F) {
  const V = [],
    id = (p) => {
      const i = V.findIndex((q) => Math.abs(q[0] - p[0]) < 1e-4 && Math.abs(q[1] - p[1]) < 1e-4);
      return i < 0 ? V.push(p) - 1 : i;
    };
  for (const g of F) g.P.forEach(id);
  const between = (a, b, l) =>
    V.map((q, k) => {
      const [x, y] = [q[0] - a[0], q[1] - a[1]],
        t = (x * (b[0] - a[0]) + y * (b[1] - a[1])) / l / l,
        off = Math.abs(x * (b[1] - a[1]) - y * (b[0] - a[0])) / l;
      return off < 1e-4 && t * l > 2e-4 && (1 - t) * l > 2e-4 ? [t, k] : null;
    })
      .filter(Boolean)
      .sort((x, y) => x[0] - y[0])
      .map((o) => o[1]);
  const loops = F.map((g) => {
    const out = [];
    g.P.forEach((a, i) => {
      const b = g.P[(i + 1) % g.P.length],
        l = Math.hypot(b[0] - a[0], b[1] - a[1]);
      if (l >= 1e-4) out.push(id(a), ...between(a, b, l));
    });
    return out.filter((v, i) => v !== out[(i + 1) % out.length]);
  });
  return { V, loops };
}
// lengths that may never change: [corner, corner, how far apart]
function lengths(V, loops) {
  const all = new Map();
  for (const l of loops)
    for (let i = 0; i < l.length; i++)
      for (let j = 0; j < i; j++) {
        const a = Math.min(l[i], l[j]),
          b = Math.max(l[i], l[j]);
        all.set(a * 1e4 + b, [a, b, Math.hypot(V[a][0] - V[b][0], V[a][1] - V[b][1])]);
      }
  return [...all.values()];
}

// p turned about a fold line by an angle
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
// every facet turned about its own lines, and each corner put in the middle of where its facets want it. ops: what each facet does
function turnAll({ V, loops }, ops, t, amp, X) {
  const n = V.length,
    w = new Uint8Array(n),
    p = [0, 0, 0];
  X.fill(0);
  loops.forEach((l, i) => {
    const { M, ops: own } = ops[i];
    for (const v of l) {
      const q = V[v];
      p[0] = M[0] * q[0] + M[1] * q[1] + M[2];
      p[1] = M[3] * q[0] + M[4] * q[1] + M[5];
      p[2] = 0;
      for (const [L, s, a, tag] of own) spun(p, L, s * a * t * (tag in amp ? amp[tag] : 1));
      X[v * 3] += p[0];
      X[v * 3 + 1] += p[1];
      X[v * 3 + 2] += p[2];
      w[v]++;
    }
  });
  for (let v = 0; v < n; v++) for (let j = 0; j < 3; j++) X[v * 3 + j] /= w[v] || 1;
  return X;
}
// pulls two corners of X back to their distance r. firm: corners that stay on the table
function pull(X, [a, b, r], firm) {
  const A = a * 3,
    B = b * 3,
    x = X[B] - X[A],
    y = X[B + 1] - X[A + 1],
    z = X[B + 2] - X[A + 2],
    d = Math.sqrt(x * x + y * y + z * z) || 1e-6,
    h = 2 - firm[a] - firm[b];
  if (!h) return;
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
// a step for which the paper has to give a little: solved picture by picture, each one from the one before
function soft(paper, ops, keep) {
  const n = paper.V.length,
    firm = new Uint8Array(n),
    frames = [];
  ops.forEach((o, i) => {
    if (!o.ops.length) for (const v of paper.loops[i]) firm[v] = 1;
  });
  let was = null;
  for (let i = 0; i <= FRAMES; i++) {
    const guess = turnAll(paper, ops, i / FRAMES, {}, new Float32Array(n * 3));
    let X = guess;
    if (i && i < FRAMES) {
      const last = frames.at(-1),
        trust = Math.min(1, 0.25 + (0.75 * i) / FRAMES) * 0.6;
      X = guess.map((g, j) => (last[j] + g - was[j]) * (1 - trust) + g * trust);
      for (let k = 0; k < ROUNDS; k++) for (const c of keep) pull(X, c, firm);
    }
    frames.push(X);
    was = guess;
  }
  return frames;
}

// where facets meet: [facet, corner, corner, the other facet, or -1 at the edge of the paper]
function seams(loops) {
  const joins = [],
    has = (l, a, b) => l.some((v, q) => v === b && l[(q + 1) % l.length] === a);
  loops.forEach((l, i) =>
    l.forEach((a, k) => {
      const b = l[(k + 1) % l.length],
        mate = loops.findLastIndex((m, j) => j !== i && has(m, a, b));
      if (mate < 0 || i < mate) joins.push([i, a, b, mate]);
    }),
  );
  return joins;
}
// every fold line, with the step that made it: what the paper remembers
function creases(sheet, V, joins) {
  const F = sheet.f,
    last = sheet.steps.length,
    out = [];
  for (const [i, a, b, j] of joins) {
    if (j < 0) continue;
    const [A, B] = [F[i], F[j]],
      parted = (k) => {
        const [M, N] = k + 1 < last ? [A.past[k + 1].M, B.past[k + 1].M] : [A.M, B.M];
        return M.some((v, q) => Math.abs(v - N[q]) > 1e-5) || A.past[k].ops.length !== B.past[k].ops.length;
      },
      step = sheet.steps.findIndex((_, k) => parted(k));
    if (step >= 0) out.push({ a: V[a], b: V[b], step, hill: det(A.M) > 0 === i > j ? 1 : -1 });
  }
  return out;
}

export function bake(sheet) {
  const F = sheet.f,
    S = sheet.steps.length,
    paper = corners(F),
    { V, loops } = paper,
    keep = lengths(V, loops),
    joins = seams(loops),
    states = [...sheet.steps.keys(), S],
    ops = sheet.steps.map((_, k) => F.map((g) => g.past[k]));
  return {
    V,
    loops,
    joins,
    creases: creases(sheet, V, joins),
    path: sheet.steps.map((s, k) => (s.soft ? soft(paper, ops[k], keep) : null)),
    ops,
    end: F.map((g) => ({ P: g.P, M: g.M })),
    lev: states.map((k) => lift(sheet, k)),
    sign: states.map((k) => F.map((g) => Math.sign(det(k < S ? g.past[k].M : g.M)))),
    steps: S,
  };
}

// where every corner of the paper is, t of the way through step k. amp: how far the loose parts are moved, by name
export function pose(m, k, t, amp = {}, X = new Float32Array(m.V.length * 3)) {
  if (!m.path[k]) return turnAll(m, m.ops[k], t, amp, X);
  const s = Math.min(0.9999, Math.max(0, t)) * FRAMES,
    i = Math.floor(s),
    A = m.path[k][i],
    B = m.path[k][i + 1];
  for (let j = 0; j < X.length; j++) X[j] = A[j] + (B[j] - A[j]) * (s - i);
  return X;
}
