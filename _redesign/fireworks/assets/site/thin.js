/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The same body with fewer sides: again and again the edge whose loss moves the surface least is closed up.
export function thin({ pos, nor, idx }, part, keep) {
  const P = [],
    N = [],
    K = [],
    Q = [],
    round = [],
    T = [];
  for (let i = 0; i < pos.length; i += 3) {
    P.push([pos[i], pos[i + 1], pos[i + 2]]);
    N.push([nor[i], nor[i + 1], nor[i + 2]]);
    K.push(part(pos[i], pos[i + 1], pos[i + 2]));
    Q.push(new Float64Array(10));
    round.push(new Set());
  }
  const cross = (a, b, c) => {
    const u = b.map((v, i) => v - a[i]),
      w = c.map((v, i) => v - a[i]);
    return [u[1] * w[2] - u[2] * w[1], u[2] * w[0] - u[0] * w[2], u[0] * w[1] - u[1] * w[0]];
  };
  for (let i = 0; i < idx.length; i += 3) {
    const t = [idx[i], idx[i + 1], idx[i + 2]],
      n = cross(...t.map((v) => P[v])),
      l = Math.hypot(...n);
    for (const v of t) round[v].add(T.length);
    T.push(t);
    if (!l) continue;
    const [a, b, c] = n.map((v) => v / l),
      p = P[t[0]],
      d = -(a * p[0] + b * p[1] + c * p[2]);
    [a * a, a * b, a * c, a * d, b * b, b * c, b * d, c * c, c * d, d * d].forEach((q, k) => {
      for (const v of t) Q[v][k] += q * l;
    });
  }
  const off = (q, r, [x, y, z]) => {
    const g = (k) => q[k] + r[k];
    return (
      g(0) * x * x +
      2 * g(1) * x * y +
      2 * g(2) * x * z +
      2 * g(3) * x +
      g(4) * y * y +
      2 * g(5) * y * z +
      2 * g(6) * y +
      g(7) * z * z +
      2 * g(8) * z +
      g(9)
    );
  };
  // what it costs to bring b to a, and where the two then meet
  const price = (a, b) => {
    let best = Infinity,
      to = null;
    for (const p of [P[a], P[b], P[a].map((v, i) => (v + P[b][i]) / 2)]) {
      const e = off(Q[a], Q[b], p) + 1e-9;
      if (e < best) {
        best = e;
        to = p;
      }
    }
    return [best, to];
  };
  const near = (v) => new Set([...round[v]].flatMap((t) => T[t]).filter((q) => q !== v)),
    edges = new Map(),
    id = (a, b) => (a < b ? a * 65536 + b : b * 65536 + a),
    list = (a, b) => {
      if (K[a] === K[b]) edges.set(id(a, b), [...price(a, b), Math.min(a, b), Math.max(a, b)]);
    };
  P.forEach((_, v) => near(v).forEach((q) => q > v && list(v, q)));
  // closing an edge may not turn a side inside out, nor pinch the body
  const sound = (a, b, to) => {
    const na = near(a);
    let both = 0;
    for (const v of near(b)) if (na.has(v)) both++;
    if (both !== 2) return false;
    for (const v of [a, b])
      for (const t of round[v]) {
        if (T[t].includes(a) && T[t].includes(b)) continue;
        const was = cross(...T[t].map((q) => P[q])),
          is = cross(...T[t].map((q) => (q === v ? to : P[q])));
        if (was[0] * is[0] + was[1] * is[1] + was[2] * is[2] < 0.2 * Math.hypot(...was) * Math.hypot(...is))
          return false;
      }
    return true;
  };
  let left = T.length;
  while (left > keep) {
    let key = 0,
      e = null;
    for (const [k, v] of edges)
      if (!e || v[0] < e[0]) {
        e = v;
        key = k;
      }
    if (!e || e[0] === Infinity) break;
    const [, to, a, b] = e;
    if (!sound(a, b, to)) {
      e[0] = Infinity;
      continue;
    }
    edges.delete(key);
    for (const v of near(b)) edges.delete(id(b, v));
    for (const t of [...round[b]]) {
      if (T[t].includes(a)) {
        for (const v of T[t]) round[v].delete(t);
        T[t] = null;
        left--;
      } else {
        T[t] = T[t].map((v) => (v === b ? a : v));
        round[a].add(t);
      }
    }
    round[b].clear();
    P[a] = to;
    N[a] = N[a].map((v, i) => v + N[b][i]);
    for (let k = 0; k < 10; k++) Q[a][k] += Q[b][k];
    for (const v of near(a)) list(a, v);
  }
  const at = new Map(),
    out = { pos: [], nor: [], idx: [], part: [] };
  for (const t of T)
    for (const v of t || []) {
      if (!at.has(v)) {
        const l = Math.hypot(...N[v]) || 1;
        at.set(v, at.size);
        out.pos.push(...P[v]);
        out.nor.push(...N[v].map((c) => c / l));
        out.part.push(K[v]);
      }
      out.idx.push(at.get(v));
    }
  return out;
}
