// The one line. It writes the name, leaves the last G and goes on, round everything the page has to say, until it has gone round
// all of it. Everything here is measured in dots (1 = from one dot to the next), x to the right, z down, the name in the middle.
import * as K from './knot.js';
const { rng, TAU } = K,
  clamp = (v, a, b) => (v < a ? a : v > b ? b : v);

// a pattern as one closed line, opened at the place that sticks out furthest towards n, so that a string can come in and go out there
function open(g, cx, cz, n, h, r) {
  const L = K.draw(g, { lone: false, r });
  if (L.length !== 1) throw Error('more than one line');
  let P = [];
  for (let i = 0; i < L[0].pts.length; i += 2) P.push([cx + L[0].pts[i], cz - L[0].pts[i + 1]]);
  let b = 0,
    m = -1e9;
  P.forEach((p, i) => {
    const d = p[0] * n[0] + p[1] * n[1];
    if (d > m) {
      m = d;
      b = i;
    }
  });
  P = [...P.slice(b), ...P.slice(0, b)];
  const t = [P[2][0] - P.at(-2)[0], P[2][1] - P.at(-2)[1]];
  if (t[0] * h[0] + t[1] * h[1] < 0) P = [P[0], ...P.slice(1).reverse()];
  P.push(P[0].slice());
  const l = Math.hypot(P[1][0] - P.at(-2)[0], P[1][1] - P.at(-2)[1]);
  return { pts: P, at: P[0], dir: [(P[1][0] - P.at(-2)[0]) / l, (P[1][1] - P.at(-2)[1]) / l] };
}
// a string of loops, each round a dot, from one place to another by way of a few others
export function string(a, via, b, { r = 0.55, gap = 1.26, side = -1, lead = 1.1 } = {}) {
  const Q = [a.at, ...via, b.at],
    n = Q.length,
    T = Q.map((q, i) => {
      if (i === 0 || i === n - 1) {
        const d = (i ? b : a).dir;
        return [d[0] * lead, d[1] * lead];
      }
      const a1 = Math.hypot(Q[i][0] - Q[i - 1][0], Q[i][1] - Q[i - 1][1]),
        b1 = Math.hypot(Q[i + 1][0] - Q[i][0], Q[i + 1][1] - Q[i][1]),
        t = [0, 1].map(
          (k) => (((Q[i][k] - Q[i - 1][k]) / a1) * b1 + ((Q[i + 1][k] - Q[i][k]) / b1) * a1) / (a1 + b1),
        );
      return t;
    }),
    B = [];
  for (let i = 0; i < n - 1; i++)
    for (let j = 0; j < 60; j++) {
      const sp = Math.hypot(Q[i + 1][0] - Q[i][0], Q[i + 1][1] - Q[i][1]),
        t = j / 60,
        t2 = t * t,
        t3 = t2 * t,
        f = [2 * t3 - 3 * t2 + 1, t3 - 2 * t2 + t, 3 * t2 - 2 * t3, t3 - t2];
      B.push(
        [0, 1].map(
          (k) => f[0] * Q[i][k] + f[1] * sp * T[i][k] + f[2] * Q[i + 1][k] + f[3] * sp * T[i + 1][k],
        ),
      );
    }
  B.push(b.at.slice());
  const L = [0];
  for (let i = 1; i < B.length; i++)
    L.push(L[i - 1] + Math.hypot(B[i][0] - B[i - 1][0], B[i][1] - B[i - 1][1]));
  const len = L.at(-1);
  let k = 0;
  const base = (s) => {
    s = clamp(s, 0, len);
    while (k > 0 && L[k] > s) k--;
    while (k < B.length - 2 && L[k + 1] < s) k++;
    const t = (s - L[k]) / (L[k + 1] - L[k] || 1),
      p = B[k],
      q = B[k + 1],
      l = Math.hypot(q[0] - p[0], q[1] - p[1]) || 1,
      o = B[Math.min(B.length - 1, k + 2)],
      l2 = Math.hypot(o[0] - q[0], o[1] - q[1]) || 1;
    let tx = ((q[0] - p[0]) / l) * (1 - t) + (k < B.length - 2 ? (o[0] - q[0]) / l2 : (q[0] - p[0]) / l) * t,
      tz = ((q[1] - p[1]) / l) * (1 - t) + (k < B.length - 2 ? (o[1] - q[1]) / l2 : (q[1] - p[1]) / l) * t;
    const m = Math.hypot(tx, tz) || 1;
    return [p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t, tx / m, tz / m];
  };
  const N = Math.max(1, Math.round((len - 0.5) / gap)),
    w = len / N,
    steps = N * 44,
    P = [],
    dots = [],
    loops = [],
    S = [];
  const grow = (s) => {
    const e = clamp(Math.min(s, len - s) / (w * 0.55), 0, 1);
    return r * e * e * (3 - 2 * e);
  };
  const at = (s) => {
    const [x, z, tx, tz] = base(s),
      f = (s / w) * TAU,
      A = grow(s),
      nx = tz * side,
      nz = -tx * side;
    return [
      x + tx * A * Math.sin(f) + nx * A * (1 - Math.cos(f)),
      z + tz * A * Math.sin(f) + nz * A * (1 - Math.cos(f)),
    ];
  };
  for (let i = 0; i <= steps; i++) P.push(at((i / steps) * len));
  P[0] = a.at.slice();
  P[steps] = b.at.slice();
  // the closed part of every loop, found where the string really crosses itself
  const cut = (a, b, c, d) => {
    const x = b[0] - a[0],
      y = b[1] - a[1],
      u = d[0] - c[0],
      v = d[1] - c[1],
      k = x * v - y * u;
    if (Math.abs(k) < 1e-12) return null;
    const s = ((c[0] - a[0]) * v - (c[1] - a[1]) * u) / k,
      t = ((c[0] - a[0]) * y - (c[1] - a[1]) * x) / k;
    return s >= 0 && s <= 1 && t >= 0 && t <= 1 ? [a[0] + x * s, a[1] + y * s] : null;
  };
  for (let i = 0; i < N; i++) {
    const q = P.slice(i * 44, i * 44 + 45);
    let hit = null,
      a = 0,
      b = 0;
    for (a = 2; a < 21 && !hit; a++)
      for (b = 43; b > 23 && !hit; b--) hit = cut(q[a], q[a + 1], q[b - 1], q[b]);
    const poly = hit ? [hit, ...q.slice(a, b)] : [],
      m = q[22],
      o = hit || [(q[0][0] + q[44][0]) / 2, (q[0][1] + q[44][1]) / 2];
    loops.push({ poly, s: (i + 1) / N });
    dots.push([m[0] * 0.56 + o[0] * 0.44, m[1] * 0.56 + o[1] * 0.44]);
  }
  // no step longer than a grain's throw
  const fine = [P[0]];
  for (let i = 1; i < P.length; i++) {
    const p = P[i - 1],
      q = P[i],
      k = Math.ceil(Math.hypot(q[0] - p[0], q[1] - p[1]) / 0.14);
    for (let j = 1; j < k; j++) fine.push([p[0] + ((q[0] - p[0]) * j) / k, p[1] + ((q[1] - p[1]) * j) / k]);
    fine.push(q);
  }
  return { pts: fine, dots, loops, len, base };
}

// whatever still stands apart is tied on with the shortest bond there is
function mend(g) {
  const root = g.dots.map((d, i) => i),
    find = (i) => {
      while (root[i] !== i) i = root[i] = root[root[i]];
      return i;
    };
  for (const [a, b] of g.bonds) root[find(a)] = find(b);
  const E = [];
  for (let a = 0; a < g.dots.length; a++)
    for (let b = a + 1; b < g.dots.length; b++) {
      const d = Math.hypot(g.dots[a][0] - g.dots[b][0], g.dots[a][1] - g.dots[b][1]);
      if (find(a) !== find(b)) E.push([d, a, b]);
    }
  E.sort((p, q) => p[0] - q[0]);
  let n = 0;
  for (const [d, a, b] of E)
    if (find(a) !== find(b)) {
      g.bonds.push([a, b, 0]);
      root[find(a)] = find(b);
      n++;
    }
  return n;
}

const D = 0.70710678;
// how much a window shows at a stop. p: pixels from dot to dot; FW, FH: the window in dots; cols, rows: the lattice that fits; M: a round one
export function base(W, H, tall) {
  const p = tall ? W / clamp(W / 39, 10, 14) : H / 11.6,
    FW = W / p,
    FH = H / p,
    odd = (v) => Math.floor((v - 0.9) / 2 - 0.5) * 2 + 1,
    cols = odd(FW),
    rows = tall ? odd(FH) : 11,
    mx = (cols - 1) / 2,
    mz = (rows - 1) / 2;
  return {
    W,
    H,
    tall,
    flat: !tall && p < 45,
    p,
    FW,
    FH,
    cols,
    rows,
    mx,
    mz,
    X: mx + 0.4,
    Z: mz + 0.4,
    M: !tall ? 11 : FH > 19 ? 9 : 7,
  };
}
// where everything lies inside its window, in dots from the middle, x to the right, z down. need: how much room the words take, in pixels
export const widths = (o) => {
  const { mx, FW, W, p, flat, tall } = o,
    xb = -(mx * 0.54),
    x0 = xb + 4;
  return tall
    ? {
        work: 2 * mx - 1.8,
        talk: 2 * mx - 0.6,
        studio: 2 * mx - 1.04,
        leaf: 2 * mx - 1.2,
        blog: 2 * mx - 1,
        draw: FW - 0.9,
      }
    : {
        work: 6.1,
        talk: flat ? 14 : 4.5,
        studio: Math.min(flat ? 99 : 10.5, mx - 0.65 - x0),
        leaf: flat ? 2 * mx - 2.6 : Math.min(16, 2 * mx - 3.4),
        blog: 4.4,
        draw: FW / 2 - 5.75 - Math.min(48, Math.max(16, W * 0.024)) / p,
      };
};
export function arrange(o, need) {
  const { p, mx, mz, FW, FH, tall, flat, M } = o,
    n = {};
  for (const k in need) n[k] = need[k] / p;
  const w = widths(o);
  o.work = tall ? { rx: mx - 0.45, rz: clamp(n.work / 2 + 2.1, 3, mz - 2.4) } : { rx: 3.55, rz: 3.55 };
  if (tall) {
    const top = -FH / 2 + 0.4,
      z0 = top + n.talk + 0.2,
      room = FH / 2 - 0.45 - z0;
    let r = Math.min(3.15, room / 2),
      step,
      off;
    for (; r > 2.2; r -= 0.05) {
      step = (room - 2 * r) / 2;
      off = Math.max(
        Math.min(1.1, FW / 2 - r - 0.15),
        Math.sqrt(Math.max(0, (2 * r + 0.12) ** 2 - step * step)) / 2,
      );
      if (off <= FW / 2 - r - 0.08) break;
    }
    o.talk = { x: 0, z: top + n.talk / 2, w: w.talk, h: n.talk };
    o.plates = [-1, 0, 1].map((k) => ({ x: k ? -off : off, z: z0 + r + (k + 1) * step, r }));
  } else {
    const r = flat ? clamp(124 / p, 2.5, (FW - 1.8) / 6) : 2.5,
      step = flat ? 2 * r + 0.35 : clamp((mx + 0.4) * 0.66, 5.5, 7.2);
    o.talk = { x: 0, z: flat ? -FH / 2 + 0.25 + n.talk / 2 : -4.55, w: w.talk, h: n.talk };
    o.plates = [-1, 0, 1].map((k) => ({ x: k * step, z: flat ? 5.45 - r : 0.5, r }));
  }
  if (tall) {
    const z1 = mz - 0.8,
      z0 = z1 - n.studio,
      up = z1 - n.studio + mz > 5.6 ? -mz - 0.5 : -FH / 2 + 0.3,
      room = z0 - 0.25 - up,
      t = room > 6.2 ? 2 : room > 3.9 ? 1 : 0,
      r = Math.min(2.8, (room - t) / 2 + 0.1),
      x = -mx + r + (t ? 0.05 : -0.3),
      k = Math.min(0.46, (mx + 0.6 - x - r) / 7, (2 * r) / 8.4);
    o.say = { x: 0, z: (z0 + z1) / 2, w: w.studio, h: n.studio };
    o.mark = { x, z: z0 - 0.2 - r, r };
    o.cat = { x: x + r + 0.2 + 2.3 * k, z: z0 - 0.35, k };
    o.fuse = { x: mx - 0.1, z: o.cat.z - 8.4 * k - 1.1 };
  } else {
    const xb = -(mx * 0.54),
      r = 2.65;
    o.mark = { x: xb, z: -1.9, r };
    o.cat = { x: xb - 0.55, z: 4.35, k: 0.44 };
    o.say = { x: xb + 4 + w.studio / 2, z: 0, w: w.studio, h: n.studio };
  }
  if (tall) {
    const rest = 2 * mz + 0.7 - n.blog - n.leaf,
      t = clamp(Math.round(rest * 0.56), 1, 4),
      z = -mz - 0.4 + t;
    o.blog = { x: 0, z: z + n.blog / 2, w: w.blog, h: n.blog };
    o.leaf = { x: 0, z: z + n.blog + 0.1 + n.leaf / 2, w: w.leaf, h: n.leaf };
  } else {
    const h = Math.max(flat ? 6.2 : 5.1, n.leaf);
    o.leaf = { x: 0, z: flat ? mz + 0.1 - h / 2 : Math.min(0.5, mz - 0.7 - h / 2), w: w.leaf, h };
    o.blog = { x: 0, z: flat ? -4.75 : -4.45, w: 4.4, h: n.blog };
  }
  if (tall) {
    const all = n.draw + M + n.bowls + 0.9,
      z = -FH / 2 + Math.max(0.35, (FH - all) / 2);
    o.drawn = {
      say: { x: 0, z: z + n.draw / 2, w: w.draw },
      z: z + n.draw + 0.45 + M / 2,
      free: FH / 2 - z - all,
      bowls: { x: 0, z: z + n.draw + M + 0.9 + n.bowls / 2, w: FW - 0.6 },
    };
  } else o.drawn = { z: 0 };
  return o;
}
// laid out in steps, the name first, so that the first picture does not wait for the rest
export function* thread(o, { pitch, top: head, seed = 1 }) {
  const { W, H, tall, FW, FH, cols, rows, mx, mz, X, Z, M: M9 } = o,
    NW = W / pitch,
    NH = H / pitch,
    kind = tall ? 'tall' : 'wide';
  const parts = [],
    cells = {},
    add = (id, o) => {
      parts.push({ id, ...o });
      return o;
    };
  // the name
  const g = K.name(kind),
    xs = g.dots.map((d) => d[0]),
    mid = (Math.min(...xs) + Math.max(...xs)) / 2,
    top = Math.max(...g.dots.map((d) => d[1])),
    rowsN = top,
    nz = -NH / 2 + head / pitch + 0.62;
  const last = g.letters.at(-1),
    end =
      g.dots[
        last.ids.find((i) => Math.hypot(g.dots[i][0] - last.x - (tall ? 2 : 3), g.dots[i][1] - last.y) < 0.02)
      ].slice();
  for (const d of g.dots) {
    d[0] -= mid;
    d[1] -= top;
  }
  const name = open(g, 0, nz, [0.12, 1], [1, 0]);
  {
    /* leave from the last G, not merely from the lowest place */ const ex = end[0] - mid,
      ez = nz + rowsN + 0.4;
    let b = 0,
      m = 1e9;
    name.pts.pop();
    name.pts.forEach((p, i) => {
      const d = Math.hypot(p[0] - ex, p[1] - ez);
      if (d < m) {
        m = d;
        b = i;
      }
    });
    let P = [...name.pts.slice(b), ...name.pts.slice(0, b)];
    if (P[1][0] < P.at(-1)[0]) P = [P[0], ...P.slice(1).reverse()];
    P.push(P[0].slice());
    const a = P[1],
      c = P.at(-2),
      l = Math.hypot(a[0] - c[0], a[1] - c[1]);
    Object.assign(name, { pts: P, at: P[0], dir: [(a[0] - c[0]) / l, (a[1] - c[1]) / l] });
  }
  add('name', { ...name, g, cx: 0, cz: nz });
  cells.name = { x: 0, z: 0, w: NW, h: NH };
  // the frames round it, each the shape of the window
  const cx = (NW + FW) / 2,
    cz = (NH + FH) / 2,
    put = (id, x, z) => (cells[id] = { x, z, w: FW, h: FH });
  put('work', cx, 0);
  put('draw', cx, cz);
  put('talks', 0, cz);
  put('sw', -cx, cz);
  put('studio', -cx, 0);
  put('nw', -cx, -cz);
  put('writing', 0, -cz);
  put('ne', cx, -cz);
  const corner = (x, y, c) => mx - Math.abs(x) + mz - Math.abs(y) >= c,
    R = M9 / 2 + 0.45;
  const seal = (g, id, x, z, n, h, c = {}) => {
    g.mended = mend(g);
    g.lines = K.single(g);
    return { id, ...open(g, x, z, n, h), g, cx: x, cz: z, ...c };
  };
  // a lattice with calm places in it. hole(x, y) says where nothing is drawn; y is up
  const carpet = (id, hole, n, h, s, { ways = 2, loose = 0.12, cut = 2, more } = {}) => {
    const g = K.lattice(cols, rows, (x, y) => corner(x, y, cut) && !hole(x, y));
    K.weave(g, rng(seed * 17 + s), { ways, loose });
    more?.(g);
    return seal(g, id, cells[id].x, cells[id].z, n, h, { cols, rows });
  };
  const mandala = (id, n, h, s, z = 0) =>
    seal(
      K.pattern(M9, seed * 7 + s, { ways: 8, cut: tall ? 2 : 3, loose: 0.16, tries: 6 }),
      id,
      cells[id].x,
      cells[id].z + z,
      n,
      h,
      { cols: M9, rows: M9 },
    );
  const star = (id, x, z, n, h, s, wide = 7, high = 7) => {
    const m = (wide - 1) / 2,
      k = (high - 1) / 2,
      g = K.lattice(wide, high, (x, y) => m - Math.abs(x) + k - Math.abs(y) >= (high < 5 ? 1 : 2));
    K.weave(g, rng(seed * 13 + s), { ways: wide === high ? 8 : 2, loose: 0.15 });
    return seal(g, id, x, z, n, h, { cols: wide, rows: high, star: true });
  };
  const plan = {
    parts,
    cells,
    half: [cx + FW / 2 + 2.9, cz + FH / 2 + 2.8],
    NW,
    NH,
    FW,
    FH,
    X,
    Z,
    mx,
    mz,
    M: M9,
    o,
    done: false,
  };
  yield plan;
  let at = name;
  const go = (via, p, o) => {
    parts.push({ id: 'to ' + p.id, ...string(at, via, p, o), chain: true, to: p.id });
    if (p.pts) parts.push(p);
    at = p;
  };
  const E = cells.work,
    S = { ...cells.draw, z: cells.draw.z + o.drawn.z },
    T = cells.talks,
    A = cells.sw,
    B = cells.studio,
    C = cells.nw,
    N = cells.writing,
    M = cells.ne,
    m = M9 / 2,
    zs = tall ? (Z + cz - FH / 2) / 2 : (Z + cz - m + 0.1) / 2,
    xs2 = tall ? (cx - m + 0.1 + X) / 2 : X + 3.4,
    ex = cx + FW / 2 + 2.9,
    ez = cz + FH / 2 + 2.8,
    sw = tall ? 7 : 9,
    sh = tall ? 7 : 3,
    bw = 5,
    bh = tall ? M9 : 7,
    out = { side: 1 },
    sx = sw / 2 - 0.1,
    bz = bh / 2 - 0.1,
    side = tall ? 2.2 : mx - 4;
  // round the yard, the way the sun goes
  const boxed = (b, x, z, a = 0.5, c = a) =>
      Math.abs(x - b.x) < b.w / 2 + a && Math.abs(z - b.z) < b.h / 2 + c,
    cat = o.cat;
  const HOLE = {
    work: (x, z) => Math.hypot(x / o.work.rx, z / o.work.rz) < 1,
    talks: (x, z) =>
      o.plates.some((q) => Math.hypot(x - q.x, z - q.z) < q.r + 0.12) ||
      (tall || o.flat
        ? z < o.talk.z + o.talk.h / 2 + 0.3 && Math.abs(x) < o.talk.w / 2 + 0.2
        : Math.abs(x) < 2.1 && z < -3.4),
    writing: (x, z) =>
      boxed(o.leaf, x, z, tall ? 0.15 : 0.12, 0.1) ||
      (tall ? boxed(o.blog, x, z, 0.1, 0.1) : Math.abs(x) < 2.1 && z < -3.4),
    studio: (x, z) =>
      Math.hypot(x - o.mark.x, z - o.mark.z) < o.mark.r + 0.35 ||
      (o.fuse && Math.hypot(x - o.fuse.x, z - o.fuse.z) < 0.85) ||
      boxed(o.say, x, z, 0.28, 0.32) ||
      (x > cat.x - 3.8 * cat.k && x < cat.x + 6.3 * cat.k && z < cat.z + 0.3 && z > cat.z - 8.4 * cat.k),
  };
  const hole = (id) => (x, y) => HOLE[id](x, -y),
    more = (g) => {
      const c = K.cat(),
        { k } = cat,
        ox = cat.x,
        oy = -cat.z,
        n = g.dots.length;
      g.cat = { n, k, ox, oy };
      g.r = g.dots.map(() => 0.4);
      for (const [x, y] of c.dots) {
        g.dots.push([ox + x * k, oy + y * k]);
        g.r.push(0.4 * k);
      }
      for (const [a, b, f] of c.bonds) g.bonds.push([a + n, b + n, f]);
    };
  if (tall) {
    const edge = S.x + FW / 2 + 0.85;
    const up = { side: -1 };
    go([], carpet('work', hole('work'), [-1, 0.45], [0, 1], 1), up);
    yield plan;
    go([], star('s1', E.x, zs, [-1, 0], [0, 1], 1, sw, sh), up);
    yield plan;
    go(
      [
        [E.x - 1.6, zs + sh / 2 + 0.5],
        [E.x + 1.8, zs + sh / 2 + 0.4],
        [edge, cells.draw.z - FH / 2 - 0.1],
        [edge, S.z - m],
        [edge + 0.1, S.z - 0.3],
      ],
      mandala('draw', [1, 0], [D, D], 2, o.drawn.z),
      up,
    );
    yield plan;
  } else {
    go([[(at.at[0] + E.x - X) / 2, at.at[1] + 1.3]], carpet('work', hole('work'), [-D, D], [D, D], 1), out);
    yield plan;
    go([[E.x - sx - 0.7, zs + 0.5]], star('s1', E.x, zs, [0, 1], [1, 0], 1, sw, sh));
    yield plan;
    go([], mandala('draw', [D, -D], [D, D], 2));
    yield plan;
  }
  go(
    tall
      ? [
          [S.x + FW / 2 + 0.5, S.z + 3.1],
          [S.x + FW / 2 + 0.7, cells.draw.z + FH / 2 - 2],
          [S.x + FW / 2 - 2, cells.draw.z + FH / 2 + 0.3],
          [S.x - FW / 2 + 1.6, cells.draw.z + FH / 2 + 0.4],
          [S.x - FW / 2 - 0.9, cells.draw.z + FH / 2 - 1.2],
        ]
      : [
          [S.x + R, S.z],
          [S.x + R * 0.72, S.z + R * 0.72],
          [S.x, S.z + R],
        ],
    star('s2', xs2, S.z, [0, 1], [-1, 0], 2, bw, bh),
    tall ? { side: -1 } : out,
  );
  yield plan;
  go([], carpet('talks', hole('talks'), [D, D], [-D, D], 2, tall ? { ways: 1 } : {}), out);
  yield plan;
  go(
    [
      [T.x + side, T.z + Z + 0.7],
      [T.x - side, T.z + Z + 0.7],
    ],
    star('s3', -xs2, T.z, [0, 1], [-1, 0], 3, bw, bh),
    out,
  );
  yield plan;
  go([], mandala('sw', [D, D], [-D, D], 3), out);
  yield plan;
  go(
    [
      [A.x, A.z + R],
      [A.x - R * 0.72, A.z + R * 0.72],
      [A.x - R, A.z],
    ],
    star('s4', B.x, zs, [-1, 0], [0, -1], 4, sw, sh),
    out,
  );
  yield plan;
  go(
    [],
    carpet('studio', hole('studio'), [-D, D], [-D, -D], 4, { ways: 1, loose: 0.3, cut: tall ? 1 : 2, more }),
    out,
  );
  yield plan;
  go([[B.x - X - 0.7, B.z]], star('s5', B.x, -zs, [-1, 0], [0, -1], 5, sw, sh), out);
  yield plan;
  go([[C.x - R, C.z]], mandala('nw', [-D, -D], [D, -D], 5), out);
  yield plan;
  go([[C.x, C.z - R]], star('s6', -xs2, C.z, [0, -1], [1, 0], 6, bw, bh), out);
  yield plan;
  go([], carpet('writing', hole('writing'), [-D, -D], [D, -D], 6), out);
  yield plan;
  go(
    [
      [N.x - side, N.z - Z - 0.7],
      [N.x + side, N.z - Z - 0.7],
    ],
    star('s7', xs2, N.z, [0, -1], [1, 0], 7, bw, bh),
    out,
  );
  yield plan;
  go([], mandala('ne', [-D, -D], [D, -D], 7), out);
  yield plan;
  go(
    [
      [M.x, M.z - R],
      [M.x + R * 0.72, M.z - R * 0.72],
      [M.x + R, M.z],
    ],
    star('s8', E.x, -zs, [1, 0], [0, 1], 8, sw, sh),
    out,
  );
  yield plan;
  const q = 3.2,
    fin = { id: 'rim', at: [ex, -ez + 6], dir: [0, 1] };
  go(
    [
      [ex - 0.3, -cz / 2 + 3],
      [ex, cz / 2],
      [ex, ez - q],
      [ex - q * 0.3, ez - q * 0.3],
      [ex - q, ez],
      [cx / 2, ez],
      [-cx / 2, ez],
      [-ex + q, ez],
      [-ex + q * 0.3, ez - q * 0.3],
      [-ex, ez - q],
      [-ex, cz / 2],
      [-ex, -cz / 2],
      [-ex, -ez + q],
      [-ex + q * 0.3, -ez + q * 0.3],
      [-ex + q, -ez],
      [-cx / 2, -ez],
      [cx / 2, -ez],
      [ex - q, -ez],
      [ex - q * 0.3, -ez + q * 0.3],
    ],
    fin,
    { side: -1, r: 0.74, gap: 1.72, lead: 1 },
  );
  parts.at(-1).id = 'rim';
  plan.done = true;
  return plan;
}
