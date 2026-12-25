// The deep sea, with your pointer for a lamp. Where everything is, what it wants, and what it does when the light finds it.
import { clamp, mix, smooth, rng, TAU } from './kit/shape.js';
import { write, ink } from './kit/strokes.js';
import { water } from './deep.js';
import { LIFE, EMPTY } from './life.js';
import * as crew from './crew.js';
import * as flesh from './flesh.js';
import { DEEP, vista } from './vista.js';
import { before, mixed, read, tiles } from './words.js';

// the letters' places: the short word, and all of them
const FIRST = tiles.filter((l) => !l.late).map((l) => l.i),
  WHOLE = tiles.map((l) => l.i),
  FEW = Math.min(1, 5 / Math.max(1, tiles.length)); // five at full size, or more of them smaller

const root = document.documentElement,
  cv = document.querySelector('canvas.sea'),
  band = cv?.dataset.sea === 'band',
  $ = (s, e = document) => [...e.querySelectorAll(s)],
  qs = new URLSearchParams(location.search),
  calm = matchMedia('(prefers-reduced-motion: reduce)').matches,
  still = calm || qs.has('still'),
  PI = Math.PI,
  EYE = 10;
let FOV = (42 * PI) / 180,
  VH = 7.677,
  pinned = qs.has('u') ? +qs.get('u') : null;
const fail = (e) => {
  console.info('The water could not be drawn, so the page is showing its words alone. ' + e.message);
  root.classList.remove('js', 'lit');
};
const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2],
  unit = (a) => {
    const l = Math.hypot(...a) || 1;
    return a.map((v) => v / l);
  },
  cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]],
  add = (a, b, s = 1) => [a[0] + b[0] * s, a[1] + b[1] * s, a[2] + b[2] * s],
  sub = (a, b) => add(a, b, -1);
const spin = (x, y, z, a) => {
    const s = Math.sin(a / 2);
    return [x * s, y * s, z * s, Math.cos(a / 2)];
  },
  qm = (a, b) => [
    a[3] * b[0] + a[0] * b[3] + a[1] * b[2] - a[2] * b[1],
    a[3] * b[1] - a[0] * b[2] + a[1] * b[3] + a[2] * b[0],
    a[3] * b[2] + a[0] * b[1] - a[1] * b[0] + a[2] * b[3],
    a[3] * b[3] - a[0] * b[0] - a[1] * b[1] - a[2] * b[2],
  ],
  ro = (x, y, z) => qm(qm(spin(0, 1, 0, y), spin(1, 0, 0, x)), spin(0, 0, 1, z));
const frame3 = (x, y, z) => {
  const t = x[0] + y[1] + z[2];
  let s;
  if (t > 0) {
    s = Math.sqrt(t + 1) * 2;
    return [(y[2] - z[1]) / s, (z[0] - x[2]) / s, (x[1] - y[0]) / s, s / 4];
  }
  if (x[0] > y[1] && x[0] > z[2]) {
    s = Math.sqrt(1 + x[0] - y[1] - z[2]) * 2;
    return [s / 4, (y[0] + x[1]) / s, (z[0] + x[2]) / s, (y[2] - z[1]) / s];
  }
  if (y[1] > z[2]) {
    s = Math.sqrt(1 + y[1] - x[0] - z[2]) * 2;
    return [(y[0] + x[1]) / s, s / 4, (z[1] + y[2]) / s, (z[0] - x[2]) / s];
  }
  s = Math.sqrt(1 + z[2] - x[0] - y[1]) * 2;
  return [(z[0] + x[2]) / s, (z[1] + y[2]) / s, s / 4, (x[1] - y[0]) / s];
};
const alongX = (d) => {
    const x = unit(d),
      z = unit(cross(x, Math.abs(x[1]) > 0.95 ? [1, 0, 0] : [0, 1, 0])),
      y = cross(z, x);
    return frame3(x, y, z);
  },
  alongY = (d, a = 0) => {
    const y = unit(d),
      x0 = unit(cross(Math.abs(y[1]) > 0.95 ? [1, 0, 0] : [0, 1, 0], y));
    return qm(frame3(x0, y, cross(x0, y)), spin(0, 1, 0, a));
  },
  qv = (q, v) => {
    const c = cross(q, add(cross(q, v), v, q[3]));
    return add(v, c, 2);
  };
const mm = (a, b) => {
    const o = new Float32Array(16);
    for (let c = 0; c < 4; c++)
      for (let r = 0; r < 4; r++) {
        let s = 0;
        for (let k = 0; k < 4; k++) s += a[k * 4 + r] * b[c * 4 + k];
        o[c * 4 + r] = s;
      }
    return o;
  },
  persp = (f, a, n, z) => {
    const t = 1 / Math.tan(f / 2);
    return [t / a, 0, 0, 0, 0, t, 0, 0, 0, 0, (z + n) / (n - z), -1, 0, 0, (2 * z * n) / (n - z), 0];
  },
  view = (p, r, u, f) => [
    r[0],
    u[0],
    -f[0],
    0,
    r[1],
    u[1],
    -f[1],
    0,
    r[2],
    u[2],
    -f[2],
    0,
    -dot(r, p),
    -dot(u, p),
    dot(f, p),
    1,
  ];
const inverse = (m) => {
  const a = Array.from({ length: 4 }, (_, r) => [
    m[r],
    m[4 + r],
    m[8 + r],
    m[12 + r],
    ...[0, 1, 2, 3].map((k) => (k === r ? 1 : 0)),
  ]);
  for (let i = 0; i < 4; i++) {
    let p = i;
    for (let r = i; r < 4; r++) if (Math.abs(a[r][i]) > Math.abs(a[p][i])) p = r;
    [a[i], a[p]] = [a[p], a[i]];
    const d = a[i][i];
    for (let k = 0; k < 8; k++) a[i][k] /= d;
    for (let r = 0; r < 4; r++)
      if (r !== i) {
        const f = a[r][i];
        for (let k = 0; k < 8; k++) a[r][k] -= f * a[i][k];
      }
  }
  const o = new Float32Array(16);
  for (let r = 0; r < 4; r++) for (let c = 0; c < 4; c++) o[c * 4 + r] = a[r][4 + c];
  return o;
};

async function start() {
  const W = water(cv, { keep: pinned !== null || still }),
    gl = W.gl;
  let vw = 0,
    vh = 0,
    tall = false,
    hw = 0,
    dpr = 1,
    scale = 1,
    t = 0,
    steps = still ? 40 : 18;
  const R = rng(4);
  // ---- kinds, and herds of them ----
  const kinds = {},
    kind = (k) =>
      kinds[k] ||
      (kinds[k] = (() => {
        const d = LIFE[k] || DEEP[k];
        return {
          ...d,
          p: W.make(k, d.v, d.f),
          s: d.glass || d.flat ? null : W.make(k + ' shade', d.v, EMPTY),
        };
      })()),
    geos = new Map(),
    herds = [];
  const upload = (g) => {
      const v = gl.createBuffer(),
        i = gl.createBuffer();
      gl.bindVertexArray(null);
      gl.bindBuffer(gl.ARRAY_BUFFER, v);
      gl.bufferData(gl.ARRAY_BUFFER, g.v, gl.STATIC_DRAW);
      gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, i);
      gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, g.i, gl.STATIC_DRAW);
      return { v, i, n: g.i.length };
    },
    geoOf = (key, f) => geos.get(key) || geos.set(key, upload(f())).get(key),
    spot = (() => {
      const b = gl.createBuffer();
      gl.bindBuffer(gl.ARRAY_BUFFER, b);
      gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
      return b;
    })();
  function herd(k, n, { geo, key = k, me = [0, 1, 0, 0], shade = true, y = [-1e9, 1e9] } = {}) {
    const K = kind(k),
      g = K.spot ? null : geoOf(key, geo || K.geo),
      a = gl.createVertexArray(),
      b = gl.createBuffer(),
      d = new Float32Array(n * 12);
    gl.bindVertexArray(a);
    if (g) {
      gl.bindBuffer(gl.ARRAY_BUFFER, g.v);
      for (const [l, s, o] of [
        [0, 3, 0],
        [1, 3, 12],
        [2, 4, 24],
      ]) {
        gl.enableVertexAttribArray(l);
        gl.vertexAttribPointer(l, s, gl.FLOAT, false, 40, o);
      }
      gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, g.i);
    } else {
      gl.bindBuffer(gl.ARRAY_BUFFER, spot);
      gl.enableVertexAttribArray(0);
      gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 8, 0);
    }
    gl.bindBuffer(gl.ARRAY_BUFFER, b);
    gl.bufferData(gl.ARRAY_BUFFER, d.byteLength, gl.DYNAMIC_DRAW);
    for (let l = 0; l < 3; l++) {
      gl.enableVertexAttribArray(3 + l);
      gl.vertexAttribPointer(3 + l, 4, gl.FLOAT, false, 48, l * 16);
      gl.vertexAttribDivisor(3 + l, 1);
    }
    gl.bindVertexArray(null);
    const h = {
      k,
      K,
      g,
      a,
      b,
      d,
      n,
      me,
      y,
      shade,
      on: true,
      dirty: true,
      put(i, p, s, q = [0, 0, 0, 1], c = [0, 0, 0, 0]) {
        d.set([p[0], p[1], p[2], s, ...q, ...c], i * 12);
        h.dirty = true;
      },
    };
    for (let i = 0; i < n; i++) h.put(i, [0, 0, 0], 1);
    herds.push(h);
    return h;
  }
  const lens = [0, 0, 0, 0],
    own = (u) => {
      u.uOpen && gl.uniform1f(u.uOpen, open);
      u.uLens && gl.uniform4fv(u.uLens, lens);
      u.uFall && gl.uniform1f(u.uFall, fall);
      u.uRope && gl.uniform4fv(u.uRope, line);
      u.uOdd && gl.uniform1f(u.uOdd, odd);
      const f = L.far;
      if (f) {
        u.uFar && gl.uniform4fv(u.uFar, f.far);
        u.uCall && gl.uniform4fv(u.uCall, f.calls);
        u.uTell && gl.uniform4fv(u.uTell, f.tells);
        u.uPt && gl.uniform4fv(u.uPt, f.pt);
      }
    };
  function draw(stage) {
    for (const h of herds) {
      if (
        !h.on ||
        !h.n ||
        (!!h.K.glass !== (stage === 'glass') && stage !== 'shade') ||
        (stage === 'shade' && (!h.shade || h.K.glass))
      )
        continue;
      if (cam[1] > h.y[1] + 5.2 || cam[1] < h.y[0] - 5.2) {
        if (!h.wide || !(shock.r > 0)) continue;
      }
      const p = stage === 'shade' ? h.K.s : h.K.p;
      if (!p.u) {
        if (!W.done(p)) continue;
        W.check(p);
      }
      if (h.dirty) {
        gl.bindBuffer(gl.ARRAY_BUFFER, h.b);
        gl.bufferSubData(gl.ARRAY_BUFFER, 0, h.d);
        h.dirty = false;
      }
      W.world(p, stage === 'shade' ? S.sm : null);
      own(p.u);
      p.u.uMe && gl.uniform4fv(p.u.uMe, h.me);
      gl.bindVertexArray(h.a);
      h.g
        ? gl.drawElementsInstanced(gl.TRIANGLES, h.g.n, gl.UNSIGNED_INT, 0, h.n)
        : gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 4, h.n);
    }
  }

  // ---- where the words are, and so how deep everything lies ----
  let Y = [0],
    stops = $('.stop'),
    docY = [],
    open = still ? 9 : 1.15,
    fall = 0,
    line = [0, 0.62, 0.6, 4],
    odd = 0;
  const measure = () => {
    vw = cv.clientWidth;
    vh = cv.clientHeight;
    tall = vw < vh * 0.82;
    const wide = Math.tan((21 * PI) / 180) * Math.max(1, ((tall ? 0.45 : 1.6) * vh) / vw);
    FOV = 2 * Math.atan(wide);
    VH = 2 * EYE * wide;
    hw = ((VH / 2) * vw) / vh;
    docY = stops.map((s) => s.offsetTop + (tall ? 0 : s.offsetHeight / 2 - vh / 2));
    docY[0] = 0;
    if (stops.length) docY[docY.length - 1] = document.documentElement.scrollHeight - innerHeight;
    Y = docY.map((d) => (-d / vh) * VH);
    lens[0] = tall ? 0.05 : 0.075;
    lens[1] = 1 / Math.tan(FOV / 2);
    lens[3] = vw / vh;
  };
  const size = () => {
    dpr = Math.min(devicePixelRatio || 1, tall ? 2 : 1.6) * scale;
    W.size(Math.max(2, Math.round(vw * dpr)), Math.max(2, Math.round(vh * dpr)));
  };
  const T = (a, b) => (tall ? b : a);

  // ---- the sea and all that is in it ----
  const cam = [0, 0, EYE],
    look = [0, 0],
    swim = [0, 0],
    mouse = { x: 0, y: 0, on: false, t: -99 },
    lamp = { on: 1, k: 1, aim: [0, 0, 0], p: [0, 0, 0], d: [0, 0, -1] },
    shock = { p: [0, 0, 0], r: 0, k: 0 },
    wake = new Float32Array(48).fill(-99);
  let wakeN = 0,
    dark = 0,
    inky = 0,
    inkP = [0.5, 0.5],
    S = null,
    glow = new Float32Array(32),
    glowC = new Float32Array(24),
    L = {};
  function name() {
    const w = write(['PRANAV', 'GARG'], { height: 1, gap: T(0.3, 0.34), lead: 1 });
    const k1 = T(10.4, 3.06) / w.letters.slice(0, 6).reduce((m, l) => Math.max(m, l.x + l.w / 2), 0) / 2,
      hgt = T(1.86, 1.62),
      list = [],
      gone = T(-Math.max(0, hw - 6.14) * 0.72, 0),
      left = -T(10.4, 3.06) / 2 + gone,
      seen = new Map(),
      step = T(0.108, 0.05),
      size = T(0.128, 0.056),
      half = T(0.158, 0.052),
      y0 = T(1.72, 1.98) + (VH - 7.677) * 0.32,
      dy = T(2.34, 2.04);
    const x2 = w.letters.slice(6).reduce((m, l) => Math.min(m, l.x - l.w / 2), 9);
    const at = (x, y, line) =>
      line
        ? [left + (x - x2) * k1, Y[0] + y0 - dy + (y + 0.5 + 0.5 - 0.0) * hgt - hgt / 2 - 0, 0]
        : [x * k1 + gone, Y[0] + y0 + (y - 0.5) * hgt, 0];
    const rock = [];
    w.strokes.forEach((s, si) => {
      const line = w.of[si] > 5 ? 1 : 0,
        P = s.map(([x, y]) => at(x, line ? y : y, line));

      const len = P.slice(1).reduce((a, p, i) => a + Math.hypot(p[0] - P[i][0], p[1] - P[i][1]), 0),
        n = Math.max(1, Math.round(len / step));
      let j = 1,
        acc = 0,
        seg = Math.hypot(P[1][0] - P[0][0], P[1][1] - P[0][1]);
      for (let i = 0; i <= n; i++) {
        const q = (len * i) / n;
        while (q > acc + seg + 1e-6 && j < P.length - 1) {
          acc += seg;
          j++;
          seg = Math.hypot(P[j][0] - P[j - 1][0], P[j][1] - P[j - 1][1]);
        }
        const f = clamp((q - acc) / (seg || 1)),
          dx = (P[j][0] - P[j - 1][0]) / (seg || 1),
          dyy = (P[j][1] - P[j - 1][1]) / (seg || 1),
          c = [mix(P[j - 1][0], P[j][0], f), mix(P[j - 1][1], P[j][1], f)];
        if (i % 2 === 0) rock.push([c[0], c[1], -0.05, half * (1.02 + R() * 0.25)]);
        for (let r = -2; r <= 2; r++) {
          const o = (r + (i % 2 ? 0.5 : 0) + (R() - 0.5) * 0.35) / 2.2;
          if (Math.abs(o) > 1.12) continue;
          const x = c[0] - dyy * o * half,
            y = c[1] + dx * o * half,
            key = Math.round(x / (step * 0.82)) + ',' + Math.round(y / (step * 0.82));
          if (seen.has(key)) continue;
          seen.set(key, 1);
          const a = o * 1.15;
          list.push({
            p: [x, y, Math.sqrt(Math.max(0, 1 - o * o * 0.75)) * half * 0.85],
            n: [
              -dyy * Math.sin(a) + (R() - 0.5) * 0.3,
              dx * Math.sin(a) + (R() - 0.5) * 0.3 + 0.05,
              Math.cos(a),
            ],
            h: clamp((x / T(10.4, 3.2) + 0.5) * 0.55 + line * 0.42 + (R() - 0.5) * 0.22),
            g: (w.of[si] + R() * 0.5 + (i / n) * 0.4) * 0.16,
            s: size * (0.72 + R() * 0.55),
          });
        }
      }
    });
    const h = herd('polyp', list.length, { y: [Y[0] - 3, Y[0] + 4] });
    list.forEach((q, i) => h.put(i, q.p, q.s, alongY(q.n, R() * 6), [R(), q.h, q.g, 0]));
    const g = herd('hard', rock.length, { key: 'knob', geo: flesh.knob, y: h.y });
    rock.forEach((q, i) => g.put(i, q.slice(0, 3), q[3], ro(R() * 6, R() * 6, 0), [R(), 0, 0, 0]));
    L.colony = h;
  }
  function snow() {
    L.snow = herd('snow', T(3000, 1700));
  }
  const put1 = (h, i, o) => h.put(i, o.p, o.s, o.q, o.c);
  const mid = (u) => {
    const i = Math.min(Y.length - 1, Math.floor(u)),
      j = Math.min(Y.length - 1, i + 1);
    return mix(Y[i], Y[j], u - i);
  };

  function jellies() {
    const c = [
      [T(4.05, 1.25), Y[0] + T(-0.55, -1.55), T(1.4, 1.2), T(0.74, 0.42)],
      [T(-2.7, -0.55), mid(0.46), 3.2, T(1.35, 0.78)],
      [T(2.8, 0.9), mid(0.58), 1.2, T(1.15, 0.62)],
      [T(0.4, -0.5), mid(T(0.72, 0.62)), -1.6, T(1.0, 0.6)],
      [T(4.3, 1.1), mid(1.4), 0.2, T(0.8, 0.5)],
      [T(-3.6, -1.0), mid(2.44), 1.2, T(1.0, 0.56)],
    ];
    L.combs = c.map(([x, y, z, s], i) => ({
      o: [x, y, z],
      p: [x, y, z],
      s,
      q: ro(0, 0, 0),
      c: [i * 0.137 + 0.1, 0, 0, 0],
      tilt: i % 2 ? 0.35 : -0.4,
    }));
    L.comb = herd('comb', c.length);
    L.comb.last = 1;
    const far = 26;
    L.crowns = [];
    for (const [x, y, z, s] of [
      [T(-4.6, -1.1), mid(0.3), -2.5, 1.1],
      [T(-3.9, -0.8), mid(1.68), 1.0, T(1.05, 0.62)],
      [T(4.4, 1.0), mid(1.33), -1.5, T(0.85, 0.5)],
      [T(3.4, 0.8), mid(2.7), 0.5, T(1.0, 0.6)],
      [T(-5.4, -1.2), mid(3.62), 3, 0.55],
    ])
      L.crowns.push({ o: [x, y, z], p: [x, y, z], s, q: ro(0.25, 0, 0), c: [R(), 0, 0, 0], a: 0 });
    for (let i = 0; i < far; i++) {
      const y = mix(1, Y.at(-1) - 1, (i + R()) / far);
      L.crowns.push({
        o: [(R() - 0.5) * 26, y, -7 - R() * 9],
        p: [0, 0, 0],
        s: 0.5 + R() * 0.7,
        q: ro(0.2, 0, 0),
        c: [R(), 0, 0, 0],
        a: 0,
      });
    }
    L.crown = herd('crown', L.crowns.length);
  }
  function shoal() {
    const n = T(150, 80),
      y = mid(0.62);
    L.fish = Array.from({ length: n }, () => ({
      p: [(R() - 0.5) * 7, y + (R() - 0.5) * 3, -2 + (R() - 0.5) * 4],
      v: [1, 0, 0],
      f: 0,
      h: R(),
    }));
    L.shoal = herd('fish', n, { y: [y - 7, y + 7] });
    L.fishY = y;
  }
  function mine() {
    const p = T([3.35, Y[1] + 1.25, -0.2], [-0.62, Y[1] + 2.62, -0.4]),
      s = T(0.94, 0.44);
    L.mine = { o: p, p: [...p], s, q: ro(0, -0.12, 0), away: 0, heat: 0 };
    const y = [Y[1] - 9, Y[1] + 3];
    L.iron = herd('hard', 1, { key: 'mine', geo: flesh.mine, y });
    L.chain = herd('hard', 1, { key: 'chain', geo: flesh.chain, y });
    L.dumbos = Array.from({ length: 9 }, (_, i) => ({ p: [0, -999, 0], v: [0, 0, 0], s: 0.001, i, born: 0 }));
  }
  function octopods() {
    const vp = T([-1.5, mid(1.4), 3.2], [-0.1, mid(1.38), 2.4]),
      dp = T([1.3, mid(2.52), 3.3], [0.1, mid(2.5), 2.4]);
    L.vamp = { p: vp, s: T(1.75, 0.92), w: 0 };
    L.dumbo = { p: [...dp], o: dp, s: T(1.6, 0.86) };
    L.ceph = herd('ceph', 2 + 9 + 1);
    L.squidAt = {
      o: T([1.7, mid(1.66), 2.6], [0.35, mid(1.66), 1.8]),
      p: [0, 0, 0],
      v: [0, 0, 0],
      s: T(1.45, 0.8),
      seen: 0,
      gone: 0,
      w: 0,
      a: 0,
    };
    L.squidAt.p = [...L.squidAt.o];
    L.squid = herd('squid', 1);
  }
  function word() {
    const s = T(0.86, 0.52) * FEW;
    L.box = tiles.map(({ i, late }) => ({ i, late, s, p: [0, 0, 0], k: late ? 0 : 1 }));
    L.word = {
      x: T(0.94, -1.2),
      y: Y[1] + T(-1.58, 1.22),
      gap: T(0.93, 0.6) * FEW,
      spell: FIRST,
      want: '',
      t: 99,
      z: T(1.1, 0.3),
    };
    L.box.forEach((b) => {
      b.p = [L.word.x + b.i * L.word.gap + (b.late ? 9 : 0), L.word.y, L.word.z];
      b.v = [0, 0, 0];
      b.r = 0;
      b.g = 0;
    });
    L.boxes = herd('box', Math.max(1, tiles.length), { y: [Y[1] - 6, Y[1] + 6] });
    L.dog = { p: [9, Y[1], 1], v: [0, 0, 0], off: [0, 0, 0], spin: 0, t: 99, s: T(0.86, 0.5) };
    L.dogs = herd('hard', 1, { key: 'fetch', geo: crew.fetch, y: [Y[1] - 6, Y[1] + 6] });
    L.bots = herd('hard', 1, { key: 'botch', geo: crew.botch, y: [Y[1] - 6, Y[1] + 6] });
    L.bot = { p: [12, Y[1] - 1, 0], q: 0 };
    L.bubbles = Array.from({ length: 70 }, () => ({ p: [0, -999, 0], v: 0, s: 0.01, h: R() }));
    L.air = herd('puff', 70);
    L.nb = 0;
  }
  function angler() {
    L.ang = {
      o: T([2.75, Y[2] - 0.15, 1.6], [0.35, Y[2] + 2.0, 0.8]),
      p: [0, 0, 0],
      s: T(1.62, 0.84),
      jaw: 0.35,
      snap: 0,
      lure: 1,
      q: [0, 0, 0, 1],
    };
    L.ang.p = [...L.ang.o];
    L.angler = herd('hard', 1, {
      key: 'angler',
      geo: flesh.angler,
      me: [0, 1, 0, 0],
      y: [Y[2] - 3, Y[2] + 4],
    });
  }
  function view2() {
    if (Y.length > 3) L.far = vista({ herd, T, Y, hw, cam, mouse, near, ro, alongX, qv, add, light, still });
  }
  function rope() {
    line = [Y[0], 0.6, (2 * TAU) / (Y[1] - Y[3]), T(4.7, 1.7)];
    const s0 = T(6.4, 7.6),
      len = (Y[0] - Y.at(-1) - 5) / 0.6 - s0,
      n = T(8, 6);
    L.stem = herd('stem', 1, { me: [len, s0, 0, 0] });
    const m = Math.floor(len * n);
    L.zoo = herd('zooid', m);
    for (let i = 0; i < m; i++)
      L.zoo.put(i, [0, 0, 0], 1, [0, 0, 0, 1], [s0 + i / n, (i * 0.382) % 1, 0.75 + R() * 0.6, 0]);
  }
  function bottom() {
    const top = Y[3] + T(-2.9, 1.65),
      low = Y[4] - T(2.75, 3.1),
      edge = T(0.5, 0.2),
      g = flesh.ground(top, low, edge);
    L.g = g;
    L.ground = herd('ground', 1, {
      key: 'ground' + top + low,
      geo: () => g.geo,
      me: [1, 0, 0, 0],
      y: [low - 2, top + 3],
    });
    const o = T([2.75, 0, -2.2], [0.45, 0, -1.7]),
      s = T(1.0, 0.52);
    o[1] = g.up(o[0], o[2]) + 0.56 * s;
    L.whaleO = o;
    L.bones = herd('hard', 1, { key: 'bones', geo: flesh.whalefall, y: [top - 2, top + 4] });
    const q = ro(0, PI - T(0.62, 0.16), 0);
    L.bones.put(0, o, s, q, [0, 0, 0, 0]);
    const on = (x, y, z) => add(o, qv(q, [x * s, y * s, z * s]));
    // the town on the bones: polyps, worms, crabs, sea pigs
    const an = [];
    for (let i = 0; i < 90; i++) {
      const k = R(),
        c = flesh.spineAt(k);
      if (i < 34)
        an.push({
          p: on(c[0] + (R() - 0.5) * 0.2, c[1] + 0.15 + R() * 0.22, c[2] + (R() - 0.5) * 0.3),
          n: [R() - 0.5, 1, R() - 0.2],
          s: (0.1 + R() * 0.1) * s,
        });
      else if (i < 58) {
        const a = R();
        an.push({
          p: on(-1.7 - a * 2.9, 0.62 - a * 0.42 + 0.0, (R() - 0.5) * 0.7 * (1 - a)),
          n: [(R() - 0.5) * 0.6, 1, (R() - 0.3) * 0.8],
          s: (0.09 + R() * 0.12) * s,
        });
      } else {
        const x = (R() - 0.5) * T(13, 4.5),
          z = edge - 0.6 - R() * 5;
        an.push({ p: [x, g.up(x, z) + 0.02, z], n: [(R() - 0.5) * 0.4, 1, 0.4], s: (0.08 + R() * 0.16) * s });
      }
    }
    const bed = Array.from({ length: 11 }, () => [(R() - 0.5) * T(13, 4), R()]);
    for (let i = 0; i < 100; i++) {
      const b = bed[i % 11],
        k = R() + R() + R() - 1.5,
        x = i % 4 ? b[0] + k * T(1.6, 0.8) : (R() - 0.5) * T(15, 5),
        y = mix(top - 0.5, low + 1, clamp(i % 4 ? b[1] + (R() + R() - 1) * 0.12 : R())),
        p = g.wall(x, y);
      if (tall && y > Y[3] - 3.9) continue;
      an.push({ p, n: [(R() - 0.5) * 0.8, 0.35, 1], s: (0.07 + R() * R() * 0.3) * T(1, 0.7) });
    }
    L.town = herd('polyp', an.length, { y: [low, top + 3] });
    an.forEach((a, i) =>
      L.town.put(i, a.p, a.s, alongY(a.n, R() * 6), [R(), R() < 0.5 ? R() * 0.25 : 0.6 + R() * 0.4, 0, 2]),
    );
    const wm = [];
    for (let i = 0; i < T(150, 90); i++) {
      const k = R() ** 0.8,
        c = flesh.spineAt(k);
      wm.push([
        on(c[0] + (R() - 0.5) * 0.22, c[1] + 0.1, c[2] + (R() - 0.5) * 0.3),
        (0.16 + R() * 0.22) * s,
        0.55 + R() * 0.5,
      ]);
    }
    L.vents = T(
      [
        [2.9, -1.6, 1.9, 4.6],
        [4.9, 0.2, 1.3, 3.1],
        [1.35, 0.6, 0.95, 2.0],
        [-4.9, -3.0, 1.7, 3.9],
      ],
      [
        [0.75, -0.6, 0.95, 2.7],
        [-1.0, -1.2, 0.72, 1.9],
        [0.0, 0.8, 0.5, 1.1],
      ],
    ).map(([x, z, r, h]) => ({ p: [x, g.down(x, edge + z) - 0.25, edge + z], r, h: h / r }));
    L.vent = herd('vent', L.vents.length, { y: [low - 1, low + 6] });
    L.vents.forEach((v, i) => {
      v.top = [
        v.p[0] + v.r * 0.18 * Math.sin(3 + i * 0.37 * 20),
        v.p[1] + v.h * v.r,
        v.p[2] + v.r * 0.1 * Math.cos(4 + i * 0.37 * 9),
      ];
      L.vent.put(i, v.p, v.r, [0, 0, 0, 1], [i * 0.37, v.h, 0, 0]);
    });
    for (let i = 0; i < T(420, 220); i++) {
      const v = L.vents[i % L.vents.length],
        a = R() * TAU,
        d = v.r * (0.55 + R() * R() * 1.5),
        x = v.p[0] + Math.cos(a) * d,
        z = v.p[2] + Math.abs(Math.sin(a)) * d * 0.9 + 0.1;
      wm.push([[x, g.down(x, z) - 0.05, z], T(1.0, 0.62) * (0.75 + R() * 0.5), 0.5 + R() * 0.9]);
    }
    L.worms = herd('worm', wm.length, { y: [low - 1, top + 3] });
    wm.forEach(([p, s, h], i) => L.worms.put(i, p, s, [0, 0, 0, 1], [R(), h, 0, 0]));
    const sp = [];
    for (let i = 0; i < T(20, 11); i++) {
      const f = i < T(4, 0),
        x = f ? 4.7 + i * 0.85 : (R() - 0.5) * T(13, 3.4),
        y = f ? top : mix(tall ? Y[3] - 4 : top - 1, low + 1.6, R()),
        w = f ? [x, g.up(x, edge - 4.6 - (i % 2)), edge - 4.6 - (i % 2)] : g.wall(x, y);
      sp.push([w, T(0.95, 0.6) * (0.55 + R() * 0.75)]);
    }
    L.sponge = herd('sponge', sp.length, { y: [low, top + 3] });
    sp.forEach(([p, s], i) => L.sponge.put(i, p, s, alongY([(R() - 0.5) * 0.5, 1, 0.42]), [R(), 0, 0, 0]));
    L.crabs = Array.from({ length: 7 }, (_, i) => {
      const up = i < 4,
        x = T([-2.9, 0.7, 4.6, -5.2, 0.7, 2.7, -3.0], [-1.0, 0.9, 0.3, -1.4, -0.8, 1.2, 0.5])[i],
        z = up ? edge - [0.9, 0.5, 1.0, 1.6][i] : edge + [2.6, 3.4, 3.0][i - 4];
      return { x, z, up, s: T(0.42, 0.25) * (0.8 + R() * 0.5), a: R() * 6, v: 0, tx: x, tz: z };
    });
    L.crab = herd('hard', 7, { key: 'crab', geo: flesh.crab, y: [low - 1, top + 2] });
    L.pigs = Array.from({ length: 8 }, (_, i) => ({
      x: (R() - 0.5) * T(9, 3),
      z: edge + 2.2 + R() * 3.4,
      a: R() * 6,
      s: T(0.42, 0.26) * (0.7 + R() * 0.5),
    }));
    L.pig = herd('hard', 8, { key: 'pig', geo: flesh.seapig, y: [low - 1, low + 3] });
    L.smoke = [];
    L.vents.forEach((v, i) => {
      for (let j = 0; j < 26; j++) L.smoke.push({ v, k: j / 26, h: R(), i });
    });
    L.puffs = herd('puff', L.smoke.length, { y: [low, low + 9] });
  }
  function rest() {
    L.big = herd('hard', 1, { key: 'giant', geo: flesh.giant, me: [0, 1, 0, 0], shade: false });
    L.big.on = false;
    L.leviathan = { t: 99 };
  }
  const letters = () => {
    const c = document.createElement('canvas');
    c.width = 128 * Math.max(1, tiles.length);
    c.height = 128;
    const x = c.getContext('2d');
    x.fillStyle = x.strokeStyle = '#fff';
    tiles.forEach(({ letter, i }) => ink(x, write([letter], { height: 1 }), i * 128 + 64, 64, 84, 84, 23));
    const d = x.getImageData(0, 0, c.width, 128).data,
      o = new Uint8Array(c.width * 128);
    for (let i = 0; i < o.length; i++) o[i] = d[i * 4 + 3];
    const tx = gl.createTexture();
    gl.activeTexture(gl.TEXTURE2);
    gl.bindTexture(gl.TEXTURE_2D, tx);
    gl.pixelStorei(gl.UNPACK_ALIGNMENT, 1);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.R8, c.width, 128, 0, gl.RED, gl.UNSIGNED_BYTE, o);
    gl.generateMipmap(gl.TEXTURE_2D);
    gl.activeTexture(gl.TEXTURE3);
    W.ink = tx;
  };

  // ---- what they do ----
  const lit = (p, r = 0) => {
      if (lamp.k < 0.1) return 0;
      const v = sub(p, lamp.p),
        d = Math.hypot(...v),
        a = Math.acos(clamp(dot(v, lamp.d) / d, -1, 1));
      return smooth(HALF + r / d, HALF * 0.55, a) * lamp.k * (1 - inky);
    },
    near = (p, r) => {
      const v = sub(p, cam),
        a = dot(v, fwd),
        sx = dot(v, right) / a,
        sy = dot(v, upv) / a,
        k = Math.tan(FOV / 2);
      return mouse.on
        ? Math.exp(-(((sx / k - (mouse.x * vw) / vh) ** 2 + (sy / k - mouse.y) ** 2) * (a / (r * 5.2)) ** 2))
        : 0;
    };
  const HALF = T(0.15, 0.078);
  let fwd = [0, 0, -1],
    right = [1, 0, 0],
    upv = [0, 1, 0],
    deep = 0,
    roll = 0,
    odds = 0,
    turn = 99,
    blown = 0;
  const shell = (p) =>
    shock.r > 0 ? Math.exp(-((Math.hypot(...sub(p, shock.p)) - shock.r) ** 2) * 0.12) : 0;
  function stage() {
    let i = 0;
    while (i < Y.length - 2 && cam[1] < Y[i + 1]) i++;
    return Y.length < 2 ? 0 : i + clamp((Y[i] - cam[1]) / (Y[i] - Y[i + 1]));
  }
  // with nobody at the pointer the lamp looks about by itself, at whatever is worth seeing at this depth
  const sights = () => [
    [0, [T(-1.2, 0), Y[0] + T(0.9, 1.0), 0]],
    [0.35, [T(-2.7, -0.5), mid(0.46), 3]],
    [0.62, [T(2.4, 0.6), mid(0.6), 0.5]],
    [1, L.mine ? add(L.mine.o, [T(-0.1, 0.4), T(-1.0, -0.5), 0.6]) : [2, Y[1], 0]],
    [1.4, L.vamp ? L.vamp.p : [0, mid(1.4), 2]],
    [1.68, L.squidAt ? add(L.squidAt.p, [0, 0.6, 0]) : [0, mid(1.66), 2]],
    [2, [T(1.7, -0.6), Y[2] + T(1.8, 2.7), 0]],
    [2.5, L.dumbo ? L.dumbo.p : [0, mid(2.5), 2]],
    [3, [T(3.6, 0.9), Y[3] + T(-1.6, 1.35), -2]],
    [3.55, [0, mid(3.55), 0.8]],
    [4, [T(3.2, 0.5), Y[4] + T(-0.6, -1.5), 1.2]],
  ];
  function wander(u) {
    const s = sights();
    let i = 0;
    while (i < s.length - 2 && u > s[i + 1][0]) i++;
    const k = smooth(0.25, 0.75, clamp((u - s[i][0]) / (s[i + 1][0] - s[i][0]))),
      a = s[i][1],
      b = s[i + 1][1],
      w = still ? 0 : 1,
      m = u < 0.3 ? T(3.4, 0.8) : T(0.55, 0.25);
    return [
      mix(a[0], b[0], k) + w * Math.sin(t * 0.31) * m,
      mix(a[1], b[1], k) + w * Math.sin(t * 0.43 + 1) * m * 0.32,
      mix(a[2], b[2], k),
    ];
  }
  const glows = [];
  const light = (p, r, c) => {
    const d = Math.abs(p[1] - cam[1]);
    if (d < 8 + r) glows.push([d - r * 2, p, r, c]);
  };
  function step(dt) {
    t += dt;
    const ty = goal();
    open += dt * 0.55;
    // swimming: a heavy body follows the pointer sideways, and sinks and rises with the page
    const mx = mouse.on ? mouse.x : 0,
      my = mouse.on ? mouse.y : 0;
    const free = smooth(0.12, 0.5, stage());
    swim[0] += (mx * T(mix(0.3, 1.05, free), 0.16) - swim[0]) * Math.min(1, dt * 0.9);
    swim[1] += (my * 0.28 - swim[1]) * Math.min(1, dt * 0.9);
    deep += (ty - deep) * (jump ? 1 : Math.min(1, dt * 4.2));
    jump = false;
    cam[0] = swim[0] + (still ? 0 : Math.sin(t * 0.23) * T(0.14, 0.05));
    cam[1] = deep + swim[1] + (still ? 0 : Math.sin(t * 0.37) * 0.09);
    look[0] += (mx * T(mix(0.012, 0.05, free), 0.012) - look[0]) * Math.min(1, dt * 1.2);
    look[1] += (my * 0.03 - look[1]) * Math.min(1, dt * 1.2);
    fall += dt * 0.1 * (turn < 9 ? -5 : 1);
    roll = turn < 9 ? smooth(0, 9, turn) * TAU : 0;
    turn += dt;
    // lamp
    lamp.k += ((lamp.on ? 1 : 0) - lamp.k) * Math.min(1, dt * (lamp.on ? 9 : 14));
    dark += ((lamp.on ? 0 : 1) - dark) * Math.min(1, dt * (lamp.on ? 3 : 0.55));
    inky = Math.max(0, inky - dt * 0.17);
    const u = stage(),
      aim = mouse.on ? ray(mouse.x, mouse.y, u > 2.8 && u < 3.4 ? 11.5 : 9.4) : wander(u),
      k = jumpLamp ? 1 : Math.min(1, dt * (mouse.on ? 9 : 1.6));
    for (let i = 0; i < 3; i++) lamp.aim[i] += (aim[i] - lamp.aim[i]) * k;
    jumpLamp = false;
    lamp.p = add(cam, [T(-2.5, 0.7) + mx * T(1.2, 0.3), T(-1.9, -2.1), T(-1.2, -0.7)]);
    lamp.d = unit(sub(lamp.aim, lamp.p));
    if (!L.colony) return;
    glows.length = 0;
    if (cam[1] > Y[0] - 8) {
      light([T(-3, -0.7), Y[0] + T(1.6, 1.9), -0.9], T(1.0, 0.55), [0.02, 0.16, 0.55]);
      light([T(2.9, 0.8), Y[0] + T(1.5, 1.9), -0.9], T(1.0, 0.55), [0.01, 0.24, 0.42]);
      light([T(-1.6, 0), Y[0] - T(0.9, 0.3), -0.9], T(1.0, 0.55), [0.01, 0.3, 0.22]);
    }
    const D = (o, i, a = 1) => [
      o[0] + Math.sin(t * 0.17 + i * 2.1) * 0.45 * a,
      o[1] + Math.sin(t * 0.23 + i * 1.3) * 0.32 * a,
      o[2] + Math.cos(t * 0.19 + i) * 0.3 * a,
    ];
    L.combs?.forEach((c, i) => {
      c.p = D(c.o, i);
      const e = Math.max(near(c.p, c.s * 0.8), shell(c.p));
      c.c[3] += (e - c.c[3]) * Math.min(1, dt * 2);
      put1(L.comb, i, {
        ...c,
        q: ro(
          0.15 * Math.sin(t * 0.3 + i),
          0.4 * Math.sin(t * 0.13 + i * 2),
          c.tilt + 0.15 * Math.sin(t * 0.21 + i),
        ),
      });
    });
    L.crowns?.forEach((c, i) => {
      c.p = D(c.o, i + 3, i > 4 ? 2 : 1);
      const e = Math.max(lit(c.p, c.s * 0.4) * 0.9, near(c.p, c.s * 0.7), shell(c.p));
      c.a = Math.max(c.a - dt * 0.22, e > 0.35 ? 1 : 0);
      c.c[3] = c.a;
      put1(L.crown, i, { ...c, q: ro(0.28 + 0.1 * Math.sin(t * 0.3 + i), i, 0.25 * Math.sin(t * 0.2 + i)) });
      if (c.a > 0.05) light(c.p, c.s * 0.6, [0.01 * c.a, 0.2 * c.a, 0.8 * c.a]);
    });
    if (L.fish && Math.abs(cam[1] - L.fishY) < 14) {
      const A = [
          Math.sin(t * 0.16) * T(3.2, 0.8),
          L.fishY + Math.sin(t * 0.21) * 1.0,
          -1.2 + Math.cos(t * 0.13) * 1.6,
        ],
        n = Math.max(1, Math.round(dt / 0.025)),
        h = dt / n;
      for (let q = 0; q < n; q++)
        L.fish.forEach((f, i) => {
          const r = 1.0 + f.h * 1.9,
            a = i * 2.399 + t * 0.45 * (1.2 - f.h * 0.5),
            T1 = [
              A[0] + Math.cos(a) * r * 1.6,
              A[1] + Math.sin(i * 1.7 + t * 0.3) * r * 0.55,
              A[2] + Math.sin(a) * r,
            ],
            d = sub(T1, f.p);
          let s = 1.1;
          const l = lamp.k > 0.2 ? lit(f.p, 0.1) : 0,
            b = Math.max(
              l > 0.45 ? 1 : 0,
              near(f.p, 0.8) > 0.5 && mouse.fast > 0.02 ? 1 : 0,
              shell(f.p) > 0.4 ? 1 : 0,
            );
          if (b && f.f < 0.4 && R() < 0.25) f.f = 1;
          f.f = Math.max(0, f.f - h * 0.75);
          let ac = d.map((v) => v * 0.9);
          if (b) {
            const v = sub(f.p, lamp.p),
              al = dot(v, lamp.d),
              out = unit(
                sub(
                  v,
                  lamp.d.map((q) => q * al),
                ),
              );
            ac = add(ac, out, 14);
            s = 3.4;
          }
          for (let k = 0; k < 3; k++) f.v[k] += ac[k] * h;
          const sp = Math.hypot(...f.v),
            m = clamp(sp, 0.5, s + f.f * 1.6);
          for (let k = 0; k < 3; k++) {
            f.v[k] *= m / (sp || 1);
            f.p[k] += f.v[k] * h;
          }
        });
      L.fish.forEach((f, i) =>
        L.shoal.put(i, f.p, T(0.62, 0.4) * (0.8 + f.h * 0.5), alongX([f.v[0], f.v[1] * 0.5, f.v[2]]), [
          f.h,
          clamp(Math.hypot(...f.v) - 0.8, 0, 1.6),
          0,
          f.f,
        ]),
      );
    }
    if (L.mine) {
      const m = L.mine;
      m.away = Math.max(0, m.away - dt);
      m.sway = (m.sway || 0) * Math.exp(-dt * 0.5);
      const bob = [Math.sin(t * 0.35) * 0.1, Math.sin(t * 0.5) * 0.07, 0],
        sink = smooth(2.6, 0, m.away);
      m.p = add(m.o, [bob[0], bob[1] + (m.away > 0 ? (1 - sink) * 7 : 0), 0]);
      m.heat += (Math.max(near(m.p, m.s), fuse) - m.heat) * Math.min(1, dt * 3);
      L.iron.me[2] = m.heat + fuse * 1.6;
      const vis = m.away > 2.6 ? 0.0001 : m.s,
        q = ro(
          0.05 * Math.sin(t * 0.4),
          -0.12 + 0.1 * Math.sin(t * 0.27),
          0.05 * Math.sin(t * 0.35) + 0.3 * m.sway * Math.sin(t * 3.2),
        );
      L.iron.put(0, m.p, vis, q, [0, 0, 0, 0]);
      L.chain.put(0, m.p, m.s, ro(0, 0, 0.04 * Math.sin(t * 0.3)), [0, 0, 0, 0]);
      if (vis > 0.1) {
        light(add(m.p, [0.1, 0.12, 1.15 * m.s]), 0.3 * m.s, [1.6 + m.heat * 3, 0.42 + m.heat * 0.8, 0.05]);
        light(add(m.p, qv(q, [1.42 * m.s, 1.72 * m.s, 0.5 * m.s])), 0.22 * m.s, [1.1, 0.95, 0.65]);
      }
      if (fuse > 0) {
        fuse += dt * 0.55;
        if (fuse > 1.5) {
          fuse = 0;
          bang();
        }
      }
    }
    if (shock.k > 0) {
      shock.r += dt * 9;
      shock.k = Math.max(0, shock.k - dt * 0.13);
      if (shock.k <= 0) shock.r = 0;
    }
    if (L.ceph) {
      const v = L.vamp,
        e = Math.max(lit(v.p, 0.3), near(v.p, 0.9));
      v.w +=
        ((e > 0.4 && !still && (mouse.on || Math.sin(t * 0.42) > 0.3) ? 1 : 0) - v.w) * Math.min(1, dt * 1.7);
      const vp = D(v.p, 7);
      L.ceph.put(
        0,
        vp,
        v.s,
        ro(0.3 + v.w * 0.25, -0.35 + 0.2 * Math.sin(t * 0.2), 0.16 * Math.sin(t * 0.33)),
        [0.31, 0, 0, v.w],
      );
      if (v.w > 0.1) light(add(vp, [0, 0.6 * v.s, 0.5]), 0.3 * v.s, [0.02, 0.35 * v.w, 1.1 * v.w]);
      const d = L.dumbo;
      if (mouse.on && lamp.on && Math.abs(cam[1] - d.o[1]) < 4) {
        const g = add(lamp.aim, [0, 0, 1.4]);
        d.p = d.p.map((q, i) => q + (clamp(g[i], d.o[i] - 2.4, d.o[i] + 2.4) - q) * Math.min(1, dt * 0.28));
      } else d.p = d.p.map((q, i) => q + (d.o[i] - q) * Math.min(1, dt * 0.15));
      L.ceph.put(
        1,
        D(d.p, 4),
        d.s,
        ro(0.18, 0.28 * Math.sin(t * 0.23) - 0.25, 0.13 * Math.sin(t * 0.4)),
        [0.72, 1, 0, 0],
      );
      L.dumbos.forEach((b, i) => {
        if (b.s > 0.01) {
          b.age += dt;
          b.v = b.v.map(
            (q, k) =>
              q * (1 - dt * 0.55) +
              ([
                Math.sin(t * 0.5 + i * 2.2),
                Math.sin(t * 0.37 + i) + 0.15,
                Math.cos(t * 0.41 + i * 1.3) * 0.5,
              ][k] *
                0.55 -
                (b.p[k] - b.home[k]) * 0.2) *
                dt,
          );
          b.p = add(b.p, b.v, dt);
          b.s = Math.min(b.full, b.s + dt * 0.3);
        }
        L.ceph.put(2 + i, b.p, b.s, ro(0.2, i, 0.3 * Math.sin(t + i)), [i * 0.11, 1, 0, 0]);
      });
      L.ceph.put(
        11,
        D(L.whaleO ? add(L.whaleO, T([1.9, 1.05, 1.5], [0.95, 0.6, 0.8])) : [0, -999, 0], 5, 0.3),
        T(0.42, 0.24),
        ro(0.2, -0.3, 0.2),
        [0.5, 1, 0, 0],
      );
      const q = L.squidAt;
      q.gone = Math.max(0, q.gone - dt);
      const seen = lit(q.p, 0.35) > 0.55 || near(q.p, 0.7) > 0.6;
      q.seen = seen && !q.gone && mouse.on ? q.seen + dt : Math.max(0, q.seen - dt);
      q.w += ((seen ? 1 : 0) - q.w) * Math.min(1, dt * 3);
      if (q.seen > 1.1 && !still) {
        q.seen = 0;
        q.gone = 13;
        inky = 1.12;
        inkP = proj(q.p);
        q.v = [T(3.4, 1.6), 5.2, -5];
      }
      if (q.gone > 9) {
        q.p = add(q.p, q.v, dt);
        q.v = q.v.map((v) => v * (1 - dt * 0.3));
      } else if (q.gone > 0 && q.gone < 5)
        q.p = q.p.map((v, i) =>
          q.gone > 4.8 ? add(q.o, [T(-7, -4), -2, -3])[i] : v + (q.o[i] - v) * Math.min(1, dt * 0.9),
        );
      else if (!q.gone) q.p = q.p.map((v, i) => v + (q.o[i] - v) * Math.min(1, dt * 0.6));
      L.squid.put(
        0,
        D(q.p, 9, q.gone ? 0 : 0.7),
        q.s,
        ro(0.25, 0.5 + 0.2 * Math.sin(t * 0.3), T(-0.72, -0.5) + 0.1 * Math.sin(t * 0.4)),
        [0.4, 0, 0, q.w],
      );
    }
    if (L.box) letterStep(dt);
    if (L.ang) {
      const a = L.ang;
      a.snap = Math.max(0, a.snap - dt);
      const e = Math.max(lit(a.p, 0.5), near(a.p, 1.2)),
        want = a.snap > 1.1 ? 0 : a.snap > 0 ? 0.2 : e > 0.4 ? 0.95 : 0.42 + 0.08 * Math.sin(t * 0.8);
      a.jaw += (want - a.jaw) * Math.min(1, dt * (a.snap > 1 ? 16 : 1.6));
      a.lure += ((a.snap > 0.2 ? 0 : 1) - a.lure) * Math.min(1, dt * 7);
      const p = D(a.o, 2, 0.5);
      if (a.snap > 0.9) p[0] -= smooth(1.7, 1.45, a.snap) * smooth(0.9, 1.3, a.snap) * 0.9 * a.s;
      a.p = p;
      a.q = ro(
        0.0,
        PI + 0.62 + 0.1 * Math.sin(t * 0.23) - (mouse.on ? mouse.x * 0.12 : 0),
        0.06 * Math.sin(t * 0.4),
      );
      L.angler.me[1] = a.lure * (0.85 + 0.15 * Math.sin(t * 2.1) + (L.far?.wink || 0) * 1.1);
      L.angler.put(0, p, a.s, a.q, [0, 0, 0, a.jaw]);
      const w = t * 1.6,
        b = [
          1.55 + 0.05 * Math.sin(w * 0.9 - 1),
          1.1 + 0.055 * Math.sin(w * 1.3 - 2),
          0.1 * Math.sin(w * 0.7 - 1.5),
        ];
      a.tip = add(
        p,
        qv(
          a.q,
          b.map((v) => v * a.s),
        ),
      );
      light(
        a.tip,
        0.52 * a.s,
        [0.62, 2.5, 2.1].map((v) => v * a.lure * (1 + (L.far?.wink || 0) * 0.9)),
      );
    }
    if (L.far) {
      L.far.lure = L.ang?.tip;
      L.far.step(dt, t);
      while (L.far.say.length && t >= L.far.say[0]) {
        L.far.say.shift();
        sound?.low();
      }
    }
    if (L.vents) {
      L.vents.forEach((v, i) => {
        if (i < 3) light(add(v.top, [0, 0.12, 0.1]), 0.26 * v.r, [2.2, 0.32, 0.03]);
      });
      if (Math.abs(cam[1] - L.vents[0].top[1]) < 11) {
        L.smoke.forEach((s, i) => {
          const k = (s.k + t * 0.075) % 1,
            v = s.v,
            a = s.h * 9;
          L.puffs.put(
            i,
            [
              v.top[0] + Math.sin(a + k * 5) * 0.3 * k + k * k * 0.9,
              v.top[1] + k * 4.6 * Math.sqrt(v.r),
              v.top[2] + Math.cos(a + k * 4) * 0.3 * k,
            ],
            v.r * (0.1 + 0.75 * k ** 0.8),
            [0, 0, 0, 1],
            [s.h, smooth(0, 0.05, k) * smooth(1, 0.45, k) * 0.85, smooth(0.2, 0, k), 0],
          );
        });
        L.pigs.forEach((p, i) => {
          p.a += Math.sin(t * 0.2 + i * 2) * dt * 0.25;
          p.x += Math.cos(p.a) * dt * 0.09;
          p.z += Math.sin(p.a) * dt * 0.05;
          const lim = T(6, 1.6);
          if (Math.abs(p.x) > lim) {
            p.x = Math.sign(p.x) * lim;
            p.a += PI;
          }
          const e = L.edge ?? T(0.5, 0.2);
          p.z = clamp(p.z, e + 2, e + 6);
          L.pig.put(i, [p.x, L.g.down(p.x, p.z) + 0.34 * p.s, p.z], p.s, ro(0, -p.a, 0), [i * 0.7, 1, 0, 0]);
        });
      }
    }
    if (L.crabs && Math.abs(cam[1] - L.g.up(0, 0)) < 20)
      L.crabs.forEach((c, i) => {
        const y = c.up ? L.g.up(c.x, c.z) : L.g.down(c.x, c.z),
          p = [c.x, y + 0.3 * c.s, c.z],
          e = Math.max(lit(p, 0.3), near(p, 0.5));
        if (e > 0.5 && c.v < 0.2) {
          c.a = R() * TAU;
          c.v = 1;
        }
        c.v = Math.max(0, c.v - dt * 0.6);
        const go = c.v > 0 ? 1 : 0,
          e0 = T(0.5, 0.2);
        c.x = clamp(c.x + Math.cos(c.a) * dt * 0.8 * go, -T(5.6, 1.6), T(5.6, 1.6));
        c.z = clamp(c.z + Math.sin(c.a) * dt * 0.5 * go, c.up ? e0 - 3 : e0 + 2, c.up ? e0 - 0.4 : e0 + 5);
        L.crab.put(i, p, c.s, ro(0, i * 1.1 + 0.1 * Math.sin(t * 0.5 + i), 0), [i, go, 0, 0]);
      });
    if (L.leviathan) {
      const g = L.leviathan;
      g.t += dt;
      L.big.on = g.t < 17;
      if (L.big.on) {
        const k = g.t / 17;
        L.big.put(
          0,
          [mix(17, -21, k) * T(1, 0.7), g.y + 0.6 * Math.sin(k * 5), T(-11, -13)],
          T(1, 0.8),
          ro(0, PI + 0.1, 0.03 * Math.sin(t * 0.5)),
          [0, 0, 0, 0],
        );
        L.big.me[3] = smooth(0.5, 2.2, g.t) * 5;
      }
    }
    odd += ((odds > 0 ? 1 : 0) - odd) * Math.min(1, dt * 2.5);
    odds = Math.max(0, odds - dt);
    mouse.fast *= Math.exp(-dt * 6);
    glows.sort((a, b) => a[0] - b[0]);
    glow.fill(0);
    glows.slice(0, 8).forEach(([, p, r, c], i) => {
      glow.set([...p, r], i * 4);
      glowC.set(
        odd > 0.01 ? c.map((v, k) => mix(v, [c[2] * 1.2 + c[0], c[1] * 0.3, c[1] * 0.4][k], odd)) : c,
        i * 3,
      );
    });
  }
  // The short word now, or wait for the long one. The letters live in box jellies; Fetch pushes the late ones in; the mine throws the lot about, and they come home in some other order
  function letterStep(dt) {
    const w = L.word,
      f = L.dog;
    w.t += dt;
    const go = w.want === 'whole' && w.t < 9;
    if (go && w.t > 1.5) w.spell = WHOLE;
    if (w.back && w.t > w.back) {
      w.spell = w.next || FIRST;
      w.t = 0;
      w.back = w.next ? 13 : 0;
      w.next = null;
    }
    if (w.want === 'whole' && w.t > 14 && !w.hold) {
      w.want = '';
      w.spell = FIRST;
    }
    w.shift =
      (w.shift || 0) +
      ((w.spell.length > before.length ? -Math.max(0, w.x + (tiles.length - 0.25) * w.gap - hw * 0.94) : 0) -
        (w.shift || 0)) *
        Math.min(1, dt * 3);
    L.box.forEach((b, i) => {
      const slot = w.spell.indexOf(i),
        here = slot >= 0,
        hop = w.hop > 0 && here ? Math.abs(Math.sin(w.hop * 3.2 + slot * 0.35)) * 0.3 : 0,
        to = here
          ? [
              w.x + w.shift + slot * w.gap,
              w.y + Math.sin(t * 0.8 + i * 1.1) * 0.09 + hop,
              w.z + Math.sin(t * 0.5 + i) * 0.1,
            ]
          : [hw + 3 + i, w.y + 1.4, w.z],
        stiff = here ? 7 : 1.6;
      for (let k = 0; k < 3; k++) {
        b.v[k] += ((to[k] - b.p[k]) * stiff - b.v[k] * (here ? 3.6 : 2)) * dt;
        b.v[k] = clamp(b.v[k], -9, 9);
        b.p[k] += b.v[k] * dt;
      }
      b.r *= Math.exp(-dt * 0.9);
      b.g += ((hop > 0 ? 1 : shell(b.p) * 2) - b.g) * Math.min(1, dt * 4);
      L.boxes.put(
        i,
        b.p,
        b.s * (b.p[0] > hw + 2 ? 0.0001 : 1),
        ro(
          0.06 * Math.sin(t + i) + b.r,
          T(-0.12, 0) + 0.1 * Math.sin(t * 0.6 + i * 1.7),
          0.06 * Math.sin(t * 0.7 + i) - clamp(b.v[0] * 0.12, -0.7, 0.7) + b.r * 1.3,
        ),
        [i * 0.21, i, 0, Math.min(1.4, b.g)],
      );
      if (i % 2 === 0 && b.p[0] < hw + 1)
        light(add(b.p, [0, 0, 0.5]), 0.42 * b.s, b.late ? [0.5, 0.6, 0.8] : [1.1, 0.55, 0.06]);
    });
    w.hop = Math.max(0, (w.hop || 0) - dt);
    const X = w.x + w.shift + (tiles.length - 0.05) * w.gap + T(0.2, 0.1);
    let p, q, flap;
    if (go) {
      const k = w.t;
      if (k > 3.7 && !w.won) {
        w.won = 1;
        w.hop = 3.4;
        if (L.mine) L.mine.sway = 1;
      }
      p =
        k < 3.7
          ? [
              mix(hw + 3.6, X, smooth(0, 3.6, k)),
              w.y + 1.3 * (1 - k / 3.7) + 0.25 * Math.sin(k * 3),
              w.z + 0.1,
            ]
          : [
              X - T(1.6, 0.9) * smooth(3.7, 5.2, k) + (k > 7 ? (k - 7) ** 2 * 1.6 : 0),
              w.y - T(1.15, -0.9) * smooth(3.7, 5.2, k) + (k > 7 ? (k - 7) ** 2 * 1.1 : 0),
              w.z + 0.6,
            ];
      q = k < 3.7 ? ro(0, -0.9, 1.15) : ro(0, -0.25 + Math.sin(k * 6) * 0.2, 0.15 * Math.sin(k * 9));
      flap = 1;
    } else {
      const k = still ? 0.56 : (t * 0.038 + 0.15) % 1,
        full = w.spell.length > before.length,
        hx = full ? w.x + w.shift + ((tiles.length - 1) / 2) * w.gap : w.x + (before.length + 0.35) * w.gap,
        hy = w.y + (full ? T(-1.25, 0.92) : T(-0.28, 0.1)),
        away = k > 0.86 ? ((k - 0.86) * 8) ** 2 * 3 : 0;
      p = [
        mix(hw + 2, hx, smooth(0, 0.2, k)) + away,
        mix(w.y + T(3.4, 2.2), hy, smooth(0, 0.22, k)) + Math.sin(t * 1.1) * 0.1 + away,
        w.z + 0.5,
      ];
      q =
        k < 0.2
          ? ro(0, -0.7, 0.75 * (1 - k))
          : ro(0, mouse.on ? mouse.x * 0.5 : 0.25 * Math.sin(t * 0.7) - 0.2, 0.1 * Math.sin(t * 1.7));
      flap = k < 0.2 || k > 0.86 ? 1 : 0.35;
    }
    f.off = f.off.map((o, k) => {
      f.v[k] += (-o * 2.2 - f.v[k] * 1.5) * dt;
      return o + f.v[k] * dt;
    });
    f.spin *= Math.exp(-dt * 0.8);
    if (f.spin > 0.2) {
      q = qm(q, spin(0, 0, 1, f.spin * 3));
      flap = 1;
    }
    p = add(p, f.off);
    f.p = p;
    L.dogs.put(0, p, f.s, q, [0, flap, 0, 0]);
    // Botch comes along behind, and has to work for it
    const g = L.bot,
      to = add(p, [T(0.35, -1.45) * f.s, T(1.85, -0.35) * f.s - 0.12 * Math.sin(t * 2.1), -0.5]),
      near = 1 - Math.exp(-dt * 1.5);
    if (still) g.p = to;
    else g.p = g.p.map((v, k) => v + (to[k] - v) * near);
    g.q += (clamp((to[0] - g.p[0]) * -0.35, -0.6, 0.6) - g.q) * near;
    L.bots.put(0, g.p, f.s * 0.9, ro(0.1, 0.35 + 0.15 * Math.sin(t * 0.6), g.q + 0.07 * Math.sin(t * 1.3)), [0, flap, 0, 0]);
    if (Math.abs(p[0]) < hw + 2) light(add(p, [-0.2, 0.5 * f.s, 0.9 * f.s]), 0.4 * f.s, [0.55, 0.75, 1]);
    f.b = (f.b || 0) + dt * (flap > 0.6 ? 16 : 2.5);
    while (f.b > 1) {
      f.b--;
      bubble(add(p, [(R() - 0.5) * 0.4 * f.s, 0.5 * f.s, 0.3]), (0.02 + R() * 0.05) * f.s * 1.3);
    }
    L.bubbles.forEach((b, i) => {
      b.p[1] += b.v * dt;
      b.p[0] += Math.sin(t * 5 + b.h * 40) * dt * 0.22;
      L.air.put(i, b.p, b.s, [0, 0, 0, 1], [b.h, 1, 0, 1]);
    });
  }
  const bubble = (p, s) => {
    const b = L.bubbles[(L.nb = (L.nb + 1) % 70)];
    b.p = p;
    b.v = 0.7 + R() * 0.7;
    b.s = s;
  };
  // the mine goes off. What happens next is never the same twice running
  let fuse = 0;
  const news = document.querySelector('.news'),
    say = (s) => {
      if (news) news.textContent = s;
    };
  function bang() {
    const m = L.mine,
      w = L.word;
    if (!m) return;
    m.p = [...m.o];
    shock.p = [...m.p];
    shock.r = 0.1;
    shock.k = 1;
    m.away = 11;
    const k = blown++ % 4;
    sound?.boom();
    if (w) {
      const far = (p) => {
        const d = sub(p, m.p),
          l = Math.hypot(...d);
        return d.map((v) => ((v / l) * T(9, 5)) / (1 + l * 0.15));
      };
      L.box.forEach((b) => {
        b.v = add(far(b.p), [(R() - 0.5) * 3, 0, R() * 3]);
        b.r = (R() - 0.5) * 9;
      });
      w.want = '';
      w.won = 0;
      w.next = mixed(k + 1);
      w.t = 0;
      w.back = 2.2;
      w.spell = [];
      L.dog.v = far(L.dog.p);
      L.dog.spin = 6;
      for (let i = 0; i < 46; i++)
        bubble(
          add(m.p, [(R() - 0.5) * 2 * m.s, (R() - 0.5) * 2 * m.s, R()]),
          (0.03 + R() * R() * 0.16) * T(1, 0.6),
        );
    }
    const back = tiles.length ? ` The letters came back as ${read(mixed(k + 1))}.` : '';
    if (k === 0) {
      L.leviathan.t = 0;
      L.leviathan.y = m.p[1] + T(-0.9, -0.8);
      say('Every light for miles came on. Something very large went by.' + back);
    } else if (k === 1) {
      L.dumbos.forEach((b, i) => {
        const a = (i / 9) * TAU;
        b.p = add(m.p, [Math.cos(a) * 0.3, Math.sin(a) * 0.3, 0.3]);
        b.v = [Math.cos(a) * 2.1, Math.sin(a) * 1.7, 0.8 + R()];
        b.home = add(m.p, [Math.cos(a) * T(2.0, 1.0), Math.sin(a) * T(1.5, 0.8), 0.6]);
        b.s = 0.02;
        b.full = T(0.3, 0.18) * (0.8 + R() * 0.6);
        b.age = 0;
      });
      say('The mine was full of octopuses.' + back);
    } else if (k === 2) {
      odds = 14;
      say('Everything glows the wrong colour now. It will pass.' + back);
    } else {
      turn = 0;
      say('The sea turned right over.' + back);
    }
  }
  const proj = (p) => {
      const v = sub(p, cam),
        a = dot(v, fwd),
        k = Math.tan(FOV / 2) * a;
      return [0.5 + ((dot(v, right) / k) * vh) / vw / 2, 0.5 + dot(v, upv) / k / 2];
    },
    ray = (x, y, d) => {
      const k = Math.tan(FOV / 2),
        f = unit(add(add(fwd, right, (x * k * vw) / vh), upv, y * k));
      return add(cam, f, d);
    };
  let jump = true,
    jumpLamp = true;
  const goal = () => (band ? 0 : (-clamp(pinned !== null ? pinY : scrollY, 0, 1e9) / vh) * VH);
  let pinY = 0;
  function render(seed = 0) {
    const a = look[0],
      b = look[1];
    fwd = [Math.sin(a) * Math.cos(b), Math.sin(b), -Math.cos(a) * Math.cos(b)];
    right = [Math.cos(a), 0, Math.sin(a)];
    upv = cross(right, fwd);
    if (roll) {
      const c = Math.cos(roll),
        s = Math.sin(roll),
        r = right,
        u = upv;
      right = add(
        r.map((v) => v * c),
        u,
        s,
      );
      upv = add(
        u.map((v) => v * c),
        r,
        -s,
      );
    }
    const vp = mm(persp(FOV, vw / vh, 0.25, 60), view(cam, right, upv, fwd)),
      lr = unit(cross(lamp.d, [0, 1, 0])),
      lu = cross(lr, lamp.d),
      sm = mm(persp(HALF * 2.5, 1, 1.2, 45), view(lamp.p, lr, lu, lamp.d)),
      c = 1 - Math.min(1, inky) * 0.97,
      fl = still ? 1 : 1 - 0.05 * Math.max(0, Math.sin(t * 13) * Math.sin(t * 7.3));
    S = {
      box: boxes,
      vp,
      sm,
      inv: inverse(vp),
      cam,
      aim: lamp.d,
      lampC: [12.5, 7.6, 5.5],
      soft: L.far ? L.far.far[2] : 0,
      lamp: [...lamp.p, lamp.k * c * fl * T(1, 0.72) * (1 + (L.far?.blink || 0) * 0.9)],
      half: HALF,
      t,
      dark,
      glow,
      glowC,
      wake,
      shock: [...shock.p, shock.k > 0 ? shock.r : 0],
      shockC: [0.55 * shock.k ** 1.2 * 3, 1.0 * shock.k ** 1.2 * 3, 1.25 * shock.k ** 1.2 * 3],
      near: 0.25,
      far: 60,
      ink: inky,
      inkP,
    };
    W.frame(S, draw, { steps, seed });
  }

  // ---- the words are lit by the same lamp ----
  const lines = $('.seen'),
    boxes = new Float32Array(8),
    texts = $('.stop > .words, .mast-in > *');
  function words() {
    boxes.fill(0);
    let bi = 0;
    const o = band ? cv.getBoundingClientRect().top : 0;
    for (const e of texts) {
      const b = e.getBoundingClientRect(),
        r = {
          left: b.left,
          right: b.right,
          width: b.width,
          height: b.height,
          top: b.top - o,
          bottom: b.bottom - o,
        };
      if (r.bottom > 0 && r.top < vh && bi < 2)
        boxes.set(
          [(r.left + r.right) / 2 / vw, 1 - (r.top + r.bottom) / 2 / vh, r.width / 2 / vw, r.height / 2 / vh],
          4 * bi++,
        );
    }
    if (!lines.length) return;
    const p = proj(lamp.aim),
      x = p[0] * vw,
      y = (1 - p[1]) * vh;
    for (const e of lines) {
      const r = e.getBoundingClientRect();
      if (r.bottom < -50 || r.top > vh + 50) continue;
      e.style.setProperty('--lx', (x - r.left).toFixed(0) + 'px');
      e.style.setProperty('--ly', (y - r.top).toFixed(0) + 'px');
    }
    root.style.setProperty('--lamp', (lamp.k * (1 - Math.min(1, inky))).toFixed(2));
  }

  // ---- sound, only after a click ----
  let sound = null;
  function noises() {
    const a = new (window.AudioContext || window.webkitAudioContext)(),
      out = a.createGain(),
      n = a.createBuffer(1, a.sampleRate * 3, a.sampleRate),
      d = n.getChannelData(0);
    let b = 0;
    for (let i = 0; i < d.length; i++) {
      b = b * 0.985 + (Math.random() * 2 - 1) * 0.1;
      d[i] = b;
    }
    out.gain.value = 0.8;
    out.connect(a.destination);
    const hum = a.createBufferSource(),
      lp = a.createBiquadFilter(),
      g = a.createGain();
    hum.buffer = n;
    hum.loop = true;
    lp.type = 'lowpass';
    lp.frequency.value = 170;
    g.gain.value = 0.9;
    hum.connect(lp).connect(g).connect(out);
    hum.start();
    for (const [f, v] of [
      [41, 0.07],
      [61.7, 0.04],
      [82.6, 0.02],
    ]) {
      const o = a.createOscillator(),
        w = a.createGain();
      o.frequency.value = f;
      w.gain.value = v;
      o.connect(w).connect(out);
      o.start();
    }
    const tone = (f0, f1, len, v, type = 'sine') => {
      const o = a.createOscillator(),
        w = a.createGain(),
        t0 = a.currentTime;
      o.type = type;
      o.frequency.setValueAtTime(f0, t0);
      o.frequency.exponentialRampToValueAtTime(f1, t0 + len);
      w.gain.setValueAtTime(0, t0);
      w.gain.linearRampToValueAtTime(v, t0 + Math.min(0.05, len * 0.3));
      w.gain.exponentialRampToValueAtTime(0.0005, t0 + len);
      o.connect(w).connect(out);
      o.start(t0);
      o.stop(t0 + len + 0.05);
    };
    const call = setInterval(() => {
      if (document.hidden) return;
      const r = Math.random();
      if (r < 0.3) {
        const f = 120 + Math.random() * 90;
        tone(f, f * (0.6 + Math.random()), 2.6, 0.05);
        setTimeout(() => tone(f * 1.2, f * 0.7, 1.8, 0.035), 1500);
      } else if (r < 0.8)
        for (let i = 0; i < 4; i++)
          setTimeout(
            () => tone(380 + Math.random() * 500, 900 + Math.random() * 700, 0.09, 0.03),
            i * 90 * Math.random() * 3,
          );
    }, 2600);
    return {
      boom() {
        tone(95, 24, 2.6, 0.9);
        const s = a.createBufferSource(),
          f = a.createBiquadFilter(),
          w = a.createGain(),
          t0 = a.currentTime;
        s.buffer = n;
        f.type = 'lowpass';
        f.frequency.setValueAtTime(1400, t0);
        f.frequency.exponentialRampToValueAtTime(60, t0 + 2.4);
        w.gain.setValueAtTime(3.4, t0);
        w.gain.exponentialRampToValueAtTime(0.001, t0 + 2.8);
        s.connect(f).connect(w).connect(out);
        s.start();
        s.stop(t0 + 3);
      },
      click() {
        tone(1400, 700, 0.03, 0.12, 'square');
      },
      tick() {
        tone(720, 540, 0.22, 0.07);
        tone(1440, 1080, 0.12, 0.02);
      },
      low() {
        tone(74, 52, 1.3, 0.55);
        tone(148, 104, 1.0, 0.16);
        tone(222, 158, 0.7, 0.05, 'triangle');
      },
      chime(k) {
        for (let i = 0; i < k; i++)
          setTimeout(
            () =>
              tone(
                330 * 2 ** ([0, 4, 7, 11, 14][i] / 12),
                331 * 2 ** ([0, 4, 7, 11, 14][i] / 12),
                0.8,
                0.1,
                'triangle',
              ),
            i * 90,
          );
      },
      stop() {
        clearInterval(call);
        a.close();
      },
    };
  }

  // ---- putting it in the water, a little at a time, the first view first ----
  measure();
  size();
  letters();
  if (band) {
    Y = [0];
    stops = [];
  }
  const wipe = () => {
      for (const h of herds) {
        gl.deleteVertexArray(h.a);
        gl.deleteBuffer(h.b);
      }
      herds.length = 0;
      L = {};
    },
    pause = () => new Promise((r) => setTimeout(r, 0));
  const first = () => {
      name();
      snow();
    },
    later = [jellies, shoal, rope, mine, octopods, word, angler, view2, bottom, rest];
  async function fill(all) {
    wipe();
    if (band) {
      bandSea();
      return;
    }
    first();
    for (const f of later) {
      if (!all) await pause();
      f();
    }
    herds.sort(
      (a, b) =>
        (({ puff: 1, zooid: 2, comb: 3, snow: 4 })[a.k] || 0) -
        ({ puff: 1, zooid: 2, comb: 3, snow: 4 }[b.k] || 0),
    );
  }
  function bandSea() {
    L.combs = [
      [hw * 0.55, -0.2, 2.4, 1.25],
      [-hw * 0.62, 0.6, -0.5, 0.9],
    ].map(([x, y, z, s], i) => ({
      o: [x, y, z],
      p: [x, y, z],
      s,
      q: ro(0, 0, 0),
      c: [i * 0.137 + 0.1, 0, 0, 0],
      tilt: i ? 0.4 : -0.9,
    }));
    L.comb = herd('comb', 2);
    L.crowns = Array.from({ length: 9 }, (_, i) => ({
      o: i ? [(R() - 0.5) * hw * 2.4, (R() - 0.5) * 5, -3 - R() * 7] : [-hw * 0.12, 0.1, 1.4],
      p: [0, 0, 0],
      s: i ? 0.8 : 1.05,
      q: ro(0.2, 0, 0),
      c: [R(), 0, 0, 0],
      a: i ? 0 : 1,
    }));
    L.crown = herd('crown', 9);
    L.snow = herd('snow', 1400);
    line = [6, 0.16, 0.9, hw * 0.8];
    L.stem = herd('stem', 1, { me: [70, 0, 0, 0] });
    L.zoo = herd('zooid', 420);
    for (let i = 0; i < 420; i++)
      L.zoo.put(i, [0, 0, 0], 1, [0, 0, 0, 1], [i / 6, (i * 0.382) % 1, 0.75 + R() * 0.6, 0]);
    L.colony = L.snow;
  }
  const wait = async () => {
    for (const h of herds) {
      await W.ready([h.K.p, ...(h.K.s ? [h.K.s] : [])]);
    }
  };
  await W.ready(W.first);
  const full = pinned !== null || still;
  if (full) {
    await fill(true);
    await wait();
  } else {
    wipe();
    if (band) bandSea();
    else first();
    await wait();
  }
  jump = jumpLamp = true;
  const loose = () => {
    step(0.016);
    if (full) {
      for (let i = 0; i < 60; i++) step(0.04);
      if (still) open = 9;
    }
    words();
    render();
  };
  loose();
  root.classList.add('lit');
  if (!full && !band) {
    (async () => {
      for (const f of later) {
        await pause();
        f();
        for (const h of herds)
          while (!W.done(h.K.p) || (h.K.s && !W.done(h.K.s))) await new Promise((r) => setTimeout(r, 30));
      }
      const o = { puff: 1, zooid: 2, comb: 3, snow: 4 };
      herds.sort((a, b) => (o[a.k] || 0) - (o[b.k] || 0));
    })().catch(fail);
  }

  let raf = 0,
    last = 0,
    slow = 0,
    n = 0,
    live = true;
  const wake2 = () => {
    if (!raf && live && !document.hidden && !full) {
      last = performance.now();
      raf = requestAnimationFrame(frame);
    }
  };
  function frame(now) {
    raf = 0;
    if (!live || document.hidden) return;
    const gap = Math.max(0, now - last),
      dt = clamp(gap / 1000, 0.002, 0.05);
    last = now;
    if (gap < 1500 && ++n > 6) {
      slow = slow * 0.92 + gap * 0.08;
      if (slow > 26 && n % 20 === 0) {
        if (scale > 0.42) {
          scale *= 0.84;
          size();
        } else steps = 9;
      }
    }
    step(dt);
    words();
    render((n * 0.618) % 1);
    raf = requestAnimationFrame(frame);
  }
  // ---- hands ----
  const where = (e) => {
    const r = band ? cv.getBoundingClientRect() : { left: 0, top: 0, width: vw, height: vh };
    return [((e.clientX - r.left) / r.width) * 2 - 1, 1 - ((e.clientY - r.top) / r.height) * 2];
  };
  let lx = 0,
    ly = 0;
  addEventListener(
    'pointermove',
    (e) => {
      const [x, y] = where(e);
      mouse.x = clamp(x, -1.1, 1.1);
      mouse.y = clamp(y, -1.1, 1.1);
      mouse.on = true;
      mouse.fast = (mouse.fast || 0) + Math.hypot(x - lx, y - ly);
      const d = Math.hypot((x - lx) * hw, ((y - ly) * VH) / 2);
      if (d > 0.3) {
        lx = x;
        ly = y;
        const p = ray(mouse.x, mouse.y, 9.6);
        wake.set([...p, t], wakeN * 4);
        wakeN = (wakeN + 1) % 12;
      }
    },
    { passive: true },
  );
  for (const ev of ['pointerup', 'pointercancel'])
    addEventListener(ev, (e) => {
      if (e.pointerType !== 'mouse')
        setTimeout(() => {
          mouse.on = false;
        }, 1800);
    });
  root.addEventListener('pointerleave', (e) => {
    if (e.pointerType === 'mouse') mouse.on = false;
  });
  const hit = (p, r) => {
    const q = proj(p);
    return Math.hypot((q[0] * 2 - 1 - mouse.x) * hw, ((q[1] * 2 - 1 - mouse.y) * VH) / 2) < r;
  };
  addEventListener('pointerdown', (e) => {
    if ((still && pinned === null) || e.target.closest('a,button')) return;
    const [x, y] = where(e);
    mouse.x = x;
    mouse.y = y;
    mouse.on = true;
    const p = ray(x, y, 9.6);
    for (let i = 0; i < 3; i++) {
      wake.set([...p, t + i * 0.12], wakeN * 4);
      wakeN = (wakeN + 1) % 12;
    }
    if (L.mine && !L.mine.away && !fuse && hit(L.mine.p, L.mine.s * 1.1)) fuse = 0.9;
    if (L.ang && hit(L.ang.p, L.ang.s * 1.2)) L.ang.snap = 1.7;
  });
  // a flash of the lamp, by a tap on the water or by the button; the far animals pass it on
  const flash = (p) => {
    if (L.far?.call(p[0], p[1], t)) sound?.tick();
  };
  addEventListener('click', (e) => {
    if (!L.far || still || e.target.closest?.('a,button') || (L.ang && hit(L.ang.p, L.ang.s * 1.2))) return;
    const [x, y] = where(e);
    flash([cam[0] + x * hw, cam[1] + (y * VH) / 2]);
  });
  const press = (s, f) => $(s).forEach((b) => b.addEventListener('click', () => f(b)));
  const now3 = () => {
    if (still) {
      for (let i = 0; i < 40; i++) step(0.05);
      words();
      render();
    }
  };
  const torch = () => {
    lamp.on = lamp.on ? 0 : 1;
    sound?.click();
    $('[data-lamp]').forEach((b) => {
      b.setAttribute('aria-pressed', !lamp.on);
      b.textContent = lamp.on ? 'Lamp off' : 'Lamp on';
    });
    root.classList.toggle('dark', !lamp.on);
    now3();
  };
  press('[data-lamp]', torch);
  press('[data-blow]', () => {
    if (still) {
      L.mine.away = 0;
      bang();
      for (let i = 0; i < 110; i++) step(0.05);
      render();
      return;
    }
    if (!fuse && L.mine && !L.mine.away) fuse = 0.02;
  });
  press('[data-take]', (b) => {
    const w = L.word,
      whole = b.dataset.take === 'whole';
    if (!w) return;
    w.want = whole ? 'whole' : '';
    w.back = 0;
    w.next = null;
    w.won = 0;
    w.t = still ? 5 : 0;
    if (!whole) {
      w.spell = FIRST;
      w.hop = still ? 0 : 2;
    }
    setTimeout(() => sound?.chime(whole ? 5 : 3), whole ? 3900 : 100);
    w.hold = still && whole;
    now3();
  });
  press('[data-call]', () =>
    flash(proj(lamp.aim).map((v, i) => (i ? cam[1] + ((v * 2 - 1) * VH) / 2 : cam[0] + (v * 2 - 1) * hw))),
  );
  press('[data-sound]', (b) => {
    sound = sound ? (sound.stop(), null) : noises();
    b.setAttribute('aria-pressed', !!sound);
    b.textContent = sound ? 'Sound off' : 'Sound on';
  });
  document.addEventListener('visibilitychange', wake2);
  if (band)
    new IntersectionObserver(([e]) => {
      live = e.isIntersecting;
      wake2();
    }).observe(cv);
  let rt = 0,
    w0 = vw,
    h0 = vh;
  addEventListener('resize', () => {
    clearTimeout(rt);
    rt = setTimeout(async () => {
      if (Math.abs(cv.clientWidth - w0) < 2 && Math.abs(cv.clientHeight - h0) < 2) return;
      w0 = cv.clientWidth;
      h0 = cv.clientHeight;

      measure();
      size();
      await fill(true);
      await wait();
      open = 9;
      jump = jumpLamp = true;
      full ? loose() : wake2();
    }, 160);
  });
  if (still && pinned === null) {
    let q = 0;
    addEventListener(
      'scroll',
      () => {
        if (!q)
          q = requestAnimationFrame(() => {
            q = 0;
            jump = jumpLamp = true;
            step(0.0001);
            words();
            render();
          });
      },
      { passive: true },
    );
  }
  if (full) {
    const go = (u) => {
      const i = clamp(Math.floor(u), 0, docY.length - 1),
        j = Math.min(docY.length - 1, i + 1);
      pinY = mix(docY[i], docY[j], u - i);
      scrollTo(0, pinY);
    };
    if (pinned !== null) {
      window.world = {
        tris: () => herds.filter((h) => h.on && h.g).map((h) => [h.k, h.n, Math.round((h.g.n / 3) * h.n)]),
        run(k) {
          for (let i = 0; i < k; i++) step(0.05);
          words();
          render();
        },
        L: () => L,
        mouse,
        lamp,
        torch,
        bang: (k) => {
          blown = k;
          bang();
        },
        take: (s) => $(`[data-take=${s}]`)[0].click(),
        call: (x, y) => L.far.call(cam[0] + x * hw, cam[1] + (y * VH) / 2, t),
        point: (x, y) => {
          mouse.x = x;
          mouse.y = y;
          mouse.on = true;
        },
      };
      window.photograph = (u, k = 20) => {
        pinned = u;
        go(u);
        jump = jumpLamp = true;
        step(0.02);
        jumpLamp = true;
        world.run(k);
        return u;
      };
      photograph(pinned, +(qs.get('warm') || 20));
    } else {
      render();
    }
    document.title += ' ready';
  } else wake2();
}
function go() {
  if (!cv) return;
  if (!innerWidth || !innerHeight || !cv.clientWidth) {
    addEventListener('resize', go, { once: true });
    return;
  }
  start().catch(fail);
}
go();
