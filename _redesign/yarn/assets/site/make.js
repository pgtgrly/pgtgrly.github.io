/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Things made of wool: cords bent into letters, the great blanket they lie on, a ball to feed it all.
import * as T from './kit/three.min.js';
import { TAU, clamp, mix, rng } from './kit/shape.js';
import {
  V,
  col,
  join,
  geo,
  at,
  ball,
  can,
  turn,
  pipe,
  sheet,
  mesh,
  paint,
  painted,
  drawn,
  Many,
} from './kit/geo.js';
import { write } from './kit/strokes.js';
import { Knit, Strand } from './wool.js';

const _u = V(),
  _t = V(),
  UP = V(0, 1, 0),
  lin = (c) => new T.Color(c);
// a line with its sharp corners eased, so a cord can follow it
export function ease(p, d) {
  p = p.filter((a, i) => !i || Math.hypot(a[0] - p[i - 1][0], a[1] - p[i - 1][1]) > 1e-4);
  const out = [p[0]];
  for (let i = 1; i < p.length - 1; i++) {
    const [ax, ay] = p[i - 1],
      [x, y] = p[i],
      [bx, by] = p[i + 1],
      la = Math.hypot(x - ax, y - ay),
      lb = Math.hypot(bx - x, by - y),
      dot = ((x - ax) * (bx - x) + (y - ay) * (by - y)) / (la * lb || 1);
    if (dot > 0.9) {
      out.push(p[i]);
      continue;
    }
    const da = Math.min(d, la * 0.48),
      db = Math.min(d, lb * 0.48),
      a = [x - ((x - ax) / la) * da, y - ((y - ay) / la) * da],
      b = [x + ((bx - x) / lb) * db, y + ((by - y) / lb) * db],
      ox = x + (2 * x - a[0] - b[0]) * 0.22,
      oy = y + (2 * y - a[1] - b[1]) * 0.22;
    for (let k = 0; k <= 8; k++) {
      const t = k / 8,
        q = 1 - t;
      out.push([q * q * a[0] + 2 * q * t * ox + t * t * b[0], q * q * a[1] + 2 * q * t * oy + t * t * b[1]]);
    }
  }
  out.push(p[p.length - 1]);
  return out;
}
// a way to walk along points by distance
export function way(p) {
  const L = [0];
  for (let i = 1; i < p.length; i++) L.push(L[i - 1] + p[i].distanceTo(p[i - 1]));
  let k = 1;
  return {
    len: L[L.length - 1],
    at(s, o) {
      s = clamp(s, 0, this.len);
      while (k > 1 && L[k - 1] > s) k--;
      while (k < p.length - 1 && L[k] < s) k++;
      return o.lerpVectors(p[k - 1], p[k], (s - L[k - 1]) / (L[k] - L[k - 1] || 1));
    },
  };
}
const cap = (e, R) => Math.sqrt(Math.max(0.035, 1 - (1 - Math.min(1, e / R)) ** 2));
/* a stuffed knitted cord. Only the loops that can be seen are made. side: which way is sideways, for cords that stand up */
export function cord(
  K,
  pts,
  R,
  { w, c, colour, from = -0.5, swell = 0, side = null, see = null, rad = null, tip = [1, 1] },
) {
  const W = way(pts),
    rows = Math.max(3, Math.round(W.len / c)),
    m = Math.max(5, Math.round((TAU * R) / w)),
    A = V(),
    B = V(),
    C = V(),
    D = V(),
    start = K.n,
    q = R * 0.28,
    size = (s) =>
      (rad ? rad(s / W.len) : R) *
      cap(tip[0] ? (tip[1] ? Math.min(s, W.len - s) : s) : tip[1] ? W.len - s : R, R) *
      (1 + swell * Math.sin(s * 1.3));
  const frame = (s) => {
      W.at(s - q, A);
      W.at(s + q, B);
      W.at(s, C);
      _t.subVectors(B, A).normalize();
      if (side) D.copy(side).addScaledVector(_t, -side.dot(_t)).normalize();
      else D.crossVectors(UP, _t).normalize();
      _u.crossVectors(_t, D);
    },
    spot = (i, j, o) => {
      const s = ((j + 0.5) / rows) * W.len,
        a = ((i + 0.5) / m) * TAU - 0.2,
        r = size(s);
      frame(s);
      return o
        .copy(C)
        .addScaledVector(D, Math.cos(a) * r)
        .addScaledVector(_u, Math.sin(a) * r);
    };
  const shown = (i, j) => {
    const a = ((i + 0.5) / m) * TAU - 0.2;
    if (!see) return Math.sin(a) > from;
    frame(((j + 0.5) / rows) * W.len);
    return (
      (D.x * see.x + D.y * see.y + D.z * see.z) * Math.cos(a) +
        (_u.x * see.x + _u.y * see.y + _u.z * see.z) * Math.sin(a) >
      from
    );
  };
  K.over(m, rows, spot, (i, j) => (shown(i, j) ? colour(j / rows, i / m, j) : null), {});
  const n = Math.max(4, Math.min(rows, Math.round((W.len / R) * 3)));
  return {
    from: start,
    to: K.n,
    len: W.len,
    core: skin(
      10,
      n,
      (u, v, o) => {
        const s = v * W.len,
          a = -u * TAU,
          r = size(s) * ((tip[0] && v === 0) || (tip[1] && v === 1) ? 0.02 : 0.9);
        frame(s);
        return o
          .copy(C)
          .addScaledVector(D, Math.cos(a) * r)
          .addScaledVector(_u, Math.sin(a) * r);
      },
      (v) => colour(v, 0.3, 0) || colour(v, 0.3, 1),
    ),
  };
}
// the dark inside that stops you seeing through, and throws the shadow. Rows run along v, so it can be shown a part at a time
export function skin(nu, nv, f, colour, dim = 0.3) {
  const P = [],
    C = [],
    I = [],
    o = V(),
    c = new T.Color();
  for (let j = 0; j <= nv; j++) {
    c.set(colour(j / nv) || '#000');
    for (let i = 0; i <= nu; i++) {
      f(i / nu, j / nv, o);
      P.push(o.x, o.y, o.z);
      C.push(c.r * dim, c.g * dim, c.b * dim);
    }
  }
  for (let j = 0; j < nv; j++)
    for (let i = 0; i < nu; i++) {
      const a = j * (nu + 1) + i,
        b = a + nu + 1;
      I.push(a, a + 1, b, a + 1, b + 1, b);
    }
  const g = new T.BufferGeometry();
  g.setAttribute('position', new T.BufferAttribute(new Float32Array(P), 3));
  g.setAttribute('color', new T.BufferAttribute(new Float32Array(C), 3));
  g.setIndex(I);
  g.computeVertexNormals();
  return g;
}
export const inside = new T.MeshStandardMaterial({ vertexColors: true, roughness: 1, side: T.DoubleSide });

/* crochet in the round: rings of stitches up a profile, bent by warp. see: skip what faces away from here */
const _p = V(),
  _q = V(),
  _x = V(),
  _y = V(),
  _o = V(),
  _n = V();
export function round(K, prof, { w, c, warp = null, colour, see = null, from = -0.35, squash = 0.92 }) {
  const N = 120,
    S = [0],
    P = [];
  for (let i = 0; i <= N; i++) {
    P.push(prof(i / N));
    if (i) S.push(S[i - 1] + Math.hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1]));
  }
  const len = S[N],
    rows = Math.max(2, Math.round(len / c)),
    h = len / rows,
    at = (s, a, o) => {
      s = clamp(s, 0, len);
      let k = 1;
      while (k < N && S[k] < s) k++;
      const f = (s - S[k - 1]) / (S[k] - S[k - 1] || 1),
        r = mix(P[k - 1][0], P[k][0], f),
        y = mix(P[k - 1][1], P[k][1], f);
      o.set(r * Math.cos(a), y, r * Math.sin(a));
      return warp ? warp(o) : o;
    };
  let last = null;
  for (let j = 0; j < rows; j++) {
    const s = (j + 0.5) * h,
      k = Math.round((s / len) * N),
      r = P[k][0],
      m = Math.max(5, Math.round((TAU * r) / w)),
      row = [];
    for (let i = 0; i < m; i++) {
      const a = -((i + ((j * 0.37) % 1)) / m) * TAU,
        d = Math.PI / m;
      at(s, a - d, _p);
      at(s, a + d, _q);
      _x.subVectors(_p, _q);
      at(s + h / 2, a, _p);
      at(s - h / 2, a, _q);
      _y.subVectors(_p, _q);
      if (s + h / 2 > len) _y.multiplyScalar(1.6);
      at(s, a, _o);
      _n.crossVectors(_x, _y).normalize();
      if (see && _n.dot(see) < from) {
        row.push(-1);
        continue;
      }
      const q = colour(s / len, (((-a / TAU) % 1) + 1) % 1, j, _o, _n);
      if (!q) {
        row.push(-1);
        continue;
      }
      row.push(K.put(_o, _x, _y, q));
    }
    if (last)
      last.forEach((id, i) => {
        if (id < 0) return;
        const t = row[Math.floor((i / last.length) * row.length)];
        if (t >= 0) K.I[id * 4 + 1] = t;
      });
    last = row;
  }
  return skin(
    16,
    Math.max(5, Math.min(18, rows)),
    (u, v, o) => {
      const k = v * N,
        i = Math.min(N - 1, Math.floor(k)),
        f = k - i,
        r = mix(P[i][0], P[i + 1][0], f) * squash,
        y = mix(P[i][1], P[i + 1][1], f),
        my = (P[0][1] + P[N][1]) / 2;
      o.set(r * Math.cos(-u * TAU), my + (y - my) * squash, r * Math.sin(-u * TAU));
      return warp ? warp(o) : o;
    },
    (v) => colour(v, 0.25, Math.floor(v * rows), _o.set(0, 0, 0), _n.set(0, 1, 0)),
  );
}
export const egg =
  (rx, ry, e = 0) =>
  (t) => {
    const a = (t - 0.5) * Math.PI,
      y = Math.sin(a);
    return [Math.max(0.02, rx * Math.cos(a) * (1 + e * y)), ry * y];
  };

/* something made of several pieces, worked one after another */
export class Thing {
  constructor() {
    this.g = new T.Group();
    this.parts = [];
    this.n = 0;
    this.p = -1;
    this.k = 1;
  }
  add(K, cores = [], on = this.g) {
    K.N = { value: 1e9 };
    K.done();
    const c = [].concat(cores).map((g) => {
      const m = mesh(g, inside);
      K.g.add(m);
      return { m, n: g.index.count };
    });
    this.parts.push({ K, c, a: this.n, b: (this.n += K.n) });
    on.add(K.g);
    return K;
  }
  grow(p) {
    if (p === this.p) return this;
    this.p = p;
    if (!this.bits) {
      const own = new Set(this.parts.map((a) => a.K.g));
      this.bits = [];
      const go = (o) => {
        if (own.has(o)) return;
        if (o.isMesh) this.bits.push(o);
        else o.children.forEach(go);
      };
      go(this.g);
    }
    for (const b of this.bits) b.visible = p > 0.6;
    const n = p * this.n;
    for (const { K, c, a, b } of this.parts) {
      const k = clamp((n - a) / (b - a));
      K.N.value = k >= 1 ? (K.full ?? 1e9) : k * K.n;
      K.g.visible = k > 0;
      for (const o of c)
        o.m.geometry.setDrawRange(0, k >= 1 ? 1e9 : Math.floor((o.n * Math.max(0, k * 1.04 - 0.04)) / 6) * 6);
    }
    return this;
  }
}

/* The name: every stroke a cord, one after the other along the same strand */
export function name(lines, H, colour, N) {
  const t = write(lines, { height: 1, gap: H.gap, lead: H.lead }),
    K = new Knit({
      N,
      loose: 1,
      cast: H.cast,
      seg: H.seg || 13,
      sides: H.sides || 6,
      hairs: H.hairs ?? 12,
      joints: H.joints || 3,
      long: 0.62,
      thin: 0.017,
    }),
    parts = [],
    G = [],
    c = new T.Color();
  let len = 0;
  const cut = [];
  t.strokes.forEach((s, i) => {
    const p = s.map(([x, y]) => [x * H.sx, -y * H.sy]);
    let a = 0;
    for (let k = 1; k < p.length - 1; k++) {
      const ux = p[k][0] - p[k - 1][0],
        uy = p[k][1] - p[k - 1][1],
        vx = p[k + 1][0] - p[k][0],
        vy = p[k + 1][1] - p[k][1];
      if ((ux * vx + uy * vy) / (Math.hypot(ux, uy) * Math.hypot(vx, vy) || 1) < -0.12) {
        cut.push([p.slice(a, k + 1), t.of[i], false]);
        a = k;
      }
    }
    cut.push([p.slice(a), t.of[i], !a]);
  }); // a corner this sharp is two cords sewn together
  const S = cut.map(([s, of, own], i) => {
      const e = ease(s, H.R * 1.25),
        k = own && i && cut[i - 1][1] === of;
      return e.map(([x, z]) => V(x, H.R * 0.8 + (k ? H.R * 0.4 : 0), z));
    }),
    Ls = S.map((p) => way(p).len),
    all = Ls.reduce((a, b) => a + b, 0);
  let idx = 0;
  S.forEach((p, i) => {
    const a = len / all,
      b = (len + Ls[i]) / all,
      q = cord(K, p, H.R, { w: H.w, c: H.c, colour: (s) => c.copy(colour(mix(a, b, s))) });
    len += Ls[i];
    G.push(q.core);
    parts.push([q.from, q.to, idx, (idx += q.core.index.count), a, b]);
  });
  const core = mesh(join(G), inside);
  K.done();
  K.g.add(core);
  K.g.userData.core = core;
  const box = { w: t.box.w * H.sx, h: t.box.h * H.sy };
  return {
    K,
    g: K.g,
    core,
    parts,
    n: K.n,
    box,
    colourAt: colour,
    frac(i) {
      for (const [a, b, , , f, g] of parts) if (i < b) return mix(f, g, clamp((i - a) / (b - a)));
      return 1;
    },
    show(n) {
      let e = 0;
      for (const [a, b, p, q] of parts)
        if (n >= b) e = q;
        else {
          if (n > a) e = p + Math.floor(((q - p) / 60) * clamp((n - a - 8) / (b - a))) * 60;
          break;
        }
      core.geometry.setDrawRange(0, e);
    },
    letters: t.letters,
  };
}

/* The blanket underneath, knitted by somebody with arms for needles. It starts far away and grows towards you */
export function* blanket(
  z0,
  z1,
  wide,
  { w = 2.5, c = 2, colour, high = () => 0, detail = 1, poke, middle = 1e9 },
  out,
) {
  const cols = Math.ceil(wide / w) + 1,
    rows = Math.ceil((z1 - z0) / c),
    g = (out.g = new T.Group()),
    per = 7,
    k = [0.19, 0.92, 0.22, 0.3],
    top = (k[2] + k[3]) * w;
  const side = Math.floor((cols - middle / w) / 2),
    across =
      side > 1
        ? [
            [0, side],
            [side, cols - side],
            [cols - side, cols],
          ]
        : [[0, cols]];
  Object.assign(out, { cols, rows, c, w, z0, parts: [] });
  const spot = (i, j, o) => {
    const x = ((cols - 1) / 2 - i) * w,
      z = z0 + (j + 0.5) * c;
    return o.set(
      x + 0.1 * w * Math.sin(z * 0.31 + x * 0.2),
      high(x, z) - top,
      z + 0.12 * w * Math.sin(x * 0.23 + z * 0.1),
    );
  };
  out.spot = spot;
  for (let a = 0; a < rows; a += per) {
    const n = Math.min(per, rows - a),
      lots = [];
    // the middle of the blanket, and what hangs over on both sides
    for (const [from, to] of across) {
      const K = new Knit({
        kind: 'roving',
        seg: Math.round(22 * detail),
        sides: Math.round(8 * detail),
        hairs: Math.round(34 * detail),
        joints: 3,
        long: 0.24,
        thin: 0.0046,
        cast: true,
        k,
        N: { value: 1e9 },
        loose: 0.55,
        poke,
      });
      const wide = to - from;
      K.over(
        wide,
        n,
        (i, j, o) => spot(from + i, a + j, o),
        (i, j) => colour(from + i, z0 + (a + j + 0.5) * c, a + j),
        { turn: false },
      );
      // where each loop is in the whole row, which loop holds it, and what makes it a little different
      for (let k = 0; k < K.n; k++) {
        const own = Math.floor(k / wide) * cols + from + (k % wide);
        K.I[k * 4] = own;
        K.I[k * 4 + 1] = own + cols;
        K.I[k * 4 + 2] = (own * 0.6180339) % 1;
      }
      K.done();
      K.g.visible = false;
      g.add(K.g);
      lots.push({ K, wide });
    }
    out.parts.push({ lots, a, n, z0: z0 + a * c, z1: z0 + (a + n) * c });
    yield;
  }
  // knitted up to here, and only what can be seen
  const F = new T.Frustum(),
    M = new T.Matrix4(),
    far = new T.Box3();
  out.show = (edge, cam) => {
    const N = ((edge - z0) / c) * cols;
    if (cam) F.setFromProjectionMatrix(M.multiplyMatrices(cam.projectionMatrix, cam.matrixWorldInverse));
    for (const p of out.parts) {
      const v = N - p.a * cols;
      for (const { K } of p.lots) {
        K.N.value = v >= (p.n + 1) * cols ? 1e9 : v;
        // the light comes from behind on the left, so its shadow falls to the right and forwards
        far.copy(K.room);
        far.max.x += far.max.y - far.min.y;
        far.max.z += far.max.y - far.min.y;
        K.g.visible = v > 0 && (!cam || F.intersectsBox(far));
        K.mesh.visible = K.fuzz.visible = !cam || F.intersectsBox(K.room);
      }
    }
    out.N = N;
  };
}

/* A ball of wool: wound this way, then that way */
export function woolBall(R, r, colour, { sides = 5, turn = 26 } = {}) {
  const g = new T.Group(),
    q = rng(11),
    n = 15,
    per = Math.round((R * 1.15) / r / 1.9),
    pts = [];
  const X = V(),
    Y = V(),
    Z = V();
  const s = new Strand(n * per * turn, r, { sides, colour: (f) => colour(f) });
  for (let k = 0; k < n; k++) {
    const a = q() * TAU,
      z = q() * 2 - 1,
      h = Math.sqrt(1 - z * z);
    Z.set(Math.cos(a) * h, z, Math.sin(a) * h);
    X.set(1, 0, 0).cross(Z).normalize();
    Y.crossVectors(Z, X);
    for (let p = 0; p < per; p++) {
      const o = ((p + 0.5) / per - 0.5) * 1.12,
        e = Math.sqrt(1 - o * o);
      for (let i = 0; i < turn; i++) {
        const t = (i / turn + p) * TAU,
          ox = o + ((i / turn) * 1.12) / per,
          m = R * (1 + 0.012 * k);
        pts.push(
          (X.x * Math.cos(t) * e + Y.x * Math.sin(t) * e + Z.x * ox) * m,
          (X.y * Math.cos(t) * e + Y.y * Math.sin(t) * e + Z.y * ox) * m,
          (X.z * Math.cos(t) * e + Y.z * Math.sin(t) * e + Z.z * ox) * m,
        );
      }
    }
  }
  pts.push(...pts.slice(-3));
  s.lay(pts);
  g.add(
    s.mesh,
    mesh(
      ball(R * 0.97, 28, 20),
      new T.MeshStandardMaterial({ color: col(colour(0.5)).multiplyScalar(0.35), roughness: 1 }),
    ),
  );
  g.userData.R = R + r;
  return g;
}

/* ---- parts ---- */
const grain = () =>
  drawn(256, 1024, (x, w, h) => {
    x.fillStyle = '#c98f52';
    x.fillRect(0, 0, w, h);
    const r = rng(3);
    for (let i = 0; i < 260; i++) {
      x.strokeStyle = `rgba(${r() < 0.5 ? '96,52,20' : '240,196,138'},${0.05 + r() * 0.22})`;
      x.lineWidth = 0.5 + r() * 2.4;
      const a = r() * w;
      x.beginPath();
      x.moveTo(a, 0);
      x.bezierCurveTo(a + r() * 16 - 8, h * 0.3, a + r() * 20 - 10, h * 0.7, a + r() * 10 - 5, h);
      x.stroke();
    }
  });
let woodT = null;
export const wood = (tint = '#fff', coat = 0.6) => {
  woodT ||= grain();
  return new T.MeshPhysicalMaterial({
    map: woodT,
    color: tint,
    roughness: 0.5,
    clearcoat: coat,
    clearcoatRoughness: 0.25,
  });
};
export function needle(len, r, knob = '#d8321f') {
  const g = new T.Group(),
    s = turn(
      [
        [0, 0],
        [r * 0.28, r * 0.25],
        [r * 0.62, r * 1.4],
        [r, r * 3.6],
        [r, len],
      ].map((p) => p),
      18,
    );
  const m = mesh(s, (needle.m ||= wood()));
  g.add(m);
  if (knob) {
    const k = mesh(
      turn(
        [
          [0, len + r * 2.4],
          [r * 1.5, len + r * 2.0],
          [r * 1.9, len + r * 1.1],
          [r * 1.7, len + r * 0.2],
          [r * 0.9, len - r * 0.3],
          [0, len - r * 0.3],
        ].reverse(),
        20,
      ),
      new T.MeshPhysicalMaterial({ color: knob, roughness: 0.35, clearcoat: 1, clearcoatRoughness: 0.15 }),
    );
    g.add(k);
  }
  return g;
} // the point is at 0,0,0; the needle goes up
export function hook(len, r) {
  const pts = [
    V(0, len, 0),
    V(0, len * 0.5, 0),
    V(0, r * 4, 0),
    V(0, r * 1.2, 0),
    V(r * 0.5, -r * 0.6, 0),
    V(r * 1.6, -r * 0.7, 0),
    V(r * 2.1, r * 0.5, 0),
  ];
  const m = new T.MeshPhysicalMaterial({ color: '#cfd6e2', metalness: 0.8, roughness: 0.28, clearcoat: 0.6 }),
    g = new T.Group();
  g.add(
    mesh(
      pipe(pts, (t) => r * (t > 0.55 ? 1 - (t - 0.55) * 1.1 : 1), 12, 40),
      m,
    ),
    mesh(
      at(can(r * 1.7, r * 1.5, len * 0.42, 18), 0, len * 0.92, 0),
      new T.MeshPhysicalMaterial({ color: '#1c5c63', roughness: 0.4, clearcoat: 0.8 }),
    ),
  );
  return g;
}
let shiny = null;
export function button(r, c = '#15131a', thread = '#f3e9d2', holes = 4) {
  shiny ||= painted({ coat: 1, key: 'button' });
  const P = [],
    C = col(c);
  P.push(
    paint(
      turn(
        [
          [0, 0],
          [r * 0.86, 0],
          [r, r * 0.1],
          [r, r * 0.2],
          [r * 0.9, r * 0.3],
          [r * 0.76, r * 0.3],
          [r * 0.66, r * 0.22],
          [0, r * 0.2],
        ],
        26,
      ),
      C,
      0.28,
    ),
  );
  const d = r * 0.24,
    H =
      holes === 4
        ? [
            [-d, -d],
            [d, -d],
            [d, d],
            [-d, d],
          ]
        : [
            [-d, 0],
            [d, 0],
          ];
  for (const [x, z] of H)
    P.push(paint(at(can(r * 0.1, r * 0.1, 0.02, 10), x, r * 0.215, z), col('#000'), 0.9));
  const t = (a, b) =>
    P.push(
      paint(
        pipe(
          [V(a[0], r * 0.2, a[1]), V((a[0] + b[0]) / 2, r * 0.32, (a[1] + b[1]) / 2), V(b[0], r * 0.2, b[1])],
          r * 0.075,
          6,
          8,
        ),
        col(thread),
        0.95,
      ),
    );
  if (holes === 4) {
    t(H[0], H[2]);
    t(H[1], H[3]);
  } else t(H[0], H[1]);
  return mesh(join(P), shiny);
} // faces up

/* pom-poms: a few hundred cut ends of yarn */
let pomG = null;
const pomGeo = () => {
  if (pomG) return pomG;
  const P = [],
    N = [],
    C = [],
    r = rng(8),
    n = 420,
    a = V(),
    b = V(),
    d = V();
  for (let i = 0; i < n; i++) {
    const z = 1 - (2 * (i + 0.5)) / n,
      t = i * 2.39996,
      h = Math.sqrt(1 - z * z);
    d.set(
      Math.cos(t) * h + (r() - 0.5) * 0.3,
      z + (r() - 0.5) * 0.3,
      Math.sin(t) * h + (r() - 0.5) * 0.3,
    ).normalize();
    a.set(0, 1, 0).cross(d);
    if (a.lengthSq() < 0.01) a.set(1, 0, 0);
    a.normalize().applyAxisAngle(d, r() * 3);
    b.crossVectors(d, a);
    const L = 0.84 + r() * 0.2,
      s = 0.075,
      q = [];
    for (let k = 0; k < 3; k++) {
      const e = (k / 3) * TAU;
      q.push(
        V()
          .copy(d)
          .multiplyScalar(0.35)
          .addScaledVector(a, Math.cos(e) * s * 0.7)
          .addScaledVector(b, Math.sin(e) * s * 0.7),
        V()
          .copy(d)
          .multiplyScalar(L)
          .addScaledVector(a, Math.cos(e) * s)
          .addScaledVector(b, Math.sin(e) * s),
      );
    }
    const tip = V()
        .copy(d)
        .multiplyScalar(L + 0.02),
      v = (p, k) => {
        P.push(p.x, p.y, p.z);
        const m = V()
          .copy(p)
          .sub(V().copy(d).multiplyScalar(p.dot(d)))
          .normalize()
          .multiplyScalar(0.75)
          .add(d)
          .normalize();
        N.push(m.x, m.y, m.z);
        C.push(k, k, k);
      };
    const sh = 0.8 + r() * 0.35;
    for (let k = 0; k < 3; k++) {
      const e = (k + 1) % 3;
      v(q[k * 2], 0.12 * sh);
      v(q[e * 2], 0.12 * sh);
      v(q[k * 2 + 1], sh);
      v(q[e * 2], 0.12 * sh);
      v(q[e * 2 + 1], sh);
      v(q[k * 2 + 1], sh);
      v(q[k * 2 + 1], sh * 0.85);
      v(q[e * 2 + 1], sh * 0.85);
      v(tip, sh * 0.85);
    }
  }
  pomG = geo(P, N);
  pomG.setAttribute('color', new T.BufferAttribute(new Float32Array(C), 3));
  return pomG;
};
export const pom = (R, c) => {
  const m = mesh(pomGeo(), new T.MeshStandardMaterial({ vertexColors: true, color: c, roughness: 1 }));
  m.scale.setScalar(R);
  return m;
};
export function poms(n) {
  const m = new T.InstancedMesh(
    pomGeo(),
    new T.MeshStandardMaterial({ vertexColors: true, roughness: 1 }),
    n,
  );
  m.castShadow = m.receiveShadow = true;
  m.frustumCulled = false;
  for (let i = 0; i < n; i++) m.setColorAt(i, lin('#fff'));
  return m;
}

/* letters in a chart: which stitches of a grid are part of the word */
export function chart(text, cols, rows, thick = 0.5) {
  const t = write([text], { height: 1, gap: 0.3 }),
    k = Math.min(cols / (t.box.w + 0.22), rows / 1.22),
    seg = [];
  for (const s of t.strokes) for (let i = 1; i < s.length; i++) seg.push([...s[i - 1], ...s[i]]);

  return {
    wide: t.box.w * k,
    ok: k > 4.6,
    on: (i, j) => {
      const x = (i - (cols - 1) / 2) / k,
        y = (j - (rows - 1) / 2) / k;
      for (const [a, b, c, d] of seg) {
        const ex = c - a,
          ey = d - b,
          l = ex * ex + ey * ey || 1e-9,
          q = clamp(((x - a) * ex + (y - b) * ey) / l);
        if (Math.hypot(x - a - ex * q, y - b - ey * q) * k < thick + k * 0.055) return true;
      }
      return false;
    },
  };
}

/* words worked in chain stitch */
export function chain(lines, wide, high, { colour, w = 0.62, rise = () => 0 }) {
  const t = write(lines, { height: 1, gap: 0.3, lead: 1.42 }),
    rows = [];
  if (lines.length > 1) {
    const mid = (s) => s.reduce((a, p) => a + p[1], 0) / s.length,
      top = Math.max(...t.strokes.flat().map((p) => p[1]));
    for (const s of t.strokes) (rows[Math.floor((top - mid(s)) / 1.42)] ||= []).push(s);
    for (const r of rows)
      if (r) {
        const x0 = Math.min(...r.flat().map((p) => p[0])) + t.box.w / 2;
        for (const s of r) for (const p of s) p[0] -= x0;
      }
  }
  const k = Math.min(wide / (t.box.w + 0.12), high / (t.box.h + 0.12)),
    h = new Thing(),
    K = new Knit({
      kind: 'crochet',
      seg: 12,
      sides: 7,
      hairs: 10,
      joints: 2,
      long: 0.5,
      thin: 0.016,
      cast: true,
    }),
    W0 = clamp(k * 0.25, 0.3, w),
    c = W0 * 0.74,
    A = V(),
    B = V(),
    D = V(),
    O = V();
  for (const s of t.strokes) {
    const e = ease(
        s.map(([x, y]) => [x * k, -y * k]),
        W0 * 0.5,
      ).map(([x, z]) => V(x, 0, z)),
      q = way(e),
      n = Math.max(1, Math.round(q.len / c));
    for (let i = 0; i <= n; i++) {
      const d = (i / n) * q.len;
      q.at(d - 0.1, A);
      q.at(d + 0.1, B);
      q.at(d, O);
      B.sub(A).normalize();
      D.crossVectors(B, UP).multiplyScalar(W0);
      O.y = rise(O.x + (t.box.w * k) / 2, O.z);
      K.put(O, D.clone(), B.multiplyScalar(c * 1.15), colour(i / n));
    }
  }
  h.add(K);
  h.box = { w: t.box.w * k, h: t.box.h * k, k };
  return h;
}

/* a woven label, sewn down */
let tape = null;
export function label(
  w,
  d,
  {
    c = '#f4ead6',
    thread = '#d8321f',
    seed = 1,
    h = 0.1,
    map = (u, v) => [(u - 0.5) * w, (v - 0.5) * d],
  } = {},
) {
  tape ||= drawn(
    128,
    128,
    (x, W, H) => {
      x.fillStyle = '#808080';
      x.fillRect(0, 0, W, H);
      for (let j = 0; j < 32; j++)
        for (let i = 0; i < 32; i++) {
          const o = (i + j) & 1;
          x.fillStyle = o ? '#c8c8c8' : '#5a5a5a';
          x.fillRect(i * 4 + (o ? 0 : 1), j * 4 + (o ? 1 : 0), o ? 4 : 2, o ? 2 : 4);
        }
    },
    { data: true },
  );
  const g = new T.Group(),
    nx = 18,
    nz = 10,
    s = sheet(nx, nz, (u, v) => {
      const e = Math.min(u, 1 - u) * w,
        f = Math.min(v, 1 - v) * d,
        b = Math.min(e, f),
        p = map(u, v);
      return [
        p[0],
        h - 0.16 * Math.exp(-b * 7) + 0.02 * Math.sin(u * 9 + seed) * Math.sin(v * 7 + seed),
        p[1],
      ];
    }),
    uv = s.attributes.uv;
  for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * w * 1.6, uv.getY(i) * d * 1.6);
  const t = tape;
  t.wrapS = t.wrapT = T.RepeatWrapping;
  t.anisotropy = 8;
  const m = mesh(
    s,
    new T.MeshStandardMaterial({ color: c, roughness: 0.95, bumpMap: t, bumpScale: 0.6, side: T.DoubleSide }),
  );
  g.add(m);
  m.userData.mine = true;
  const st = 0.34,
    gap = 0.2,
    inset = 0.17,
    n1 = Math.max(2, Math.round((w - inset * 2) / (st + gap))),
    n2 = Math.max(1, Math.round((d - inset * 2) / (st + gap))),
    M = new Many(
      (label.g ||= at(new T.CapsuleGeometry(0.055, st * 0.8, 3, 6), 0, 0, 0, 0, 0, Math.PI / 2)),
      (label.m ||= new T.MeshStandardMaterial({ roughness: 0.95, color: '#fff' })),
      (n1 + n2) * 2,
    ),
    r = rng(seed);
  const put = (x, z, a) => {
    const p = map(x / w + 0.5, z / d + 0.5);
    M.put(p[0], h + 0.005, p[1], 0, a + (r() - 0.5) * 0.12, 0, 1);
  };
  for (let i = 0; i < n1; i++) {
    const x = -w / 2 + inset + ((i + 0.5) / n1) * (w - inset * 2);
    put(x, -d / 2 + inset, 0);
    put(x, d / 2 - inset, 0);
  }
  for (let i = 0; i < n2; i++) {
    const z = -d / 2 + inset + ((i + 0.5) / n2) * (d - inset * 2);
    put(-w / 2 + inset, z, Math.PI / 2);
    put(w / 2 - inset, z, Math.PI / 2);
  }
  M.done();
  M.mesh.material = M.mesh.material.clone();
  M.mesh.material.color.set(thread);
  g.add(M.mesh);
  g.userData.flat = m;
  return g;
}
