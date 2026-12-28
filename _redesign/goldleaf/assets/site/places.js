/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The land, in plain numbers: x is left and right, y is up, s is how far along the way it lies.
import { rng, TAU, clamp, PIG, Sheet } from './pen.js';
import { PLANTS, IVY, WOUND, tree, coil } from './plants.js';
import { RIGS } from './beasts.js';
import { PROPS, tile } from './props.js';
import { versal } from './hand.js';
import { before, after } from './speller.js';
const hex = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16) / 255);
// the sheets that every painted part is cut from. When one is full, the next is begun
export class Atlas {
  constructor(sheets, q) {
    this.all = sheets;
    this.n = 0;
    this.s = sheets[0];
    this.q = q;
    this.x = this.y = this.row = 0;
    this.at = {};
  }
  put(name, w, h, k, draw, x0 = 0, y0 = 0) {
    k *= this.q;
    const W = Math.ceil(w * k) + 8,
      H = Math.ceil(h * k) + 8;
    if (this.x + W > this.s.w) {
      this.x = 0;
      this.y += this.row;
      this.row = 0;
    }
    if (this.y + H > this.s.h) {
      if (this.n === 0 && this.all.length === 1) this.all.push(new Sheet(this.s.w, this.s.h));
      if (++this.n >= this.all.length) {
        this.n--;
        return (this.at[name] = { u: [0, 0, 0, 0], w, h, p: 0 });
      }
      this.s = this.all[this.n];
      this.x = this.y = this.row = 0;
    }
    const s = this.s;
    s.both((c) => {
      c.save();
      c.beginPath();
      c.rect(this.x + 1, this.y + 1, W - 2, H - 2);
      c.clip();
    });
    s.at(this.x + 4 - x0 * k, this.y + 4 - y0 * k, k, 0, draw);
    s.both((c) => c.restore());
    this.at[name] = {
      u: [(this.x + 4) / s.w, (this.y + 4) / s.h, (this.x + 4 + w * k) / s.w, (this.y + 4 + h * k) / s.h],
      w,
      h,
      p: this.n,
    };
    this.x += W;
    this.row = Math.max(this.row, H);
    return this.at[name];
  }
}
// solid things: walls, roofs, the sides of letters
export class Stone {
  constructor() {
    this.v = [];
  }
  tri(a, b, c, uv, size, k, col, n = [0, 0], free = 0, seed = 0) {
    const [K, shade] = k;
    [a, b, c].forEach((p, i) => this.v.push(...p, ...uv[i], ...size, K, shade, free, seed, ...col, ...n));
  }
  quad(a, b, c, d, w, h, k, col, n, free, seed) {
    this.tri(
      a,
      b,
      c,
      [
        [0, 0],
        [w, 0],
        [w, h],
      ],
      [w, h],
      k,
      col,
      n,
      free,
      seed,
    );
    this.tri(
      a,
      c,
      d,
      [
        [0, 0],
        [w, h],
        [0, h],
      ],
      [w, h],
      k,
      col,
      n,
      free,
      seed,
    );
  }
  // x in the middle, y the foot, s the face you see first
  box(x, y, s, w, h, d, K, col, o = {}) {
    const c = hex(PIG[col] || col),
      a = x - w / 2,
      b = x + w / 2,
      t = y + h,
      e = s + d,
      f = o.free ?? 0,
      q = o.seed ?? x * 7 + s * 3 + y;
    this.quad([a, y, s], [b, y, s], [b, t, s], [a, t, s], w, h, [K, 1], c, [0, 0], f, q);
    this.quad([a, y, e], [a, y, s], [a, t, s], [a, t, e], d, h, [K, 0.8], c, [-0.45, 0], f, q + 1);
    this.quad([b, y, s], [b, y, e], [b, t, e], [b, t, s], d, h, [K, 0.62], c, [0.45, 0], f, q + 2);
    if (o.top !== 0)
      this.quad(
        [a, t, s],
        [b, t, s],
        [b, t, e],
        [a, t, e],
        w,
        d,
        [o.topK ?? 3, 1.16],
        o.top ? hex(PIG[o.top] || o.top) : c,
        [0, 0.45],
        f,
        q + 3,
      );
    return this;
  }
  tower(x, y, s, r, h, K, col, o = {}) {
    const n = o.n || 14,
      c = hex(PIG[col] || col),
      r2 = o.r2 ?? r,
      f = o.free ?? 0,
      U = (TAU * r) / n;
    for (let i = 0; i < n; i++) {
      const a = (i / n) * TAU,
        b = ((i + 1) / n) * TAU,
        m = (a + b) / 2,
        sh = 0.86 - 0.26 * Math.sin(m - 0.9) * 1 - 0.1 * Math.cos(m);
      this.quad(
        [x + Math.sin(a) * r, y, s - Math.cos(a) * r],
        [x + Math.sin(b) * r, y, s - Math.cos(b) * r],
        [x + Math.sin(b) * r2, y + h, s - Math.cos(b) * r2],
        [x + Math.sin(a) * r2, y + h, s - Math.cos(a) * r2],
        U,
        h,
        [K + 0.5, clamp(sh, 0.55, 1.12)],
        c,
        [Math.sin(m) * 0.5, 0],
        f,
        i * 0.0 + (o.seed || 0),
      );
    }
    return this;
  }
  cone(x, y, s, r, h, K, col, o = {}) {
    const n = o.n || 14,
      c = hex(PIG[col] || col),
      f = o.free ?? 0;
    for (let i = 0; i < n; i++) {
      const a = (i / n) * TAU,
        b = ((i + 1) / n) * TAU,
        m = (a + b) / 2,
        U = (TAU * r) / n,
        sh = clamp(0.9 - 0.3 * Math.sin(m - 0.7), 0.5, 1.2);
      this.tri(
        [x + Math.sin(a) * r, y, s - Math.cos(a) * r],
        [x + Math.sin(b) * r, y, s - Math.cos(b) * r],
        [x, y + h, s],
        [
          [i * U, 0],
          [(i + 1) * U, 0],
          [(i + 0.5) * U, h],
        ],
        [99, h],
        [K + 0.5, sh],
        c,
        [Math.sin(m) * 0.5, 0.25],
        f,
        o.seed || 0,
      );
    }
    return this;
  }
  teeth(x, y, s, w, d, k, col, o = {}) {
    const n = Math.max(2, Math.round(w / k / 2)),
      m = Math.max(1, Math.round(d / k / 2));
    for (let i = 0; i <= n; i++) {
      const X = x - w / 2 + k / 2 + ((w - k) * i) / n;
      this.box(X, y, s, k, k * 1.1, k * 0.8, 3, col, o);
      this.box(X, y, s + d - k * 0.8, k, k * 1.1, k * 0.8, 3, col, o);
    }
    for (let j = 1; j < m; j++)
      for (const X of [x - w / 2 + k * 0.4, x + w / 2 - k * 0.4])
        this.box(X, y, s + ((d - k) * j) / m, k * 0.8, k * 1.1, k, 3, col, o);
    return this;
  }
  // the sides of a letter, all round its outline
  edge(g, x, y, s, h, d, col, o = {}) {
    const c = hex(PIG[col] || col);
    for (const l of g.loops) {
      let L = 0;
      for (let i = 0; i < l.length; i++) {
        const p = l[i],
          q = l[(i + 1) % l.length],
          e = Math.hypot(q[0] - p[0], q[1] - p[1]) * h,
          nx = (-(q[1] - p[1]) * h) / (e || 1),
          ny = (-(q[0] - p[0]) * h) / (e || 1),
          A = [x + p[0] * h, y + (1 - p[1]) * h],
          B = [x + q[0] * h, y + (1 - q[1]) * h];
        const uv = [
            [L, 0],
            [L + e, 0],
            [L + e, d],
          ],
          sz = [999, d],
          k = [o.K ?? 2, 0.92 + 0.22 * ny - 0.22 * nx],
          n = [nx * 0.6, ny * 0.6];
        this.tri([...A, s], [...B, s], [...B, s + d], uv, sz, k, c, n, 1, 0);
        this.tri([...A, s], [...B, s + d], [...A, s + d], [uv[0], uv[2], [L, d]], sz, k, c, n, 1, 0);
        L += e;
      }
    }
    return this;
  }
}
// a castle small enough to be drawn whole
export function castle(S, x, s, k, o = {}) {
  const y = 0,
    w = 1.0 * k,
    wall = o.wall || 'stone',
    roof = o.roof || 'lapis',
    f = { free: o.free || 0 };
  S.box(x, y, s, w, 0.42 * k, 0.55 * k, 0, wall, f).teeth(x, 0.42 * k, s, w, 0.55 * k, 0.085 * k, wall, f);
  for (const [dx, ds, r, h] of [
    [-0.5, 0, 0.15, 0.62],
    [0.5, 0, 0.15, 0.62],
    [-0.5, 0.55, 0.15, 0.8],
    [0.5, 0.55, 0.15, 0.8],
  ]) {
    S.tower(x + dx * k, y, s + ds * k, r * k, h * k, 0, wall, f)
      .tower(x + dx * k, h * k, s + ds * k, r * 1.22 * k, 0.07 * k, 3, wall, { r2: r * 1.22 * k })
      .cone(x + dx * k, (h + 0.07) * k, s + ds * k, r * 1.34 * k, 0.4 * k, 1, roof, f);
  }
  S.box(x, 0.0, s + 0.22 * k, 0.36 * k, 0.95 * k, 0.3 * k, 0, o.keep || 'blush', f).teeth(
    x,
    0.95 * k,
    s + 0.22 * k,
    0.36 * k,
    0.3 * k,
    0.07 * k,
    o.keep || 'blush',
    f,
  );
  S.tower(x + 0.02 * k, 0.95 * k, s + 0.38 * k, 0.1 * k, 0.28 * k, 0, wall, f).cone(
    x + 0.02 * k,
    1.23 * k,
    s + 0.38 * k,
    0.15 * k,
    0.36 * k,
    1,
    o.top || 'red',
    f,
  );
}

// ---- the parts, painted once

// the pattern a versal is filled with: a white line inside the edge, and little white stems and berries
function letterFront(s, g, pig, o = {}) {
  const p = g.path,
    deep = { red: 'wine', lapis: 'night', gold: 'ochre', green: 'moss' }[pig],
    lit = { red: 'coral', lapis: 'sky', green: 'leaf' }[pig];
  s.line(p, 'ink', 0.05);
  s.line(p, 'gold', 0.046);
  s.line(p, 'ink', 0.013);
  s.fill(p, pig, { rule: 'evenodd' });
  s.clip(
    p,
    () => {
      if (pig !== 'gold') {
        const c = s.a,
          gr = c.createLinearGradient(0, 0, g.w * 0.3, 1);
        gr.addColorStop(0, PIG[lit]);
        gr.addColorStop(0.35, PIG[pig]);
        gr.addColorStop(1, PIG[deep]);
        c.globalAlpha = 0.55;
        c.fillStyle = gr;
        c.fillRect(-1, -1, 4, 4);
        c.globalAlpha = 1;
      }
      s.line(p, deep, 0.04, { a: 0.55, soft: true });
      if (pig === 'gold') return;
      s.line(p, 'white', 0.068);
      s.line(p, pig, 0.052);
      const r = rng(g.ch.charCodeAt(0) + (o.seed || 0)),
        spots = [];
      for (let i = 0; i < 900; i++) {
        const x = r() * g.w,
          y = r();
        if (!g.inside(x, y)) continue;
        const m = g.room(x, y);
        if (m > 0.046) spots.push([x, y, m]);
      }
      spots.sort((a, b) => b[2] - a[2]);
      const got = [];
      for (const q of spots) if (got.every((z) => Math.hypot(z[0] - q[0], z[1] - q[1]) > 0.115)) got.push(q);
      got.sort((a, b) => a[1] - b[1]);
      const T = 0.0062;
      const lines = new Path2D();
      got.forEach((q, i) => {
        const n = got
          .filter((z) => z !== q && z[1] >= q[1])
          .sort((a, b) => Math.hypot(a[0] - q[0], a[1] - q[1]) - Math.hypot(b[0] - q[0], b[1] - q[1]))[0];
        if (n && Math.hypot(n[0] - q[0], n[1] - q[1]) < 0.24) {
          const mx = (q[0] + n[0]) / 2,
            my = (q[1] + n[1]) / 2,
            dx = n[1] - q[1],
            dy = -(n[0] - q[0]),
            k = i % 2 ? 0.28 : -0.28;
          lines.moveTo(q[0], q[1]);
          lines.quadraticCurveTo(mx + dx * k, my + dy * k, n[0], n[1]);
        }
      });
      s.line(lines, 'white', T);
      got.forEach(([x, y, m], i) => {
        const R = Math.min(0.04, m * 0.62);
        s.dot(x, y, R + T, 'white');
        s.dot(x, y, R, i % 3 ? pig : deep);
        if (i % 3 === 0)
          s.dots(
            [0, 1, 2, 3].map((j) => [
              x + Math.cos(j * 1.571 + 0.785) * R * 0.48,
              y + Math.sin(j * 1.571 + 0.785) * R * 0.48,
            ]),
            R * 0.3,
            'white',
          );
        else if (i % 3 === 1) {
          s.dot(x, y, R * 0.55, 'white');
          s.dot(x, y, R * 0.3, 'gold');
        } else
          s.dots(
            [0, 1, 2].map((j) => [
              x + Math.cos(j * 2.094 - 1.571) * R * 0.45,
              y + Math.sin(j * 2.094 - 1.571) * R * 0.45,
            ]),
            R * 0.36,
            'white',
          );
      });
    },
    'evenodd',
  );
  s.line(p, 'ink', 0.01);
}
// a great initial: gold on its own painted field, in a frame, with leaves that will not stay inside it
function initial(s, g, W, H, ground, field, coils) {
  const b = 0.035;
  s.fill(`M0,0H${W}V${H}H0Z`, 'gold');
  s.line(`M.006,.006H${W - 0.006}V${H - 0.006}H.006Z`, 'ink', 0.012);
  s.fill(`M${b},${b}H${W - b}V${H - b}H${b}Z`, ground);
  const c = s.a;
  {
    const gr = c.createLinearGradient(0, 0, W, H);
    gr.addColorStop(0, PIG[field[0]]);
    gr.addColorStop(1, PIG[field[1]]);
    c.globalAlpha = 0.75;
    c.fillStyle = gr;
    c.fillRect(b, b, W - 2 * b, H - 2 * b);
    c.globalAlpha = 1;
  }
  s.clip(`M${b},${b}H${W - b}V${H - b}H${b}Z`, () => {
    const q = new Path2D(),
      k = 0.062;
    for (let i = 0; i < 40; i++)
      for (let j = 0; j < 40; j++) {
        const x = b + (i + (j % 2) / 2) * k,
          y = b + j * k * 0.8;
        if (x > W || y > H) continue;
        q.moveTo(x, y);
        q.arc(x, y, 0.0055, 0, TAU);
      }
    s.fill(q, 'white', { a: 0.75 });
  });
  s.line(`M${b},${b}H${W - b}V${H - b}H${b}Z`, 'ink', 0.01);
  s.line(`M${b * 1.75},${b * 1.75}H${W - b * 1.75}V${H - b * 1.75}H${b * 1.75}Z`, 'white', 0.006);
  coils.forEach((a) => coil(s, ...a));
  const gx = (W - g.w) / 2,
    gy = (H - 1) / 2;
  s.at(gx + g.dx, gy, 1, 0, () => {
    s.line(g.path, 'ink', 0.06);
    s.fill(g.path, 'gold', { rule: 'evenodd' });
    s.line(g.path, 'gold', 0.03);
    s.clip(
      g.path,
      () => {
        s.line(g.path, 'ink', 0.052, { a: 0.85 });
        s.line(g.path, 'gold', 0.04);
      },
      'evenodd',
    );
  });
}

export function paint(A, tall) {
  const G = {},
    set = tall
      ? {
          P: [0.62, 0.15],
          R: [0.44, 0.125],
          A: [0.44, 0.125],
          N: [0.45, 0.12],
          V: [0.46, 0.125],
          G2: [0.74, 0.165],
          A2: [0.62, 0.15],
          R2: [0.62, 0.15],
        }
      : {
          P: [0.92, 0.185],
          R: [0.76, 0.165],
          A: [0.76, 0.165],
          N: [0.8, 0.16],
          V: [0.8, 0.165],
          G2: [0.92, 0.185],
          A2: [0.78, 0.165],
          R2: [0.78, 0.165],
        };
  for (const [n, [k, t]] of Object.entries(set)) {
    const ch = n[0];
    G[n] = Object.assign(versal(ch, { k, t }), { dx: 0 });
  }
  const pad = 0.06,
    put = (name, g, pig, seed) => {
      A.put(name, g.w + pad * 2, 1 + pad * 2, 400, (s) =>
        s.at(pad, pad, 1, 0, () => letterFront(s, g, pig, { seed })),
      );
    };
  {
    const g = G.P,
      W = g.w + (tall ? 0.1 : 0.2),
      H = 1.16;
    g.W = W;
    g.H = H;
    g.dx = tall ? 0.01 : 0.02;
    A.put('P', W, H, 440, (s) =>
      initial(
        s,
        g,
        W,
        H,
        'lapis',
        ['lapis', 'night'],
        tall
          ? [
              [W * 0.6, 0.34, 0.15, 2.6, 1, 'rose', { leaf: ['green', 'coral', 'rose'] }],
              [W * 0.72, 0.86, 0.17, -1.2, -1, 'green', { leaf: ['leaf', 'coral', 'sky'] }],
            ]
          : [
              [W * 0.6, 0.37, 0.2, 2.6, 1, 'rose', { leaf: ['green', 'coral', 'rose'] }],
              [W * 0.7, 0.86, 0.235, -1.4, -1, 'green', { leaf: ['leaf', 'coral', 'sky'] }],
              [W * 0.1, 0.6, 0.1, 0.4, 1, 'coral', { leaf: ['leaf', 'sky'] }],
            ],
      ),
    );
  }
  {
    const g = (G.G = { ...G.G2 }),
      W = g.w + (tall ? 0.14 : 0.22),
      H = 1.16;
    g.W = W;
    g.H = H;
    A.put('G', W, H, 440, (s) =>
      initial(
        s,
        g,
        W,
        H,
        'wine',
        ['red', 'wine'],
        [
          [
            W * 0.53,
            0.55,
            tall ? 0.2 : 0.245,
            -0.5,
            -1,
            'green',
            { leaf: ['leaf', 'sky', 'straw'], eye: 'sky' },
          ],
          [W * 0.88, 0.2, 0.11, 1.6, 1, 'sky', { leaf: ['leaf', 'straw'], eye: 'red' }],
          [W * 0.12, 0.93, 0.1, 4.4, -1, 'sky', { leaf: ['leaf', 'straw'], eye: 'red' }],
          [W * 0.12, 0.2, 0.09, 1.4, 1, 'sky', { leaf: ['leaf', 'straw'], eye: 'red' }],
        ],
      ),
    );
  }
  put('R', G.R, 'red', 1);
  put('A', G.A, 'lapis', 2);
  put('N', G.N, 'red', 3);
  put('Ab', G.A, 'lapis', 4);
  put('V', G.V, 'red', 5);
  put('A2', G.A2, 'lapis', 6);
  put('R2', G.R2, 'red', 7);
  put('G2', G.G2, 'lapis', 8);
  for (const [n, [w, h, f]] of Object.entries(PLANTS)) A.put(n, w, h, 1.5, f);
  for (const [n, [w, h, f]] of Object.entries(IVY)) A.put(n, w, h, 1.3, f);
  for (const [n, [w, h, f]] of Object.entries(WOUND)) A.put(n, w, h, 1.0, f);
  for (const [n, R] of Object.entries(RIGS))
    for (const [p, [x0, y0, x1, y1], , f] of R.parts)
      A.put(n + '.' + p, x1 - x0, y1 - y0, SIZE[n] || 1.2, f, x0, y0);
  A.put('oak', 300, 430, 1.2, (s) => tree(s, 3));
  A.put('may', 300, 430, 1.0, (s) => tree(s, 8, 'leaf', 'straw'));
  for (const [n, [w, h, f]] of Object.entries(PROPS)) A.put(n, w, h, SIZE[n] || 1.1, f);
  for (const c of new Set(after)) {
    const [w, h, f] = tile(c, 1);
    A.put('tile' + c, w, h, 1.3, f);
  }
  for (const c of new Set(after.slice(before.length))) {
    const [w, h, f] = tile(c, 0);
    A.put('rule' + c, w, h, 1.3, f);
  }
  return G;
}
const SIZE = {
  mouse: 1.9,
  gosling: 1.4,
  moth: 1.2,
  jay: 1.2,
  hedgehog: 1.4,
  arcade: 1.15,
  handFront: 1.0,
  handBack: 0.5,
  cuff: 1.0,
  burst: 0.8,
  soot: 0.6,
  cloth: 1.05,
  stone1: 0.9,
  stone2: 0.9,
  flake: 1,
  apple: 1.2,
  sail: 0.9,
  tome: 1,
};

// ---- set pieces, in the round
export const gate = (S, x, s, w, k, o = {}) => {
  for (const q of [-1, 1])
    S.tower(x + q * (w + 0.3 * k), 0, s + 0.3 * k, 0.3 * k, 1.35 * k, 0, o.wall || 'stone')
      .tower(x + q * (w + 0.3 * k), 1.35 * k, s + 0.3 * k, 0.37 * k, 0.12 * k, 3, o.wall || 'stone')
      .cone(x + q * (w + 0.3 * k), 1.47 * k, s + 0.3 * k, 0.4 * k, 0.62 * k, 1, o.roof || 'red');
  S.box(x, 0.95 * k, s + 0.1 * k, w * 2 + 0.1 * k, 0.34 * k, 0.4 * k, 4, o.beam || 'lapis').teeth(
    x,
    1.29 * k,
    s + 0.1 * k,
    w * 2 - 0.1 * k,
    0.4 * k,
    0.1 * k,
    o.wall || 'stone',
  );
};
export const mill = (S, x, s, k) => {
  S.tower(x, 0, s, 0.46 * k, 1.35 * k, 0, 'stone', { r2: 0.33 * k, n: 16 })
    .tower(x, 1.35 * k, s, 0.4 * k, 0.07 * k, 3, 'coral')
    .cone(x, 1.42 * k, s, 0.42 * k, 0.46 * k, 1, 'wine', { n: 16 });
};
export const bridge = (S, x, s, w, d) => {
  const n = 9;
  for (let i = 0; i < n; i++) {
    const a = i / n,
      b = (i + 1) / n,
      h = (t) => 0.3 * Math.sin(Math.PI * t),
      s0 = s + d * a,
      s1 = s + d * b;
    S.quad(
      [x - w, h(a), s0],
      [x + w, h(a), s0],
      [x + w, h(b), s1],
      [x - w, h(b), s1],
      w * 2,
      d / n,
      [6, 1.05],
      hex(PIG.straw),
      [0, 0.3],
      0,
      i,
    );
    for (const q of [-1, 1])
      S.box(x + q * w, h(a) - 0.02, s0, 0.12, 0.26, d / n + 0.004, 0, 'stone', { topK: 3 });
  }
  for (const q of [-1, 1])
    for (const e of [0, 1])
      S.box(x + q * w, 0, s + d * e - 0.12, 0.22, 0.5, 0.22, 0, 'blush').cone(
        x + q * w,
        0.5,
        s + d * e - 0.01,
        0.17,
        0.26,
        1,
        'lapis',
        { n: 8 },
      );
};
// the castle they have not finished
export const works = (S, x, s, k) => {
  const W = 'stone';
  S.tower(x - 1.15 * k, 0, s + 0.5 * k, 0.24 * k, 1.42 * k, 0, W)
    .tower(x - 1.15 * k, 1.42 * k, s + 0.5 * k, 0.3 * k, 0.1 * k, 3, W)
    .cone(x - 1.15 * k, 1.52 * k, s + 0.5 * k, 0.32 * k, 0.6 * k, 1, 'lapis');
  S.tower(x + 1.2 * k, 0, s + 0.5 * k, 0.26 * k, 1.22 * k, 0, 'blush')
    .tower(x + 1.2 * k, 1.22 * k, s + 0.5 * k, 0.32 * k, 0.1 * k, 3, 'blush')
    .cone(x + 1.2 * k, 1.32 * k, s + 0.5 * k, 0.34 * k, 0.6 * k, 1, 'green');
  S.box(x, 0, s + 0.44 * k, 2.3 * k, 0.72 * k, 0.1 * k, 0, W).teeth(
    x,
    0.72 * k,
    s + 0.44 * k,
    2.3 * k,
    0.16 * k,
    0.09 * k,
    W,
  );
  S.box(x + 0.1 * k, 0, s + 0.2 * k, 1.0 * k, 1.42 * k, 0.24 * k, 0, 'blush').teeth(
    x + 0.1 * k,
    1.42 * k,
    s + 0.2 * k,
    1.0 * k,
    0.24 * k,
    0.1 * k,
    'blush',
  );
  for (const [dx, h, c] of [
    [-0.42, 1.78, 'red'],
    [0.62, 1.62, 'lapis'],
  ])
    S.tower(x + dx * k, 0, s + 0.2 * k, 0.17 * k, h * k, 0, W)
      .tower(x + dx * k, h * k, s + 0.2 * k, 0.22 * k, 0.08 * k, 3, W)
      .cone(x + dx * k, (h + 0.08) * k, s + 0.2 * k, 0.24 * k, 0.5 * k, 1, c);
  for (const q of [-1, 1])
    S.box(x + q * 0.98 * k, 0, s, 1.02 * k, 0.48 * k, 0.16 * k, 0, W).teeth(
      x + q * 0.98 * k,
      0.48 * k,
      s,
      1.02 * k,
      0.16 * k,
      0.09 * k,
      W,
    );
  S.box(x, 0.0, s - 0.05 * k, 0.56 * k, 0.7 * k, 0.26 * k, 0, 'blush').teeth(
    x,
    0.7 * k,
    s - 0.05 * k,
    0.56 * k,
    0.26 * k,
    0.09 * k,
    'blush',
  );
  for (const q of [-1, 1])
    (S.tower(x + q * 0.34 * k, 0, s, 0.13 * k, 0.86 * k, 0, W).cone(
      x + q * 0.34 * k,
      0.86 * k,
      s,
      0.18 * k,
      0.36 * k,
      1,
      'red',
      { n: 10 },
    ),
      S.tower(x + q * 1.58 * k, 0, s + 0.06 * k, 0.24 * k, 0.82 * k, 0, q > 0 ? W : 'blush')
        .tower(x + q * 1.58 * k, 0.82 * k, s + 0.06 * k, 0.3 * k, 0.09 * k, 3, W)
        .cone(x + q * 1.58 * k, 0.91 * k, s + 0.06 * k, 0.32 * k, 0.52 * k, 1, q > 0 ? 'lapis' : 'red'));
};
export const desk = (S, x, s, w, h, d, col = 'brown') => {
  S.box(x, 0, s, w, h, d, 6, col, { topK: 6, top: 'ochre' });
  const y = h + 0.003,
    c = [0.95, 0.9, 0.78];
  S.quad(
    [x - w * 0.33, y, s + d * 0.1],
    [x + w * 0.02, y, s + d * 0.1],
    [x + w * 0.02, y, s + d * 0.86],
    [x - w * 0.33, y, s + d * 0.86],
    w * 0.35,
    d * 0.76,
    [3, 1.1],
    c,
    [0, 0.3],
    0,
    3,
  );
};
export const shelf = (S, x, y, s, w, d) => {
  S.box(x, y - 0.06, s, w, 0.06, d, 6, 'brown', { topK: 6, top: 'ochre' });
};

// ---- where the name stands. L: the page, as laid out
export function name(L, G) {
  const tall = L.tall,
    items = [],
    r = rng(11),
    put = (name, x, y, s, k, o = {}) => {
      const it = { name, x, y, s, k, rot: 0, flip: 0, free: 1, a: 1, px: 0.5, py: 0, seed: r() * 50, ...o };
      items.push(it);
      return it;
    };
  // two rows on the road, the far one bigger
  const row = (list, w, h, d, grp) => {
    const S = new Stone(),
      gap = tall ? 0.045 : 0.085,
      wide = list.reduce((a, [n, g]) => a + (g.W || g.w), 0) + gap * (list.length - 1);
    let x = (-wide / 2) * h;
    const s = L.D - w;
    for (const [n, g, big] of list) {
      const W = (g.W || g.w) * h,
        H = (big ? g.H : 1) * h;
      if (big) {
        S.box(x + W / 2, 0, s, W, H, d, 4, n === 'P' ? 'red' : 'lapis', { top: 'gold', topK: 2, free: 1 });
        put(n, x + W / 2, 0, s - 0.004, h, { grp, w: g.W, h: g.H });
      } else {
        S.edge(g, x, 0, s, h, d, n[0] === 'A' || n === 'G2' ? 'night' : 'wine', { K: 5 });
        put(n, x + W / 2, -0.06 * h, s - 0.004, h, { grp, w: g.w + 0.12, h: 1.12 });
      }
      x += W + gap * h;
    }
    return S;
  };
  const A = row(
      [
        ['P', G.P, 1],
        ['R', G.R],
        ['A', G.A],
        ['N', G.N],
        ['Ab', G.A],
        ['V', G.V],
      ],
      L.w1,
      L.h1,
      0.13,
      1,
    ),
    B = row(
      [
        ['G', G.G, 1],
        ['A2', G.A2],
        ['R2', G.R2],
        ['G2', G.G2],
      ],
      L.w2,
      L.h2,
      0.3,
      2,
    );
  return { A, B, items };
}
