// The rule behind every kolam here. Dots, and bonds between some of them. A line runs round every dot and crosses itself
// half way along each bond. Whatever the bonds, the line always closes; if they make a tree, it is one single line.
export const TAU = Math.PI * 2;
export const rng = (s) => () => {
  s = (s + 0x6d2b79f5) | 0;
  let t = Math.imul(s ^ (s >>> 15), 1 | s);
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
};

// g: { dots: [[x, y]], bonds: [[i, j, side by side?]] }. A bond that is "side by side" lets the two strands pass without crossing.
export function follow(g) {
  const at = g.dots.map(() => []);
  g.bonds.forEach(([a, b, flat], e) => {
    const A = g.dots[a],
      B = g.dots[b],
      dx = B[0] - A[0],
      dy = B[1] - A[1],
      l = Math.hypot(dx, dy),
      m = [(A[0] + B[0]) / 2, (A[1] + B[1]) / 2];
    at[a].push({ e, end: 0, t: Math.atan2(dy, dx), d: [dx / l, dy / l], l, m, flat });
    at[b].push({ e, end: 1, t: Math.atan2(-dy, -dx), d: [-dx / l, -dy / l], l, m, flat });
  });
  const arcs = [],
    from = new Map(),
    into = new Map(),
    key = (h, side) => h.e * 4 + h.end * 2 + side; // side 0: left of the bond as seen from its dot, 1: right
  at.forEach((H, v) => {
    H.sort((a, b) => a.t - b.t);
    H.forEach((h, i) => {
      const n = H[(i + 1) % H.length],
        a = { v, h, n, gap: H.length === 1 ? TAU : (((n.t - h.t) % TAU) + TAU) % TAU };
      from.set(key(h, 0), a);
      into.set(key(n, 1), a);
      arcs.push(a);
    });
  });
  const over = (h, side) => key({ e: h.e, end: 1 - h.end }, h.flat ? 1 - side : side),
    loops = [],
    done = new Set();
  for (const first of arcs) {
    if (done.has(first)) continue;
    const steps = [];
    let a = first,
      ahead = true;
    do {
      done.add(a);
      steps.push([a, ahead]);
      const k = over(ahead ? a.n : a.h, ahead ? 1 : 0);
      if (from.has(k)) {
        a = from.get(k);
        ahead = true;
      } else {
        a = into.get(k);
        ahead = false;
      }
    } while (!(a === first && ahead) && steps.length < 9999);
    loops.push(steps);
  }
  const lone = g.dots.map((d, i) => i).filter((i) => !at[i].length);
  return { loops, lone, n: loops.length + lone.length };
}
// turn as few crossings as possible into side by side strands until there is one line. Where two different lines cross, letting
// them pass side by side instead joins them into one, so one walk over the bonds is enough
export function single(
  g,
  spare = (b, g) => -Math.hypot(g.dots[b[0]][0] - g.dots[b[1]][0], g.dots[b[0]][1] - g.dots[b[1]][1]),
) {
  const f = follow(g),
    of = new Map();
  f.loops.forEach((L, i) => {
    for (const [a] of L) {
      of.set(a.h.e * 4 + a.h.end * 2, i);
      of.set(a.n.e * 4 + a.n.end * 2 + 1, i);
    }
  });
  const root = f.loops.map((_, i) => i),
    find = (i) => {
      while (root[i] !== i) i = root[i] = root[root[i]];
      return i;
    };
  const E = g.bonds.map((b, i) => i).sort((a, b) => spare(g.bonds[b], g) - spare(g.bonds[a], g));
  for (const e of E) {
    const a = find(of.get(e * 4)),
      b = find(of.get(e * 4 + 1));
    if (a !== b) {
      g.bonds[e][2] = g.bonds[e][2] ? 0 : 1;
      root[a] = b;
    }
  }
  return follow(g).n;
}
const R = 0.4;
// the places a strand passes on its way round one dot, from half way along one bond to half way along the next: [x, y, direction x, y]
function turnOf(g, a, r) {
  // dots that sit closer together have smaller rounds; along a bond between two sizes the smaller one counts, so that both ends agree
  if (g.r) r = g.r[a.v];
  const c = g.dots[a.v],
    seg = [],
    side = (h) => (g.r ? Math.min(...g.bonds[h.e].slice(0, 2).map((i) => g.r[i])) : r),
    half = (h) => {
      const n = [-h.d[1], h.d[0]],
        f = h.flat ? 0 : Math.atan2(side(h) * 1.02, h.l * 0.5 * 0.82);
      return { n, f };
    };
  {
    const h = a.h,
      { n, f } = half(h),
      o = h.flat ? side(h) * 0.62 : 0;
    seg.push([
      h.m[0] + n[0] * o,
      h.m[1] + n[1] * o,
      -h.d[0] * Math.cos(f) + n[0] * Math.sin(f),
      -h.d[1] * Math.cos(f) + n[1] * Math.sin(f),
    ]);
  }
  if (a.gap > 2.45) {
    const lead = Math.min(1.45, a.gap / 2),
      p = a.h.t + lead,
      q = a.h.t + a.gap - lead,
      k = Math.max(1, Math.round((q - p) / 0.8));
    for (let i = 0; i <= k; i++) {
      if (q - p < 0.05 && i) break;
      const t = q - p < 0.05 ? (p + q) / 2 : p + ((q - p) * i) / k;
      seg.push([c[0] + Math.cos(t) * r, c[1] + Math.sin(t) * r, -Math.sin(t), Math.cos(t)]);
    }
  } else if (a.gap < 1.3) {
    const t = a.h.t + a.gap / 2,
      far = r * 1.12 + Math.max(0, a.h.l + a.n.l - 2.5) * 0.16;
    seg.push([c[0] + Math.cos(t) * far, c[1] + Math.sin(t) * far, -Math.sin(t), Math.cos(t)]);
  }
  {
    const h = a.n,
      { n, f } = half(h),
      o = h.flat ? side(h) * 0.62 : 0;
    seg.push([
      h.m[0] - n[0] * o,
      h.m[1] - n[1] * o,
      h.d[0] * Math.cos(f) + n[0] * Math.sin(f),
      h.d[1] * Math.cos(f) + n[1] * Math.sin(f),
    ]);
  }
  return seg;
}
function curve(K, closed, step) {
  const P = [],
    m0 = closed ? K.length : K.length - 1;
  for (let i = 0; i < m0; i++) {
    const a = K[i],
      b = K[(i + 1) % K.length],
      l = Math.hypot(b[0] - a[0], b[1] - a[1]),
      n = Math.max(2, Math.ceil((l * 1.15) / step)),
      m = l * 1.12;
    for (let j = 0; j < n; j++) {
      const t = j / n,
        t2 = t * t,
        t3 = t2 * t,
        A = 2 * t3 - 3 * t2 + 1,
        B = t3 - 2 * t2 + t,
        C = 3 * t2 - 2 * t3,
        D = t3 - t2;
      P.push(
        A * a[0] + B * m * a[2] + C * b[0] + D * m * b[2],
        A * a[1] + B * m * a[3] + C * b[1] + D * m * b[3],
      );
    }
  }
  if (!closed) P.push(K[m0][0], K[m0][1]);
  return P;
}
// the lines, as points close together: [{ pts: [x, y, ...], len }]
export function draw(g, { step = 0.06, r = R, lone = true } = {}) {
  const w = follow(g),
    out = [];
  for (const loop of w.loops) {
    const Q = [];
    for (const [a, ahead] of loop) {
      const seg = turnOf(g, a, r);
      if (!ahead) {
        seg.reverse();
        for (const s of seg) {
          s[2] = -s[2];
          s[3] = -s[3];
        }
      }
      seg.pop();
      Q.push(...seg);
    }
    const P = curve(Q, true, step);
    let len = 0;
    for (let i = 0, n = P.length; i < n; i += 2)
      len += Math.hypot(P[(i + 2) % n] - P[i], P[(i + 3) % n] - P[i + 1]);
    out.push({ pts: P, len });
  }
  if (lone)
    for (const i of w.lone) {
      const P = [],
        n = Math.ceil((TAU * r) / step);
      for (let k = 0; k < n; k++)
        P.push(g.dots[i][0] + Math.cos((k / n) * TAU) * r, g.dots[i][1] + Math.sin((k / n) * TAU) * r);
      out.push({ pts: P, len: TAU * r });
    }
  return out;
}
// the same, in pieces that each belong to one dot, so that when a bond changes only the pieces next to it do
export function pieces(g, { step = 0.06, r = R } = {}) {
  const out = new Map();
  for (const loop of follow(g).loops)
    for (const [a] of loop) {
      const other = (h) => {
        const [i, j] = g.bonds[h.e];
        return i === a.v ? j : i;
      };
      out.set(
        a.v + ':' + other(a.h) + ((h) => (h.flat ? 'f' : ''))(a.h) + ':' + other(a.n) + (a.n.flat ? 'f' : ''),
        curve(turnOf(g, a, r), false, step),
      );
    }
  return out;
}

/* patterns nobody has drawn yet: the same from four or eight sides, and one line wherever that can be done */
const cross = (g, a, b, has) => {
  const A = g.dots[a],
    B = g.dots[b];
  if (Math.abs(A[0] - B[0]) < 0.5 || Math.abs(A[1] - B[1]) < 0.5) return false;
  return has(g.at(A[0], B[1]), g.at(B[0], A[1]));
};
export function lattice(cols, rows, keep = () => true) {
  const g = { dots: [], bonds: [] },
    mx = (cols - 1) / 2,
    my = (rows - 1) / 2,
    ix = new Map();
  for (let j = 0; j < rows; j++)
    for (let i = 0; i < cols; i++) {
      const x = i - mx,
        y = j - my;
      if (!keep(x, y)) continue;
      ix.set(x + ',' + y, g.dots.length);
      g.dots.push([x, y]);
    }
  g.at = (x, y) => ix.get(x + ',' + y) ?? -1;
  g.has = (a, b) => g.bonds.findIndex((e) => (e[0] === a && e[1] === b) || (e[0] === b && e[1] === a));
  g.crosses = (a, b) => cross(g, a, b, (p, q) => p >= 0 && q >= 0 && g.has(p, q) >= 0);
  return g;
}
export function grid(n, cut = 0) {
  const m = (n - 1) / 2,
    g = lattice(n, n, (x, y) => Math.abs(x) + Math.abs(y) <= m * 2 - cut + 0.01);
  g.n = n;
  return g;
}
// where a dot goes when the pattern is turned and mirrored. ways: 1, 4 or 8
export const turns = (ways) =>
  ways === 2
    ? [
        [1, 0, 0, 1],
        [-1, 0, 0, 1],
        [1, 0, 0, -1],
        [-1, 0, 0, -1],
      ]
    : ways === 3
      ? [
          [1, 0, 0, 1],
          [-1, 0, 0, 1],
        ]
      : ways === 1
        ? [[1, 0, 0, 1]]
        : ways === 4
          ? [
              [1, 0, 0, 1],
              [0, -1, 1, 0],
              [-1, 0, 0, -1],
              [0, 1, -1, 0],
            ]
          : [
              [1, 0, 0, 1],
              [0, -1, 1, 0],
              [-1, 0, 0, -1],
              [0, 1, -1, 0],
              [-1, 0, 0, 1],
              [1, 0, 0, -1],
              [0, 1, 1, 0],
              [0, -1, -1, 0],
            ];
export const orbit = (g, a, b, ways) => {
  const out = [],
    A = g.dots[a],
    B = g.dots[b],
    seen = new Set();
  for (const [p, q, r, s] of turns(ways)) {
    const i = g.at(p * A[0] + q * A[1], r * A[0] + s * A[1]),
      j = g.at(p * B[0] + q * B[1], r * B[0] + s * B[1]);
    if (i < 0 || j < 0) continue;
    const k = Math.min(i, j) + '-' + Math.max(i, j);
    if (!seen.has(k)) {
      seen.add(k);
      out.push([i, j]);
    }
  }
  return out;
};
// join the dots of a lattice until they all hang together, the same way on every side
export function weave(g, r, { ways = 8, loose = 0.22 } = {}) {
  const near = [];
  for (let a = 0; a < g.dots.length; a++)
    for (const [dx, dy] of [
      [1, 0],
      [0, 1],
      [1, 1],
      [1, -1],
    ]) {
      const b = g.at(g.dots[a][0] + dx, g.dots[a][1] + dy);
      if (b >= 0) near.push([a, b, r() + (dx && dy ? 0.25 : 0)]);
    }
  near.sort((a, b) => a[2] - b[2]);
  const root = g.dots.map((d, i) => i),
    find = (i) => {
      while (root[i] !== i) i = root[i] = root[root[i]];
      return i;
    };
  const have = new Set(),
    key = (p, q) => (p < q ? p * 4096 + q : q * 4096 + p),
    blocked = (p, q) => {
      const A = g.dots[p],
        B = g.dots[q];
      if (Math.abs(A[0] - B[0]) < 0.5 || Math.abs(A[1] - B[1]) < 0.5) return false;
      const u = g.at(A[0], B[1]),
        v = g.at(B[0], A[1]);
      return u >= 0 && v >= 0 && have.has(key(u, v));
    };
  for (const [a, b] of near) {
    if (have.has(key(a, b))) continue;
    const O = orbit(g, a, b, ways);
    if (!O.some(([p, q]) => find(p) !== find(q)) && r() > loose) continue;
    if (
      O.some(([p, q]) => blocked(p, q)) ||
      (O.length > 1 &&
        O.some(([p, q], i) =>
          O.some(
            ([u, v], j) =>
              j > i &&
              Math.abs(g.dots[p][0] + g.dots[q][0] - (g.dots[u][0] + g.dots[v][0])) < 0.1 &&
              Math.abs(g.dots[p][1] + g.dots[q][1] - (g.dots[u][1] + g.dots[v][1])) < 0.1,
          ),
        ))
    )
      continue;
    for (const [p, q] of O) {
      g.bonds.push([p, q, 0]);
      have.add(key(p, q));
      root[find(p)] = find(q);
    }
  }
  return g;
}
export function pattern(n, seed, { ways = 8, cut = 2, loose = 0.22, tries = 40 } = {}) {
  let best = null;
  for (let t = 0; t < tries; t++) {
    const g = weave(grid(n, cut), rng(seed * 101 + t), { ways, loose });
    g.lines = follow(g).n;
    if (!best || g.lines < best.lines) best = g;
    if (g.lines === 1) break;
  }
  return best;
}
// dots in rings round a middle, the way a pot lid or a wheel would lay them
export function wheel(k, rings, seed = 1, close = 1) {
  const r = rng(seed),
    g = { dots: [[0, 0]], bonds: [] },
    id = (j, i) => 1 + (j - 1) * k + (((i % k) + k) % k);
  for (let j = 1; j <= rings; j++)
    for (let i = 0; i < k; i++) {
      const a = ((i + (j % 2) * 0.5) / k) * TAU,
        R = close * (j === 1 ? Math.max(1.05, k * 0.165) : Math.max(1.05, k * 0.165) + (j - 1) * 1.02);
      g.dots.push([Math.cos(a) * R, Math.sin(a) * R]);
    }
  for (let i = 0; i < k; i++) {
    if (k < 7) g.bonds.push([0, id(1, i), 0]);
    if (k >= 7 || r() < 0) g.bonds.push([id(1, i), id(1, i + 1), 0]);
    for (let j = 2; j <= rings; j++) {
      g.bonds.push([id(j, i), id(j - 1, j % 2 ? i : i), 0]);
      if ((r.one ??= r() < 0.7)) g.bonds.push([id(j, i), id(j - 1, j % 2 ? i + 1 : i - 1), 0]);
    }
  }
  if (k >= 7) {
    g.dots.shift();
    g.bonds = g.bonds.map(([a, b, f]) => [a - 1, b - 1, f]);
  }
  g.lines = single(g);
  return g;
}
// dots in one ring, for going round something
export function ring(n, R, wave = 0) {
  const g = { dots: [], bonds: [] };
  for (let i = 0; i < n; i++) {
    const a = (i / n) * TAU,
      q = R + (i % 2 ? wave : 0);
    g.dots.push([Math.cos(a) * q, Math.sin(a) * q]);
    g.bonds.push([i, (i + 1) % n, 0]);
  }
  g.lines = follow(g).n;
  return g;
}
export function chain(pts) {
  const g = { dots: pts.map((p) => p.slice(0, 2)), bonds: [] };
  for (let i = 1; i < pts.length; i++) g.bonds.push([i - 1, i, 0]);
  return g;
}
// a cat, sitting, seen from behind its supper
export function cat() {
  const g = { dots: [], bonds: [] },
    d = (x, y) => (g.dots.push([x, y]), g.dots.length - 1),
    b = (...l) => {
      for (let i = 1; i < l.length; i++) g.bonds.push([l[i - 1], l[i], 0]);
    };
  const eL = d(-1.55, 7.5),
    eR = d(1.55, 7.5),
    h = [
      d(-1.5, 6.4),
      d(-0.5, 6.55),
      d(0.5, 6.55),
      d(1.5, 6.4),
      d(1.75, 5.35),
      d(1.05, 4.5),
      d(0, 4.2),
      d(-1.05, 4.5),
      d(-1.75, 5.35),
    ];
  b(h[0], h[1], h[2], h[3], h[4], h[5], h[6], h[7], h[8], h[0]);
  b(eL, h[0]);
  b(eR, h[3]);
  const s = [
    d(-0.8, 3.3),
    d(-1.35, 2.35),
    d(-1.65, 1.3),
    d(-1.3, 0.25),
    d(-0.35, 0),
    d(0.65, 0),
    d(1.6, 0.25),
    d(1.75, 1.35),
    d(1.35, 2.35),
    d(0.8, 3.3),
  ];
  b(h[6], s[0], s[1], s[2], s[3], s[4], s[5], s[6], s[7], s[8], s[9], h[6]);
  const t = [d(2.65, 0), d(3.6, 0.3), d(4.15, 1.2), d(4, 2.25), d(3.2, 2.8), d(2.55, 2.1)];
  b(s[6], ...t);
  g.lines = single(g);
  g.face = {
    eyes: [
      [-0.72, 5.6],
      [0.72, 5.6],
    ],
    nose: [0, 5.0],
  };
  return g;
}

/* letters as dots and bonds. Each string of dots is joined in order. BIG: four dots wide and six tall. SMALL: three by five */
const line = (...p) => p,
  up = (x, a, b) => Array.from({ length: Math.abs(b - a) + 1 }, (_, i) => [x, a + Math.sign(b - a) * i]);
export const SMALL = {
  wide: 2,
  tall: 4,
  P: [line(...up(0, 0, 4), [1, 4], [2, 3], [1, 2], [0, 2])],
  R: [line(...up(0, 0, 4), [1, 4], [2, 3], [1, 2], [0, 2]), line([1, 2], [1.5, 1], [2, 0])],
  A: [line(...up(0, 0, 3), [1, 4], ...up(2, 3, 0)), line([0, 2], [1, 2], [2, 2])],
  N: [up(0, 0, 4), line([0, 3], [1, 2], [2, 1]), up(2, 0, 4)],
  V: [line([0, 4], [0.2, 3], [0.45, 2], [0.7, 1], [1, 0], [1.3, 1], [1.55, 2], [1.8, 3], [2, 4])],
  G: [line([2, 4], [1, 4], [0, 3], [0, 2], [0, 1], [1, 0], [2, 0], [2, 1], [2, 2], [1, 2])],
  C: [line([2, 4], [1, 4], [0, 3], [0, 2], [0, 1], [1, 0], [2, 0])],
  T: [line([0, 4], [1, 4], [2, 4]), up(1, 4, 0)],
  E: [line([2, 4], [1, 4], ...up(0, 4, 0), [1, 0], [2, 0]), line([0, 2], [1, 2])],
};
export const BIG = {
  wide: 3,
  tall: 5,
  P: [line(...up(0, 0, 5), [1, 5], [2, 5], [3, 4], [3, 3], [2, 2], [1, 2], [0, 2])],
  R: [
    line(...up(0, 0, 5), [1, 5], [2, 5], [3, 4], [3, 3], [2, 2], [1, 2], [0, 2]),
    line([2, 2], [2.5, 1], [3, 0]),
  ],
  A: [
    line(...up(0, 0, 3), [0.5, 4], [1.5, 5], [2.5, 4], ...up(3, 3, 0)),
    line([0, 2], [1, 2], [2, 2], [3, 2]),
  ],
  N: [up(0, 0, 5), line([0, 4], [1, 3], [2, 2], [3, 1]), up(3, 0, 5)],
  V: [
    line(
      [0, 5],
      [0.2, 4],
      [0.5, 3],
      [0.8, 2],
      [1.12, 1],
      [1.5, 0],
      [1.88, 1],
      [2.2, 2],
      [2.5, 3],
      [2.8, 4],
      [3, 5],
    ),
  ],
  G: [
    line(
      [3, 5],
      [2, 5],
      [1, 5],
      [0, 4],
      [0, 3],
      [0, 2],
      [0, 1],
      [1, 0],
      [2, 0],
      [3, 0],
      [3, 1],
      [3, 2],
      [2, 2],
    ),
  ],
};
// lines: [{ word, x, y, gap }] -> one graph. joins: [letter number, dot, letter number, dot]
export function letters(font, lines, joins = []) {
  const g = { dots: [], bonds: [], of: [] },
    L = [],
    near = (l, p) =>
      l.ids.find((i) => Math.hypot(g.dots[i][0] - l.x - p[0], g.dots[i][1] - l.y - p[1]) < 0.02);
  for (const { word, x, y, gap = 2 } of lines)
    [...word].forEach((c, k) => {
      const l = { c, x: x + k * (font.wide + gap), y, ids: [] };
      L.push(l);
      for (const s of font[c]) {
        let last = -1;
        for (const p of s) {
          let i = near(l, p) ?? -1;
          if (i < 0) {
            i = g.dots.length;
            g.dots.push([l.x + p[0], l.y + p[1]]);
            g.of.push(L.length - 1);
            l.ids.push(i);
          }
          if (last >= 0) g.bonds.push([last, i, 0]);
          last = i;
        }
      }
    });
  for (const [a, p, b, q] of joins) g.bonds.push([near(L[a], p), near(L[b], q), 0, 1]);
  g.letters = L;
  return g;
}
export function name(kind = 'wide') {
  const g =
    kind === 'wide'
      ? letters(
          BIG,
          [
            { word: 'PRANAV', x: 0, y: 7 },
            { word: 'GARG', x: 5, y: 0 },
          ],
          [
            [0, [3, 3], 1, [0, 3]],
            [1, [3, 0], 2, [0, 0]],
            [2, [3, 0], 3, [0, 0]],
            [3, [3, 0], 4, [0, 0]],
            [4, [3, 2], 5, [0.8, 2]],
            [3, [0, 0], 8, [0, 5]],
            [6, [3, 0], 7, [0, 0]],
            [7, [3, 0], 8, [0, 0]],
            [8, [3, 0], 9, [0, 1]],
          ],
        )
      : letters(
          SMALL,
          [
            { word: 'PRA', x: 0, y: 12 },
            { word: 'NAV', x: 0, y: 6 },
            { word: 'GARG', x: -2, y: 0 },
          ],
          [
            [0, [2, 3], 1, [0, 3]],
            [1, [2, 0], 2, [0, 0]],
            [2, [0, 0], 5, [0, 4]],
            [4, [2, 3], 5, [0.2, 3]],
            [3, [2, 0], 4, [0, 0]],
            [3, [0, 0], 6, [2, 4]],
            [6, [2, 0], 7, [0, 0]],
            [7, [2, 0], 8, [0, 0]],
            [8, [2, 0], 9, [0, 1]],
          ],
        );
  g.n = single(g, (b) => (b[3] ? -1 : 0));
  return g;
}
