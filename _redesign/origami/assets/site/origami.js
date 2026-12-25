// One square of paper. Scrolling folds it and unfolds it; between two models it always goes back to being a flat sheet, with one more set of creases in it.
import { Sheet, bake, pose } from './fold.js';
import { Light, lin } from './light.js';
import { FRONT, BACK, IVORY, MARKS, drawName, fibre } from './print.js';

const root = document.documentElement,
  q = new URLSearchParams(location.search),
  $ = (s, e = document) => e.querySelector(s),
  $$ = (s, e = document) => [...e.querySelectorAll(s)],
  clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v)),
  mix = (a, b, t) => a + (b - a) * t,
  ss = (a, b, v) => {
    v = clamp((v - a) / (b - a));
    return v * v * (3 - 2 * v);
  },
  TAU = Math.PI * 2,
  RAD = Math.PI / 180;
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches,
  pinned = q.has('u'),
  still = q.has('still'),
  quiet = calm || still || pinned,
  title = document.title;
const NAMES = [null, 'crane', 'fox', 'boat', 'frog', 'bomb', null],
  END = 6,
  STUDIO = 5,
  FIZZ = 8,
  UP = [1, 1, -1, 1, -1, -1, 1],
  TURN = [0, 0, 0, 0, 45, 0, 0],
  PAGE = ['#ffb3d4', '#ffd23c', '#9fe3b4', '#7fd0ff', '#c9b6ff', '#ff6a2e', '#ffd23c'];
// at the studio one sheet is two things: a bomb, and, once that has gone off, a penguin. fizz: is it the penguin now? met: how far the penguin has ever been folded
let fizz = 0,
  met = 0,
  wide = 0;
const named = (i) => (i === FIZZ || (i === STUDIO && fizz) ? 'penguin' : NAMES[i]);

/* turning things */
const qm = (a, b) => [
    a[3] * b[0] + a[0] * b[3] + a[1] * b[2] - a[2] * b[1],
    a[3] * b[1] - a[0] * b[2] + a[1] * b[3] + a[2] * b[0],
    a[3] * b[2] + a[0] * b[1] - a[1] * b[0] + a[2] * b[3],
    a[3] * b[3] - a[0] * b[0] - a[1] * b[1] - a[2] * b[2],
  ],
  qa = (x, y, z, a) => {
    const l = Math.hypot(x, y, z) || 1,
      s = Math.sin(a / 2) / l;
    return [x * s, y * s, z * s, Math.cos(a / 2)];
  },
  qi = (a) => [-a[0], -a[1], -a[2], a[3]],
  qe = (x, y, z) => qm(qa(1, 0, 0, x * RAD), qm(qa(0, 1, 0, y * RAD), qa(0, 0, 1, z * RAD)));
const slerp = (a, b, t) => {
    let d = a[0] * b[0] + a[1] * b[1] + a[2] * b[2] + a[3] * b[3];
    if (d < 0) {
      b = b.map((v) => -v);
      d = -d;
    }
    let u = 1 - t,
      v = t;
    if (d < 0.9995) {
      const o = Math.acos(d),
        s = Math.sin(o);
      u = Math.sin(u * o) / s;
      v = Math.sin(t * o) / s;
    }
    const r = a.map((x, i) => x * u + b[i] * v),
      l = Math.hypot(...r);
    return r.map((x) => x / l);
  },
  rot = (a, v) => {
    const [x, y, z, w] = a,
      tx = 2 * (y * v[2] - z * v[1]),
      ty = 2 * (z * v[0] - x * v[2]),
      tz = 2 * (x * v[1] - y * v[0]);
    return [
      v[0] + w * tx + y * tz - z * ty,
      v[1] + w * ty + z * tx - x * tz,
      v[2] + w * tz + x * ty - y * tx,
    ];
  };
const matrix = (a, s, p, c = [0, 0, 0]) => {
  const X = rot(a, [s, 0, 0]),
    Y = rot(a, [0, s, 0]),
    Z = rot(a, [0, 0, s]);
  return new Float32Array([
    ...X,
    0,
    ...Y,
    0,
    ...Z,
    0,
    p[0] - X[0] * c[0] - Y[0] * c[1] - Z[0] * c[2],
    p[1] - X[1] * c[0] - Y[1] * c[1] - Z[1] * c[2],
    p[2] - X[2] * c[0] - Y[2] * c[1] - Z[2] * c[2],
    1,
  ]);
};
// how the flat sheet has to be turned to be the start of model i
const START = NAMES.map((_, i) =>
  i === 0 || i === END
    ? qa(0, 0, 1, -45 * RAD)
    : qm(qa(0, 0, 1, TURN[i] * RAD), UP[i] < 0 ? qa(0, 1, 0, Math.PI) : [0, 0, 0, 1]),
);

/* where the sheet is at each stop. x and y: parts of half the window, s: half the sheet's diagonal, in half window heights */
let W = 0,
  H = 0,
  aspect = 1.6,
  tall = false,
  STOPS = [];
const place = () => {
  const bar = $('.top'),
    under = 1 - (2 * ((bar?.offsetTop || 0) + (bar?.offsetHeight || 0))) / (H || 1);
  const a = aspect,
    k = Math.min(1, a / 1.55),
    L = (x, s) => ({ x: -(a - x * k), s: s * k }),
    R = (x, s) => ({ x: a - x * k, s: s * k });
  STOPS = tall
    ? [
        { x: 0, y: Math.min(0.335, under - a * 0.97), s: a * 1.24, r: [-5, 5, -3] },
        { x: 0.02, y: 0.4, s: a * 1.32, r: [48, 22, 6] },
        { x: 0, y: 0.5, s: a * 1.18, r: [-12, 8, 0] },
        { x: 0, y: 0.54, s: a * 1.0, r: [-14, 14, 3] },
        { x: 0, y: 0.34, s: a * 1.6, r: [-26, 0, -10] },
        { x: 0, y: 0.52, s: a * 1.16, r: [-6, 10, 4], z: 0.6 },
        { x: 0, y: 0.42, s: a * 1.22, r: [-6, 5, 4] },
      ]
    : [
        { ...R(0.95, 1.12), y: -0.03, r: [-7, 6, -4] },
        { ...L(1.0, 1.14), y: 0.04, r: [48, 22, 6] },
        { ...R(0.86, 1.26), y: 0.02, r: [-12, 10, 0] },
        { ...L(0.92, 0.8), y: 0.02, r: [-14, 16, 3] },
        { ...R(0.92, 1.5), y: 0.0, r: [-24, 0, -12] },
        { ...L(0.92, 1.24), y: 0.0, r: [-6, 12, 4] },
        { ...R(0.98, 1.1), y: -0.0, r: [-7, 6, 5] },
      ];
  for (const o of STOPS) o.q = qe(...o.r);
};

/* the paper as triangles: nine numbers a corner: place, which way it faces, where on the sheet, what it is (0 paper, 1 its cut edge, 2 a folded edge) */
const GAP = 0.0034,
  EDGE = 0.0016,
  buf = new Float32Array(9 * 60000);
let used = 0;
const put = (x, y, z, a, b, c, u, v, k) => {
  const o = used * 9;
  buf[o] = x;
  buf[o + 1] = y;
  buf[o + 2] = z;
  buf[o + 3] = a;
  buf[o + 4] = b;
  buf[o + 5] = c;
  buf[o + 6] = u;
  buf[o + 7] = v;
  buf[o + 8] = k;
  used++;
};
const scratch = new Map();
function folded(m, k, t, amp) {
  const n = m.loops.length;
  let S = scratch.get(m);
  if (!S) {
    S = {
      X: new Float32Array(m.V.length * 3),
      N: new Float32Array(n * 3),
      O: new Float32Array(n),
      W: new Map(),
    };
    m.loops.forEach((l, i) => l.forEach((v) => S.W.set(i * 4096 + v, [0, 0, 0])));
    scratch.set(m, S);
    if (scratch.size > 9) scratch.delete(scratch.keys().next().value);
  }
  const { X, N, O } = S;
  pose(m, k, t, amp, X);
  used = 0;
  const u = clamp(t),
    gap = GAP * (m.path[k] ? 1 + 1.6 * Math.sin(Math.PI * u) : 1);
  for (let i = 0; i < n; i++) {
    const l = m.loops[i];
    let a = 0,
      b = 0,
      c = 0;
    for (let j = 0; j < l.length; j++) {
      const p = l[j] * 3,
        r = l[(j + 1) % l.length] * 3;
      a += (X[p + 1] - X[r + 1]) * (X[p + 2] + X[r + 2]);
      b += (X[p + 2] - X[r + 2]) * (X[p] + X[r]);
      c += (X[p] - X[r]) * (X[p + 1] + X[r + 1]);
    }
    const d = Math.hypot(a, b, c) || 1;
    N[i * 3] = a / d;
    N[i * 3 + 1] = b / d;
    N[i * 3 + 2] = c / d;
    O[i] = mix(m.sign[k][i] * m.lev[k][i], m.sign[k + 1][i] * m.lev[k + 1][i], u) * gap;
    for (const v of l) {
      const w = S.W.get(i * 4096 + v);
      w[0] = N[i * 3];
      w[1] = N[i * 3 + 1];
      w[2] = N[i * 3 + 2];
      w[3] = 0;
    }
  }
  // layers meet along a gentle crease; a crease sharper than that still meets, but is lit as two faces
  for (const [i, a, b, j] of m.joins) {
    const dot = j >= 0 ? N[i * 3] * N[j * 3] + N[i * 3 + 1] * N[j * 3 + 1] + N[i * 3 + 2] * N[j * 3 + 2] : 0;
    if (dot > 0.68)
      for (const v of [a, b])
        for (const [f, g] of [
          [i, j],
          [j, i],
        ]) {
          const w = S.W.get(f * 4096 + v);
          if (dot < 0.9) w[3] = 1;
          w[0] += N[g * 3];
          w[1] += N[g * 3 + 1];
          w[2] += N[g * 3 + 2];
        }
  }
  const at = (i, v, e, w, kind) => {
    const p = v * 3,
      o = O[i] + e,
      r = S.W.get(i * 4096 + v),
      d = o / (Math.hypot(r[0], r[1], r[2]) || 1);
    put(
      X[p] + r[0] * d,
      X[p + 1] + r[1] * d,
      X[p + 2] + r[2] * d,
      w[0],
      w[1],
      w[2],
      m.V[v][0],
      m.V[v][1],
      kind,
    );
  };
  for (let i = 0; i < n; i++) {
    const l = m.loops[i],
      own = [N[i * 3], N[i * 3 + 1], N[i * 3 + 2]],
      w = l.map((v) => {
        const q = S.W.get(i * 4096 + v);
        return q[3] ? own : q;
      });
    for (let j = 1; j + 1 < l.length; j++) {
      at(i, l[0], 0, w[0], 0);
      at(i, l[j], 0, w[j], 0);
      at(i, l[j + 1], 0, w[j + 1], 0);
    }
  }
  for (const [i, a, b, j] of m.joins) {
    const p = a * 3,
      r = b * 3,
      ex = X[r] - X[p],
      ey = X[r + 1] - X[p + 1],
      ez = X[r + 2] - X[p + 2],
      nx = N[i * 3],
      ny = N[i * 3 + 1],
      nz = N[i * 3 + 2],
      w = [ey * nz - ez * ny, ez * nx - ex * nz, ex * ny - ey * nx];
    if (j < 0) {
      at(i, a, -EDGE, w, 1);
      at(i, b, -EDGE, w, 1);
      at(i, b, EDGE, w, 1);
      at(i, a, -EDGE, w, 1);
      at(i, b, EDGE, w, 1);
      at(i, a, EDGE, w, 1);
    } else if (Math.abs(O[i] - O[j]) > 1e-6 || nx * N[j * 3] + ny * N[j * 3 + 1] + nz * N[j * 3 + 2] < 0.68) {
      const dx = nx * O[i] - N[j * 3] * O[j],
        dy = ny * O[i] - N[j * 3 + 1] * O[j],
        dz = nz * O[i] - N[j * 3 + 2] * O[j];
      w[0] = ey * dz - ez * dy;
      w[1] = ez * dx - ex * dz;
      w[2] = ex * dy - ey * dx;
      at(j, a, 0, w, 2);
      at(j, b, 0, w, 2);
      at(i, b, 0, w, 2);
      at(j, a, 0, w, 2);
      at(i, b, 0, w, 2);
      at(i, a, 0, w, 2);
    }
  }
}
// the sheet when it is not folded: it bends, and its corners curl
const G = 56,
  gp = new Float32Array((G + 1) * (G + 1) * 3),
  gn = new Float32Array(gp.length),
  CORNER = [
    [0, 1],
    [-1, 0],
    [0, -1],
    [1, 0],
  ];
function sheet(bend, curls, time) {
  const f = (x, y) => {
    let z =
        bend.a * (x * bend.x + y * bend.y) ** 2 +
        bend.w * (Math.sin(x * 3.1 + time * 1.7) + Math.sin(y * 2.7 - time * 1.3 + x)) * 0.5,
      px = x,
      py = y;
    for (let i = 0; i < 4; i++) {
      const c = curls[i];
      if (c < 0.001) continue;
      const d = CORNER[i],
        r = (i === 3 ? 0.085 : 0.2) / c,
        s0 = i === 3 ? 0.74 : 0.6,
        s = x * d[0] + y * d[1] - s0;
      if (s > 0) {
        const h = s / r,
          g = r * Math.sin(h) - s;
        px += d[0] * g;
        py += d[1] * g;
        z += r * (1 - Math.cos(h));
      }
    }
    return [px, py, z];
  };
  const id = (i, j) => (j * (G + 1) + i) * 3,
    uv = (i, j) => {
      const s = i / G - 0.5,
        t = j / G - 0.5;
      return [s - t, s + t];
    };
  for (let j = 0; j <= G; j++)
    for (let i = 0; i <= G; i++) {
      const p = f(...uv(i, j)),
        o = id(i, j);
      gp[o] = p[0];
      gp[o + 1] = p[1];
      gp[o + 2] = p[2];
    }
  for (let j = 0; j <= G; j++)
    for (let i = 0; i <= G; i++) {
      const a = id(Math.max(0, i - 1), j),
        b = id(Math.min(G, i + 1), j),
        c = id(i, Math.max(0, j - 1)),
        d = id(i, Math.min(G, j + 1)),
        o = id(i, j),
        ux = gp[b] - gp[a],
        uy = gp[b + 1] - gp[a + 1],
        uz = gp[b + 2] - gp[a + 2],
        vx = gp[d] - gp[c],
        vy = gp[d + 1] - gp[c + 1],
        vz = gp[d + 2] - gp[c + 2],
        x = uy * vz - uz * vy,
        y = uz * vx - ux * vz,
        z = ux * vy - uy * vx,
        l = Math.hypot(x, y, z) || 1;
      gn[o] = x / l;
      gn[o + 1] = y / l;
      gn[o + 2] = z / l;
    }
  used = 0;
  const at = (i, j, e, k) => {
    const o = id(i, j),
      [u, v] = uv(i, j);
    put(
      gp[o] + gn[o] * e,
      gp[o + 1] + gn[o + 1] * e,
      gp[o + 2] + gn[o + 2] * e,
      gn[o],
      gn[o + 1],
      gn[o + 2],
      u,
      v,
      k,
    );
  };
  for (let j = 0; j < G; j++)
    for (let i = 0; i < G; i++) {
      at(i, j, 0, 0);
      at(i + 1, j, 0, 0);
      at(i + 1, j + 1, 0, 0);
      at(i, j, 0, 0);
      at(i + 1, j + 1, 0, 0);
      at(i, j + 1, 0, 0);
    }
  const rim = (a, b) => {
    at(...a, -EDGE, 1);
    at(...b, -EDGE, 1);
    at(...b, EDGE, 1);
    at(...a, -EDGE, 1);
    at(...b, EDGE, 1);
    at(...a, EDGE, 1);
  };
  for (let i = 0; i < G; i++) {
    rim([i, 0], [i + 1, 0]);
    rim([i + 1, G], [i, G]);
    rim([G, i], [G, i + 1]);
    rim([0, i + 1], [0, i]);
  }
}

/* what is printed: each side is changed only while it is face down */
const models = {},
  pic = {};
let light;
// the back of the last sheet: a small poster of everything it has been, from the same pictures the page shows without WebGL
const TILES = [
    [1, 0, 0, 0.56, 0.3],
    [4, 0, 0.3, 0.56, 0.37],
    [3, 0, 0.67, 0.56, 0.33],
    [2, 0.56, 0, 0.44, 0.33],
    [5, 0.56, 0.33, 0.44, 0.34],
    [FIZZ, 0.56, 0.67, 0.44, 0.33],
  ],
  faces = {};
let asked = false;
function askFaces() {
  if (asked) return;
  asked = true;
  for (const [i] of TILES) {
    const e = (i === FIZZ ? $$('.a5 .flat svg')[1] : $(`.a${i} .flat svg`))?.cloneNode(true);
    if (!e) continue;
    const [, , w, h] = e.getAttribute('viewBox').split(' ').map(Number),
      k = 900 / Math.max(w, h);
    e.setAttribute('width', w * k);
    e.setAttribute('height', h * k);
    const im = new Image();
    im.onload = () => {
      faces[i] = { im, w, h };
      if (calm) refresh();
    };
    im.src = 'data:image/svg+xml,' + encodeURIComponent(new XMLSerializer().serializeToString(e));
  }
}
function poster(c, N) {
  c.save();
  c.translate(N, 0);
  c.scale(-N, N);
  const g = 0.009;
  for (const [i, x, y, w, h] of TILES) {
    const X = x + (x ? g / 2 : g * 2),
      Y = y + (y ? g / 2 : g * 2),
      R = x + w - (x + w > 0.99 ? g * 2 : g / 2),
      B = y + h - (y + h > 0.99 ? g * 2 : g / 2),
      f = faces[i];
    c.fillStyle = PAGE[i] || '#c9efff';
    c.fillRect(X, Y, R - X, B - Y);
    if (!f) continue;
    const k = Math.min(((R - X) * 0.84) / f.w, ((B - Y) * 0.84) / f.h);
    c.drawImage(f.im, (X + R - f.w * k) / 2, (Y + B - f.h * k) / 2, f.w * k, f.h * k);
  }
  c.restore();
}
function print(side, owner) {
  const key =
    side +
    owner +
    (models[owner === STUDIO ? 'bomb' : named(owner)] ? 'm' : '') +
    (owner === END && side === 'back' ? Object.keys(faces).length : '');
  if (pic[side]?.key === key) return;
  const N = tall || light.small ? 1024 : 2048,
    mk = (s) => {
      const p = (pic[s] ||= { cv: Object.assign(document.createElement('canvas'), { width: N, height: N }) });
      p.c ||= p.cv.getContext('2d');
      return p;
    },
    p = mk(side),
    other = (pic.spare ||= mk('spare'));
  p.c.clearRect(0, 0, N, N);
  if (side === 'front' && (owner < 2 || owner === END)) drawName(p.c, N);
  const m = models[owner === STUDIO ? 'bomb' : named(owner)];
  if (owner === END && side === 'back') {
    askFaces();
    poster(p.c, N);
  } else if (m) MARKS[m.name](m, side === 'front' ? [p.c, other.c] : [other.c, p.c]);
  p.key = key;
  light.picture(side === 'front' ? 'tFront' : 'tBack', p.cv);
}

/* folding by hand, when the sheet lies flat */
const hand = { folds: [], m: null, k: 0, t: 0, live: null, back: false, memory: [] };
const handSheet = (extra) => {
  const s = new Sheet(1);
  for (const f of extra ? [...hand.folds, extra] : hand.folds) s.step((o) => o.beyond(f.from, f.a, f.b, 1));
  return bake(s);
};
const crease = (a, b) => {
  const dx = b[0] - a[0],
    dy = b[1] - a[1],
    m = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
  return { from: a, a: m, b: [m[0] - dy, m[1] + dx], far: Math.hypot(dx, dy) };
};

/* the state of things */
let u = 0,
  aim = 0,
  time = 0,
  lean = [0, 0],
  turned = [0, 0, 0, 1],
  spin = [0, 0],
  held = null,
  hover = -1,
  curls = [0.55, 0.12, 0.05, 0.95],
  over = 0,
  overTo = 0,
  creaseKey = '',
  act = {},
  sparks = [],
  wave = [0, 0, 0],
  frog = { x: 0, y: 0, z: 0, r: 0, sq: 0 },
  cater = 0,
  caterTo = 0,
  sail = 0,
  shake = 0,
  scene = null,
  lastStep = '',
  pointer = null,
  press = 0;
const since = (n) => (n in act ? time - act[n] : 1e9);

function setScene() {
  const i = Math.min(END - 1, Math.floor(u)),
    f = u - i,
    A = STOPS[i],
    B = STOPS[i + 1],
    a = models[named(i)],
    b = models[named(i + 1)],
    hero = i === 0,
    end = i === END - 1,
    un = hero ? 0 : 1 - ss(0.05, 0.4, f),
    fo = end ? 0 : hero ? clamp((f - 0.24) / 0.7) : clamp((f - 0.57) / 0.37),
    flat0 = hero ? 0 : 0.4,
    flat1 = end ? 1 : hero ? 0.24 : 0.57,
    e = ss(0.16, 0.84, f);
  let m = null,
    p = 0,
    which = i;
  if (!hero && f < flat0) {
    m = a;
    p = un;
  } else if (!end && f > flat1) {
    m = b;
    p = fo;
    which = i + 1;
  }
  if (!m) p = 0;
  let blast = 0;
  const bang = which === STUDIO ? since('bang') : 9;
  if (m && bang < 4.2) {
    const o = bang < 0.45 ? 0 : bang < 0.8 ? ss(0.45, 0.8, bang) : 1 - ss(1.5, 3.6, bang);
    p *= 1 - o;
    blast = o;
  }
  // the paper's own turn while it is flat: over to the other side, or right round when the same side stays up
  const flat = qe(-5, 5, 0),
    same = UP[i] === UP[i + 1] && !hero,
    g = ss(flat0 - 0.01, Math.min(0.6, flat1 + 0.02), f),
    mid = (flat0 + Math.min(0.6, flat1)) / 2;
  let paper = slerp(
    qm(flat, START[i]),
    qm(flat, START[i + 1]),
    hero ? ss(0.0, 0.26, f) : end ? ss(0.4, 0.95, f) : g,
  );
  if (same) paper = qm(qa(0.25, 1, 0, TAU * (end ? ss(0.42, 0.92, f) : g)), paper);
  if (hero) paper = slerp(qm(A.q, START[0]), paper, ss(0, 0.24, f));
  if (end) paper = slerp(paper, qm(B.q, START[END]), ss(0.8, 1, f));
  const inv = qi(START[which]);
  let Q;
  if (!m || p === 0) Q = qm(paper, inv);
  else if (which === i) Q = slerp(A.q, qm(qm(flat, START[i]), inv), ss(0.05, 0.36, f));
  else Q = slerp(qm(qm(flat, START[i + 1]), inv), B.q, ss(0.6, 0.97, f));
  let flutter = 0;
  if (blast) {
    const over = qa(0.25, 1, 0, TAU * ss(0.8, 1.75, bang)),
      B = qm(over, slerp(Q, qm(qe(-20, 20, 30), flat), blast));
    Q = B;
    paper = qm(B, START[STUDIO]);
    flutter = Math.sin(Math.PI * clamp((bang - 0.8) / 0.7));
  }
  const k0 = Math.min(1, aspect / 1.55),
    half = end ? ss(0.42, 0.9, f) : ss(flat0, 0.62, f),
    flying = hero ? 0 : Math.sin(Math.PI * clamp((f - flat0) / ((end ? 0.95 : 0.62) - flat0))),
    s =
      mix(A.s, B.s, e) *
      (1 - (hero ? 0.12 : 0.36) * Math.sin(Math.PI * clamp((f - 0.2) / 0.6)) ** 2) *
      (1 - blast * 0.42) *
      (1 - (tall ? 0.1 : 0.22) * wide * (which === STUDIO ? p : 0)),
    lift =
      (hero ? mix(0.035, 0.5, ss(0.02, 0.5, f)) : end ? mix(0.42, 0.035, ss(0.75, 1, f)) : 0.42) +
      flying * 0.6 +
      blast * 0.7,
    at = [
      mix(A.x, B.x, e) - (tall ? 0.07 : 0.2) * wide * (which === STUDIO ? p : 0) * k0,
      mix(A.y, B.y, e) + Math.sin(Math.PI * e) * 0.06,
      lift * (tall ? 0.62 : 1) * mix(A.z || 1, B.z || 1, e),
    ];
  scene = {
    i,
    f,
    m,
    p,
    which,
    Q,
    paper,
    s,
    at,
    flying: flying + flutter * 0.8,
    flutter,
    mid,
    flat0,
    blast,
    near: Math.round(u),
    rest: 1 - clamp(Math.abs(u - Math.round(u)) / 0.12),
    flat1,
  };
  // which picture is on which side
  const up = (o) => (UP[o] > 0 ? 'front' : 'back'),
    no = (x) => (x === 'front' ? 'back' : 'front'),
    before = hero ? 0 : i,
    after = i + 1,
    seen = up(before),
    t0 = f >= flat0 + 0.004,
    t1 = f >= mid + 0.012;
  let own = {
    [no(seen)]: t0 && !hero ? after : before,
    [seen]: hero ? (f > 0.3 ? 1 : 0) : t1 ? after : before,
  };
  if (hero) own = { front: f > 0.3 ? 1 : 0, back: f > 0.1 ? 1 : 0 };
  const turn = bang < 4.2 && blast;
  for (const x of ['front', 'back'])
    print(
      x,
      own[x] === STUDIO && (turn && bang > 0.83 && x === no(up(STUDIO)) ? act.to : fizz) ? FIZZ : own[x],
    );
}
// everything that moves by itself, d seconds later
function step(d) {
  time += d;
  const want = clamp(aim, 0, END);
  if (quiet) u = want;
  else {
    const k = 1 - Math.exp(-d * 7.5),
      g = (want - u) * k,
      most = d * 1.15;
    u += clamp(g, -most * 1.6, most * 1.6);
    if (Math.abs(want - u) < 1e-4) u = want;
  }
  const bg = since('bang');
  if (bg > 1.27 && bg < 4.2 && fizz !== act.to) {
    fizz = act.to;
    cater = caterTo = 0;
  }
  if (bg > 3.9 && fizz) caterTo = 1;
  if (u < 3.9 && fizz && bg > 4.2) {
    fizz = 0;
    cater = caterTo = 0;
  }
  setScene();
  const S = scene,
    k = 1 - Math.exp(-d * 6),
    near = S.near,
    on = S.rest;
  const P = pointer && !quiet ? pointer : null,
    dx = P ? clamp((P.x - S.at[0]) / aspect, -1, 1) : 0,
    dy = P ? clamp(P.y - S.at[1], -1, 1) : 0;
  lean[0] += (-dy * 0.2 - lean[0]) * k * 0.5;
  lean[1] += (dx * 0.26 - lean[1]) * k * 0.5;
  if (!held || held.kind !== 'turn') {
    const v = Math.hypot(...spin);
    if (v > 0.02) {
      turned = qm(qa(-spin[1], spin[0], 0, v * d), turned);
      spin = spin.map((x) => x * Math.exp(-d * 2.6));
    } else turned = slerp(turned, [0, 0, 0, 1], 1 - Math.exp(-d * 1.5));
  }
  const lying = near === 0 || near === END;
  for (let c = 0; c < 4; c++) {
    const idle = near === END ? [0.1, 0.22, 0.12, 0.06][c] : [0.55, 0.12, 0.05, 0.95][c],
      to = hand.m ? 0 : c === hover ? Math.max(idle, 0.85) : idle * (1 + 0.1 * Math.sin(time * 0.9 + c * 2));
    curls[c] += (to - curls[c]) * k;
  }
  over += (overTo - over) * (1 - Math.exp(-d * 4));
  if (near !== END) overTo = 0;
  // the folded-by-hand sheet unfolds itself when the page moves on
  if (hand.m && !hand.live) {
    const n = hand.m.steps;
    if (hand.back || Math.abs(u - near) > 0.012 || !lying) {
      hand.back = true;
      hand.t -= d * 4.2;
      if (hand.t <= 0) {
        if (hand.k > 0) {
          hand.k--;
          hand.t = 1;
          sound.crease(0.5);
        } else {
          hand.m = null;
          hand.folds = [];
          hand.back = false;
          hand.k = hand.t = 0;
          tools();
        }
      }
    } else if (hand.t < 1 || hand.k < n - 1) {
      hand.t += d * 5;
      if (hand.t >= 1) hand.t = 1;
    }
  }
  // the frog
  const j = act.leap;
  if (j) {
    const t = (time - j.t) / j.d;
    if (t >= 1) {
      frog.x = j.x1;
      frog.y = j.y1;
      frog.r = j.r1;
      frog.z = 0;
      frog.sq = 1;
      act.leap = null;
      wave = [S.at[0], S.at[1], 0.001];
      sound.pat();
    } else {
      const c = clamp(t);
      frog.x = mix(j.x0, j.x1, c);
      frog.y = mix(j.y0, j.y1, c);
      frog.r = mix(j.r0, j.r1, ss(0, 1, c));
      frog.z = 4 * c * (1 - c) * j.h;
      frog.stretch = Math.sin(Math.PI * c);
    }
  } else frog.stretch = 0;
  frog.sq *= Math.exp(-d * 7);
  if (near !== 4 && !act.leap) {
    const g = 1 - Math.exp(-d * 5);
    frog.x -= frog.x * g;
    frog.y -= frog.y * g;
    frog.r -= frog.r * g;
  }
  if (press && near === 4) frog.sq = Math.min(1.3, (time - press) * 2.2);
  if (near === 4 && !quiet && !act.leap && !press && since('jumped') > 7 && on > 0.9) leap(0.4);
  if (near === 4 && !quiet && !act.leap && !press && since('jumped') > 2.4 && offHome()) leap(0.6, 'home');
  // the studio: left alone, the fuse burns down by itself, once. The penguin that comes back opens a wing and CAT turns out to be CATER
  if (near !== STUDIO || on < 0.9) act.waits = time;
  else if (!quiet && !fizz && !act.went && since('waits') > 7.5) DO.bang();
  cater += (caterTo - cater) * (1 - Math.exp(-d * 5));
  wide += (fizz - wide) * (1 - Math.exp(-d * 4));
  if (S.m?.name === 'penguin') met = Math.max(met, S.p);
  const say = $('[data-act=bang]'),
    now = bg < 4.2 ? act.to : fizz;
  if (say && say.dataset.is !== String(now)) {
    say.dataset.is = now;
    say.textContent = now ? 'Fold the bomb again' : 'Set it off';
  }
  if (S.m?.name === 'crane' && !quiet && since('flap') > 9 && on > 0.9 && since('flap') < 1e8)
    act.flap = time;
  if (near === 3 && on > 0.5 && !wave[2] && !quiet) wave = [S.at[0] + sail, S.at[1] - S.s * 0.2, 0.001];
  if (wave[2]) {
    wave[2] += d * 1.1;
    if (wave[2] > 3.2) wave = [0, 0, 0];
  }
  const bang = since('bang');
  if (bang < 4.2 && bang >= 0.45 && !act.burst) {
    act.burst = 1;
    burst();
  }
  if (bang > 4.2) act.burst = 0;
  for (const s of sparks) {
    s.t += d;
    s.v[2] -= d * 2.2;
    for (let c = 0; c < 3; c++) {
      s.p[c] += s.v[c] * d;
      s.v[c] *= Math.exp(-d * 0.9);
    }
    if (s.p[2] < 0.015) {
      s.p[2] = 0.015;
      s.v = [0, 0, 0];
      s.w *= Math.exp(-d * 12);
    }
    s.a += s.w * d;
  }
  sparks = sparks.filter((s) => s.t < s.life);
  const key = S.m ? S.m.name + Math.floor(S.p * S.m.steps * 0.9999) : '';
  if (key !== lastStep) {
    if (key && lastStep) sound.crease(1);
    lastStep = key;
  }
}
const offHome = () => (tall ? frog.y < -0.12 : frog.x < -0.08); // is it sitting on the words?
function leap(power, to, free) {
  if (act.leap) return;
  const S = scene,
    reach = 0.35 + power * 0.9,
    a = Array.isArray(to)
      ? Math.atan2(to[1] - S.at[1] - frog.y, to[0] - S.at[0] - frog.x)
      : Math.random() * TAU,
    lim = (v) => clamp(v, -1, 1);
  let x = frog.x + Math.cos(a) * reach,
    y = frog.y + Math.sin(a) * reach * 0.8;
  const X = S.at[0],
    Y = S.at[1];
  x = clamp(X + x, free || tall ? -aspect + 0.35 : X - 0.05, aspect - 0.35) - X;
  y = clamp(Y + y, tall ? (free ? -0.1 : Y - 0.08) : -0.55, 0.6) - Y;
  if (to === 'home' || Math.hypot(x - frog.x, y - frog.y) < 0.15) {
    x = 0;
    y = 0;
  }
  const d = Math.atan2(y - frog.y, x - frog.x) - Math.PI / 2;
  let r1 = d;
  while (r1 - frog.r > Math.PI) r1 -= TAU;
  while (r1 - frog.r < -Math.PI) r1 += TAU;
  act.leap = {
    t: time,
    d: 0.52 + power * 0.3,
    h: 0.45 + power * 0.8,
    x0: frog.x,
    y0: frog.y,
    x1: x,
    y1: y,
    r0: frog.r,
    r1,
  };
  act.jumped = time;
  frog.sq = 0;
  sound.hop();
}
function burst() {
  const S = scene;
  for (let i = 0; i < (tall ? 26 : 44); i++) {
    const a = Math.random() * TAU,
      v = 0.6 + Math.random() * 2.1;
    sparks.push({
      p: [S.at[0], S.at[1], S.at[2] + 0.1],
      v: [Math.cos(a) * v, Math.sin(a) * v, 0.5 + Math.random() * 1.8],
      a: Math.random() * 6,
      w: (Math.random() - 0.5) * 14,
      n: qe(Math.random() * 50 - 25, Math.random() * 50 - 25, 0),
      s: 0.018 + Math.random() * 0.035,
      t: 0,
      life: 2.4 + Math.random() * 2.2,
      hot: Math.random() < 0.35,
    });
  }
  wave = [S.at[0], S.at[1], 0.001];
  shake = 1;
  sound.bang();
  const w = $('.a5 .say');
  w?.classList.remove('jolt');
  void w?.offsetWidth;
  w?.classList.add('jolt');
}
// six-armed stars: the spark on the fuse, and what flies when it goes off
const bitsBuf = new Float32Array(9 * 1400);
function stars(list) {
  let n = 0;
  for (const s of list) {
    const up = rot(s.n, [0, 0, 1]);
    for (let k = 0; k < 3; k++) {
      const a = s.a + (k * Math.PI) / 3,
        c = Math.cos(a) * s.s,
        d = Math.sin(a) * s.s,
        w = 0.21,
        z = k * 0.0012;
      for (const [x, y] of [
        [-1, -w],
        [1, -w],
        [1, w],
        [-1, -w],
        [1, w],
        [-1, w],
      ]) {
        const p = rot(s.n, [x * c - y * d, x * d + y * c, z]),
          o = n * 9;
        bitsBuf[o] = s.p[0] + p[0];
        bitsBuf[o + 1] = s.p[1] + p[1];
        bitsBuf[o + 2] = s.p[2] + p[2];
        bitsBuf[o + 3] = up[0];
        bitsBuf[o + 4] = up[1];
        bitsBuf[o + 5] = up[2];
        bitsBuf[o + 6] = bitsBuf[o + 7] = 0;
        bitsBuf[o + 8] = s.hot ? 5 : 3;
        n++;
      }
    }
  }
  light.shape(light.bits, bitsBuf, n);
}

const cam = 1 / Math.tan(11 * RAD);
function camera() {
  const n = cam - 3.2,
    f = cam + 0.2,
    a = aspect;
  return new Float32Array([
    cam / a,
    0,
    0,
    0,
    0,
    cam,
    0,
    0,
    0,
    0,
    -(f + n) / (f - n),
    -1,
    0,
    0,
    (-(f + n) / (f - n)) * -cam - (2 * f * n) / (f - n),
    cam,
  ]);
}
let world = null;
function build() {
  const S = scene,
    m = S.m,
    st = S.which,
    amp = {},
    on = S.rest,
    w = Math.sin(time * 1.3),
    fl = since('flap'),
    er = since('ears'),
    bl = since('blow');
  let off = [0, 0, 0],
    Qx = [0, 0, 0, 1],
    grow = 1;
  if (m) {
    if (m.name === 'crane') {
      const beat = fl < 2.6 ? Math.sin(fl * 9.5) * Math.sin((Math.PI * fl) / 2.6) : 0;
      amp.wing = 1 + 0.05 * w * on + beat * 0.42;
      off[2] = (0.03 * w + (fl < 2.6 ? Math.sin((Math.PI * fl) / 2.6) * 0.45 : 0)) * on;
      off[1] = beat * 0.02;
    }
    if (m.name === 'fox') {
      const tw = (t, s) => (t < 0.9 ? Math.sin(t * 22 + s) * Math.exp(-t * 3) : 0),
        idle = quiet ? 0 : Math.max(0, Math.sin(time * 0.73)) ** 40;
      amp.left = 1 + tw(er, 0) * 0.6 + idle * Math.sin(time * 30) * 0.4;
      amp.right = 1 + tw(er - 0.12, 1) * 0.6;
      Qx = qa(
        0,
        0,
        1,
        on * (0.035 * Math.sin(time * 0.8) + (er < 1.4 ? Math.sin(er * 4.5) * 0.16 * Math.exp(-er) : 0)),
      );
    }
    if (m.name === 'boat') {
      const t = clamp(bl / 5.2);
      sail =
        bl < 5.2 ? (t < 0.5 ? ss(0.05, 0.5, t) * (aspect * 2.4) : -aspect * 2.2 * (1 - ss(0.5, 1, t))) : 0;
      amp.sail = 1 + 0.25 * w + (bl < 5.2 ? 2.2 * Math.sin(Math.PI * t) : 0);
      off[0] = sail;
      Qx = qm(
        qa(0, 0, 1, on * (0.06 * Math.sin(time * 1.1) - (bl < 5.2 ? 0.1 * Math.sin(Math.PI * t) : 0))),
        qa(1, 0, 0, 0.05 * Math.sin(time * 0.9) * on),
      );
      off[1] = 0.015 * Math.sin(time * 1.1 + 1) * on;
    }
    if (m.name === 'frog') {
      amp.back = 1 + frog.sq * -1.1 + (frog.stretch || 0) * 0.55;
      off = [frog.x, frog.y, frog.z - 0.22];
      Qx = qm(qa(0, 0, 1, frog.r), qa(1, 0, 0, (frog.stretch || 0) * 0.35));
      grow = 1 + 0.06 * frog.sq;
    }
    if (m.name === 'bomb') {
      const b = since('bang'),
        z = b < 0.45 ? 1 : 0;
      amp.round = 1 + 0.06 * w + z * Math.sin(b * 60) * 0.5;
      off[0] = z * Math.sin(b * 74) * 0.016;
      off[1] = z * Math.cos(b * 61) * 0.012;
      grow = 1 + z * b * 0.22;
    }
    if (m.name === 'penguin') {
      amp.right = 1 + cater * 8.4;
      amp.left = 1 + 0.5 * w * on;
      Qx = qa(0, 0, 1, on * 0.05 * Math.sin(time * 1.7));
      off[2] = 0.02 * Math.abs(Math.sin(time * 1.7)) * on;
    }
  }
  const still0 = hand.m || (Math.abs(u - S.near) < 0.015 && (S.near === 0 || S.near === END));
  let Q = S.Q,
    c = [0, 0, 0];
  const tilt = qm(qa(1, 0, 0, lean[0] * (m ? 1 : 0.35)), qa(0, 1, 0, lean[1] * (m ? 1 : 0.35)));
  if (m && S.p > 0) {
    const r = S.p * m.steps * 0.99999,
      k = Math.floor(r);
    let t = r - k;
    if (k < m.steps - 1) t = ss(0.04, 0.96, t);
    folded(m, k, t, amp);
    c = m.mid[k].map((v, i) => mix(v, m.mid[k + 1][i], t));
  } else if (hand.m) {
    folded(hand.m, hand.k, hand.t, {});
    Q = qm(S.paper, [0, 0, 0, 1]);
  } else {
    Q = S.paper;
    const fly = S.flying,
      near0 = 1 - clamp(S.f / 0.22),
      n7 = clamp((S.f - 0.86) / 0.14),
      k = S.i === 0 ? near0 : S.i === END - 1 ? n7 : 0;
    sheet(
      { a: fly * 0.2 * Math.sin(S.f * 30 + 1 + S.flutter * 5), x: 0.8, y: 0.6, w: 0.012 * (k + fly * 2) },
      curls.map((v) => v * k),
      time,
    );
  }
  const over1 = S.near === END && !m ? qa(0, 1, 0, Math.PI * over) : [0, 0, 0, 1],
    full = qm(turned, qm(tilt, qm(over1, qm(Qx, Q)))),
    away = 1 - Math.abs(rot(qm(turned, over1), [0, 0, 1])[2]),
    at = [
      S.at[0] + off[0],
      S.at[1] + off[1],
      S.at[2] + off[2] + (m ? 0 : away * S.s * 0.95 + (hand.m ? 0.02 : 0)),
    ];
  at[2] = Math.max(0.03, at[2]);
  const s = S.s * grow;
  world = { Q: full, at, s, c, M: matrix(full, s, at, c) };
  light.shape(light.mesh, buf, used);
  S.where = at;
  const list = [...sparks];
  if (m?.name === 'bomb' && since('bang') > 0.45 && S.p > 0.985 && m.tip) {
    const p = rot(
      full,
      m.tip.map((v, i) => (v - c[i]) * s),
    ).map((v, i) => v + at[i]);
    list.push(
      {
        p: [p[0], p[1], p[2] + 0.02],
        n: qm(full, qa(0, 0, 1, 0)),
        a: quiet ? 0.35 : time * 5,
        s: s * (0.105 + (quiet ? 0 : 0.012 * Math.sin(time * 31))),
        hot: false,
      },
      { p: [p[0], p[1], p[2] + 0.014], n: full, a: quiet ? 0.9 : -time * 7, s: s * 0.07, hot: true },
    );
  }
  stars(list);
}
function worn() {
  const S = scene,
    out = [],
    done = Math.floor(u + 1e-6);
  let seed = 1,
    cur = S.m && S.which > done ? Math.floor(S.p * S.m.steps * 6) : 0;
  const key = [
    done,
    S.which > done ? S.m?.name + cur : '',
    Math.floor(met * 60),
    hand.memory.length,
    Object.keys(models).length,
  ].join();
  if (key === creaseKey) return;
  creaseKey = key;
  const add = (c, w) => out.push(c.a[0], c.a[1], c.b[0], c.b[1], c.hill, w, (seed += 0.37), 0);
  NAMES.forEach((n, i) => {
    const m = models[n];
    if (!m) return;
    if (i <= done)
      for (const c of m.creases)
        add(c, (c.step === m.steps - 1 ? 0.3 : 1) * (i === done && u < done + 0.5 ? 1 : 0.62));
    else if (S.m === m && S.which === i) {
      const r = S.p * m.steps;
      for (const c of m.creases)
        if (c.step < r) add(c, Math.min(1, r - c.step) * (c.step === m.steps - 1 ? 0.3 : 1));
    }
  });
  const m = met && models.penguin;
  if (m)
    for (const c of m.creases)
      if (c.step < met * m.steps) add(c, (c.step === m.steps - 1 ? 0.3 : 1) * (S.m === m ? 1 : 0.62));
  for (const c of hand.memory) add(c, 1);
  light.crease(out);
}
const pages = PAGE.map(lin),
  ink = { front: lin(FRONT), back: lin(BACK), ivory: lin(IVORY) };
function draw(add = false) {
  if (!W || !light) return;
  build();
  worn();
  const S = scene,
    i = S.i,
    line = $$('.act')[i + 1]?.getBoundingClientRect().top ?? H,
    z = world.at[2],
    s = world.s,
    r = s * 1.75 + z * 1.5,
    d = light.canvas.height / H;
  const jolt =
    shake > 0.01 ? [Math.sin(time * 90) * shake * 0.02, Math.cos(time * 77) * shake * 0.02] : [0, 0];
  const V = camera();
  V[12] = jolt[0];
  V[13] = jolt[1];
  light.draw({
    V,
    eye: [0, 0, cam],
    M: world.M,
    at: world.at,
    R: s * 1.32,
    pageA: pages[i],
    pageB: pages[i + 1],
    edge: pinned ? (S.f < 0.001 ? 1e5 : 0) : line * d,
    ...ink,
    wear: 1,
    wave,
    glow: 0.4,
    box: [world.at[0] + z * 0.42, world.at[1] - z * 0.46, r, r],
    add,
  });
}

/* size, scroll, pointer */
const canvas = $('.table');
let scale = 1,
  slow = 0,
  acts = [];
function size() {
  W = innerWidth;
  H = innerHeight;
  if (!W || !H) return;
  H = canvas.clientHeight || H;
  aspect = W / H;
  tall = aspect < 0.82;
  place();
  const most = Math.min(devicePixelRatio || 1, 2) * scale,
    cap = Math.sqrt(3.6e6 / (W * H));
  const d = Math.max(0.6, Math.min(most, cap));
  light?.size(Math.round(W * d), Math.round(H * d));
  acts = $$('.act').map((e) => {
    const t = e.offsetTop,
      h = e.offsetHeight;
    return { t, h };
  });
  scroll();
}
const stopAt = (i) => {
  const e = acts[i];
  return !e ? 0 : i === 0 ? 0 : i === END ? e.t : e.t + Math.max(0, e.h - H) * 0.5;
};
function scroll() {
  if (pinned) return;
  const y = scrollY;
  let i = 0;
  while (i < END - 1 && y >= stopAt(i + 1)) i++;
  const a = stopAt(i),
    b = stopAt(i + 1);
  aim = clamp(i + (y - a) / Math.max(1, b - a), 0, END);
  if (calm) {
    const n = Math.round(aim);
    if (n !== aim) aim = n;
    if (aim !== u) {
      u = aim;
      refresh();
    }
  }
}
const ray = (e) => {
  const x = ((e.clientX / W) * 2 - 1) * aspect,
    y = 1 - (e.clientY / H) * 2;
  return { o: [0, 0, cam], d: [x, y, -cam], x, y };
};
function hitSheet(r) {
  if (!world) return false;
  const M = world.M,
    w = (o) => [
      M[0] * buf[o] + M[4] * buf[o + 1] + M[8] * buf[o + 2] + M[12],
      M[1] * buf[o] + M[5] * buf[o + 1] + M[9] * buf[o + 2] + M[13],
      M[2] * buf[o] + M[6] * buf[o + 1] + M[10] * buf[o + 2] + M[14],
    ];
  for (let i = 0; i < used; i += 3) {
    if (buf[i * 9 + 8] !== 0) continue;
    const P = [0, 1, 2].map((j) => {
        const p = w((i + j) * 9),
          k = cam / (cam - p[2]);
        return [p[0] * k, p[1] * k];
      }),
      s = (a, b) => (b[0] - a[0]) * (r.y - a[1]) - (b[1] - a[1]) * (r.x - a[0]),
      A = s(P[0], P[1]),
      B = s(P[1], P[2]),
      C = s(P[2], P[0]);
    if ((A >= 0 && B >= 0 && C >= 0) || (A <= 0 && B <= 0 && C <= 0)) return true;
  }
  return false;
}
// from the window to a place on the flat sheet
const onSheet = (r) => {
  const { Q, at, s } = world,
    n = rot(Q, [0, 0, 1]),
    k =
      ((at[0] - r.o[0]) * n[0] + (at[1] - r.o[1]) * n[1] + (at[2] - r.o[2]) * n[2]) /
      (r.d[0] * n[0] + r.d[1] * n[1] + r.d[2] * n[2]),
    p = rot(
      qi(Q),
      [0, 1, 2].map((i) => r.o[i] + r.d[i] * k - at[i]),
    );
  return [p[0] / s, p[1] / s, n[2]];
};
const isFlat = () =>
  scene && !scene.m && (scene.near === 0 || scene.near === END) && Math.abs(u - scene.near) < 0.02;
function corner(p) {
  const list = hand.m
      ? hand.m.end.flatMap((g) =>
          g.P.map((q) => [g.M[0] * q[0] + g.M[1] * q[1] + g.M[2], g.M[3] * q[0] + g.M[4] * q[1] + g.M[5]]),
        )
      : CORNER,
    out = list.filter((a) =>
      list.every((b) => b === a || Math.hypot(a[0] - b[0], a[1] - b[1]) < 1e-3 || true),
    );
  let best = null,
    far = tall ? 0.3 : 0.22;
  const c = list.reduce((s, a) => [s[0] + a[0] / list.length, s[1] + a[1] / list.length], [0, 0]);
  for (const a of out) {
    const d = Math.hypot(a[0] - p[0], a[1] - p[1]);
    if (d < far && list.every((b) => (b[0] - a[0]) * (a[0] - c[0]) + (b[1] - a[1]) * (a[1] - c[1]) < 1e-3)) {
      far = d;
      best = a;
    }
  }
  return best;
}
function down(e) {
  if (e.button || e.target.closest('a, button, input')) return;
  const r = ray(e);
  if (!hitSheet(r)) return;
  sound.wake();
  const S = scene,
    near = S.near;
  if (isFlat() && over < 0.1) {
    const p = onSheet(r),
      c = corner(p);
    if (c && !hand.back) {
      held = { kind: 'fold', c, id: e.pointerId };
      hand.live = held;
    }
  }
  if (!held)
    held = {
      kind: 'turn',
      x: e.clientX,
      y: e.clientY,
      sx: e.clientX,
      sy: e.clientY,
      t: performance.now(),
      id: e.pointerId,
      still: true,
    };
  if (near === 4 && S.rest > 0.5 && !act.leap && held.kind === 'turn') press = time;
  root.classList.add('holding');
  if (e.pointerType === 'mouse') e.preventDefault();
  wake();
}
function move(e) {
  const r = ray(e);
  pointer = e.pointerType === 'mouse' || held ? r : null;
  if (!held) {
    hover = -1;
    if (isFlat() && !hand.m && e.pointerType === 'mouse' && over < 0.1) {
      const p = onSheet(r),
        c = corner(p);
      if (c) hover = CORNER.indexOf(c);
    }
    if (e.pointerType === 'mouse')
      canvas.parentElement.style.cursor = hitSheet(r) && !e.target.closest('a, button') ? 'grab' : '';
    return;
  }
  if (e.pointerId !== held.id) return;
  if (held.kind === 'fold') {
    const p = onSheet(r),
      f = crease(held.c, p);
    if (f.far < 0.04) return;
    const l = Math.hypot(f.b[0] - f.a[0], f.b[1] - f.a[1]);
    try {
      hand.m = handSheet(f);
      hand.k = hand.folds.length;
      hand.t = clamp(0.8 + f.far * 0.13, 0, 0.955);
      held.f = f;
      if (!held.said) {
        held.said = 1;
        sound.crease(0.4);
      }
    } catch {
      /* the paper would not go there */
    }
    return;
  }
  const dx = e.clientX - held.x,
    dy = e.clientY - held.y,
    dt = Math.max(8, performance.now() - held.t) / 1000;
  if (Math.hypot(e.clientX - held.sx, e.clientY - held.sy) > 7) {
    held.still = false;
    press = 0;
  }
  held.x = e.clientX;
  held.y = e.clientY;
  held.t = performance.now();
  if (held.still) return;
  const k = 0.0065;
  turned = qm(qa(dy * k, dx * k, 0, Math.hypot(dx, dy) * k), turned);
  spin = [mix(spin[0], (dx * k) / dt, 0.4), mix(spin[1], (-dy * k) / dt, 0.4)];
}
function up(e) {
  if (!held || e.pointerId !== held.id) return;
  const h = held;
  held = null;
  hand.live = null;
  root.classList.remove('holding');
  if (h.kind === 'fold') {
    if (h.f && h.f.far > 0.12 && e.type !== 'pointercancel') {
      hand.folds.push(h.f);
      const n = hand.folds.length - 1;
      for (const c of hand.m.creases) if (c.step === n) hand.memory.push(c);
      if (hand.memory.length > 400) hand.memory.splice(0, 100);
      hand.k = n;
      sound.crease(1.3);
    } else if (hand.m) {
      hand.m = hand.folds.length ? handSheet() : null;
      hand.k = Math.max(0, hand.folds.length - 1);
      hand.t = 1;
    }
    tools();
    return;
  }
  if (performance.now() - h.t > 120) spin = [0, 0];
  const long = press ? time - press : 0;
  press = 0;
  if (h.still && e.type !== 'pointercancel') tap(long, ray(e));
}
const tools = () =>
  $$('[data-act=open]').forEach((b) => {
    b.hidden = !hand.folds.length || hand.back;
  });
const DO = {
  flap: () => {
    act.flap = time;
    sound.flap();
  },
  ears: () => {
    act.ears = time;
    sound.crease(0.6);
  },
  blow: () => {
    if (since('blow') > 5.2) {
      act.blow = time;
      sound.wind();
    }
  },
  jump: () => leap(0.45 + Math.random() * 0.5, null, true),
  bang: () => {
    if (calm) {
      fizz = fizz ? 0 : 1;
      cater = caterTo = met = wide = fizz;
      return;
    }
    if (since('bang') > 4.2) {
      act.to = fizz ? 0 : 1;
      act.went = 1;
      act.bang = time;
      act.burst = 0;
      sound.fuse();
    }
  },
  open: () => {
    hand.back = true;
    tools();
  },
  over: () => {
    overTo = overTo ? 0 : 1;
    sound.crease(0.5);
  },
};
function tap(long, r) {
  const n = scene.near;
  if (n === 4) leap(clamp(long * 0.9, 0.15, 1), null, true);
  else {
    const a = [null, 'flap', 'ears', 'blow', null, 'bang', null][n];
    if (a) DO[a]();
  }
  if (calm) jumpTo((a) => a);
}
// without movement the same things happen, only at once
function jumpTo() {
  over = overTo;
  if (hand.back) {
    hand.m = null;
    hand.folds = [];
    hand.back = false;
    tools();
  }
  refresh();
}
for (const b of $$('[data-act]'))
  b.addEventListener('click', () => {
    sound.wake();
    const a = b.dataset.act;
    if (calm && !['bang', 'over', 'open'].includes(a)) return;
    DO[a]();
    if (calm) jumpTo();
    wake();
  });

/* sound: paper is noise, cut into small pieces. Only after the button */
const sound = {
  on: false,
  wake() {
    if (this.on) this.ctx.resume();
  },
  start() {
    const C = window.AudioContext || window.webkitAudioContext;
    if (!C) return false;
    if (!this.ctx) {
      this.ctx = new C();
      this.out = this.ctx.createGain();
      this.out.gain.value = 0.5;
      this.out.connect(this.ctx.destination);
      const b = (this.noise = this.ctx.createBuffer(1, this.ctx.sampleRate * 2, this.ctx.sampleRate)),
        d = b.getChannelData(0);
      for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    }
    this.ctx.resume();
    return true;
  },
  hiss(t, len, freq, q, vol, to = freq) {
    if (!this.on) return;
    const c = this.ctx,
      s = c.createBufferSource(),
      f = c.createBiquadFilter(),
      g = c.createGain(),
      T = c.currentTime + t;
    s.buffer = this.noise;
    f.type = 'bandpass';
    f.frequency.setValueAtTime(freq, T);
    f.frequency.exponentialRampToValueAtTime(to, T + len);
    f.Q.value = q;
    g.gain.setValueAtTime(0, T);
    g.gain.linearRampToValueAtTime(vol, T + Math.min(0.01, len * 0.2));
    g.gain.exponentialRampToValueAtTime(0.0004, T + len);
    s.connect(f).connect(g).connect(this.out);
    s.start(T, Math.random());
    s.stop(T + len + 0.05);
  },
  tone(t, len, a, b, vol) {
    if (!this.on) return;
    const c = this.ctx,
      o = c.createOscillator(),
      g = c.createGain(),
      T = c.currentTime + t;
    o.frequency.setValueAtTime(a, T);
    o.frequency.exponentialRampToValueAtTime(b, T + len);
    g.gain.setValueAtTime(vol, T);
    g.gain.exponentialRampToValueAtTime(0.0004, T + len);
    o.connect(g).connect(this.out);
    o.start(T);
    o.stop(T + len + 0.05);
  },
  crease(v = 1) {
    for (let i = 0; i < 6; i++)
      this.hiss(
        i * 0.018 + Math.random() * 0.02,
        0.03 + Math.random() * 0.05,
        1800 + Math.random() * 3800,
        1.2,
        0.16 * v * Math.random() + 0.03,
      );
    this.hiss(0.11, 0.09, 900, 0.8, 0.2 * v, 3000);
  },
  pat() {
    this.tone(0, 0.12, 170, 70, 0.4);
    this.hiss(0, 0.07, 700, 0.7, 0.3);
  },
  hop() {
    this.tone(0, 0.16, 190, 520, 0.16);
    this.hiss(0, 0.09, 2600, 0.8, 0.22);
  },
  flap() {
    for (let i = 0; i < 6; i++) this.hiss(0.1 + i * 0.33, 0.2, 420, 0.7, 0.22, 900);
  },
  wind() {
    this.hiss(0, 2.6, 300, 0.8, 0.28, 900);
  },
  fuse() {
    this.hiss(0, 0.5, 5200, 1.4, 0.25, 7600);
  },
  bang() {
    this.tone(0, 0.7, 130, 34, 0.8);
    this.hiss(0, 0.5, 700, 0.4, 0.8, 160);
    for (let i = 0; i < 14; i++)
      this.hiss(0.25 + Math.random() * 1.6, 0.05, 2500 + Math.random() * 3000, 1.2, 0.12);
  },
};
$('[data-sound]')?.addEventListener('click', (e) => {
  const on = sound.on ? false : sound.start();
  sound.on = on;
  e.currentTarget.setAttribute('aria-pressed', on);
  e.currentTarget.textContent = on ? 'Sound on' : 'Sound off';
  if (on) sound.crease(1);
});

/* running */
let raf = 0,
  last = 0,
  left = 0,
  shown = false;
function refresh() {
  if (!light || !shown) return;
  light.restart();
  left = still || calm ? 40 : 0;
  wake();
}
function frame(t) {
  raf = 0;
  if (document.hidden || !light) return;
  if (calm || still) {
    if (left > 0) {
      if (!light.seen) {
        step(0);
      }
      draw(true);
      left--;
      if (left) wake();
      else done();
    }
    return;
  }
  const gap = Math.max(0, t - last);
  last = t;
  if (gap > 0 && gap < 1500) {
    slow = slow * 0.92 + gap * 0.08;
    if (slow > 26 && scale > 0.45 && t > 4000) {
      scale *= 0.82;
      slow = 16;
      size();
    }
  }
  const d = Math.min(0.05, gap / 1000 || 0.016);
  shake *= Math.exp(-d * 5);
  step(d);
  draw();
  wake();
}
const wake = () => {
  if (!raf && !pinned) raf = requestAnimationFrame(frame);
};
let finished = false;
const done = () => {
  if (!finished) {
    finished = true;
    document.title = title + ' ready';
    if (!q.has('u') && !still) document.title = title;
  }
};
async function start() {
  light = new Light(canvas, { small: innerWidth < 700 });
  light.picture('tFibre', fibre(), true);
  for (const s of ['front', 'back']) print(s, 0);
  size();
  for (let i = 0; i < 200 && !light.ready(); i++) await new Promise((r) => setTimeout(r, 16));
  light.check();
  const got = new Promise((ok, no) => {
    let n = 0;
    const take = (m) => {
      finish(m);
      models[m.name] = m;
      creaseKey = '';
      if (++n === 6) ok();
    };
    try {
      const w = new Worker(new URL('./fold.js', import.meta.url), { type: 'module' });
      w.onmessage = (e) => take(e.data);
      w.onerror = () => {
        w.terminate();
        import('./fold.js')
          .then((f) => {
            n = 0;
            for (const x of [...NAMES, 'penguin']) if (x) take(f.make(x));
          })
          .catch(no);
      };
    } catch {
      import('./fold.js')
        .then((f) => {
          for (const x of [...NAMES, 'penguin']) if (x) take(f.make(x));
        })
        .catch(no);
    }
  });
  if (pinned || still || calm) await got;
  if (pinned) u = aim = clamp(+q.get('u') || 0, 0, END);
  step(0);
  draw();
  shown = true;
  root.classList.add('lit');
  addEventListener('resize', () => {
    size();
    if (calm || still) refresh();
    else if (!pinned) draw();
  });
  addEventListener('scroll', scroll, { passive: true });
  addEventListener('pointerdown', down);
  addEventListener('pointermove', move, { passive: true });
  addEventListener('pointerup', up);
  addEventListener('pointercancel', up);
  document.addEventListener('mousedown', (e) => {
    if (held) e.preventDefault();
  });
  document.addEventListener('visibilitychange', () => {
    last = 0;
    if (!document.hidden) wake();
  });
  document.documentElement.addEventListener('pointerleave', () => {
    pointer = null;
    hover = -1;
  });
  document.addEventListener('focusin', (e) => {
    const a = e.target.closest('.act');
    if (!a || pinned || !e.target.matches(':focus-visible')) return;
    const i = $$('.act').indexOf(a),
      y = stopAt(i);
    if (Math.abs(scrollY - y) > H * 0.3) scrollTo({ top: y, behavior: 'instant' });
  });
  canvas.addEventListener('webglcontextlost', (e) => {
    e.preventDefault();
    root.classList.remove('js', 'lit');
  });
  window.world = {
    run(n = 1, pics = still ? 24 : 3) {
      for (let i = 0; i < n; i++) {
        shake *= 0.78;
        step(0.05);
      }
      light.restart();
      for (let i = 0; i < pics; i++) draw(true);
    },
    hand,
    act: (n) => DO[n](),
    leap,
    get state() {
      return { u, aim, scene, world };
    },
    fold(a, b) {
      hand.folds.push(crease(a, b));
      hand.m = handSheet();
      hand.k = hand.folds.length - 1;
      hand.t = 1;
      for (const c of hand.m.creases) if (c.step === hand.k) hand.memory.push(c);
      tools();
    },
    set(o) {
      if ('turned' in o) turned = qe(...o.turned);
      if ('cater' in o) {
        fizz = met = o.cater ? 1 : 0;
        wide = fizz;
        cater = caterTo = o.cater;
      }
      if ('over' in o) over = overTo = o.over;
    },
  };
  window.photograph = (v, warm = 10) => {
    u = aim = clamp(v, 0, END);
    pin();
    world2(warm);
  };
  const world2 = (n) => window.world.run(n);
  if (pinned) {
    pin();
    window.world.run(4);
    done();
  } else if (still || calm) refresh();
  else {
    wake();
    if (still) done();
  }
  got.then(() => wake());
}
// for the camera: the page stays where it was put
function pin() {
  root.classList.add('pinned');
  const n = Math.round(u);
  $$('.act').forEach((e, i) => e.classList.toggle('here', i === n));
  if (Math.abs(u - n) > 0.3) $$('.act').forEach((e) => e.classList.remove('here'));
  root.style.setProperty(
    '--page',
    PAGE[u - Math.floor(u) < 0.001 ? Math.floor(u) : Math.min(END, Math.floor(u) + 1)],
  );
}
// what the page wants to know about a model once
function finish(m) {
  const X = pose(m, m.steps - 1, 1);
  const middle = (k, t) => {
    const X = pose(m, k, t),
      lo = [9, 9, 9],
      hi = [-9, -9, -9];
    for (let i = 0; i < X.length; i++) {
      lo[i % 3] = Math.min(lo[i % 3], X[i]);
      hi[i % 3] = Math.max(hi[i % 3], X[i]);
    }
    return lo.map((v, i) => (v + hi[i]) / 2);
  };
  m.mid = Array.from({ length: m.steps }, (_, k) => middle(k, 0));
  m.mid.push(middle(m.steps - 1, 1));
  if (m.name === 'bomb') {
    let v = m.V.findIndex((p) => Math.abs(p[0]) < 1e-4 && p[1] > 0.999);
    m.tip = [X[v * 3], X[v * 3 + 1], X[v * 3 + 2]];
  }
}
start().catch((e) => {
  console.info('The folded paper needs WebGL 2:', e.message);
  root.classList.remove('js', 'lit');
});
