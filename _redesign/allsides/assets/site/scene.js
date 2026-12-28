/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
import { prepared } from './linking.js';
// One room, seen from a hundred places at once. The picture is a layer of cut cards. Each card has its own camera, its own angle and its own moment; where you look, they agree.
import { bookmark } from './reader.js';
import { spelling } from './words.js';
import { apps } from './apps.js';
import { mobile } from './room/mobile.js';
import { nameLines } from './kit/strokes.js';
import { clamp, mix, smooth, rng, open, Sheet, Shade, cover, vec, mul, lens, look } from './room/gl.js';
import * as G from './room/gl.js';
import {
  room,
  dark,
  Mesh,
  planes,
  inside,
  grit,
  cards,
  cardsDark,
  mask,
  blur,
  finish,
  smoothEdges,
  HOURS,
} from './room/paint.js';
import { cut } from './room/cut.js';
import { rowWide } from './room/things.js';
const root = document.documentElement,
  $ = (s, e = document) => e.querySelector(s),
  $$ = (s, e = document) => [...e.querySelectorAll(s)],
  q = new URLSearchParams(location.search),
  title = document.title;
const canvas = $('.view'),
  body = document.body,
  inner = body.classList.contains('inner'),
  kind = !inner
    ? ''
    : body.classList.contains('lost')
      ? 'lost'
      : body.classList.contains('index')
        ? 'index'
        : 'post',
  only = inner ? { index: 4, post: 0, lost: 5 }[kind] : -1,
  stops = $$('.stop'),
  texts = $$('.stop .text'),
  N = inner ? 6 : stops.length,
  pinned = q.has('u'),
  calm = matchMedia('(prefers-reduced-motion: reduce)').matches,
  still = calm || q.has('still'),
  phone = matchMedia('(pointer: coarse)').matches || innerWidth < 760;
if (!innerWidth || !innerHeight) await new Promise((r) => addEventListener('resize', r, { once: true }));
open(canvas);
const { gl, soft } = G;
canvas.addEventListener('webglcontextlost', (e) => {
  e.preventDefault();
  root.classList.remove('deep', 'lit');
});
if (still) root.classList.add('calm');
const sideways = matchMedia('(min-width: 520px) and (max-height: 600px) and (min-aspect-ratio: 6/5)'),
  slimNow = () => !inner && !sideways.matches && (innerWidth < 760 || innerWidth < innerHeight * 0.85),
  narrow0 = slimNow();
const P = room(),
  D = dark(),
  CP = cards(),
  CD = cardsDark(),
  MASK = mask(),
  BLUR = blur(),
  FIN = finish(),
  EDGE = smoothEdges(),
  grain = grit();
await prepared(gl);
const restoreReading = bookmark();
root.classList.add('deep');
restoreReading();

/* ---- a day in the room ---- */
const SUN = [
    [-0.735, narrow0 ? 0.035 : 0.095, 0.64],
    [-0.72, 0.6, 0.34],
    [-0.93, 0.2, 0.06],
  ].map(vec.norm),
  L3 = (a) => new Float32Array(a.flat());
const sunC = L3([
    [4.3, 3.1, 1.9, 0],
    [4.9, 3.9, 2.5, 0],
    [5.2, 2.5, 0.95, 0],
    [0, 0, 0, 0],
    [0, 0, 0, 0],
    [0, 0, 0, 0],
  ]),
  skyC = L3([
    [0.95, 1.0, 1.08, 1],
    [1.0, 1.08, 1.18, 1.1],
    [1.0, 0.74, 0.6, 0.8],
    [0.24, 0.36, 0.66, 0.75],
    [0.05, 0.08, 0.18, 0.5],
    [0.03, 0.045, 0.11, 0.4],
  ]),
  glow = L3([
    [1.0, 0.62, 0.32, 0.1],
    [1.0, 0.66, 0.36, 0.04],
    [1.0, 0.58, 0.28, 0.45],
    [1.0, 0.6, 0.3, 1.0],
    [1.0, 0.58, 0.27, 1.25],
    [1.0, 0.56, 0.26, 1.1],
  ]),
  GAIN = [1.35, 1.15, 1.3, 1.5, 1.45, 1.45];
const LAMP = L3([
    [narrow0 ? 0 : 2, 25.6, -15.5, 0.9],
    [-20, 22.9, 4, 0.7],
    [17, 21.7, -2, 1.1],
    [5.3, 12.6, 22.4, 0.75],
    [23, 20.9, 15, 1.1],
    [-4, 21.8, 18, 0.9],
    [-12, 17, 36, 2.6],
  ]),
  WIN = [-5, 13, 9, 25];
/* ---- where each stop is seen from, before it is taken apart ---- */
const year = kind === 'post' && $('.meta')?.textContent.match(/\b(19|20)\d\d\b/)?.[0],
  ROWS = year ? [year] : nameLines({ narrow: false }),
  fit = (L) => {
    const as = W / H,
      T = Math.PI / 360;
    L[0].f = Math.min(
      74,
      Math.atan(Math.max(slim ? 0.4 : 0.318, (rowWide(ROWS, narrow0) / 2 + (slim ? 0.7 : 2)) / (38.4 * as))) /
        T,
    );
    for (let i = 1; i < N; i++)
      L[i].f = Math.min(76, Math.atan(Math.tan(L[i].f * T) * Math.max(1, (slim ? 0.44 : 1.55) / as)) / T);
    // Keep the sculpture in the open half of a short page.
    if (sideways.matches) {
      L[0].o[1] = 0.222;
      L[0].f *= 1.398;
      for (let i = 1; i < N; i++) {
        L[i].o[0] = Math.sign(L[i].o[0]) * (W < 675 ? 0.52 : 0.43);
        L[i].f *= 1.113;
      }
    }
    return L;
  };
const VIEWS = () =>
  fit(
    slim
      ? [
          { e: [0, 15.4, 17.6], a: [0, 14.6, -21], f: 59, o: [0, 0.27] },
          { e: [-3.0, 15.8, 8.6], a: [-20.4, 9.2, 3.0], f: 60, o: [0, H < 730 ? 0.56 : 0.42] },
          { e: [-1, 12.6, 0.5], a: [16.6, 9.4, -2], f: 50, o: [0, 0.34] },
          { e: [7, 15.6, 3], a: [9.2, 9.0, 21.5], f: 46, o: [0, 0.34] },
          { e: [8, 14, 9], a: [26.8, 9.6, 14.8], f: 53, o: [0, 0.46] },
          { e: [-7, 12.5, 0], a: [-8.6, 10.4, 25], f: 50, o: [0, 0.26] },
        ]
      : [
          { e: [0.4, 14.6, 17], a: [0.4, 12.4, -21], f: 36, o: [0, 0.06] },
          { e: [-6.2, 14.2, 9.4], a: [-21, 9.7, 3.1], f: 42, o: [0.36, 0.02] },
          { e: [-0.5, 13.0, 1.0], a: [17, 9.6, -2], f: 42, o: [-0.3, 0.02] },
          { e: [6.6, 14.6, 4.6], a: [9.0, 9.2, 21.6], f: 39, o: [0.34, 0.04] },
          { e: [9.4, 13.8, 8.6], a: [26.8, 10.4, 14.6], f: 42, o: [-0.34, 0.02] },
          { e: [-5.4, 12.6, 0.6], a: [-8.6, 10.6, 25], f: 44, o: [0.3, 0.02] },
        ],
  );
const STRIP = () => {
  const as = W / H,
    T = Math.PI / 360,
    wide_ = (rowWide(ROWS, false) / 2 + 3) / (33 * as),
    v = {
      index: { e: [6, 13.6, 9.6], a: [26.8, 11.0, 14.4], f: Math.max(29, 58 / as), o: [0, 0] },
      post: {
        e: [-0.5, 17.2, 12],
        a: [-0.5, 17.6, -21],
        f: Math.atan(Math.max(0.155, wide_)) / T,
        o: [0, year ? -0.06 : 0.1],
      },
      lost: { e: [-4.0, 12.6, 0.6], a: [-5.4, 10.6, 25], f: Math.max(47, 62 / as), o: [0, 0] },
    }[kind];
  return Array(6).fill(v);
};
const PAINT = L3([
  [0.8, 0.715, 0.545, 1],
  [0.7, 0.455, 0.155, 1],
  [0.03, 0.092, 0.066, 1],
  [0.8, 0.715, 0.545, 1],
  [0.03, 0.026, 0.026, 1],
  [0.5, 0.052, 0.026, 1],
  [0.8, 0.715, 0.545, 1],
  [0.7, 0.455, 0.155, 1],
]);
let W = 0,
  H = 0,
  K = 1,
  res = 1,
  ares = 1,
  slim = false,
  views = [],
  tops = [],
  pos = 0,
  to = 0,
  t = 0,
  last = 0,
  busy = true,
  pace = 16,
  settle = 0,
  C = [],
  rects = [],
  key = 0,
  agree = 0,
  wide = false;
const view = new Sheet({ deep: true }),
  atlas = new Sheet({ deep: true }),
  small = new Sheet(),
  small2 = new Sheet(),
  flat = new Sheet(),
  shades = SUN.map(() => null),
  shadeN = soft || phone ? 1024 : 2048,
  cardShade = new Shade(soft ? 1024 : 2048),
  meshes = [];
const paperBuffers = [];
const buffer = () => {
  const b = gl.createBuffer();
  paperBuffers.push(b);
  return b;
};
let state = null,
  stateT = null,
  vao = null,
  count = 0,
  idxN = 0;
/* ---- the cut ---- */
const subject = [
  [0.5, 0.42],
  [0.68, 0.5],
  [0.34, 0.5],
  [0.68, 0.5],
  [0.32, 0.5],
  [0.66, 0.5],
];
function deal() {
  const n = inner
      ? clamp(Math.round((W * H) / 6500), 26, 90)
      : slim
        ? 78
        : clamp(Math.round((W * H) / 7600), 96, 158),
    r = rng(7);
  C = cut(W, H, n, slim ? 12 : 5, (x, y) =>
    slim
      ? 1 + 1.5 * Math.exp(-(((x - 0.5) / 0.5) ** 2 + ((y - 0.3) / 0.24) ** 2))
      : 1 + 1.3 * Math.exp(-(((x - 0.5) / 0.42) ** 2 + ((y - 0.4) / 0.28) ** 2)),
  );
  for (const c of C) {
    c.open = 1;
    c.up = r();
    c.age = 99;
    c.has = -9;
    c.pk = 0;
    c.peek = 0;
    c.rnd = [r(), r(), r(), r(), r(), r()];
    const g = 1.05 + 0.06 * r(),
      p = c.P.map(([x, y]) => [(x - c.c[0]) * g, (y - c.c[1]) * g]);
    c.L = p;
    c.box = [Math.min(...p.map((v) => v[0])) - 3, Math.min(...p.map((v) => v[1])) - 3, 0, 0];
    c.box[2] = Math.max(...p.map((v) => v[0])) + 3 - c.box[0];
    c.box[3] = Math.max(...p.map((v) => v[1])) + 3 - c.box[1];
    c.plain = Array(N).fill(false);
    c.eye = [];
  }
  rects.forEach((R, i) => {
    if (R) for (const c of C) c.plain[i] = R.some((b) => hits(c.P, b));
  });
  build();
  aimAll();
}
function hits(P, [x0, y0, x1, y1]) {
  // does a card touch a box?
  if (P.some(([x, y]) => x > x0 && x < x1 && y > y0 && y < y1)) return true;
  let A = P;
  for (const [k, v, s] of [
    [0, x0, 1],
    [0, x1, -1],
    [1, y0, 1],
    [1, y1, -1],
  ]) {
    const B = [];
    for (let i = 0; i < A.length; i++) {
      const p = A[i],
        q = A[(i + 1) % A.length],
        a = (p[k] - v) * s,
        b = (q[k] - v) * s;
      if (a >= 0) B.push(p);
      if (a * b < 0) {
        const m = a / (a - b);
        B.push([mix(p[0], q[0], m), mix(p[1], q[1], m)]);
      }
    }
    A = B;
    if (A.length < 3) return false;
  }
  return true;
}
let maskVao = null,
  faces = [];
function build() {
  // every card as a thin board: a face, a bevel, four sides and a back; and the plan of the cut in pencil beneath
  const V = [],
    I = [],
    F = [];
  faces = [];
  const put = (x, y, u, v, i, p, nx = 0, ny = 0) => {
    V.push(x, y, u, v, i, p, nx, ny);
    return V.length / 8 - 1;
  };
  const S = C.map((c, i) => i).sort((a, b) => C[b].box[3] - C[a].box[3]),
    area = C.reduce((a, c) => a + (c.box[2] + 3) * (c.box[3] + 3), 0),
    AW = Math.max(Math.sqrt(area) * 1.08, Math.max(...C.map((c) => c.box[2])) + 4);
  let x = 1,
    y = 1,
    h = 0;
  for (const i of S) {
    const c = C[i],
      w = Math.ceil(c.box[2]) + 2,
      k = Math.ceil(c.box[3]) + 2;
    if (x + w > AW) {
      x = 1;
      y += h;
      h = 0;
    }
    c.cell = [x, y, w - 2, k - 2];
    x += w;
    h = Math.max(h, k);
  }
  deal.aw = AW;
  deal.ah = y + h + 1;
  C.forEach((c, i) => {
    const L = c.L,
      m = L.length,
      uv = (x, y) => [
        ((x - c.box[0] + 0) / c.box[2]) * c.cell[2] + c.cell[0],
        ((y - c.box[1]) / c.box[3]) * c.cell[3] + c.cell[1],
      ],
      out = L.map((p, j) => {
        const a = L[(j + m - 1) % m],
          b = L[(j + 1) % m],
          e = Math.hypot(p[0] - a[0], p[1] - a[1]),
          f = Math.hypot(b[0] - p[0], b[1] - p[1]),
          u = [(p[1] - a[1]) / e, -(p[0] - a[0]) / e],
          v = [(b[1] - p[1]) / f, -(b[0] - p[0]) / f],
          s = [u[0] + v[0], u[1] + v[1]],
          l = s[0] * s[0] + s[1] * s[1];
        return [(s[0] * 2) / l, (s[1] * 2) / l];
      }),
      sg = Math.sign(out[0][0] * L[0][0] + out[0][1] * L[0][1]) || 1,
      bev = 1.5,
      inn = L.map((p, j) => [p[0] - out[j][0] * sg * bev, p[1] - out[j][1] * sg * bev]);
    const a = inn.map((p) => put(...p, ...uv(...p), i, 0)),
      z = L.map((p, j) => put(...p, ...uv(...p), i, 1, out[j][0] * sg, out[j][1] * sg));
    for (let j = 1; j < m - 1; j++) I.push(a[0], a[j], a[j + 1]);
    for (let j = 0; j < m; j++) {
      const k = (j + 1) % m;
      I.push(a[j], z[j], z[k], a[j], z[k], a[k]);
      const n = [L[k][1] - L[j][1], -(L[k][0] - L[j][0])],
        l = Math.hypot(...n) * sg,
        A = put(...L[j], 0, 0, i, 2, n[0] / l, n[1] / l),
        B = put(...L[k], 0, 0, i, 2, n[0] / l, n[1] / l),
        E = put(...L[k], 0, 0, i, 3, n[0] / l, n[1] / l),
        G_ = put(...L[j], 0, 0, i, 3, n[0] / l, n[1] / l);
      I.push(A, B, E, A, E, G_);
    }
    const b = L.map((p, j) => put(...p, 0, 0, i, 4, out[j][0] * sg, out[j][1] * sg));
    for (let j = 1; j < m - 1; j++) I.push(b[0], b[j + 1], b[j]);
    const f0 = F.length / 2;
    for (const o of L) {
      const g = 1 + 2.4 / Math.hypot(...o),
        p = [o[0] * g, o[1] * g],
        c2 = [((p[0] - c.box[0]) / c.box[2]) * 2 - 1, 1 - ((p[1] - c.box[1]) / c.box[3]) * 2];
      F.push(c2[0], c2[1]);
    }
    faces.push([f0, m]);
  });
  const e = 400,
    g = [
      put(-e, -e, 0, 0, 0, 5),
      put(W + e, -e, 0, 0, 0, 5),
      put(W + e, H + e, 0, 0, 0, 5),
      put(-e, H + e, 0, 0, 0, 5),
    ];
  I.push(g[0], g[1], g[2], g[0], g[2], g[3]);
  for (const c of C)
    for (let j = 0; j < c.P.length; j++) {
      const p = c.P[j],
        q_ = c.P[(j + 1) % c.P.length],
        d = [q_[0] - p[0], q_[1] - p[1]],
        l = Math.hypot(...d),
        n = [(-d[1] / l) * 0.6, (d[0] / l) * 0.6],
        o = 9 / l,
        a = [p[0] - d[0] * o, p[1] - d[1] * o],
        b = [q_[0] + d[0] * o, q_[1] + d[1] * o],
        v = [
          put(a[0] + n[0], a[1] + n[1], 0, 0, 0, 6),
          put(b[0] + n[0], b[1] + n[1], 0, 0, 0, 6),
          put(b[0] - n[0], b[1] - n[1], 0, 0, 0, 6),
          put(a[0] - n[0], a[1] - n[1], 0, 0, 0, 6),
        ];
      I.push(v[0], v[1], v[2], v[0], v[2], v[3]);
    }
  if (vao) {
    for (const b of paperBuffers) gl.deleteBuffer(b);
    paperBuffers.length = 0;
    gl.deleteVertexArray(vao);
    gl.deleteVertexArray(maskVao);
    gl.deleteTexture(stateT);
  }
  vao = gl.createVertexArray();
  gl.bindVertexArray(vao);
  gl.bindBuffer(gl.ARRAY_BUFFER, buffer());
  const f = new Float32Array(V);
  for (let i = 0; i < f.length; i += 8) {
    f[i + 2] /= deal.aw;
    f[i + 3] = 1 - f[i + 3] / deal.ah;
  }
  gl.bufferData(gl.ARRAY_BUFFER, f, gl.STATIC_DRAW);
  [
    [2, 0],
    [2, 8],
    [4, 16],
  ].forEach(([n, o], i) => {
    gl.enableVertexAttribArray(i);
    gl.vertexAttribPointer(i, n, gl.FLOAT, false, 32, o);
  });
  gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, buffer());
  gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, new Uint32Array(I), gl.STATIC_DRAW);
  idxN = I.length;
  maskVao = gl.createVertexArray();
  gl.bindVertexArray(maskVao);
  gl.bindBuffer(gl.ARRAY_BUFFER, buffer());
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(F), gl.STATIC_DRAW);
  gl.enableVertexAttribArray(0);
  gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
  gl.bindVertexArray(null);
  count = C.length;
  state = new Float32Array(count * 16);
  stateT = gl.createTexture();
  gl.bindTexture(gl.TEXTURE_2D, stateT);
  gl.texStorage2D(gl.TEXTURE_2D, 1, gl.RGBA32F, 4, count);
  for (const k of [gl.TEXTURE_MIN_FILTER, gl.TEXTURE_MAG_FILTER])
    gl.texParameteri(gl.TEXTURE_2D, k, gl.NEAREST);
}
/* ---- the room comes from a worker, and so does what every card is looking at ---- */
const rays = () =>
  views.map((v) => {
    const Z = vec.norm(vec.sub(v.a, v.e)),
      X = vec.norm(vec.cross(Z, [0, 1, 0])),
      Y = vec.cross(X, Z),
      h = Math.tan((v.f * Math.PI) / 360),
      as = W / H;
    return C.map((c) => {
      const x = ((c.c[0] / W) * 2 - 1 - v.o[0]) * h * as,
        y = (1 - (c.c[1] / H) * 2 - v.o[1]) * h;
      return [...v.e, ...vec.norm([0, 1, 2].map((k) => Z[k] + X[k] * x + Y[k] * y))];
    });
  });
let onWhole = null,
  park = 0,
  hands = [],
  list = null,
  left = [],
  owed = {};
const have = new Set(),
  ORDER = inner
    ? { index: [4, -1, 2, 5], post: [0, -1, 1, 2], lost: [5, -1, 4, 3] }[kind]
    : [...new Set([Math.max(0, Math.round(pos)), -1, 0, 1, 2, 3, 4, 5])];
// Once the room is carved, only a resize changes the rays. Release the
// workers and their copies of the scene between layout changes.
const letterApp = apps.list.find((app) => spelling(app).after);
const { before, after } = spelling(letterApp);
function rest() {
  if (!list || Object.values(owed).some(Boolean)) return;
  clearTimeout(park);
  park = setTimeout(() => {
    for (const w of hands) w.terminate();
    hands = [];
  }, 800);
}
function heard(w, d) {
  if (d.aims) {
    if (d.key === key) {
      const R = rays();
      C.forEach((c, i) => {
        c.eye = d.aims.map((A, s) => {
          const h = A[i],
            r = R[s][i],
            l = s ? null : A.find((a) => a.name.startsWith('letter'));
          if (l && slim) {
            const k = (l.mid[2] + 0.6 - r[2]) / r[5],
              q = vec.add(r.slice(0, 3), r.slice(3), k),
              ys = A.filter((a) => a.name.startsWith('letter')).map((a) => a.mid[1]);
            if (k > 0 && q[1] < Math.max(...ys) + 5.6 && q[1] > Math.min(...ys) - 4)
              return place(c, s, q, 'letter');
          }
          return place(
            c,
            s,
            h.name.startsWith('letter')
              ? [h.mid[0], h.mid[1], h.mid[2] + 0.6]
              : vec.add(r.slice(0, 3), r.slice(3), Math.min(h.t, 60)),
            h.name,
          );
        });
      });
      redraw();
      rest();
    }
    return;
  }
  if (d.list) {
    if (!list) {
      list = d.list;
      left = list
        .map((v, i) => i)
        .filter((i) => ORDER.includes(list[i][0]))
        .sort((a, b) => ORDER.indexOf(list[a][0]) - ORDER.indexOf(list[b][0]) || list[b][1] - list[a][1]);
      for (const i of left) owed[list[i][0]] = (owed[list[i][0]] || 0) + 1;
    }
  } else {
    const mesh = new Mesh(d.one);
    meshes.push(mesh);
    if (mesh.stop === 1) {
      if (mesh.name === 'tile') tiles.push(mesh);
      else if (mesh.name === 'crew') crew.push(mesh);
      else if (mesh.name === 'bomb') charge = mesh;
    }
    const s = list[d.i][0];
    if (!--owed[s]) {
      have.add(s);
      if (have.has(-1) && have.has(Math.round(pos))) root.classList.add('shown');
      for (const o of shades) if (o) o.old = 99;
      for (const c of C) c.age += 50;
      if (s === 1) {
        tiles.sort((a, b) => b.mid[2] - a.mid[2]);
        props();
      }
      redraw();
      if (Object.values(owed).every((n) => !n)) {
        rest();
        onWhole?.();
        onWhole = null;
      }
    }
  }
  if (left.length) w.postMessage({ i: left.shift() });
  else if (w !== hands[0]) {
    w.terminate();
    hands = hands.filter((worker) => worker !== w);
  }
}
function hire() {
  const n = list ? 1 : clamp((navigator.hardwareConcurrency || 2) - 1, 1, 3);
  for (let i = 0; i < n; i++) {
    const w = new Worker('/assets/site/room/grow.js', { type: 'module' });
    w.onerror = (e) => {
      console.warn(e.message);
      for (const worker of hands) worker.terminate();
      hands = [];
      active = false;
      root.classList.remove('deep', 'lit');
    };
    w.onmessage = ({ data }) => heard(w, data);
    w.postMessage({ rows: ROWS, word: after, narrow: narrow0 });
    hands.push(w);
  }
}
function aimAll() {
  clearTimeout(park);
  key++;
  const R = rays();
  C.forEach((c, i) => {
    c.eye = views.map((v, s) => {
      const r = R[s][i];
      return place(c, s, vec.add(r.slice(0, 3), r.slice(3), 24), '');
    });
    c.age = 99;
  });
  if (!hands.length) hire();
  hands[0].postMessage({ rays: R, key });
}
// how far each card's own camera has walked round the thing it is looking at
function place(c, s, at, name) {
  const [a, b, d, e, f, g] = c.rnd,
    letter = name.startsWith('letter'),
    sg = a < 0.5 ? -1 : 1,
    far = Math.hypot(...vec.sub(at, views[s].e)),
    wall = !name;
  let yaw =
      sg *
      (letter
        ? (0.12 + 0.28 * b) * (inner ? 0.26 : slim ? 0.4 : 1)
        : wall
          ? 0.1 + 0.22 * b
          : 0.28 + 0.75 * b),
    pitch = letter ? (slim ? -0.03 + 0.16 * d : -0.05 + 0.3 * d) : wall ? 0.1 * d : -0.1 + 0.62 * d ** 1.4,
    roll = (e - 0.5) * (letter ? (inner || slim ? 0.05 : 0.09) : 0.26),
    size = letter ? (slim || inner ? 1 : 0.94 + 0.14 * f) : wall ? 1 + 0.1 * f : 0.92 + 0.5 * f * f;
  if (name === 'dresser') {
    yaw *= 0.5;
    pitch *= 0.7;
  }
  return { q: at, yaw, pitch, roll, size, far, front: letter ? 2.7 : 5 + 5 * g };
}
/* ---- one card's camera ---- */
function camera(c, s, o, behind) {
  const v = views[s],
    E = c.eye[s],
    Z = vec.norm(vec.sub(v.a, v.e)),
    X = vec.norm(vec.cross(Z, [0, 1, 0])),
    Y = vec.cross(X, Z),
    k = o,
    yaw = E.yaw * k + (behind ? Math.PI : 0),
    pit = E.pitch * k,
    rol = E.roll * k,
    z = 1 / mix(1, E.size, k),
    Q = E.q; // turn the eye round Q: first about the room's upright, then about the eye's own sideways line
  const spin = (p, a, u) => {
      const cs = Math.cos(a),
        sn = Math.sin(a),
        d = vec.dot(p, u) * (1 - cs),
        x = vec.cross(u, p);
      return [0, 1, 2].map((i) => p[i] * cs + x[i] * sn + u[i] * d);
    },
    up = [0, 1, 0];
  let e = vec.sub(v.e, Q);
  const dep0 = -vec.dot(e, Z);
  const go = (p) => spin(spin(p, -pit, X), yaw, up);
  e = go(e);
  const Z2 = go(Z),
    Y2 = go(Y);
  const eye = vec.add(Q, e, z),
    dep = dep0 * z,
    near = behind ? Math.max(0.6, dep - 7) : Math.max(0.6, (dep - E.front) * smooth(0, 0.5, k)),
    cr = Math.cos(rol),
    sr = Math.sin(rol),
    up2 = [0, 1, 2].map((i) => Y2[i] * cr + vec.cross(Z2, Y2)[i] * sr);
  const M = mul(
    lens(1 / Math.tan((v.f * Math.PI) / 360), W / H, near, 170),
    look(eye, vec.add(eye, Z2), up2),
  ); // the point it looks at stays where it was on the page
  const B = [c.c[0] + c.box[0], c.c[1] + c.box[1], c.box[2], c.box[3]],
    x0 = (B[0] / W) * 2 - 1,
    x1 = ((B[0] + B[2]) / W) * 2 - 1,
    y1 = 1 - (B[1] / H) * 2,
    y0 = 1 - ((B[1] + B[3]) / H) * 2,
    w = [vec.dot(vec.sub(Q, v.e), X), vec.dot(vec.sub(Q, v.e), Y), dep0],
    th = Math.tan((v.f * Math.PI) / 360),
    px = w[0] / ((w[2] * th * W) / H),
    py = w[1] / (w[2] * th),
    at = [
      M[0] * Q[0] + M[4] * Q[1] + M[8] * Q[2] + M[12],
      M[1] * Q[0] + M[5] * Q[1] + M[9] * Q[2] + M[13],
      M[3] * Q[0] + M[7] * Q[1] + M[11] * Q[2] + M[15],
    ],
    ox = v.o[0] + px - at[0] / at[2],
    oy = v.o[1] + py - at[1] / at[2],
    kx = 2 / (x1 - x0),
    ky = 2 / (y1 - y0),
    crop = new Float32Array([kx, 0, 0, 0, 0, ky, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1]),
    sh = new Float32Array([1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, ox - (x0 + x1) / 2, oy - (y0 + y1) / 2, 0, 1]);
  return { VP: mul(crop, mul(sh, M)), eye };
}
/* ---- what the sun reaches through the window ---- */
const sunBox = (i) => {
    const L = SUN[i],
      mid = [-30, (WIN[2] + WIN[3]) / 2, (WIN[0] + WIN[1]) / 2],
      V = look(vec.add(mid, L, 6), mid),
      pts = [];
    for (const y of [WIN[2], WIN[3]])
      for (const z of [WIN[0], WIN[1]])
        pts.push([V[4] * y + V[8] * z + V[0] * -30 + V[12], V[5] * y + V[9] * z + V[1] * -30 + V[13]]);
    const a = [0, 1].map((k) => Math.min(...pts.map((p) => p[k])) - 0.1),
      b = [0, 1].map((k) => Math.max(...pts.map((p) => p[k])) + 0.1);
    return mul(
      new Float32Array([
        2 / (b[0] - a[0]),
        0,
        0,
        0,
        0,
        2 / (b[1] - a[1]),
        0,
        0,
        0,
        0,
        -2 / 84,
        0,
        -(a[0] + b[0]) / (b[0] - a[0]),
        -(a[1] + b[1]) / (b[1] - a[1]),
        -1,
        1,
      ]),
      V,
    );
  },
  SUNVP = SUN.map((_, i) => sunBox(i));
function sunlight(i) {
  let s = shades[i];
  if (!s) {
    s = shades[i] = new Shade(shadeN);
    s.old = 99;
  }
  if (++s.old < (soft ? 30 : 3)) return s;
  s.old = 0;
  const F = planes(SUNVP[i]);
  gl.enable(gl.DEPTH_TEST);
  gl.depthFunc(gl.LEQUAL);
  s.begin();
  gl.enable(gl.POLYGON_OFFSET_FILL);
  gl.polygonOffset(1.5, 2);
  D.use({ uVP: SUNVP[i], uWhen: t });
  for (const m of meshes) if (m.name !== 'shell' && m.name !== 'sky') m.draw(D, F, inside);
  gl.disable(gl.POLYGON_OFFSET_FILL);
  return s;
}
/* ---- drawing one card's picture ---- */
let drawn = 0,
  tris = 0;
const front = (m, e) => Math.hypot(m.mid[0] - e[0], m.mid[1] - e[1], m.mid[2] - e[2]) - m.rad;
function picture(c) {
  const s = c.want,
    cam = camera(c, s, c.openNow, c.wantBehind),
    k = K * ares,
    [x, y, w, h] = c.cell,
    X = Math.round(x * k),
    Y = Math.round((deal.ah - y - h) * k),
    X1 = Math.round((x + w) * k),
    Y1 = Math.round((deal.ah - y) * k),
    hour = clamp(s + c.openNow * (c.rnd[2] - 0.5) * 1.1, 0, HOURS - 1),
    when = (t + c.openNow * (c.rnd[3] - 0.5) * 5) % 1000,
    i = Math.min(2, s),
    F = planes(cam.VP);
  gl.viewport(X, Y, X1 - X, Y1 - Y);
  gl.scissor(X, Y, X1 - X, Y1 - Y);
  gl.depthFunc(gl.ALWAYS);
  gl.clearBufferfv(gl.DEPTH, 0, [0]);
  MASK.use({ uTo: [1, 1, 0, 0], uFill: [0.012, 0.01, 0.01, 1] });
  gl.bindVertexArray(maskVao);
  gl.drawArrays(gl.TRIANGLE_FAN, faces[c.i][0], faces[c.i][1]);
  gl.depthFunc(gl.LEQUAL);
  P.use({
    uVP: cam.VP,
    uEye: cam.eye,
    uWhen: when,
    uHour: hour,
    uSun: SUN[i],
    uSunVP: SUNVP[i],
    uShade: shades[i].t,
  });
  const L =
    c.list && c.age < 40 && c.lastWant === s
      ? c.list
      : (c.list = meshes.filter((m) => {
          const r = m.rad + (m.move ? 3 : 0),
            p = m.mid;
          for (let j = 0; j < 20; j += 4) {
            const l = Math.hypot(F[j], F[j + 1], F[j + 2]);
            if (F[j] * p[0] + F[j + 1] * p[1] + F[j + 2] * p[2] + F[j + 3] < -r * l) return false;
          }
          return true;
        }));
  L.sort((a, b) => front(a, cam.eye) - front(b, cam.eye));
  for (const m of L) tris += m.draw(P, F, inside);
  c.age = 0;
  c.has = s;
  c.hasBehind = c.wantBehind;
  c.lastWant = s;
  c.list = null;
  drawn++;
}
/* ---- the studio's bomb ---- */
const bomb = { fuse: false, t: -1, burn: 0 };
const light = () => {
  if (!bomb.fuse && bomb.t < 0) {
    bomb.fuse = true;
    bomb.burn = 0;
  }
};
const tiles = [],
  crew = [];
let changed = false,
  charge = null,
  sculpture = null,
  selected = null,
  wind = -100,
  shift = 0;
function display(app) {
  selected = app;
  later = false;
  shift = 0;
  wind = t;
  Object.assign(bomb, { fuse: false, t: -1, burn: 0 });
  changed = true;
  const button = $('[data-light]');
  if (button) button.textContent = app && app !== letterApp ? 'Turn the sculpture' : 'Light the fuse';
  for (const c of C) {
    c.fly = null;
    if (c.want === 1) c.age += 80;
  }
  if (shades[1]) shades[1].old = 99;
  redraw();
}
function props() {
  if (changed) {
    changed = false;
    if (sculpture) meshes.splice(meshes.indexOf(sculpture), 1);
    sculpture = selected && selected !== letterApp ? mobile(selected, narrow0) : null;
    if (sculpture) meshes.push(sculpture);
  }
  const B = charge,
    F = crew,
    T = tiles,
    b = bomb.t;
  if (B) {
    const s = b >= 0 ? smooth(6.4, 7.4, b) : 1;
    B.do = [Math.max(0.001, s), bomb.fuse ? 1 : 0, 0, 0];
  }
  F.forEach((m, i) => {
    m.do = [
      bomb.fuse || (b >= 0 && b < 1) ? 0.25 * Math.abs(Math.sin(t * 9 + i)) : 0,
      bomb.fuse ? -0.12 : 0,
      0,
      0,
    ];
  });
  T.forEach((m, i) => {
    const nth = i - before.length, // from 0 up: a letter that only turns up after the bang
      late = nth >= 0,
      p = b < 0 ? 0 : clamp((b - 1.9 - nth * 0.3) / 0.5),
      on = !late || later ? 1 : b >= 0 ? (p > 0 ? 1 : 0.001) : 0.001;
    m.do = [
      late && !later
        ? 7 * (1 - p * p) + 0.5 * Math.sin(Math.PI * clamp((b - 2.4 - nth * 0.3) / 0.35))
        : b >= 0 && !late
          ? 1.2 * Math.max(0, Math.sin(clamp(b / 0.7) * Math.PI))
          : 0,
      late && !later ? (1 - p) * 2 : 0,
      on,
      0,
    ];
  });
  const at = (m, d) => {
    m.loose = m.do.some((v, i) => Math.abs(v - d[i]) > 0.02);
  };
  if (B) {
    at(B, [1, B.do[1], 0, 0]);
    B.away = selected !== letterApp || !selected || B.do[0] < 0.01;
  }
  if (sculpture) {
    const age = Math.max(0, t - wind),
      k = still ? 0 : Math.exp(-age * 2.4);
    const angle = 1.26 + shift + (still ? 0 : 0.12 * Math.sin(t * 1.7) - k * 2.14);
    const M = sculpture.M,
      s = Math.sin(angle),
      c = Math.cos(angle);
    M[0] = c;
    M[2] = -s;
    M[4] = -0.1 * s;
    M[5] = 0.995;
    M[6] = -0.1 * c;
    M[8] = s * 0.995;
    M[9] = 0.1;
    M[10] = c * 0.995;
    sculpture.do[0] = 0.33 * k * Math.abs(Math.sin(age * 7));
  }
  for (const m of F) at(m, [0, 0, 0, 0]);
  for (const m of T) {
    at(m, [0, 0, 1, 0]);
    m.away = selected !== letterApp || !selected || m.do[2] < 0.01;
  }
}
let later = false;
function bang() {
  bomb.fuse = false;
  bomb.t = 0;
  const p = slim ? [0.5, 0.3] : [0.66, 0.5];
  for (const c of C) {
    const dx = c.c[0] / W - p[0],
      dy = ((c.c[1] / H - p[1]) * H) / W,
      l = Math.hypot(dx, dy) + 0.05;
    c.fly = [
      (dx / l) * W * (0.1 + 0.3 * c.rnd[0]),
      (dy / l) * W * (0.08 + 0.22 * c.rnd[1]) - H * 0.1,
      90 + 560 * c.rnd[2],
      (c.rnd[3] - 0.5) * 7,
      (c.rnd[4] - 0.5) * 9,
      l * 0.5 + c.rnd[5] * 0.5,
    ];
  }
}
/* ---- time ---- */
const me = { x: -1, y: -1, on: false, seen: 0 },
  gaze = { x: 0.3, y: 0.35 };
function move(dt) {
  t += dt;
  if (bomb.fuse) {
    bomb.burn += dt / 1.9;
    if (bomb.burn >= 1) bang();
  }
  if (bomb.t >= 0) {
    bomb.t += dt;
    if (bomb.t > 3.1) later = true;
    if (bomb.t > 8) bomb.t = -1;
  }
  if (bomb.t < 0 && pos < 0.3) later = false;
  props();
  me.seen = Math.max(0, me.seen - dt);
  const s = Math.round(pos),
    [sx, sy] = slim ? [0.5, 0.32] : subject[s],
    w = slim ? 0.3 : s ? 0.16 : 0.36,
    a =
      me.on || me.seen > 0
        ? [me.x / W, me.y / H]
        : [
            sx + w * Math.sin(t * 0.31 + 0.6) + 0.05 * Math.sin(t * 0.83),
            sy + (s || slim ? 0.13 : 0.1) * Math.sin(t * 0.47 + 1),
          ];
  const e = 1 - Math.exp(-dt * (me.on || me.seen > 0 ? 9 : 2.2));
  gaze.x = mix(gaze.x, a[0], e);
  gaze.y = mix(gaze.y, a[1], e);
  const all = wide || (bomb.t > 2.6 && bomb.t < 7.4) ? 1 : 0;
  agree = mix(agree, all, 1 - Math.exp(-dt * 3.2));
  const R = slim ? W * 0.46 : Math.min(W * 0.2, H * 0.34);
  for (const c of C) {
    const d = Math.max(0, Math.hypot(c.c[0] - gaze.x * W, c.c[1] - gaze.y * H) - c.r * 0.35),
      near = smooth(1.35, 0.55, d / R);
    let T = Math.min(1 - near, 1 - agree);
    c.open += (T - c.open) * (1 - Math.exp(-dt * (T < c.open ? 7 : 2.4)));
    if (c.peek > 0) {
      c.peek -= dt;
      c.pk = Math.min(1, c.pk + dt * 1.7);
    } else c.pk = Math.max(0, c.pk - dt * 1.7);
  }
}
function turnOf(c) {
  // which stop this card belongs to just now, and how far round it is
  const a = Math.floor(clamp(pos, 0, N - 1)),
    b = Math.min(N - 1, a + 1),
    f = clamp(pos - a),
    ord = ((c.c[0] / W) * 0.55 + (c.c[1] / H) * 0.45) * 0.6 + c.h * 0.2,
    k = smooth(0, 1, clamp((f - ord * 0.78) / 0.3));
  return { stop: k < 0.5 ? a : b, turn: k < 0.5 ? k * Math.PI : (k - 1) * Math.PI };
}
function pose() {
  for (const c of C) {
    const { stop, turn } = turnOf(c),
      pk = smooth(0, 1, c.pk),
      plain = c.plain[stop];
    c.want = stop;
    c.wantBehind = pk > 0.5 && !plain;
    c.isPlain = plain;
    c.openNow = c.open * (plain ? 0.5 : 1);
    if (stop === 1 && !plain) {
      const dx = c.c[0] - (slim ? 0.52 : 0.68) * W,
        dy = c.c[1] - (slim ? 0.26 : 0.49) * H;
      // Keep the toy readable while the edge cards look around the room.
      c.openNow *= mix(0.07, 1, smooth(0.43, 0.87, (Math.hypot(dx, dy) - c.r * 0.5) / (slim ? W : H)));
    }
    c.turn = turn + (pk < 0.5 ? pk : pk - 1) * Math.PI; // before its picture is ready it shows its painted side
    if (!plain && c.has !== stop) {
      c.blank = Math.min(1, (c.blank ?? 1) + 0);
    }
    const ready = plain || c.has >= 0;
    c.show = ready ? (c.show ?? 0) : 0;
  }
}
function fill() {
  const S = state,
    b = bomb.t,
    out = b < 0 ? 0 : 1;
  C.forEach((c, i) => {
    const o = c.openNow,
      j = i * 16;
    let x = 0,
      y = 0,
      z = 0,
      r1 = 0,
      r2 = 0,
      sp = 0;
    if (out && c.fly) {
      const back = 1.5 + c.fly[5] * 0.8,
        k = b < back ? 1 - Math.exp(-b * 3.4) : 0,
        k2 = b < back ? k : (1 - Math.exp(-back * 3.4)) * (1 - smooth(0, 1, (b - back) / 0.8)),
        w = b < back ? b : back;
      x = c.fly[0] * k2;
      y = c.fly[1] * k2 + H * 0.07 * Math.min(b, back) ** 2 * k2;
      z = c.fly[2] * k2;
      r1 = c.fly[3] * k2 * (0.5 + w * 0.5);
      r2 = c.fly[4] * k2 * (0.5 + w * 0.5);
      sp = (c.rnd[1] - 0.5) * 3 * k2;
    }
    const flip = Math.abs(Math.sin(c.turn)),
      late = c.reveal ?? 1,
      rv = late < 1 ? (late < 0.5 ? late : late - 1) * Math.PI : 0,
      side = c.isPlain ? 1 : late < 0.5 || c.has < 0 ? 1 : 0;
    S[j] = c.c[0] + x;
    S[j + 1] = c.c[1] + y;
    S[j + 2] = i * 0.012 + c.up * 20 * o + flip * c.r * 0.5 + Math.abs(Math.sin(rv)) * c.r * 0.5 + z;
    S[j + 3] = sp + (c.rnd[4] - 0.5) * 0.035 * o;
    S[j + 4] = c.g;
    S[j + 5] = c.turn + rv;
    S[j + 6] = (c.rnd[0] - 0.5) * 0.13 * o;
    S[j + 7] = (c.rnd[1] - 0.5) * 0.13 * o;
    S[j + 8] = o;
    S[j + 9] = (c.rnd[2] - 0.5) * (c.isPlain ? 0.3 : 0.42);
    S[j + 10] = side;
    S[j + 11] = c.isPlain
      ? c.want
      : c.has < 0 && !inner
        ? [0, 6, 1, 0, 3, 7, 0][i % 7]
        : (i * 7 + c.want) % 6;
    S[j + 12] = 3.2;
    S[j + 13] = r1;
    S[j + 14] = r2;
    S[j + 15] = smooth(0.04, 0.3, flip + Math.abs(Math.sin(rv)) + Math.abs(r1) + Math.abs(r2));
  });
  gl.bindTexture(gl.TEXTURE_2D, stateT);
  gl.texSubImage2D(gl.TEXTURE_2D, 0, 0, 0, 4, count, gl.RGBA, gl.FLOAT, S);
}
let budget = phone ? 24 : 52;
const CL = vec.norm([-0.52, 0.62, 0.92]);
function draw(all = false) {
  if (!C.length) return;
  pose();
  drawn = tris = 0;
  const got = (c) => have.has(c.want) && have.has(-1);
  const need = C.filter((c) => !c.isPlain && got(c));
  for (const c of need) {
    c.age++;
    const stale = c.has !== c.want || c.hasBehind !== c.wantBehind;
    c.pri =
      c.age +
      (stale ? 1000 : 0) +
      (1 - c.openNow) * 6 * Math.min(1, c.age) +
      (Math.abs((c.oldOpen ?? 0) - c.openNow) > 0.02 ? 30 : 0);
  }
  need.sort((a, b) => b.pri - a.pri);
  const list = all ? need : need.slice(0, budget);
  if (list.length) {
    const used = new Set(list.map((c) => Math.min(2, c.want)));
    for (let i = 0; i < 3; i++)
      if (used.has(i)) {
        if (all && shades[i]) shades[i].old = 99;
        sunlight(i);
      }
    gl.bindFramebuffer(gl.FRAMEBUFFER, atlas.f);
    gl.enable(gl.SCISSOR_TEST);
    gl.enable(gl.DEPTH_TEST);
    gl.depthMask(true);
    gl.disable(gl.BLEND);
    gl.disable(gl.CULL_FACE);
    P.use({
      uGrain: grain,
      uSunC: sunC,
      uSkyC: skyC,
      uGlow: glow,
      uLamp: LAMP,
      uWin: WIN,
      uBang: bomb.t >= 0 ? Math.exp(-bomb.t * 5) : 0,
    });
    for (const c of list) {
      c.oldOpen = c.openNow;
      picture(c);
    }
    gl.disable(gl.SCISSOR_TEST);
  }
  fill();
  const U = {
    uS: stateT,
    uWin2: [W, H],
    uL: CL,
    uA: atlas,
    uGrain: grain,
    uShade: cardShade.t,
    uPaint: PAINT,
    uSoft: 3.4,
    uGain: GAIN[Math.round(pos)] ?? 1,
  };
  {
    const a = Math.floor(pos),
      b = Math.min(N - 1, a + 1);
    U.uGain = mix(GAIN[a], GAIN[b], pos - a) * (kind === 'index' ? 1.5 : 1);
  }
  gl.bindVertexArray(vao);
  gl.enable(gl.DEPTH_TEST);
  gl.depthFunc(gl.LEQUAL);
  cardShade.begin();
  CD.use(U);
  gl.drawElements(gl.TRIANGLES, idxN, gl.UNSIGNED_INT, 0);
  view.begin([0, 0, 0, 1]);
  CP.use(U);
  gl.drawElements(gl.TRIANGLES, idxN, gl.UNSIGNED_INT, 0);
  view.end();
  gl.disable(gl.DEPTH_TEST);
  small.begin();
  BLUR.use({ uSee: view, uStep: [1.5 / small.w, 0], uCut: 0.8 });
  cover();
  small2.begin();
  BLUR.use({ uSee: small, uStep: [0, 1.5 / small2.h], uCut: 0 });
  cover();
  flat.begin();
  FIN.use({ uSee: view, uGlow: small2, uT: still ? 0 : t % 61 });
  cover();
  gl.bindFramebuffer(gl.FRAMEBUFFER, null);
  gl.viewport(0, 0, canvas.width, canvas.height);
  EDGE.use({ uSee: flat, uPx: [1 / flat.w, 1 / flat.h] });
  cover();
  captions();
}
// The workers can still be cutting the cards when a reader scrolls.
// Until there is a frame, keep just the requested caption on the page.
function captions() {
  texts.forEach((x, i) => {
    const o =
        1 -
        smooth(0.35, 0.5, Math.abs(pos - i)) -
        (bomb.t >= 0 && bomb.t < 3.0 && i === 1 ? 1 - smooth(2.3, 3.0, bomb.t) : 0),
      v = clamp(o).toFixed(2);
    if (x._o !== v) {
      x._o = v;
      x.style.setProperty('--caption', v);
      x.style.setProperty('--hits', v > 0.5 ? 'auto' : 'none');
    }
  });
}
/* ---- running ---- */
function locate(real) {
  if (inner) pos = to = only;
  else {
    const mid = scrollY + H * 0.5;
    let i = 0;
    while (i < N - 1 && tops[i + 1] <= mid) i++;
    const f = (mid - tops[i]) / (tops[i + 1] - tops[i]);
    to = i + (i < N - 1 ? 0.5 * smooth(0.73, 1, f) : 0) - (i > 0 ? 0.5 * (1 - smooth(0, 0.23, f)) : 0);
    pos = pinned ? to : still ? Math.round(to) : mix(pos, to, 1 - Math.exp(-real * 10));
    if (Math.abs(pos - to) < 4e-4) pos = to;
  }
}
function step(dt, real = dt) {
  locate(real);
  if (!still || step.force) move(dt);
  else props();
  for (const c of C)
    if ((c.reveal ?? 0) < 1 && c.has >= 0) c.reveal = Math.min(1, (c.reveal ?? 0) + dt * 1.5);
}
function lay() {
  W = inner ? canvas.clientWidth : root.clientWidth;
  H = inner ? canvas.clientHeight : innerHeight;
  slim = slimNow();
  views = inner ? STRIP() : VIEWS();
  const pad = slim ? 14 : 20;
  texts.forEach((x) => {
    x.style.setProperty('--h', x.offsetHeight + 'px');
  });
  rects = texts.map((x) => {
    const r = x.getBoundingClientRect();
    return [[r.left - pad, r.top - pad, r.right + pad, r.bottom + pad]];
  });
  if (inner) {
    const L = $$('.nav a').map((a) => a.getBoundingClientRect()),
      low = Math.max(...L.map((r) => r.bottom)) + scrollY + 5;
    rects = Array(6);
    rects[only] = [
      [-20, -20, L[0].right + 12, low],
      [L[1].left - 12, -20, W + 20, low],
    ];
  }
  tops = stops.map((s) => s.offsetTop).concat(root.scrollHeight);
  K = Math.min(devicePixelRatio || 1, phone ? 2 : 1.75);
  if (K < 1.25 && !soft) K = 1.4;
  K = Math.min(K, Math.sqrt(3000000 / Math.max(1, W * H)));
  deal();
  size();
}
function size() {
  const k = K * res,
    w = Math.round(W * k),
    h = Math.round(H * k),
    big = gl.getParameter(gl.MAX_TEXTURE_SIZE);
  if (canvas.width !== w || canvas.height !== h) {
    canvas.width = w;
    canvas.height = h;
  }
  view.size(w, h, soft && !pinned ? 0 : Math.min(G.most, 4));
  flat.size(w, h);
  {
    const w0 = atlas.w,
      h0 = atlas.h,
      o = atlas.t;
    const scale = Math.min(K * ares, Math.sqrt(5000000 / (deal.aw * deal.ah)), big / deal.aw, big / deal.ah);
    atlas.size(deal.aw * scale, deal.ah * scale);
    if (atlas.t !== o || atlas.w !== w0 || atlas.h !== h0 || size.cut !== C) {
      size.cut = C;
      gl.bindFramebuffer(gl.FRAMEBUFFER, atlas.f);
      gl.clearBufferfv(gl.COLOR, 0, [0, 0, 0, 1]);
      for (const c of C) {
        c.age = 99;
        c.has = -9;
      }
    }
  }
  small.size(w / 4, h / 4);
  small2.size(w / 4, h / 4);
}
let seen = true,
  drew = 0;
let nextFrame = 0,
  active = false;
function wake() {
  if (active && seen && !document.hidden && !nextFrame && !pinned) nextFrame = requestAnimationFrame(tick);
}
function redraw() {
  if (!active && !pinned && !inner && still && root.classList.contains('deep')) {
    locate(0);
    captions();
  }
  busy = true;
  wake();
}
document.addEventListener('visibilitychange', () => {
  if (document.hidden) {
    cancelAnimationFrame(nextFrame);
    nextFrame = 0;
  } else {
    last = performance.now();
    redraw();
  }
});
function tick(n) {
  nextFrame = 0;
  if (document.hidden || !seen) return;
  if (!still) wake();
  const gone = Math.max(0, n - last);
  last = n;
  if (still) {
    if (!busy) return;
    busy = false;
    step(0);
    draw(true);
    return;
  }
  if (gone < 900 && have.has(Math.round(pos))) {
    pace = mix(pace, gone, gone > 60 ? 0.2 : 0.06);
    if (++settle > (pace > 60 ? 8 : 40)) {
      settle = 0;
      const n0 = C.length;
      if (pace > 24) {
        if (budget > n0) budget = n0;
        if (budget > n0 / 9) budget = Math.max(6, Math.floor(budget * (pace > 60 ? 0.6 : 0.8)));
        else if (res > 0.5) {
          res = Math.max(0.5, res * 0.86);
          size();
        } else if (budget > 4) budget--;
      } else if (pace < 14 && budget < n0) budget = Math.ceil(budget * 1.25);
    }
  }
  const waiting = !have.has(Math.round(pos));
  if (waiting && pos === to && n - drew < 140) return;
  drew = n;
  step(Math.min(0.05, gone / 1000), Math.min(0.4, gone / 1000));
  draw();
}
const go = (u) => {
  const i = Math.min(N - 1, Math.floor(u)),
    f = u - i,
    L = tops[i + 1] - tops[i];
  scrollTo({
    top:
      tops[i] -
      H * 0.5 +
      L * (i === 0 && !f ? (H * 0.5) / L : f < 0.5 ? 0.5 + f * 0.98 : 0.5) +
      (f >= 0.5 ? L * 0.5 + (tops[i + 2] - tops[i + 1]) * (f - 0.5) * 0.98 : 0),
    behavior: 'instant',
  });
};
const jump = (i, smoothly = !still) =>
  scrollTo({
    top: i ? tops[i] - H * 0.5 + (tops[i + 1] - tops[i]) * 0.5 : 0,
    behavior: smoothly ? 'smooth' : 'instant',
  });
res = soft ? (pinned ? +(q.get('res') || 1) : still ? 0.86 : 0.6) : 1;
ares = res;
if (soft) budget = 14;
if (inner) {
  pos = to = only;
  new IntersectionObserver((e) => {
    seen = e.at(-1).isIntersecting;
    if (seen) redraw();
  }).observe(canvas);
}
lay();
let hold;
const again = () => {
  clearTimeout(hold);
  hold = setTimeout(() => {
    lay();
    redraw();
  }, 120);
};
addEventListener('resize', () => {
  if (root.clientWidth === W && Math.abs(innerHeight - H) < 130 && matchMedia('(pointer: coarse)').matches)
    return;
  again();
});
document.fonts?.ready.then(() => {
  if (texts.some((x, i) => Math.abs(x.offsetHeight - parseFloat(x.style.getPropertyValue('--h'))) > 2))
    again();
});
addEventListener(
  'scroll',
  () => {
    if (!inner) redraw();
  },
  { passive: true },
);
const under = (x, y) => {
  let best = null;
  for (const c of C) {
    let in_ = true,
      s = 0;
    const P_ = c.P;
    for (let i = 0; i < P_.length; i++) {
      const a = P_[i],
        b = P_[(i + 1) % P_.length],
        z = (b[0] - a[0]) * (y - a[1]) - (b[1] - a[1]) * (x - a[0]);
      if (s && Math.sign(z) !== s) {
        in_ = false;
        break;
      }
      s = Math.sign(z) || s;
    }
    if (in_) best = c;
  }
  return best;
};
function turn(x, y) {
  const c = under(x, y);
  if (!c || c.isPlain) return;
  const R = slim ? W * 0.2 : H * 0.13;
  for (const d of C) {
    const l = Math.hypot(d.c[0] - x, d.c[1] - y);
    if (d === c || l < R) d.peek = d.peek > 0 && d === c ? 0.01 : 3.4 + (l / R) * 0.5;
  }
}
addEventListener('click', (e) => {
  if (still || e.target.closest('a, button') || (e.target.closest('.text') && String(getSelection()))) return;
  me.x = e.clientX;
  me.y = e.clientY + (inner ? scrollY : 0);
  me.seen = 1.25;
  turn(me.x, me.y);
});
if (!inner) {
  display(apps.app);
  apps.on(({ app }) => display(app));
  $('[data-light]')?.addEventListener('click', () => {
    if (selected && selected !== letterApp) {
      wind = t;
      shift = shift > 0 ? -0.48 : 0.64;
      if (shades[1]) shades[1].old = 99;
      redraw();
      return;
    }
    if (still) {
      later = !later;
      props();
      redraw();
    } else light();
  });
  const eyeB = $('[data-agree]'),
    says = [eyeB.textContent, eyeB.dataset.agree];
  eyeB.onclick = () => {
    wide = !wide;
    eyeB.textContent = says[+wide];
    eyeB.setAttribute('aria-pressed', wide);
    if (still) {
      for (const c of C) c.open = wide ? 0 : 1;
      redraw();
    }
  };
  for (const a of $$('main a[href^="#"]'))
    a.addEventListener('click', (e) => {
      const s = $(a.getAttribute('href'));
      if (!s) return;
      e.preventDefault();
      jump(stops.indexOf(s));
      s.tabIndex = -1;
      s.focus({ preventScroll: true });
    });
  document.addEventListener('focusin', (e) => {
    const i = texts.findIndex((x) => x.contains(e.target));
    if (i < 0 || Math.abs(pos - i) < 0.25 || Math.abs(to - i) < 0.1) return;
    jump(i, false);
  });
}
window.world = {
  run: (n) => {
    for (let i = 0; i < n; i++) step(0.05);
    for (const c of C) if (c.has < 0) c.reveal = 1;
    draw(true);
    gl.finish();
    return [drawn, tris, C.length];
  },
  at: () => [pos, C.length, drawn, tris, res, budget, pace],
  C,
  bomb,
  bang,
  light,
  me,
  turn,
  set: (o) => {
    if ('wide' in o) wide = o.wide;
    if ('budget' in o) budget = o.budget;
  },
  time: (b, n = 4) => {
    budget = b;
    const p = new Uint8Array(4);
    gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, p);
    const t0 = performance.now();
    for (let i = 0; i < n; i++) {
      step(0.03);
      draw();
    }
    gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, p);
    return [b, drawn, tris, ((performance.now() - t0) / n).toFixed(1)];
  },
};
window.photograph = (u, warm = 0) => {
  go(u);
  return world.run(warm);
};
const ready = () => {
  root.classList.add('lit', 'shown');
  document.title = title + ' ready';
};
if (pinned) {
  go(+q.get('u') || 0);
  step(0);
} else {
  step(0);
  if (!still) pos = to;
  else captions();
}
if (pinned || still)
  onWhole = () => {
    for (const c of C) c.reveal = 1;
    if (still) {
      step.force = 1;
      me.on = false;
      for (let i = 0; i < 60; i++) step(0.05);
      step.force = 0;
      draw(true);
      ready();
      last = performance.now();
      busy = false;
      active = true;
    } else {
      world.run(+(q.get('warm') || 40));
      ready();
    }
  };
else {
  last = performance.now();
  draw();
  root.classList.add('lit');
  active = true;
  wake();
}
