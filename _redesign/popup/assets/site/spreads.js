// The five spreads. Each one is a different way of folding card, and each has something to pull, turn or press.
import * as T from './kit/three.min.js';
import { TAU, clamp, mix, smooth, rng } from './kit/shape.js';
import { V, join, Many, drawn } from './kit/geo.js';
import { write, ink } from './kit/strokes.js';
import {
  circle,
  arc,
  rect,
  round,
  star,
  move,
  smoothed,
  strip,
  card,
  both,
  word,
  vee,
  lid,
  fan,
  honeycomb,
  page,
} from './paper.js';

const PI = Math.PI,
  D = PI / 180,
  OPEN = page(PI),
  M = new T.Matrix4(),
  N4 = new T.Matrix4(),
  Q = new T.Quaternion(),
  E = new T.Euler(),
  ONE = V(1, 1, 1);
const put = (x, y, z, rx = 0, ry = 0, rz = 0, s = 1) =>
  N4.compose(
    V(x, y, z),
    Q.setFromEuler(E.set(rx, ry, rz)),
    typeof s === 'number' ? ONE.clone().multiplyScalar(s) : V(...s),
  );
const spring = (o, to, dt, k = 90, c = 9) => {
    const n = Math.max(1, Math.ceil(dt / 0.012));
    dt /= n;
    for (let i = 0; i < n; i++) {
      o.v += ((to - o.x) * k - o.v * c) * dt;
      o.x += o.v * dt;
    }
    return o.x;
  },
  sp = (x = 0) => ({ x, v: 0 });
const wavy = (x0, x1, h, a, n, seed = 1) => {
    const r = rng(seed),
      top = [];
    for (let i = 0; i <= n; i++) top.push([mix(x1, x0, i / n), h + a * (r() * 2 - 1)]);
    return [[x0, 0], [x1, 0], ...smoothTop(top)];
  },
  smoothTop = (p) =>
    new T.CatmullRomCurve3(p.map((q) => V(q[0], q[1]))).getPoints(p.length * 5).map((q) => [q.x, q.y]);

// what every spread can do
export class Pop {
  constructor(w, name) {
    this.w = w;
    this.name = name;
    const [S, Z] = w.tight
      ? {
          name: [0.76, -5.6],
          studio: [1.02, -6],
          stage: [0.76, -7.6],
          type: [1.02, -6.4],
          city: [0.76, -4.6],
        }[name]
      : [1, -0.5];
    this.S = S;
    this.Z0 = Z;
    Object.assign(w, w.stock());
    this.cut = w.cut;
    this.flat = 1;
    this.group = new T.Group();
    this.steps = [];
    this.pull = this.wait = 0;
    this.goals = {};
    this.grab = [];
    this.t = 0;
    this.shake = sp();
  }
  mesh(g, mat = this.w.paper) {
    const m = new T.Mesh(g, mat);
    m.castShadow = m.receiveShadow = true;
    m.matrixAutoUpdate = false;
    m.frustumCulled = false;
    this.group.add(m);
    return m;
  }
  each(f) {
    this.steps.push(f);
  }
  v(at, al, art, be) {
    const [l, r] = Array.isArray(art) && !Array.isArray(art[0]) ? art : both(art),
      o = { L: l && this.mesh(l), R: r && this.mesh(r), rest: vee(OPEN, at, al * D, be), kids: [] };
    this.each((f) => {
      const s = (o.s = vee(f, at, al * D, be));
      if (o.L) o.L.matrix.copy(s.L);
      if (o.R) o.R.matrix.copy(s.R);
    });
    o.R4 = (x) => (x < 0 ? o.s.L : o.s.R);
    return o;
  }
  lid(v, h, art) {
    const rest = v.rest.behind.th,
      [l, r] = both(art),
      o = { L: l && this.mesh(l), R: r && this.mesh(r), rest: lid(v.rest, h, rest) };
    this.each(() => {
      const s = (o.s = lid(v.s, h, rest));
      if (o.L) o.L.matrix.copy(s.L);
      if (o.R) o.R.matrix.copy(s.R);
    });
    o.R4 = (x) => (x < 0 ? o.s.L : o.s.R);
    return o;
  }
  on(v, g, x, f, mat) {
    const m = this.mesh(g, mat);
    this.each((_, dt) => {
      m.matrix.copy(v.R4(x)).multiply(f(dt, m));
    });
    return m;
  } // a piece riveted to one side of a fold, free to move
  handle(m, o) {
    this.grab.push({ m, ...o });
    return m;
  }
  tab(x, z, c, label, key = 'pull', far = 2.1) {
    // a strip that comes out of a slit in the page
    const { w } = this,
      g = join([
        card(
          [...arc(0, 3.1, 0.62, 180, 0, 16).map(([a, b]) => [a, b]), [0.62, -1], [-0.62, -1]].reverse(),
          c,
          { t: 0.07 },
        ),
        card(
          move(
            [
              [-0.3, 0.16],
              [0.3, 0.16],
              [0, -0.26],
            ],
            0,
            3.05,
            PI,
          ),
          '#fffaf0',
          { z: 0.07, t: 0.02 },
        ),
        card(rect(-0.11, 2.45, 0.22, 0.5), '#fffaf0', { z: 0.07, t: 0.02 }),
      ]),
      m = this.mesh(g),
      slit = this.mesh(card(round(-0.78, -0.07, 1.56, 0.14, 0.06), '#120c08', { t: 0.015, edge: '#120c08' }));
    this.idle = 0;
    this.each((f, dt) => {
      const on = f.th > PI - 0.3;
      this.nudge = on && !this.used ? this.t : 0;
      const hint = this.used ? 0 : Math.max(0, Math.sin(this.t * 1.7)) ** 6 * 0.12,
        s = w.tight ? 0.8 : 1;
      const base = M.makeBasis(V(1, 0, 0), V(0, 0, 1), V(0, -1, 0));
      m.matrix.makeBasis(
        V(Math.cos(this.right), Math.sin(this.right), 0),
        V(0, 0, 1),
        V(Math.sin(this.right), -Math.cos(this.right), 0),
      );
      m.matrix.setPosition(x * Math.cos(this.right), x * Math.sin(this.right) + 0.012, 0);
      m.matrix.multiply(put(0, z - 2.35 + (this[key] + hint) * far, -0.075, 0, 0, 0, 1));
      slit.matrix.copy(m.matrix).multiply(N4.makeTranslation(0, 0, 0));
      slit.matrix
        .makeBasis(
          V(Math.cos(this.right), Math.sin(this.right), 0),
          V(0, 0, 1),
          V(Math.sin(this.right), -Math.cos(this.right), 0),
        )
        .setPosition(x * Math.cos(this.right), x * Math.sin(this.right) + 0.01, z);
    });
    this.handle(m, { kind: 'pull', key, axis: () => V(0, 0, 1), length: far, label });
    m.renderOrder = 1;
    this.tabAt = [x, z];
    this.tabMesh = m;
    return m;
  }
  update(f, dt, right) {
    this.right = right;
    this.t += dt;
    this.flat = smooth(1.1, 2.7, f.th);
    const c = Math.cos(f.th / 2),
      s1 = Math.sin(right),
      c1 = Math.cos(right),
      a = right + f.th;
    this.cut[0].normal.set(-s1, c1, 0);
    this.cut[1].normal.set(Math.sin(a), -Math.cos(a), 0);
    for (const s of this.steps) s(f, dt);
  }
}

/* the name: two rows of cut letters in front of a sun that opens like a fan */
function name(w) {
  const p = new Pop(w, 'name'),
    sun = (at, n, R, wedge, cols) => {
      const g = (c) => {
          const a = wedge * D,
            pts = [
              [0, 0],
              [R, 0],
              ...arc(
                R * Math.cos(a / 2),
                R * Math.sin(a / 2),
                R * Math.sin(a / 2) * 1.02,
                -90 + wedge / 2,
                90 + wedge / 2,
                10,
              ),
              [R * Math.cos(a), R * Math.sin(a)],
            ];
          return card(pts, c, { t: 0.04 });
        },
        m = cols.map((c) => new Many(g(c), w.paper, n));
      m.forEach((q) => p.group.add(q.mesh));
      p.each((f) => {
        m.forEach((q) => q.clear());
        fan(f, at, n, wedge * D, (i, k) => {
          const q = m[i % m.length];
          q.set(q.mesh.count, k);
        });
        m.forEach((q) => q.done());
      });
    };
  sun(-5.75, 26, w.tight ? 8.9 : 7.3, 13, ['#f2a21f', '#fbc64f']);
  sun(-5.35, 18, w.tight ? 6 : 4.5, 18, ['#e2481f', '#f0672f']);
  const tall = w.tight ? 1.34 : 1,
    up = (L) => L.map((g) => g.scale(1, tall, 1)),
    H = 3.25,
    A = word('PRANAV', {
      height: H,
      weight: 0.125,
      t: 0.07,
      y: H / 2 + 0.62,
      gap: 0.2,
      crease: 3,
      c: '#fffdf6',
    }),
    A2 = word('PRANAV', {
      height: H,
      weight: 0.185,
      t: 0.05,
      y: H / 2 + 0.62,
      z: -0.16,
      gap: 0.2,
      crease: 3,
      c: '#12363f',
    });
  const hill = (x, h, a, s) => wavy(-x, x, h, a, 14, s),
    back = p.v(
      -3.75,
      81,
      both([[hill(9.3, 0.86, 0.12, 3), '#12363f', { z: -0.16 }]]).map((g, i) =>
        join([g, ...up([A[i], A2[i]])]),
      ),
    );
  p.v(-2.75, 81, [
    [hill(9.5, 0.82, 0.3, 5), '#1f7a5c'],
    [hill(9.0, 0.42, 0.2, 8), '#56a868', { z: 0.14 }],
  ]);
  const G = 3.85,
    B = word('GARG', {
      height: G,
      weight: 0.12,
      t: 0.07,
      y: G / 2 + 0.55,
      gap: 0.2,
      crease: 2,
      c: '#fffdf6',
    }),
    B2 = word('GARG', {
      height: G,
      weight: 0.175,
      t: 0.05,
      y: G / 2 + 0.55,
      z: -0.16,
      gap: 0.2,
      crease: 2,
      c: '#12363f',
    });
  const front = p.v(
    0.55,
    81,
    both([[hill(8.6, 0.74, 0.12, 9), '#12363f', { z: -0.16 }]]).map((g, i) =>
      join([g, ...up([B[i], B2[i]])]),
    ),
  );
  p.v(1.0, 81, [[wavy(-8.9, 8.9, 0.34, 0.16, 26, 4), '#e2481f']]);
  const flower = (x, y, s, c) => [
    [star(x, y, 0.42 * s, 0.2 * s, 7), c, { z: 0.1 }],
    [circle(x, y, 0.15 * s, 14), '#fbc64f', { z: 0.16 }],
  ];
  p.v(1.0, 81, [
    ...[-8.3, -7.4, 7.5, 8.4].flatMap((x, i) => [
      [
        strip(
          [
            [x, 0],
            [x + 0.1, 0.5],
            [x, 1.0 + (i % 2) * 0.4],
          ],
          0.09,
        ),
        '#1f7a5c',
        { z: 0.06 },
      ],
      ...flower(x, 1.05 + (i % 2) * 0.4, 1.15, i % 2 ? '#fffdf6' : '#f59a8b'),
    ]),
  ]);
  // clouds on slides, and a flock on wires that the tab sends round the sun
  const cloud = (s) =>
    card(
      smoothed(
        [
          [-1.5, 0],
          [-1.7, 0.45],
          [-1.1, 0.75],
          [-0.7, 1.2],
          [0, 1.15],
          [0.45, 1.45],
          [1.1, 1.1],
          [1.25, 0.7],
          [1.8, 0.5],
          [1.6, 0],
        ].map(([x, y]) => [x * s, y * s]),
        4,
      ),
      '#fffdf6',
    );
  p.on(back, cloud(1.05), -1, () => put(-6.6 + Math.sin(p.t * 0.23) * 0.5, 5.0, -0.75));
  p.on(back, cloud(0.8), 1, () => put(6.9 + Math.sin(p.t * 0.19 + 2) * 0.5, 5.9, -0.9));
  p.on(back, cloud(0.6), 1, () => put(4.6 + Math.sin(p.t * 0.27 + 1) * 0.4, 7.3, -1.1));
  const wing = [
      [0, 0.05],
      [0.35, 0.32],
      [0.85, 0.28],
      [1.25, 0.02],
      [0.75, 0.02],
      [0.3, -0.16],
      [0, -0.12],
    ],
    cols = ['#fffdf6', '#fffdf6', '#fbc64f', '#fffdf6', '#f59a8b', '#fffdf6', '#fffdf6'],
    fly = sp();
  cols.forEach((c, i) => {
    const g = card(wing, c, { t: 0.035 }),
      body = card(
        smoothed(
          [
            [-0.12, -0.55],
            [0, 0.75],
            [0.12, -0.55],
            [0, -0.35],
          ],
          5,
        ),
        c,
        { t: 0.05 },
      ),
      L = p.mesh(g),
      R = p.mesh(g),
      Bd = p.mesh(body),
      wire = p.mesh(card(rect(-0.012, 0, 0.024, 1), '#2a2a2a', { t: 0.02, edge: '#2a2a2a' })),
      k = i / (cols.length - 1),
      phase = i * 1.7;
    p.each((f, dt) => {
      if (!i) spring(fly, p.pull, dt, 26, 7);
      const a = (170 - k * 74 - fly.x * 88 - Math.sin(p.t * 0.5 + phase) * 3) * D,
        r = 1.02 + (i % 2) * 0.12 + Math.sin(p.t * 0.9 + phase) * 0.02,
        x = Math.cos(a) * r * 8.0,
        y = 2.9 + Math.sin(a) * r * 5.0,
        flap = Math.sin(p.t * (3 + fly.v * 2) + phase) * (0.35 + Math.min(0.5, Math.abs(fly.v) * 0.3)) + 0.35,
        s = 0.8,
        base = back.R4(x).clone(),
        dir = -0.6 + k * 0.2 - fly.x * 0.5;
      for (const [m, sx] of [
        [L, -1],
        [R, 1],
      ]) {
        m.matrix
          .copy(base)
          .multiply(put(x, y, 0.35, -0.5, 0, dir))
          .multiply(new T.Matrix4().makeRotationY(-sx * flap))
          .multiply(new T.Matrix4().makeScale(sx * s, s, s));
      }
      Bd.matrix.copy(base).multiply(put(x, y, 0.35, -0.5, 0, dir, s));
      const X = x * 0.5,
        Y = 2.9 + (y - 2.9) * 0.5;
      wire.matrix
        .copy(base)
        .multiply(put(X, Y, -0.4, 0, 0, Math.atan2(-(x - X), y - Y), [1, Math.hypot(x - X, y - Y), 1]));
    });
  });
  p.print = (x, W, Hh) => {
    x.fillStyle = '#17606a';
    x.fillRect(-W, -Hh, 2 * W, 2 * Hh);
    x.save();
    x.translate(0, -3.4 * p.S + p.Z0);
    for (let i = 0; i < 46; i++) {
      const a = (i / 46) * TAU;
      x.fillStyle = i % 2 ? '#1c6d76' : '#145661';
      x.beginPath();
      x.moveTo(0, 0);
      x.lineTo(Math.cos(a) * 30, Math.sin(a) * 30);
      x.lineTo(Math.cos(a + TAU / 46) * 30, Math.sin(a + TAU / 46) * 30);
      x.fill();
    }
    x.restore();
  };
  p.tab(w.tight ? 8.6 : 8.55, 1.75, '#e2481f', 'Send the birds round the sun');
  return p;
}

// cut a finished piece along the crease, so that any letter can stand on the fold
const cleave = (g) => {
  const s0 = g.index ? g.toNonIndexed() : g,
    names = Object.keys(s0.attributes),
    pi = names.indexOf('position');
  return [-1, 1].map((side) => {
    const out = names.map(() => []),
      P = s0.attributes.position;
    for (let i = 0; i < P.count; i += 3) {
      const tri = [0, 1, 2].map((k) =>
          names.map((n) => {
            const a = s0.attributes[n],
              z = a.itemSize;
            return Array.from(a.array.subarray((i + k) * z, (i + k + 1) * z));
          }),
        ),
        poly = [];
      tri.forEach((a, k) => {
        const b = tri[(k + 1) % 3],
          xa = a[pi][0] * side,
          xb = b[pi][0] * side;
        if (xa >= 0) poly.push(a);
        if (xa >= 0 !== xb >= 0) {
          const t = xa / (xa - xb);
          poly.push(a.map((v, j) => v.map((q, m) => q + (b[j][m] - q) * t)));
        }
      });
      for (let k = 1; k + 1 < poly.length; k++)
        for (const v of [poly[0], poly[k], poly[k + 1]]) v.forEach((q, j) => out[j].push(...q));
    }
    const h = new T.BufferGeometry();
    names.forEach((n, j) =>
      h.setAttribute(n, new T.BufferAttribute(new Float32Array(out[j]), s0.attributes[n].itemSize)),
    );
    return h;
  });
};

/* the studio: its mark, folded, and in front of it the snow where the next game is being made. The bomb is a honeycomb ball and
   its fuse is a tab. Fizz holds the last two letters. When the bomb goes off, the letters come down as another word */
function studio(w) {
  const p = new Pop(w, 'studio'),
    tall = w.tight,
    K = tall ? 0.82 : 0.74,
    c0 = 4.9,
    b0 = 4.25,
    CY = c0 * K,
    BY = b0 * K,
    R = 2.75 * K,
    ZB = tall ? -1.5 : -4.1,
    up = (art) => both(art).map((g) => g && g.scale(K, K, K));
  const flare = (n, a, b, c, z, tw) => [star(0, c0, a, b, n, tw), c, { z }],
    b1 = p.v(ZB - 0.6, 80, up([flare(18, 6.7, 4.9, '#ffd465', -0.3)])),
    v = p.v(
      ZB,
      80,
      up([
        [circle(0, c0, 4.75, 72), '#f4f0e6', { z: -0.1 }],
        [circle(0, c0, 4.12, 72), '#ff5a1f', { z: 0.02 }],
        [rect(-2.6, 0, 5.2, 0.7), '#f4f0e6', { z: -0.1 }],
      ]),
    ),
    ball = honeycomb(R, 40, 9, '#26272e');
  p.group.add(ball);
  ball.matrixAutoUpdate = false;
  p.each(() => {
    const s = v.s,
      n = V().crossVectors(s.xr, s.c);
    ball.matrix
      .makeBasis(s.xr, s.c, n)
      .setPosition(s.o.clone().addScaledVector(s.c, BY).addScaledVector(n, 0.1));
    ball.open.value = s.front.th;
  });
  // the crack in its face: a small fold of its own, held off the front leaf
  const crack = up([
      [
        [
          [-0.62, 0.95],
          [-0.02, 0.6],
          [-0.28, 0.22],
          [0.52, -0.02],
          [0.2, -0.4],
          [0.95, -0.98],
          [0.02, -0.52],
          [0.28, -0.14],
          [-0.5, 0.1],
          [-0.2, 0.5],
        ].map(([x, y]) => [x * 1.25, y * 1.25]),
        '#f4f0e6',
        {},
      ],
    ]).map((g) => p.mesh(g)),
    dir = (s, a) =>
      s.xr.clone().multiplyScalar(Math.cos(a)).addScaledVector(V().crossVectors(s.xr, s.c), Math.sin(a));
  p.each(() => {
    const s = v.s,
      th = s.front.th,
      th0 = v.rest.front.th,
      m = dir(s, th / 2),
      o = s.o
        .clone()
        .addScaledVector(s.c, BY + 0.75 * K)
        .addScaledVector(m, R + 0.02),
      bend = (((PI / 2) * th) / th0) * 1.12;
    crack.forEach((q, i) => {
      const X = dir(s, th / 2 + (i ? -1 : 1) * bend);
      if (!i) X.negate();
      q.matrix.makeBasis(X, s.c, V().crossVectors(X, s.c)).setPosition(o);
    });
  });
  // cap, fuse and the asterisk
  const capG = join([
      card(move(round(-0.95, -0.42, 1.9, 0.84, 0.16), 1.75, 6.95, -33.5 * D), '#26272e', {
        z: 1.05,
        t: 0.3,
        edge: '#3b3e47',
      }),
      card(move(round(-0.7, -0.5, 1.4, 0.6, 0.1), 1.52, 6.55, -33.5 * D), '#17181c', {
        z: 0.9,
        t: 0.3,
        edge: '#2b2d35',
      }),
    ]).scale(K, K, K),
    cap = p.on(v, capG, 1, () => put(0, 0, 0));
  const fuseG = card(
      strip(
        smoothTop([
          [1.7, 6.5],
          [2.15, 7.35],
          [2.8, 8.1],
          [3.75, 8.3],
        ]),
        0.3,
      ),
      '#c9a477',
      { z: 1.12, t: 0.08 },
    ).scale(K, K, K),
    arms = (r, l, n = 6) =>
      join(
        Array.from({ length: n }, (_, i) =>
          card(move(round(-r, 0, 2 * r, l, r * 0.98), 0, 0, (i * TAU) / n), '#f4f0e6', {
            t: 0.09,
            edge: '#fff',
          }),
        ),
      ),
    starB = join(
      [0, 1, 2, 3, 4, 5].map((i) =>
        card(move(round(-0.4, 0, 0.8, 1.36, 0.38), 0, 0, (i * TAU) / 6), '#15161a', {
          z: -0.09,
          t: 0.07,
          edge: '#15161a',
        }),
      ),
    ),
    starG = join([arms(0.25, 1.18), starB, card(circle(0, 0, 0.3, 24), '#ff5a1f', { z: 0.1, t: 0.05 })]),
    slide = sp(),
    tw = sp();
  const off = () => [slide.x * 1.15 * K, slide.x * 0.75 * K],
    fuse = p.on(v, fuseG, 1, (dt) => {
      spring(slide, p.pull, dt, 140, 16);
      return put(off()[0], off()[1], 0);
    }),
    ast = p.on(v, starG, 1, (dt) => {
      spring(tw, p.pull * 2.2 + (p.hot || 0) * Math.sin(p.t * 40) * 0.3, dt, 60, 4);
      return put(
        4.05 * K + off()[0],
        8.35 * K + off()[1],
        1.25 * K,
        0.1 * Math.sin(p.t * 1.3),
        0.16 * Math.sin(p.t),
        tw.x + Math.sin(p.t * 0.8) * 0.06,
        K * 1.12 * (1 + (p.hot || 0) * 0.12 * Math.sin(p.t * 33)),
      );
    });
  p.handle(ast, {
    kind: 'pull',
    axis: () => v.s.xr.clone().multiplyScalar(0.84).addScaledVector(v.s.c, 0.54),
    length: 1.6 * K,
    label: 'Pull the fuse',
    size: 1.5,
  });
  p.star = ast;

  // snow between the bomb and the letters
  const W = tall ? 7.1 : 9.3,
    ice = (x0, x1, h, s) => {
      const r = rng(s),
        t = [];
      for (let x = x1; x > x0; x -= 0.7 + r() * 0.9)
        t.push([x, h(x) * (0.75 + r() * 0.35)], [x - 0.25 - r() * 0.3, h(x) * (0.62 + r() * 0.2)]);
      return [[x0, 0], [x1, 0], ...t, [x0, h(x0) * 0.5]];
    },
    side = (x) => Math.max(0, Math.abs(x) - 2.4) / (W - 2.4);
  const ZR = tall ? 2.75 : 0.3,
    Z1 = ZB + (tall ? 1.05 : 1.15),
    Z2 = tall ? 0.3 : -2.05;
  p.v(Z1, 80, [
    [ice(-W, W, (x) => 1.0 + side(x) * 2.5, 3), '#6aa9d6', {}],
    [ice(-W + 0.6, W - 0.4, (x) => 0.75 + side(x) * 1.7, 6), '#8fcdec', { z: 0.2 }],
  ]);
  const mid = p.v(Z2, 80, [
    [ice(-W, W, (x) => 0.75 + side(x) * 1.25, 11), '#b6e1f6', {}],
    [ice(-W + 0.3, W, (x) => 0.5 + side(x) * 0.85, 15), '#e2f5fd', { z: 0.2 }],
  ]);
  // the letters. C, A and T stand; E and R lie flat until Fizz lets go of them
  const tk = tall ? 0.87 : 0.86,
    row = p.v(ZR, 82, [[rect(-1, 0, 2, 0.06), '#eefaff']]),
    X = [-2, -1, 0, 1, 2].map((i) => i * 2.45 * tk),
    LET = 'CATER',
    st = [...LET].map((ch, i) => {
      const late = i > 2,
        g = join([
          card(round(-1.12, 0, 2.24, 2.5, 0.42), late ? '#ffcb3d' : '#ffffff', {
            t: 0.3,
            edge: late ? '#f0a81c' : '#cfe3f2',
          }),
          word(ch, { height: 1.42, weight: 0.15, t: 0.05, z: 0.3, y: 1.26, c: '#14234a', square: false }),
        ]).scale(tk, tk, tk),
        o = {
          at: i,
          from: i,
          k: 1,
          high: 0,
          spin: 0,
          jump: sp(),
          up: sp(late ? 0 : 1),
          all: p.mesh(g),
          half: cleave(g).map((h) => p.mesh(h)),
        };
      for (const m of [o.all, ...o.half]) p.handle(m, { kind: 'press', tile: i });
      return o;
    });
  const FIVE = ['TRACE', 'REACT', 'CRATE', 'CARET', 'CATER'],
    THREE = ['ACT', 'CAT'],
    turnM = new T.Matrix4(),
    A = V(),
    B = V();
  let now = 'CAT',
    nth = 0,
    was = 0,
    wave = 9;
  const send = (text, high, spin) => {
    [...LET].forEach((ch, i) => {
      const o = st[i],
        s = text.indexOf(ch);
      o.from = o.at;
      o.at = s < 0 ? i : s;
      if (o.from === o.at && !spin) return;
      o.k = -Math.abs(o.from - 2) * 0.05;
      o.high = high * (0.8 + ((i * 7) % 5) * 0.12);
      o.spin = spin * (i % 2 ? 1 : -1);
    });
    now = text;
  };
  p.each((f, dt) => {
    const n = p.wait > 0.3 ? 1 : 0;
    if (n !== was) {
      was = n;
      const home = st.every((o, i) => o.at === i);
      if (!home) send('CATER', 1.6, 0);
      now = n ? 'CATER' : 'CAT';
      if (n) wave = -0.35;
    }
    const w0 = wave;
    wave += dt;
    st.forEach((o, i) => {
      if (w0 < i * 0.08 && wave >= i * 0.08) o.jump.v = 8;
      const flying = o.k < 1;
      if (flying) {
        o.k = Math.min(1, o.k + dt / 1.1);
        if (o.k >= 1) {
          o.jump.v = 5;
          o.spin = 0;
        }
      }
      const s = o.at,
        late = s > 2,
        k = clamp(o.k),
        split = s === 2 && o.k >= 1;
      spring(o.jump, 0, dt, 120, 7);
      spring(o.up, late ? smooth(0.35 + (s - 3) * 0.2, 0.6 + (s - 3) * 0.2, p.wait) : 1, dt, 120, 9);
      const y = Math.abs(o.jump.x),
        lie = (((1 - Math.min(1.12, o.up.x)) * -PI) / 2) * p.flat ** 2;
      o.all.visible = !split;
      o.half.forEach((m, j) => {
        m.visible = split;
        if (split) m.matrix.copy(j ? row.s.R : row.s.L).multiply(put(0, y, 0));
      });
      if (split) return;
      const base = row.R4(X[s]);
      o.all.matrix.copy(base).multiply(put(X[s], y + (1 - o.up.x) * 0.05, 0, lie, 0, o.jump.x * 0.1));
      if (flying) {
        const e = k * k * (3 - 2 * k),
          arc4 = 4 * k * (1 - k),
          c = 1.25 * tk;
        A.set(X[o.from], 0, 0).applyMatrix4(row.R4(X[o.from]));
        B.set(X[s], 0, 0).applyMatrix4(base);
        A.sub(B).multiplyScalar(1 - e);
        A.y += arc4 * o.high;
        A.z += arc4 * o.high * 0.22;
        turnM
          .makeTranslation(0, c, 0)
          .multiply(N4.makeRotationFromEuler(E.set(o.spin * e * TAU, 0, o.spin * e * TAU)))
          .multiply(N4.makeTranslation(0, -c, 0));
        o.all.matrix.multiply(turnM);
        const el = o.all.matrix.elements;
        el[12] += A.x;
        el[13] += A.y;
        el[14] += A.z;
      }
    });
  });
  // Fizz
  const body = smoothed(
      [
        [-1.75, 0],
        [-2.0, 1.4],
        [-1.75, 3.2],
        [-1.25, 4.5],
        [0, 5.15],
        [1.25, 4.5],
        [1.75, 3.2],
        [2.0, 1.4],
        [1.75, 0],
        [0, -0.12],
      ],
      6,
    ),
    belly = smoothed(
      [
        [-1.25, 0.3],
        [-1.4, 1.5],
        [-1.2, 2.7],
        [-0.75, 3.3],
        [-1.0, 3.9],
        [-0.55, 4.4],
        [0, 4.05],
        [0.55, 4.4],
        [1.0, 3.9],
        [0.75, 3.3],
        [1.2, 2.7],
        [1.4, 1.5],
        [1.25, 0.3],
        [0, 0.1],
      ],
      6,
    ),
    eye = (s) => [
      [circle(s * 0.5, 3.85, 0.17, 18, 0.22), '#132347', { z: 0.3 }],
      [circle(s * 0.5 + 0.05, 3.93, 0.06, 10), '#fff', { z: 0.36 }],
      [circle(s * 0.86, 3.4, 0.2, 16, 0.13), '#ffb1a1', { z: 0.24 }],
    ];
  const fizz = join(
      [
        [body, '#2f7fe0', {}],
        [belly, '#fdfdfa', { z: 0.16 }],
        ...eye(-1),
        ...eye(1),
        [
          smoothed(
            [
              [-0.36, 3.62],
              [0, 3.82],
              [0.36, 3.62],
              [0, 3.2],
            ],
            5,
          ),
          '#ffb62e',
          { z: 0.42 },
        ],
        [
          smoothed(
            [
              [-1.5, 0],
              [-0.7, 0.32],
              [-0.25, 0.02],
              [-0.9, -0.14],
            ],
            5,
          ),
          '#ffb62e',
          { z: 0.46 },
        ],
        [
          smoothed(
            [
              [1.5, 0],
              [0.7, 0.32],
              [0.25, 0.02],
              [0.9, -0.14],
            ],
            5,
          ),
          '#ffb62e',
          { z: 0.46 },
        ],
      ].map(([q, c, o]) => card(q, c, o)),
    ),
    arm = sp(),
    hop = sp(),
    hide = sp(),
    FB = new T.Matrix4(),
    [stand, fx, fs] = tall ? [mid, -4.9, 0.9] : [row, -7.35, 0.66];
  p.handle(
    p.on(stand, fizz, fx, (dt) => {
      spring(hop, 0, dt, 120, 7);
      spring(arm, p.wait, dt, 70, 6);
      const k = p.state === 'gone' ? clamp(p.when / 1.25) : 1,
        e = k * k * (3 - 2 * k);
      spring(hide, p.state === 'lit' || (p.state === 'gone' && p.when < 0.25) ? 1 : 0, dt, 130, 15);
      return FB.copy(
        put(
          fx,
          Math.abs(hop.x) + 4 * k * (1 - k) * 2.6,
          0.12,
          0,
          e * TAU * 2,
          Math.sin(p.t * 1.6) * 0.02 + (k < 1 ? 0 : (p.dizzy || 0) * Math.sin(p.t * 7) * 0.12),
          fs,
        ),
      );
    }),
    { kind: 'press', tile: 'fizz' },
  );
  const flip = smoothed(
    [
      [0, 0.2],
      [0.42, -0.2],
      [0.62, -1.2],
      [0.3, -2.0],
      [-0.12, -1.2],
      [-0.25, -0.2],
    ],
    6,
  );
  for (const s of [-1, 1])
    p.on(stand, card(flip, '#2468c4', { t: 0.06 }), fx, () =>
      M.multiplyMatrices(
        FB,
        put(
          s * mix(1.62, 1.35, hide.x),
          3.05,
          mix(-0.12, 0.55, clamp(hide.x * 1.5)),
          0,
          0,
          s * mix(0.32 + arm.x * 1.9 + 0.06 * Math.sin(p.t * 2 + s), -2.25, hide.x),
          [s, 1, 1],
        ),
      ),
    );
  p.hop = (i) => {
    if (i === 'fizz') {
      hop.v = 10;
      st.forEach((o) => {
        if (o.up.x > 0.5) o.jump.v += 3;
      });
      return;
    }
    st.forEach((o, k) => {
      if (k === i) o.jump.v = 9;
      else if (o.up.x > 0.5) o.jump.v += 5 / (1 + Math.abs(o.at - st[i].at));
    });
  };
  p.press = (ch) => {
    const i = LET.indexOf(ch.toUpperCase());
    if (ch.length === 1 && i >= 0) p.hop(i);
  };
  p.v(ZR + 0.8, 82, [
    [ice(-W + 0.1, W - 0.1, (x) => (Math.abs(x) > W * 0.72 ? 0.8 : 0.28), 21), '#ffffff', {}],
  ]);
  // wait long enough and he lets go without being asked
  let still = 0;
  p.each((f, dt) => {
    p.dizzy = Math.max(0, (p.dizzy || 0) - dt * 0.45);
    if (p.waited || f.th < PI - 0.05) return;
    still += dt;
    if (p.goals.wait != null || p.wait > 0.1) p.waited = true;
    else if (still > 4.5 && p.state === 'whole') {
      p.waited = true;
      p.goals.wait = 1;
    }
  });

  // what happens next: the mark turns to confetti, hangs, lands, and puts itself back
  const N = w.phone ? 1500 : 3000,
    bits = new Many(
      card(rect(-0.11, -0.075, 0.22, 0.15), '#ffffff', { t: 0.012, edge: '#fff' }),
      w.paperTint,
      N,
      { colours: true },
    ),
    r = rng(5),
    home = [];
  bits.mesh.castShadow = true;
  p.group.add(bits.mesh);
  const Y = V(),
    hue = ['#ff5a1f', '#ff5a1f', '#ffd465', '#c0f79e', '#f4f0e6', '#ff8a4f'];
  for (let i = 0; i < N; i++) {
    const k = i / N;
    let x, y, z, c;
    if (k < 0.5) {
      const a = r() * TAU,
        q = Math.sqrt(r()) * 4.7;
      x = Math.cos(a) * q;
      y = c0 + Math.sin(a) * q;
      z = 0.1;
      c = q > 4.12 ? '#f4f0e6' : '#ff5a1f';
    } else if (k < 0.86) {
      const a = r() * PI,
        u = r() * 2 - 1,
        q = Math.sqrt(1 - u * u) * 2.75;
      x = Math.cos(a) * q;
      y = b0 + u * 2.75;
      z = Math.sin(a) * q;
      c = r() < 0.3 ? '#3b3e47' : '#1b1c21';
    } else {
      x = 1.6 + r() * 2.8;
      y = 6.6 + r() * 2.2;
      z = 1.2;
      c = r() < 0.5 ? '#f4f0e6' : hue[i % 6];
    }
    home.push({
      h: V(x * K, y * K, z * K),
      p: V(),
      v: V(),
      q: [r() * TAU, r() * TAU, r() * TAU],
      w: [(r() - 0.5) * 14, (r() - 0.5) * 14, (r() - 0.5) * 9],
      d: r(),
      end: V(),
      fall: 0.7 + r() * 0.7,
    });
    bits.put(0, 0, 0, 0, 0, 0, 0);
    bits.tint(i, new T.Color(c));
  }
  bits.done();
  bits.mesh.visible = false;
  const left = new Many(
    card(rect(-0.11, -0.075, 0.22, 0.15), '#ffffff', { t: 0.012, edge: '#fff' }),
    w.paperTint,
    160,
    { colours: true },
  );
  left.clear();
  left.done();
  p.group.add(left.mesh);
  p.each((f) => {
    left.mesh.visible = f.th > PI - 0.4;
  });
  const big = [b1.L, b1.R, v.L, v.R, ball, ...crack, cap, fuse, ast],
    burst = p.v(
      ZB + 0.2,
      80,
      up([
        flare(16, 8.2, 4.6, '#ffd465', 0.1),
        flare(14, 6.1, 3.5, '#ff5a1f', 0.3),
        flare(12, 4.0, 2.2, '#f4f0e6', 0.5),
      ]),
    ),
    bm = [burst.L, burst.R];
  p.state = 'whole';
  p.when = 0;
  p.hot = 0;
  p.bang = () => {
    if (p.state === 'gone') return;
    p.state = 'gone';
    p.when = 0;
    p.count = (p.count || 0) + 1;
    p.dizzy = 1;
    w.shake(1);
    w.thump = 1;
    const L = p.wait > 0.5 ? FIVE : THREE;
    let t;
    do t = L[nth++ % L.length];
    while (t === now);
    send(t, tall ? 7 : 5.2, 1);
    for (const b of home) {
      const m = b.h.x < 0 ? v.s.L : v.s.R;
      b.p.copy(b.h).applyMatrix4(m);
      Y.copy(b.p)
        .sub(V(0, BY - 1.4, ZB - 0.6))
        .normalize();
      const k = 9 + r() * 19;
      b.v.set(Y.x * k + (r() - 0.5) * 7, Y.y * k * 0.75 + 5 + r() * 9, Y.z * k * 0.8 + 2 + r() * 9);
      b.down = false;
    }
  };
  p.each((f, dt) => {
    const flat = f.th < PI - 0.25;
    if (p.state === 'whole') {
      if (p.pull > 0.93 && !flat) {
        p.state = 'lit';
        p.when = 0;
      }
    } else if (flat && p.state !== 'whole') {
      p.state = 'whole';
      p.pull = 0;
      p.used = true;
    }
    p.when += dt;
    p.hot = p.state === 'lit' ? smooth(0, 0.5, p.when) : 0;
    if (p.state === 'lit' && p.when > 0.75) p.bang();
    const gone = p.state === 'gone',
      T0 = 3.6;
    for (const m of big) m.visible = !gone;
    bits.mesh.visible = gone;
    const s = gone ? smooth(0, 0.07, p.when) * (1 - smooth(0.22, 0.5, p.when)) : 0;
    for (const m of bm) {
      m.visible = s > 0.01;
      if (m.visible)
        m.matrix
          .multiply(N4.makeTranslation(0, CY, 0))
          .multiply(new T.Matrix4().makeScale(s, s, 1))
          .multiply(new T.Matrix4().makeTranslation(0, -CY, 0));
    }
    if (!gone) return;
    p.pull = Math.max(0, p.pull - dt * 1.5);
    for (let i = 0; i < N; i++) {
      const b = home[i],
        m = b.h.x < 0 ? v.s.L : v.s.R,
        k = clamp((p.when - T0 - b.d * 0.9) / 1.1);
      if (k <= 0) {
        if (!b.down) {
          const q = Math.exp(-dt * 1.9),
            fl = Math.sin(p.when * 7 + b.d * 40);
          b.v.multiplyScalar(q);
          b.v.y -= 15 * dt * b.fall;
          b.v.x += fl * 9 * dt;
          b.v.z += Math.cos(p.when * 6 + b.d * 30) * 9 * dt;
          b.p.addScaledVector(b.v, dt);
          for (let j = 0; j < 3; j++) b.q[j] += b.w[j] * dt * (0.3 + Math.min(1, b.v.length() * 0.2));
          const g =
            Math.abs(b.p.x) < w.PW / p.S && Math.abs(b.p.z + p.Z0 / p.S) < w.PH / 2 / p.S
              ? 0.03 + b.d * 0.05
              : -1.1 / p.S;
          if (b.p.y < g) {
            b.p.y = g;
            b.down = true;
            b.q[0] = PI / 2;
            b.q[1] = 0;
          }
          b.end.copy(b.p);
        }
        bits.put(b.p.x, b.p.y, b.p.z, b.q[0], b.q[1], b.q[2], 1, 1, 1, i);
      } else {
        const e = k * k * (3 - 2 * k);
        Y.copy(b.h).applyMatrix4(m);
        bits.put(
          mix(b.end.x, Y.x, e),
          mix(b.end.y, Y.y, e) + Math.sin(k * PI) * (2 + b.d * 3),
          mix(b.end.z, Y.z, e),
          b.q[0] * (1 - e) + e * TAU,
          e * 6,
          b.q[2] * (1 - e),
          1,
          1,
          1,
          i,
        );
      }
    }
    bits.done();
    if (p.when > T0 + 2.1) {
      for (let i = 0, n = 0; i < N && n < 40; i += 23) {
        const b = home[i];
        if (Math.abs(b.end.x) > 9 || b.end.z > ZR + 1 || !b.down) continue;
        if (left.mesh.count >= 160) break;
        const k = left.mesh.count;
        left.put(b.end.x, 0.03, b.end.z, PI / 2, 0, b.q[2], 1, 1, 1, k);
        left.tint(k, new T.Color(hue[k % 6]));
        left.mesh.count = k + 1;
        n++;
      }
      left.done();
      p.state = 'whole';
      p.pull = 0;
      p.used = true;
      p.shake.v += 6;
      w.quiver(0.5);
    }
  });
  p.finish = () => {
    if (p.waited) return;
    p.waited = true;
    p.wait = 1;
    was = 1;
    now = 'CATER';
    st.forEach((o) => {
      o.up.x = 1;
      o.up.v = 0;
    });
    arm.x = 1;
  };
  p.print = (x, PW, PH) => {
    x.fillStyle = '#10151e';
    x.fillRect(-PW, -PH, 2 * PW, 2 * PH);
    const q = rng(9);
    x.save();
    x.translate(0, p.Z0 + (ZB - 0.6) * p.S);
    x.scale(p.S, p.S);
    for (const [R, c] of [
      [9.6, '#151c28'],
      [7.8, '#1b2433'],
      [6, '#222d3f'],
    ]) {
      x.fillStyle = c;
      x.beginPath();
      star(0, 0, R, R * 0.8, 24).forEach((a, i) => x[i ? 'lineTo' : 'moveTo'](...a));
      x.fill();
    }
    x.restore();
    for (let i = 0; i < 170; i++) {
      const a = q(),
        s = 0.02 + a * a * 0.07;
      x.fillStyle = i % 9 ? '#5b6a80' : ['#c0f79e', '#ffd465', '#ff5a1f'][i % 3];
      const X = (q() * 2 - 1) * PW,
        Y = -PH + q() * (PH + p.Z0 + (ZR + 3) * p.S);
      x.beginPath();
      if (i % 9) x.arc(X, Y, s, 0, 7);
      else {
        for (let k = 0; k < 6; k++) {
          x.save();
          x.translate(X, Y);
          x.rotate((k * TAU) / 6);
          x.rect(-0.02, 0, 0.04, 0.13);
          x.restore();
        }
      }
      x.fill();
    }
    // the floe that the letters stand on, printed on the page
    x.save();
    x.translate(0, p.Z0);
    x.scale(p.S, p.S);
    for (const [grow, c] of [
      [0.3, '#4d86ad'],
      [0, '#a7d6ee'],
    ]) {
      const g = rng(6),
        P = [];
      for (let i = 0; i <= 14; i++) {
        const u = -1 + i / 7;
        P.push([u * (W + grow), ZR + 1.35 + grow + Math.abs(u) * 1.15 + (g() - 0.5) * 0.5]);
      }
      for (let i = 14; i >= 0; i--) {
        const u = -1 + i / 7;
        P.push([u * (W + grow), Z1 - 0.3 - grow + Math.abs(u) * 1.2]);
      }
      x.fillStyle = c;
      x.beginPath();
      P.forEach((a, i) => x[i ? 'lineTo' : 'moveTo'](...a));
      x.fill();
    }
    x.restore();
  };
  p.tab(
    tall ? 6.62 : 9.0,
    ZR + (tall ? 0.55 : 1.2),
    '#f0a81c',
    'Wait for the last two letters',
    'wait',
    tall ? 1.3 : 2.1,
  );
  return p;
}

/* the day job: a stage. The tab opens the curtains and puts my hand up, the wheel changes the slide */
function stage(w) {
  const p = new Pop(w, 'stage'),
    arch = [
      [-8.4, 0],
      [-6.7, 0],
      ...arc(0, 3.7, 6.7, 180, 0, 40, 2.5),
      [6.7, 0],
      [8.4, 0],
      [8.4, 6.2],
      [6.2, 7.1],
      [2.6, 7.45],
      ...arc(0, 7.4, 1.6, 0, 180, 16, 1.15),
      [-2.6, 7.45],
      [-6.2, 7.1],
      [-8.4, 6.2],
    ],
    gold = '#f0b43c',
    red = '#b3202c';
  const b = p.v(-4.9, 81, [
    [rect(-8, 0, 16, 6.6), '#23304f', { holes: [round(0.75, 0.75, 5.0, 3.1, 0.1)] }],
    [round(0.5, 0.5, 5.5, 3.6, 0.15), '#f7f1e2', { z: 0.06, holes: [round(0.8, 0.8, 4.9, 3.0, 0.1)] }],
  ]);
  // three slides on one wheel, seen through a window
  const disc = drawn(1024, 1024, (x, W) => {
    x.fillStyle = '#e9e2cf';
    x.fillRect(0, 0, W, W);
    x.translate(512, 512);
    for (let i = 0; i < 3; i++) {
      x.save();
      x.rotate((i * TAU) / 3);
      x.fillStyle = ['#2f7fe0', '#1f7a5c', '#d8402c'][i];
      x.beginPath();
      x.moveTo(0, 0);
      x.arc(0, 0, 505, -PI / 2 - PI / 3, -PI / 2 + PI / 3);
      x.fill();
      x.translate(0, -285);
      x.lineWidth = 15;
      x.lineCap = x.lineJoin = 'round';
      x.strokeStyle = x.fillStyle = '#fffaf0';
      if (i === 0) {
        x.fillRect(-150, -52, 120, 104);
        x.fillRect(-32, -30, 44, 16);
        x.fillRect(-32, 14, 44, 16);
        x.beginPath();
        x.moveTo(-150, 0);
        x.lineTo(-205, 0);
        x.stroke();
        x.beginPath();
        x.roundRect(40, -62, 122, 124, 14);
        x.stroke();
        x.beginPath();
        x.moveTo(162, 0);
        x.lineTo(205, 0);
        x.stroke();
      }
      if (i === 1) {
        for (const s of [-1, 1]) {
          x.beginPath();
          x.moveTo(s * 105, -72);
          x.quadraticCurveTo(s * 145, -72, s * 145, -34);
          x.quadraticCurveTo(s * 145, 0, s * 178, 0);
          x.quadraticCurveTo(s * 145, 0, s * 145, 34);
          x.quadraticCurveTo(s * 145, 72, s * 105, 72);
          x.stroke();
        }
        for (let k = 0; k < 4; k++) x.fillRect(-78 + (k % 2) * 28, -56 + k * 34, 110 - (k % 3) * 24, 13);
      }
      if (i === 2) {
        x.beginPath();
        x.moveTo(-190, 78);
        x.lineTo(-120, 18);
        x.lineTo(-66, 44);
        x.lineTo(10, -48);
        x.stroke();
        x.beginPath();
        x.moveTo(44, -30);
        x.lineTo(76, -66);
        x.lineTo(146, -66);
        x.lineTo(178, -30);
        x.lineTo(111, 52);
        x.closePath();
        x.fill();
        x.strokeStyle = '#d8402c';
        x.lineWidth = 7;
        x.beginPath();
        x.moveTo(44, -30);
        x.lineTo(178, -30);
        x.moveTo(84, -30);
        x.lineTo(111, 48);
        x.lineTo(138, -30);
        x.stroke();
      }
      x.restore();
    }
  });
  const teeth = Array.from({ length: 96 }, (_, i) => {
      const a = (i / 96) * TAU,
        r = i % 4 < 2 ? 4.15 : 3.98;
      return [Math.cos(a) * r, Math.sin(a) * r];
    }),
    wm = w.printed(disc),
    wheelG = card(teeth, '#ffffff', { t: 0.06, edge: '#fff' });
  {
    const P = wheelG.attributes.position,
      U = wheelG.attributes.uv;
    for (let i = 0; i < P.count; i++) U.setXY(i, P.getX(i) / 8.3 + 0.5, P.getY(i) / 8.3 + 0.5);
  }
  const turn = sp();
  p.slide = 0;
  const wheel = p.on(
    b,
    wheelG,
    1,
    (dt) => {
      spring(turn, (p.slide * TAU) / 3, dt, 60, 11);
      return put(3.25, 0.0, -0.16, 0, 0, -turn.x);
    },
    wm,
  );
  p.handle(wheel, { kind: 'wheel', label: 'Next talk' });
  // curtains fold up like a concertina
  const folds = 9,
    pleat = (s) =>
      join(
        Array.from({ length: folds }, (_, i) =>
          card(rect(i * 0.78 * s - (s < 0 ? 0.78 : 0), 0, 0.78, 6.4), i % 2 ? '#a81b28' : '#c62a35', {
            z: i % 2 ? 0 : 0.12,
            t: 0.05,
          }),
        ),
      ),
    open = sp(0.2),
    mid = p.v(-3.2, 81, [
      [rect(-7.6, 6.0, 15.2, 0.8), red],
      [rect(-8, 0, 0.7, 6.6), red],
      [rect(7.3, 0, 0.7, 6.6), red],
    ]);
  for (const s of [-1, 1])
    p.on(mid, pleat(-s), s, (dt) => {
      if (s < 0) spring(open, p.pull, dt, 40, 9);
      const k = mix(0.66, 0.2, clamp(open.x));
      return put(s * 7.35, 0.1, 0.1, 0, 0, 0, [k, 1, 1]);
    });
  // the speaker, on the left half of the stage
  const me = p.v(-2.35, 81, [[rect(-7.4, 0, 14.8, 0.55), '#7a4526']]),
    hand = sp(),
    sk = '#b9774a',
    shirt = '#ff5a1f',
    body = join([
      card(
        smoothed(
          [
            [-0.62, 0],
            [-0.72, 1.5],
            [-0.9, 2.15],
            [-0.4, 2.45],
            [0.4, 2.45],
            [0.9, 2.15],
            [0.72, 1.5],
            [0.62, 0],
          ],
          5,
        ),
        shirt,
      ),
      card(rect(-0.2, 2.3, 0.4, 0.5), sk, { z: 0.03 }),
      card(circle(0, 3.12, 0.56, 26, 0.64), sk, { z: 0.08 }),
      card(
        smoothed(
          [
            [-0.6, 3.1],
            [-0.62, 3.6],
            [-0.2, 3.92],
            [0.35, 3.85],
            [0.64, 3.45],
            [0.58, 3.1],
            [0.44, 3.42],
            [-0.2, 3.5],
          ],
          5,
        ),
        '#1c1512',
        { z: 0.15 },
      ),
      card(circle(-0.2, 3.1, 0.055, 10), '#1c1512', { z: 0.16 }),
      card(circle(0.2, 3.1, 0.055, 10), '#1c1512', { z: 0.16 }),
      card(arc(0, 2.93, 0.17, 200, 340, 8).concat(arc(0, 2.93, 0.11, 340, 200, 8)), '#1c1512', { z: 0.16 }),
    ]);
  p.on(me, body, -1, () => put(-3.1, 0.5, 0.15, 0, 0, Math.sin(p.t * 1.1) * 0.015));
  const armG = join([
    card(
      smoothed(
        [
          [-0.2, 0.1],
          [0.2, 0.1],
          [0.17, -1.2],
          [-0.17, -1.2],
        ],
        4,
      ),
      '#e64a12',
    ),
    card(circle(0, -1.35, 0.24, 16), sk, { z: 0.02 }),
    ...[-0.14, -0.05, 0.04, 0.13].map((x, i) =>
      card(round(x - 0.045, -1.86 + (i % 3 ? 0 : 0.07), 0.09, 0.4, 0.04, 3), sk, { z: 0.02 }),
    ),
  ]);
  p.on(me, armG, -1, (dt) => {
    spring(hand, clamp((p.pull - 0.55) / 0.4), dt, 70, 6);
    return put(-3.82, 2.5, 0.3, 0, 0, -0.18 - hand.x * 2.75 + hand.x * Math.sin(p.t * 6) * 0.13, 1.02);
  });
  p.on(me, armG.clone(), -1, () => put(-2.38, 2.5, 0.3, 0, 0, 0.22 + Math.sin(p.t * 1.3) * 0.05, 1.02));
  p.on(
    me,
    join([
      card(
        [
          [-1.05, 0],
          [1.05, 0],
          [1.25, 1.75],
          [-1.25, 1.75],
        ],
        '#d99a4e',
      ),
      card(rect(-1.4, 1.7, 2.8, 0.25), '#a96a2c', { z: 0.06 }),
      card(star(0, 0.95, 0.42, 0.16, 6), '#fbe6bb', { z: 0.06 }),
      card(
        strip(
          [
            [0.5, 1.9],
            [0.62, 2.35],
            [0.4, 2.62],
          ],
          0.07,
        ),
        '#1c1512',
        { z: 0.1 },
      ),
      card(circle(0.36, 2.68, 0.13, 12), '#1c1512', { z: 0.1 }),
    ]),
    -1,
    () => put(-3.1, 0, 0.75),
  );
  p.v(
    -1.45,
    81,
    [[arch, gold, { holes: [] }]].map(([a]) => [a, gold, { t: 0.08 }]),
  );
  p.v(-1.45, 81, [
    [
      [
        [-8.1, 0.3],
        [-6.98, 0.3],
        ...arc(0, 3.7, 6.98, 180, 0, 40, 2.78),
        [6.98, 0.3],
        [8.1, 0.3],
        [8.1, 6.0],
        [6.1, 6.85],
        [2.4, 7.1],
        [-2.4, 7.1],
        [-6.1, 6.85],
        [-8.1, 6.0],
      ],
      red,
      { z: 0.1 },
    ],
    [star(0, 7.45, 0.72, 0.3, 6), '#fffaf0', { z: 0.16 }],
    ...[-5.4, -3.6, 3.6, 5.4].map((x) => [
      circle(x, 6.72 - Math.abs(x) * 0.05, 0.17, 14),
      '#fbe6bb',
      { z: 0.16 },
    ]),
  ]);
  // the audience
  const crowd = (n, seed, y, hues) => {
    const q = rng(seed),
      out = [[wavy(-8, 8, 0.3 + y, 0.05, 10, seed), hues[0]]];
    for (let i = 0; i < n; i++) {
      const x = mix(-7.6, 7.6, (i + 0.5) / n) + (q() - 0.5) * 0.3,
        h = 0.72 + y + q() * 0.25;
      if (Math.abs(x) < 0.55) continue;
      out.push(
        [
          smoothed(
            [
              [x - 0.62, 0],
              [x - 0.55, h - 0.32],
              [x, h - 0.1],
              [x + 0.55, h - 0.32],
              [x + 0.62, 0],
            ],
            4,
          ),
          hues[i % hues.length],
          { z: 0.04 + (i % 3) * 0.05 },
        ],
        [
          circle(x, h + 0.22, 0.36, 20, 0.42),
          ['#2b1a14', '#4a2c1c', '#1c1512', '#7a4a2c'][i % 4],
          { z: 0.1 + (i % 3) * 0.05 },
        ],
      );
    }
    return out;
  };
  p.v(0.1, 81, crowd(11, 7, 0.1, ['#2a3a5e', '#1f7a5c', '#8c2f39']));
  p.v(1.1, 81, crowd(9, 3, 0, ['#1a2440', '#5b2a4a', '#24506e']));
  const fans = [
    [-5.2, 0.2],
    [2.1, 0.5],
    [6.1, 0.35],
    [-1.9, 0.65],
  ];
  const ups = p.v(0.6, 81, [[rect(-0.3, 0, 0.6, 0.05), '#1a2440']]);
  const sleeve = (c) =>
    join([
      card(
        smoothed(
          [
            [-0.2, 0.1],
            [0.2, 0.1],
            [0.17, -1.2],
            [-0.17, -1.2],
          ],
          4,
        ),
        c,
      ),
      card(circle(0, -1.35, 0.24, 16), '#7a4a2c', { z: 0.02 }),
      ...[-0.14, -0.05, 0.04, 0.13].map((x, i) =>
        card(round(x - 0.045, -1.86 + (i % 3 ? 0 : 0.07), 0.09, 0.4, 0.04, 3), '#7a4a2c', { z: 0.02 }),
      ),
    ]);
  fans.forEach(([x, k], i) =>
    p.on(ups, sleeve(['#1f7a5c', '#f0b43c', '#24506e', '#8c2f39'][i]), x, () =>
      put(
        x,
        1.0 + Math.sin(p.t * 5 + i) * 0.05 - (1 - smooth(k, k + 0.3, p.pull)) * 1.9,
        0.05,
        0,
        0,
        PI + 0.12 * Math.sin(p.t * 4 + i * 2),
        0.8,
      ),
    ),
  );
  p.print = (x, W, H) => {
    x.fillStyle = '#f3e7cd';
    x.fillRect(-W, -H, 2 * W, 2 * H);
    x.save();
    x.translate(0, p.Z0 - 1.2 * p.S);
    x.strokeStyle = '#e8d4ab';
    x.lineWidth = 0.32;
    for (let r = 3; r < 26; r += 0.95) {
      x.beginPath();
      x.ellipse(0, -2, r, r * 0.72, 0, 0, TAU);
      x.stroke();
    }
    x.restore();
  };
  p.tab(8.75, 2.1, '#b3202c', 'Open the curtains');
  return p;
}

/* writing: a typewriter that types what you type */
function type(w) {
  const p = new Pop(w, 'type'),
    K = Math.tan(10 * D),
    deckOf = (W, d) => [
      [-W, -K * W],
      [0, 0],
      [W, -K * W],
      [W, d - K * W],
      [0, d],
      [-W, d - K * W],
    ],
    mint = '#5cb8a6',
    dark = '#2d7f73',
    cream = '#fbf3df',
    sheetC = drawn(900, 760, (x) => {
      x.fillStyle = '#fffdf4';
      x.fillRect(0, 0, 900, 760);
    }),
    lines = [''];
  let row = 0,
    carriage = sp(),
    rise = sp(1);
  const paint = () =>
    sheetC.repaint((x) => {
      x.fillStyle = '#fffdf4';
      x.fillRect(0, 0, 900, 760);
      x.strokeStyle = '#b9d7ea';
      x.lineWidth = 2;
      for (let y = 116; y < 760; y += 92) {
        x.beginPath();
        x.moveTo(30, y);
        x.lineTo(870, y);
        x.stroke();
      }
      x.strokeStyle = '#20222b';
      const last = lines.slice(-6);
      last.forEach((l, i) => {
        if (!l.trim()) return;
        const t = write(l, { height: 1, gap: 0.42 }),
          h = 56,
          k = 86;
        let X = 46;
        for (const c of l) {
          if (c !== ' ') {
            const g = write(c, { height: 1 });
            g.box.w = Math.max(g.box.w, 0.7);
            const j = (((X * 7 + i * 13) % 5) - 2) * 0.8;
            ink(x, g, X + 27, 78 + i * 92 + j, 46, h, 8.5);
          }
          X += 54;
        }
      });
    });
  const sheetM = w.printed(sheetC),
    sg = both([[rect(-3.4, 0, 6.8, 5.75), '#ffffff', { t: 0.03 }]]);
  sg.forEach((g) => {
    const P = g.attributes.position,
      U = g.attributes.uv;
    for (let i = 0; i < P.count; i++) U.setXY(i, P.getX(i) / 6.8 + 0.5, P.getY(i) / 5.75);
  });
  const S = p.v(-4.75, 80, [[rect(-5.6, 0, 11.2, 3.6), dark]]);
  sg.forEach((g, i) =>
    p.on(
      S,
      g,
      i ? 1 : -1,
      (dt) => {
        if (i) {
          spring(rise, 1, dt, 60, 9);
          spring(carriage, -(lines.at(-1).length - 7) * 0.09, dt, 220, 18);
        }
        return put(0, 2.35 + Math.min(1.5, lines.length * 0.28) - 0, 0.14);
      },
      sheetM,
    ),
  );
  // platen and knobs
  p.v(-4.35, 80, [
    [round(-5.5, 2.95, 11, 0.95, 0.45), '#1f2a30', { z: 0.1, t: 0.12, edge: '#33424a' }],
    [round(-6.3, 3.1, 0.8, 0.65, 0.12), '#d8402c', { z: 0.1, t: 0.14 }],
    [round(5.5, 3.1, 0.8, 0.65, 0.12), '#d8402c', { z: 0.1, t: 0.14 }],
  ]);
  const shell = [
      [-6, 0],
      [6, 0],
      [5.9, 1.9],
      [5.1, 3.15],
      [4.2, 3.4],
      [-4.2, 3.4],
      [-5.1, 3.15],
      [-5.9, 1.9],
    ],
    b = p.v(-3.45, 80, [
      [shell, mint],
      [round(-3.1, 2.3, 6.2, 0.75, 0.12), dark, { z: 0.08 }],
      [circle(-4.5, 2.6, 0.33, 24), '#fbc64f', { z: 0.08 }],
      [circle(4.5, 2.6, 0.33, 24), '#fbc64f', { z: 0.08 }],
      ...Array.from({ length: 9 }, (_, i) => [
        rect(-2.75 + i * 0.63 + (i === 4 ? 0 : 0), 2.42, 0.46, 0.5),
        i % 2 ? '#fbf3df' : '#e8dcbd',
        { z: 0.14, t: 0.03 },
      ]).filter((_, i) => i !== 4),
    ]);
  p.lid(b, 3.4, [[deckOf(4.2, 0.85), '#6fc7b6']]);
  const rows = ['QWERTYUIOP', 'ASDFGHJKL', 'ZXCVBNM'],
    deck = [
      [-2.35, 1.95, 1.05],
      [-1.3, 1.45, 1.05],
      [-0.25, 0.95, 1.05],
      [0.8, 0.48, 1.0],
    ],
    keys = (p.keys = {});
  deck.forEach(([z, h, d], i) => {
    const W = 5.7 - (i === 3 ? 0 : 0),
      f = p.v(z, 80, [
        [
          [
            [-W - 0.2, 0],
            [W + 0.2, 0],
            [W, h],
            [-W, h],
          ],
          i % 2 ? '#4fa796' : mint,
        ],
      ]),
      l = p.lid(f, h, [[deckOf(W, d), '#418f81']]);
    const make = (ch, x, y, r) => {
      const wide = ch === ' ',
        g = join(
          [
            card(wide ? round(-2.4, -0.32, 4.8, 0.64, 0.3) : circle(0, 0, r, 26), cream, {
              t: 0.13,
              edge: '#d9ccab',
            }),
            !wide &&
              word(ch, { height: 4, weight: 0.13, t: 0.2, z: 1.3, square: false, c: '#20222b' }).scale(
                0.1,
                0.1,
                0.1,
              ),
          ].filter(Boolean),
        ),
        k = (keys[ch] = { s: sp(), n: 0 });
      const place = (m) => () => m;
      if (wide) {
        const [L, R] = both([
          [
            [
              ...arc(-2.3, -K * 2.3, 0.32, 90, 270, 10),
              [0, -0.32],
              ...arc(2.3, -K * 2.3, 0.32, -90, 90, 10),
              [0, 0.32],
            ],
            cream,
            { t: 0.13, edge: '#d9ccab' },
          ],
        ]);
        g.dispose();
        [L, R].forEach((q, s) =>
          p.handle(
            p.on(l, q, s ? 1 : -1, (dt) => {
              if (s) spring(k.s, 0, dt, 300, 22);
              return put(0, y, 0.3 * p.flat - Math.max(0, k.s.x));
            }),
            { kind: 'key', ch },
          ),
        );
        return;
      }
      p.handle(
        p.on(l, g, x, (dt) => {
          spring(k.s, 0, dt, 300, 22);
          return put(x, y - K * Math.abs(x), 0.3 * p.flat - Math.max(0, k.s.x));
        }),
        { kind: 'key', ch },
      );
    };
    if (i < 3)
      [...rows[i]].forEach((ch, j) => {
        let x = (j - (rows[i].length - 1) / 2) * 1.08;
        if (Math.abs(x) < 0.05) x = 0.001;
        make(ch, x, 0.52, 0.46);
      });
    else make(' ', 0, 0.5, 0);
  });
  p.press = (ch) => {
    ch = ch.toUpperCase();
    if (ch === 'BACKSPACE') {
      lines[lines.length - 1] = lines.at(-1).slice(0, -1);
      paint();
      return;
    }
    if (ch === 'ENTER') {
      lines.push('');
      paint();
      return;
    }
    const k = keys[ch];
    if (k) k.s.v = 11;
    if (!k && !/^[0-9.,!'&+/:-]$/.test(ch)) return;
    if (lines.at(-1).length >= 15) {
      const l = lines.at(-1),
        c = l.lastIndexOf(' ');
      if (c > 5 && ch !== ' ') {
        lines[lines.length - 1] = l.slice(0, c);
        lines.push(l.slice(c + 1));
      } else lines.push('');
    }
    if (ch === ' ' && !lines.at(-1)) return;
    lines[lines.length - 1] += ch;
    if (lines.length > 40) lines.shift();
    paint();
  };
  const auto = 'type something';
  let n = 0,
    wait = 0.8;
  p.each((f, dt) => {
    if (p.used || n >= auto.length || f.th < PI - 0.05) return;
    wait -= dt;
    if (wait < 0) {
      wait = 0.11 + ((n * 37) % 7) * 0.02;
      p.press(auto[n++]);
    }
  });
  p.finish = () => {
    while (n < auto.length && !p.used) p.press(auto[n++]);
  };
  paint();
  p.print = (x, W, H) => {
    x.fillStyle = '#eeb23f';
    x.fillRect(-W, -H, 2 * W, 2 * H);
    const q = rng(12),
      A = 'ABCDEFGHJKLMNOPRSTUVWXYZ';
    x.strokeStyle = '#f5c25c';
    for (let i = 0; i < 70; i++) {
      const s = 0.7 + q() * 1.3;
      x.save();
      x.translate((q() * 2 - 1) * W, (q() * 2 - 1) * H);
      x.rotate((q() - 0.5) * 1.4);
      ink(x, write(A[Math.floor(q() * A.length)], { height: 1 }), 0, 0, s, s, s * 0.2);
      x.restore();
    }
  };
  return p;
}

/* the end: a city in layers. The tab switches the lamp off, and the ink was the kind that glows */
function city(w) {
  const p = new Pop(w, 'city'),
    q = rng(31),
    layers = [
      [-5.5, 6.9, '#1c2f63', 9.2],
      [-4.2, 5.4, '#24407c', 9.4],
      [-2.9, 4.1, '#2f5596', 9.3],
      [-1.5, 2.9, '#4470b3', 9.4],
      [0, 1.8, '#6590c9', 9.1],
    ],
    glowW = w.glow,
    moon = sp();
  layers.forEach(([z, H, c, W], k) => {
    const pts = [
        [-W, 0],
        [W, 0],
      ],
      win = [],
      lift = 0.06;
    let x = W;
    const top = [];
    while (x > -W + 0.4) {
      const bw = Math.min(x + W, 0.9 + q() * 1.5),
        h = H * (0.42 + q() * 0.58) * (1 - 0.25 * Math.abs(x / W) * (k ? -1 : 1)),
        kind = q();
      if (x > 0 && x - bw < 0 && k > 1) {
        /* the crease falls in a street */
      }
      if (kind < 0.3)
        top.push(
          [x, h],
          [x - bw * 0.35, h],
          [x - bw * 0.35, h + 0.5],
          [x - bw * 0.45, h + 0.5],
          [x - bw * 0.5, h + 1.0],
          [x - bw * 0.55, h + 0.5],
          [x - bw * 0.65, h + 0.5],
          [x - bw * 0.65, h],
          [x - bw, h],
        );
      else if (kind < 0.55) top.push([x, h], ...arc(x - bw / 2, h, bw * 0.42, 0, 180, 12), [x - bw, h]);
      else if (kind < 0.75) top.push([x, h - 0.3], [x - bw / 2, h + 0.35], [x - bw, h - 0.3]);
      else top.push([x, h], [x - bw, h]);
      const cols = Math.max(1, Math.floor((bw - 0.25) / 0.36)),
        rows = Math.floor((h - 0.7) / 0.5);
      for (let i = 0; i < cols; i++)
        for (let j = 0; j < rows; j++)
          if (q() < 0.5) {
            const wx = x - bw + (bw - cols * 0.36) / 2 + i * 0.36 + 0.07,
              wy = 0.45 + j * 0.5;
            if (wx < 0.06 && wx + 0.22 > -0.06) continue;
            win.push([wx, wy, q()]);
          }
      x -= bw;
    }
    pts.push(...top);
    const v = p.v(z, 82, [[pts, c]]);
    for (const s of [-1, 1]) {
      const L = win.filter((a) => a[0] * s > 0);
      if (L.length)
        p.on(
          v,
          join(
            L.map((a) =>
              card(
                rect(a[0], a[1], 0.22, 0.3),
                a[2] < 0.12 ? '#ff8a4f' : a[2] < 0.2 ? '#c0f79e' : '#ffd98a',
                { t: 0.02, edge: '#ffd98a' },
              ),
            ),
          ),
          s,
          () => put(0, 0, lift),
          glowW,
        );
    }
    if (k === 0) p.sky = v;
  });
  // the moon goes over on an arm
  const mg = join([
    card(circle(0, 0, 1.15, 48), '#fff3d0', { t: 0.07 }),
    ...[
      [-0.35, 0.3, 0.28],
      [0.4, -0.2, 0.36],
      [0.1, 0.62, 0.17],
      [-0.5, -0.45, 0.2],
    ].map(([x, y, r]) => card(circle(x, y, r, 18), '#ecd9a6', { z: 0.07, t: 0.02 })),
  ]);
  const mm = p.on(
    p.sky,
    mg,
    1,
    (dt) => {
      spring(moon, 0.3 + p.pull * 0.3, dt, 14, 6);
      const a = PI * (1 - moon.x);
      return put(Math.cos(a) * 6.6, 1.3 + Math.sin(a) * 5.9, -0.6, 0, 0, a);
    },
    w.glowMoon,
  );
  mm.matrixAutoUpdate = false;
  p.each(() => {
    const a = PI * (1 - moon.x),
      x = Math.cos(a) * 6.6;
    mm.matrix.copy(p.sky.R4(x)).multiply(put(x, 1.3 + Math.sin(a) * 5.9, -0.6, 0, 0, a - PI / 2));
  });
  // a paper plane with somewhere to be
  const plane = join([
    card(
      [
        [0, 0],
        [2.0, 0.1],
        [0.25, 0.62],
      ],
      '#fffdf6',
      { t: 0.03 },
    ),
    card(
      [
        [0, 0],
        [2.0, 0.1],
        [0.3, -0.2],
      ],
      '#dfe7f2',
      { z: 0.1, t: 0.03 },
    ),
  ]);
  p.on(p.sky, plane, 1, () => put(0, 0, 0));
  const pm = p.group.children.at(-1);
  p.each(() => {
    const u = (p.t * 0.055 + 0.35) % 1,
      x = mix(-10.5, 10.5, u),
      y = 7.3 + Math.sin(u * 9) * 0.7;
    pm.matrix.copy(p.sky.R4(x)).multiply(put(x, y, 1.4, 0.3, 0, Math.cos(u * 9) * 0.25, 0.75));
  });
  p.v(1.0, 82, [
    [wavy(-9.3, 9.3, 0.5, 0.2, 18, 13), '#7fb7a0'],
    [wavy(-9.3, 9.3, 0.26, 0.12, 22, 17), '#a6d3b4', { z: 0.1 }],
  ]);
  p.each((f, dt) => {
    w.dark(smooth(0.3, 0.95, p.pull) * smooth(PI - 0.5, PI - 0.05, f.th), dt);
  });
  p.print = (x, W, H) => {
    x.fillStyle = '#152349';
    x.fillRect(-W, -H, 2 * W, 2 * H);
    const q = rng(8);
    for (let i = 0; i < 210; i++) {
      const s = 0.015 + q() ** 3 * 0.07;
      x.fillStyle = i % 7 ? '#6f86bd' : '#ffe9b0';
      x.beginPath();
      x.arc((q() * 2 - 1) * W, -H + q() * H * (w.tight ? 1.4 : 1.36), s, 0, 7);
      x.fill();
    }
  };
  p.tab(8.6, 2.0, '#fbc64f', 'Switch the lamp off');
  return p;
}
export const SPREADS = [name, studio, stage, type, city];
