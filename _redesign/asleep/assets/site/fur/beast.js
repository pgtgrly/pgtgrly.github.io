/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The animal: about forty-five metres of sleeping cat, as distance functions. Everything that grows on it (skin, fur, stripes, the way each hair lies) is worked out from here.
import { clamp, mix, smooth, smin, smax, egg, bone, noise, fbm, nets, rng } from '../kit/shape.js';
const C = Math.cos(0.62),
  S = Math.sin(0.62),
  HX = 40.4,
  HY = 3.12,
  HZ = 3.3; // the head is turned a little towards you
export const toHead = (x, y, z) => {
    x -= HX;
    z -= HZ;
    return [x * C + z * S, y - HY, z * C - x * S];
  },
  fromHead = (a, b, c) => [HX + a * C - c * S, HY + b, HZ + a * S + c * C];
export const EYE = { c: [1.8, 0.6, 1.45], r: 1.06, out: [0.735, 0.08, 0.673] },
  NOSE = [4.86, -0.4, 0];
const TAIL = (() => {
  const P = [
      [3.4, 4.2, -1],
      [1.2, 2.4, 1.2],
      [0.2, 1.2, 4.6],
      [2.2, 1.0, 8.0],
      [6.4, 0.98, 9.7],
      [11, 1.02, 10.1],
      [14.6, 1.1, 9.4],
      [16.6, 1.0, 8.6],
    ],
    out = [];
  for (let i = 0; i < P.length - 1; i++)
    for (let k = 0; k < 3; k++) {
      const t = k / 3,
        a = P[Math.max(0, i - 1)],
        b = P[i],
        c = P[i + 1],
        d = P[Math.min(P.length - 1, i + 2)];
      out.push(
        b.map(
          (_, j) =>
            0.5 *
            (2 * b[j] +
              (c[j] - a[j]) * t +
              (2 * a[j] - 5 * b[j] + 4 * c[j] - d[j]) * t * t +
              (3 * b[j] - a[j] - 3 * c[j] + d[j]) * t * t * t),
        ),
      );
    }
  out.push(P.at(-1));
  return out;
})();
const tailR = (i) => mix(1.25, 0.92, smooth(0, 8, i)) - 0.12 * smooth(18, 21, i);
function tail(x, y, z) {
  let m = 1e9,
    w = 0,
    T = [1, 0, 0];
  for (let i = 0; i < TAIL.length - 1; i++) {
    const a = TAIL[i],
      b = TAIL[i + 1],
      dx = b[0] - a[0],
      dy = b[1] - a[1],
      dz = b[2] - a[2],
      t = clamp(((x - a[0]) * dx + (y - a[1]) * dy + (z - a[2]) * dz) / (dx * dx + dy * dy + dz * dz)),
      d = Math.hypot(x - a[0] - dx * t, y - a[1] - dy * t, z - a[2] - dz * t) - tailR(i + t);
    if (d < m) {
      m = d;
      w = (i + t) / (TAIL.length - 1);
      T = [dx, dy, dz];
    }
  }
  return [m, w, T];
}
const TOES = [
  [-1.62, 0.92, 14.15, 0.8],
  [-0.58, 1.12, 14.85, 0.9],
  [0.6, 1.12, 14.85, 0.9],
  [1.64, 0.92, 14.15, 0.8],
];
// the whole body, and which part of it is nearest
function torso(x, y, z) {
  let d = egg(x, y, z, 8.4, 6.3, -0.6, 6.7, 6.3, 6.2);
  d = smin(d, bone(x, y, z, 8, 6.1, -0.5, 30, 6.0, -0.4, 5.9, 5.3), 3);
  d = smin(d, egg(x, y, z, 18, 4.9, 0.7, 9, 5.1, 5.8), 2);
  d = smin(d, egg(x, y, z, 25.5, 6.2, -0.3, 7.4, 6.2, 6.1), 2.4);
  d = smin(d, egg(x, y, z, 31.6, 5.9, 1.2, 4.2, 5.3, 4.5), 1.6);
  d = smin(d, bone(x, y, z, 32, 5.9, 0.3, 38.8, 3.7, 2.5, 4.9, 3.4), 2.4);
  d = smin(d, egg(x, y, z, 9.6, 4.9, 3.5, 5.2, 5.0, 3.7), 1.1);
  return d;
}
const hind = (x, y, z) => bone(x, y, z, 7, 1.25, 6.2, 15.4, 1.05, 7.0, 1.3, 1.1);
function fore(x, y, z) {
  let d = bone(x, y, z, 30.6, 3.6, 4.2, 29.6, 2.1, 8.4, 2.1, 1.6);
  d = smin(d, bone(x, y, z, 29.6, 2.1, 8.4, 30.3, 1.6, 12.2, 1.6, 1.62), 0.8);
  return smin(d, egg(x, y, z, 30.4, 1.62, 13.0, 2.05, 1.55, 2.0), 0.7);
}
function toes(x, y, z) {
  let d = 1e9;
  for (const t of TOES)
    d = smin(d, egg(x, y, z, 30.4 + t[0], t[1], t[2], t[3] * 0.98, t[3], t[3] * 1.28), 0.05);
  return d;
}
function face(a, b, c) {
  const m = Math.abs(c);
  let d = egg(a, b, c, -0.35, 0.85, 0, 3.5, 3.15, 3.5);
  d = smin(d, egg(a, b, m, 0.75, -0.95, 1.75, 2.15, 1.75, 1.75), 1.3);
  d = smin(d, bone(a, b, c, 1.9, 1.35, 0, 4.35, -0.1, 0, 1.12, 0.56), 1.0);
  d = smin(d, egg(a, b, m, 1.75, 1.95, 1.45, 1.35, 0.62, 0.95), 0.8);
  d = smin(d, egg(a, b, c, 3.45, -1.95, 0, 1.02, 0.58, 0.86), 0.45);
  return smin(d, egg(a, b, m, 3.95, -1.12, 0.6, 1.02, 0.8, 0.78), 0.46);
}
function socket(a, b, c) {
  const m = Math.abs(c),
    e = EYE;
  return egg(a, b, m, e.c[0] + e.out[0] * 0.8, e.c[1] - 0.04, e.c[2] + e.out[2] * 0.8, 0.98, 0.66, 0.98);
}
// an ear is a cupped triangle: [distance, how far up, in front of the cup or behind it]
function earAt(a, b, c) {
  const u = b - 2.35,
    k = clamp(u / 3.75),
    A = a + 0.35 + u * 0.1,
    Q = Math.abs(c) - 1.95 - u * 0.22,
    q = A * 0.8 + Q * 0.6,
    l = Q * 0.8 - A * 0.6,
    w = 1.72 * (1 - k ** 1.45) + 0.07,
    v = clamp(l / w, -1, 1),
    q0 = -0.62 * (1 - v * v) * (1 - k * 0.55) + 0.1,
    th = 0.15 + 0.2 * (1 - k);
  return [
    smax(smax(Math.abs(q - q0) - th, Math.abs(l) - w, 0.12), Math.max(u - 3.75, -u - 0.6), 0.12) * 0.78,
    k,
    q - q0,
    v,
  ];
}
const ear = (a, b, c) => (b < 1.6 ? Math.max(0.4, 1.9 - b) : earAt(a, b, c)[0]);
export function solid(x, y, z) {
  let d = torso(x, y, z);
  if (z > 2 && x < 18) d = smin(d, hind(x, y, z), 0.5);
  if (x > 25 && x < 36 && z > 1) {
    d = smin(d, fore(x, y, z), 1);
    if (z > 12) d = smin(d, toes(x, y, z), 0.16);
  }
  if (x > 33) {
    const [a, b, c] = toHead(x, y, z);
    d = smin(d, smax(face(a, b, c), -socket(a, b, c), 0.3), 1.5);
    d = smin(d, ear(a, b, c), 0.35);
  }
  if (x < 19 && y < 6) d = smin(d, tail(x, y, z)[0], 0.25);
  return d;
}

const norm = (v) => {
  const l = Math.hypot(...v) || 1;
  return [v[0] / l, v[1] / l, v[2] / l];
};
export const PART = { body: 0, tail: 1, earN: 2, earF: 3, paw: 4 };
// what is here: part and how strongly it moves, which way the fur lies, how long it is
export function lie(x, y, z) {
  let part = 0,
    w = 0,
    t = [-1, -0.42, 0],
    len = 0.95,
    lift = 0.5;
  if (x < 19 && y < 4) {
    const [d, k, T] = tail(x, y, z);
    if (d < 0.35 && d < torso(x, y, z)) {
      part = 1;
      w = k;
      t = T;
      len = 0.95;
      lift = 0.75;
    }
  }
  if (!part && x < 18 && z > 4 && y < 2.6 && hind(x, y, z) < 0.3) {
    t = [1, -0.15, 0];
    len = 0.42;
    lift = 0.3;
  }
  if (x > 25 && x < 36 && z > 4) {
    const f = Math.min(fore(x, y, z), toes(x, y, z));
    if (f < 0.3) {
      t = [0.12, -0.25, 1];
      len = mix(0.7, 0.36, smooth(8, 12.5, z));
      lift = 0.22;
      w = smooth(9, 13, z);
      part = 4;
    }
  }
  if (x > 33) {
    const [a, b, c] = toHead(x, y, z),
      e = ear(a, b, c),
      f = face(a, b, c),
      k = smooth(2.2, 0.2, f);
    if (e < 0.22 && b > 2.6 && e < f + 0.1) {
      const [, up, front, v0] = earAt(a, b, c),
        sd = Math.sign(c);
      part = c > 0 ? 2 : 3;
      w = smooth(2.7, 3.6, b);
      const inn = front > 0,
        tuft = inn ? smooth(0.15, 0.75, -v0) * smooth(0.75, 0.2, up) : 0,
        v = fromHead(inn ? 0.55 * tuft : -0.1, 1, (0.22 + 0.75 * tuft) * sd);
      t = [v[0] - HX, v[1] - HY, v[2] - HZ];
      len = inn ? 0.14 + 1.0 * tuft : 0.3;
      lift = inn ? 0.25 + 0.5 * tuft : 0.22;
    } else if (k > 0) {
      const o = [a - 5.1, b + 0.1, c * 1.5],
        h = norm([o[0], o[1] + 0.7 * smooth(0, 2.5, b), o[2]]),
        v = fromHead(h[0], h[1], h[2]);
      t = [0, 1, 2].map((i) => mix(t[i], v[i] - [HX, HY, HZ][i], k));
      const near = Math.hypot(a - 4.6, b + 0.9, c);
      len = mix(len, mix(0.15, 0.74, smooth(0.8, 5.0, near)), k);
      lift = mix(lift, 0.26, k);
      const q = Math.hypot(a - EYE.c[0] - 0.5, (b - EYE.c[1]) * 1.3, Math.abs(c) - EYE.c[2] - 0.45);
      len = Math.min(len, 0.12 + 0.34 * smooth(0.8, 2.2, q));
      if (a > 2.6 && b < -1.3) len = Math.min(len, 0.3);
    }
  }
  return { part, w, t, len, lift };
}
const A = [0.93, 0.5, 0.2],
  B = [0.55, 0.2, 0.055],
  D = [0.98, 0.86, 0.68],
  E_ = [0.99, 0.7, 0.38];
// ginger, with darker stripes, a pale belly, paws and muzzle
export function dye(x, y, z, n, part, w) {
  const N = fbm(x * 0.5, y * 0.5, z * 0.5, 3),
    M = noise(x * 1.7, y * 1.7, z * 1.7);
  let c = [0, 1, 2].map((i) => mix(A[i], E_[i], clamp(0.35 + N * 0.7))),
    dark = 0;
  const ang = Math.atan2(y - 5.6, Math.max(0.01, z + 1));
  if (part === 1) dark = smooth(0.35, 0.75, Math.sin(w * 46 + M * 0.5)) * 0.8;
  else if (part === 4) dark = smooth(0.45, 0.8, Math.sin(z * 2.1 + M * 0.8)) * 0.55 * smooth(12.6, 11, z);
  else if (x < 33) {
    const s = Math.sin(x * 1.05 + 1.3 * Math.sin(y * 0.55 + x * 0.13) + N * 2.2 + 0.5);
    dark = smooth(0.3, 0.85, s) * 0.78 * smooth(-0.25, 0.5, ang) + 0.5 * smooth(1.25, 1.5, ang);
  }
  let pale =
    part === 1
      ? smooth(0.9, 0.97, w)
      : part === 4
        ? smooth(11.8, 13, z)
        : smooth(3.4, 1.0, y) * smooth(12, 17, x) * 0.85;
  if (x > 33) {
    const [a, b, q] = toHead(x, y, z),
      f = smooth(1.5, 0.3, face(a, b, q)),
      m = Math.abs(q);
    if (part < 2) {
      const st =
        smooth(0.15, 0.7, Math.sin(m * 4.4 + 0.9)) * smooth(1.5, 2.7, b) * smooth(-3, 0.3, a) +
        smooth(0.35, 0.8, Math.sin(b * 3.4 - a * 1.1 + 0.4)) *
          smooth(2.1, 2.9, m) *
          smooth(2.0, 0.6, a) *
          smooth(-2.6, -1.2, b) *
          smooth(1.6, 0.6, b);
      dark = mix(dark, st * 0.72, f);
      const pads = smooth(-0.55, -0.85, b) * smooth(2.7, 3.2, a),
        chin = smooth(-1.4, -2.0, b) * smooth(0.8, 2.4, a),
        ring =
          0.85 *
          smooth(1.42, 1.02, Math.hypot(a - EYE.c[0] - 0.6, (b - EYE.c[1]) * 1.05, m - EYE.c[2] - 0.55));
      pale = Math.max(pale * (1 - f), f * Math.max(pads, chin, ring));
      const slit =
        Math.max(
          smooth(0.1, 0.03, m) * smooth(-0.55, -0.7, b) * smooth(-1.75, -1.6, b),
          smooth(0.1, 0.03, Math.abs(b + 1.62 + 0.3 * smooth(0, 0.9, m) - 0.16 * smooth(0.8, 1.6, m))) *
            smooth(1.9, 1.5, m),
        ) * smooth(3.0, 3.5, a);
      if (slit > 0) {
        c = c.map((v, i) => mix(mix(v, D[i], clamp(pale)), [0.24, 0.1, 0.08][i], slit));
        pale *= 1 - slit;
        dark = 0;
      }
      const dots =
        pads *
        smooth(0.55, 0.8, Math.sin(b * 21) * Math.sin(m * 15 + a * 9)) *
        smooth(0.3, 0.5, m) *
        smooth(1.45, 1.2, m);
      pale *= 1 - 0.32 * dots;
    } else {
      const [, , front, v0] = earAt(a, b, q);
      dark = 0.12;
      if (front > 0) {
        const tuft = smooth(0.15, 0.75, -v0);
        c = [mix(0.98, 0.99, tuft), mix(0.66, 0.9, tuft), mix(0.58, 0.76, tuft)];
        dark = 0;
      }
    }
  }
  c = c.map((v, i) => mix(mix(v, B[i], clamp(dark)), D[i], clamp(pale)));
  return c;
}

export const SLAB = 3,
  BOX = { x0: -2, x1: 48 };
const pack = (v) => Math.max(-127, Math.min(127, Math.round(v * 127)));
// skin for one slab of the animal: positions, normals, colour, part, and how much sky each point sees
export function skin(x0, x1) {
  const fine = x0 >= 33 || (x0 >= 27 && x0 < 33),
    out = [];
  const boxes =
    x0 >= 36 && x0 < 42
      ? [
          [[x0, -0.4, -6], [x1, 5.7, 9.5], 0.19],
          [[x0, 5.6, -6], [x1, 11.6, 9.5], 0.125],
        ]
      : x0 >= 33
        ? [[[x0, -0.4, -6], [x1, 11.6, 9.5], 0.19]]
        : x0 >= 27 && x0 < 33
          ? [
              [[x0, -0.4, -7], [x1, 13, 9.2], 0.32],
              [[x0, -0.4, 9], [x1, 4.6, 16.4], 0.15],
            ]
          : [[[x0, -0.4, -7.4], [x1, 13.2, x0 < 21 ? 11.8 : 8], 0.32]];
  for (const [a, b, cell] of boxes) {
    const m = nets(solid, [a[0] - cell, a[1], a[2] - cell], [b[0] + cell, b[1], b[2] + cell], cell);
    out.push(m);
  }
  void fine;
  let nv = 0,
    ni = 0;
  for (const m of out) {
    nv += m.pos.length / 3;
    ni += m.idx.length;
  }
  const pos = new Float32Array(nv * 3),
    ex = new Int8Array(nv * 4),
    col = new Uint8Array(nv * 4),
    prt = new Uint8Array(nv * 4),
    idx = new Uint32Array(ni),
    len = new Float32Array(nv),
    tan = new Float32Array(nv * 3),
    lift = new Float32Array(nv);
  let v = 0,
    k = 0;
  for (const m of out) {
    const base = v;
    for (let i = 0; i < m.pos.length; i += 3, v++) {
      const x = m.pos[i],
        y = m.pos[i + 1],
        z = m.pos[i + 2],
        n = [m.nor[i], m.nor[i + 1], m.nor[i + 2]],
        h = lie(x, y, z),
        c = dye(x, y, z, n, h.part, h.w);
      pos.set([x, y, z], v * 3);
      const o = clamp(solid(x + n[0] * 1.1, y + n[1] * 1.1, z + n[2] * 1.1) / 1.1),
        o2 = clamp(solid(x + n[0] * 2.8, y + n[1] * 2.8, z + n[2] * 2.8) / 2.8),
        gr = clamp((y + 0.5 + 2.4 * Math.max(0, n[1])) / 2.6),
        hd = x > 38 ? smooth(38, 41, x) : 0,
        ear_ = h.part === 2 || h.part === 3,
        ao = Math.max(
          ear_ ? 0.72 : 0,
          clamp(0.12 + 0.88 * Math.min(o, 0.35 + 0.65 * o2) * mix(0.45 + 0.55 * gr, 0.8 + 0.2 * gr, hd)),
        );
      ex.set([pack(n[0]), pack(n[1]), pack(n[2]), 0], v * 4);
      col.set([c[0] * 255, c[1] * 255, c[2] * 255, ao * 255], v * 4);
      prt.set([h.part, h.w * 255, 0, 0], v * 4);
      len[v] = h.len;
      lift[v] = h.lift;
      const d = h.t[0] * n[0] + h.t[1] * n[1] + h.t[2] * n[2],
        t = norm([h.t[0] - n[0] * d, h.t[1] - n[1] * d, h.t[2] - n[2] * d]);
      tan.set(t, v * 3);
    }
    for (let i = 0; i < m.idx.length; i++) idx[k++] = m.idx[i] + base;
  }
  return { pos, ex, col, prt, idx, len, tan, lift };
}
/* fur for one slab. word: { x, y, w, h, nx, ny, d, tx, ty } is a small map of how far each place on the flank is from the letters, and which way they were combed.
   A hair is 32 bytes: root xyz + length (floats), normal + seed, lie + width, colour + shade, part + weight + lift + clump */
export function coat(s, x0, x1, { density = 500, seed = 1, word = null, thin = 1 } = {}) {
  const r = rng(seed * 7919 + 13),
    { pos: P, idx: I } = s,
    n = I.length / 3,
    area = new Float32Array(n + 1);
  for (let i = 0; i < n; i++) {
    const a = I[i * 3] * 3,
      b = I[i * 3 + 1] * 3,
      c = I[i * 3 + 2] * 3,
      ux = P[b] - P[a],
      uy = P[b + 1] - P[a + 1],
      uz = P[b + 2] - P[a + 2],
      vx = P[c] - P[a],
      vy = P[c + 1] - P[a + 1],
      vz = P[c + 2] - P[a + 2],
      q = Math.hypot(uy * vz - uz * vy, uz * vx - ux * vz, ux * vy - uy * vx) / 2,
      mx = (P[a] + P[b] + P[c]) / 3,
      my = (P[a + 1] + P[b + 1] + P[c + 1]) / 3,
      mz = (P[a + 2] + P[b + 2] + P[c + 2]) / 3;
    const away = s.ex[(a / 3) * 4 + 2] / 127;
    let k = mx < x0 || mx > x1 || my < 0 ? 0 : away < -0.45 && my < 11 ? 0.1 : away < -0.1 ? 0.55 : 1;
    const fine = s.len[a / 3];
    k *= clamp(0.62 / fine, 0.7, 4.2);
    area[i + 1] = area[i] + q * k;
    void mz;
  }
  const total = area[n],
    N = Math.min(400000, Math.round(total * density)),
    buf = new ArrayBuffer(N * 32),
    F = new Float32Array(buf),
    J = new Int8Array(buf),
    U = new Uint8Array(buf);
  let m = 0;
  for (let i = 0; i < N; i++) {
    const q = ((i * 0.6180339887498949 + 0.31) % 1) * total;
    let lo = 0,
      hi = n;
    while (lo < hi - 1) {
      const k = (lo + hi) >> 1;
      if (area[k] <= q) lo = k;
      else hi = k;
    }
    let u = r(),
      v = r();
    if (u + v > 1) {
      u = 1 - u;
      v = 1 - v;
    }
    const a = I[lo * 3],
      b = I[lo * 3 + 1],
      c = I[lo * 3 + 2],
      g = 1 - u - v,
      L3 = (A, o) => A[a * 3 + o] * g + A[b * 3 + o] * u + A[c * 3 + o] * v,
      L4 = (A, o) => A[a * 4 + o] * g + A[b * 4 + o] * u + A[c * 4 + o] * v,
      x = L3(P, 0),
      y = L3(P, 1),
      z = L3(P, 2);
    if (y < 0.02 || s.prt[a * 4 + 2]) continue;
    let nx = L4(s.ex, 0) / 127,
      ny = L4(s.ex, 1) / 127,
      nz = L4(s.ex, 2) / 127,
      tx = L3(s.tan, 0),
      ty = L3(s.tan, 1),
      tz = L3(s.tan, 2),
      len = s.len[a] * g + s.len[b] * u + s.len[c] * v,
      lift = s.lift[a] * g + s.lift[b] * u + s.lift[c] * v,
      press = 0,
      pale = 0;
    if (len < 0.03) continue;
    // it does not lie like a lawn: swirls, and locks that lean together
    const s1 = noise(x * 0.33, y * 0.33, z * 0.33) * 0.75 + noise(x * 1.1 + 5, y * 1.1, z * 1.1) * 0.42,
      bx = ny * tz - nz * ty,
      by = nz * tx - nx * tz,
      bz = nx * ty - ny * tx,
      cs = Math.cos(s1),
      sn = Math.sin(s1);
    tx = tx * cs + bx * sn;
    ty = ty * cs + by * sn;
    tz = tz * cs + bz * sn;
    const G = 0.42 * Math.max(0.45, len),
      jx = Math.floor(x / G + 0.5 * noise(y, z, x)),
      jy = Math.floor(y / G),
      jz = Math.floor(z / G),
      hsh = (k) => {
        let h = Math.imul(jx + 91 * k, 374761393) ^ Math.imul(jy, 668265263) ^ Math.imul(jz, 1274126177);
        h = Math.imul(h ^ (h >>> 13), 1274126177);
        return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
      },
      ox = (jx + 0.5 + (hsh(1) - 0.5) * 0.7) * G - x,
      oy = (jy + 0.5 + (hsh(2) - 0.5) * 0.7) * G - y,
      oz = (jz + 0.5) * G - z,
      od = ox * nx + oy * ny + oz * nz,
      gat = (s.wild || 1) * smooth(0.16, 0.75, len),
      cl = (0.75 * gat) / Math.max(0.3, len);
    tx += (ox - od * nx) * cl + (hsh(3) - 0.5) * 0.34 * gat;
    ty += (oy - od * ny) * cl + (hsh(4) - 0.5) * 0.34 * gat;
    tz += (oz - od * nz) * cl + (hsh(5) - 0.5) * 0.34 * gat;
    len *= 0.78 + 0.34 * r() + 0.22 * gat * (hsh(6) - 0.5);
    lift *= 0.7 + 0.6 * r();
    if (
      word?.calm &&
      z > 0 &&
      x > word.x - 0.6 &&
      x < word.x + word.w + 0.6 &&
      y > word.y - 0.3 &&
      y < word.y + word.h + 0.3
    )
      len = Math.min(len, word.calm * (0.8 + 0.4 * r()));
    if (word && z > 0 && nz > 0.1 && x > word.x && x < word.x + word.w && y > word.y && y < word.y + word.h) {
      const at = (X, Y) => {
          const i = clamp((((X - word.x) / word.w) * word.nx) | 0, 0, word.nx - 1),
            j = clamp((((Y - word.y) / word.h) * word.ny) | 0, 0, word.ny - 1);
          return j * word.nx + i;
        },
        k = at(x, y),
        d = word.d[k],
        W = word.weight;
      if (d < W) {
        press = smooth(W, W * 0.7, d);
        const f = (r() - 0.5) * 0.35;
        tx = word.tx[k] + f * word.ty[k];
        ty = word.ty[k] - f * word.tx[k];
        tz = 0;
        const e = tx * nx + ty * ny;
        tx -= e * nx;
        ty -= e * ny;
        tz -= e * nz;
        len = Math.min(len, W * 1.15) * (0.8 + 0.3 * r());
        lift = 0.16;
        pale = 0.75 + 0.25 * smooth(W, 0, d);
      } else if (d < W + len) {
        let l = Math.hypot(tx, ty, tz) || 1;
        for (const f of [0.35, 0.6, 0.85])
          if (word.d[at(x + (tx / l) * len * f, y + (ty / l) * len * f)] < W * 0.92) {
            len *= f * 0.92;
            lift = Math.max(lift, 0.85);
            break;
          }
        pale = -0.22 * smooth(W * 1.9, W, d);
      }
    }
    const l = Math.hypot(tx, ty, tz) || 1,
      o = m * 8,
      B = m * 32;
    F[o] = x;
    F[o + 1] = y;
    F[o + 2] = z;
    F[o + 3] = len;
    J[B + 16] = pack(nx);
    J[B + 17] = pack(ny);
    J[B + 18] = pack(nz);
    J[B + 19] = (r() * 254 - 127) | 0;
    J[B + 20] = pack(tx / l);
    J[B + 21] = pack(ty / l);
    J[B + 22] = pack(tz / l);
    J[B + 23] = 127 * clamp((0.55 + 0.45 * r()) * thin * mix(0.4, 1, smooth(0.08, 0.72, len)));
    const vy = 0.88 + 0.24 * r() + 0.12 * (hsh(7) - 0.5),
      one = (k) => {
        let q = L4(s.col, k) * vy;
        const D8 = [255, 226, 178][k];
        q = pale > 0 ? mix(q, D8, pale * 0.82) : q * (1 + pale);
        return clamp(q, 0, 255);
      };
    U[B + 24] = one(0);
    U[B + 25] = one(1);
    U[B + 26] = one(2);
    U[B + 27] = L4(s.col, 3);
    U[B + 28] = s.prt[a * 4];
    U[B + 29] = L4(s.prt, 1);
    U[B + 30] = clamp(lift) * 255;
    U[B + 31] = press * 255;
    m++;
  }
  let keep = 0;
  const W8 = new Uint32Array(buf),
    hold = new Uint32Array(8);
  if (word)
    for (let i = 0; i < m; i++)
      if (U[i * 32 + 31] > 90) {
        if (i !== keep) {
          hold.set(W8.subarray(i * 8, i * 8 + 8));
          W8.copyWithin(i * 8, keep * 8, keep * 8 + 8);
          W8.set(hold, keep * 8);
        }
        keep++;
      } // the letters come first, so that they are the last to be thinned out
  return { buf: m === N ? buf : buf.slice(0, m * 32), n: m, keep };
}

// the four eyelids: shells that turn about the corners of the eye. Upper and lower, near side and far side
export const LID = [1, -1].map((s) => {
  const at = (a, b, q) => fromHead(EYE.c[0] + a, EYE.c[1] + b, (EYE.c[2] + q) * s),
    c = at(0, 0, 0),
    dir = (...p) => norm(at(...p).map((v, i) => v - c[i])),
    o = dir(...EYE.out),
    w0 = dir(-0.62, 0.3, 0.72),
    d = w0[0] * o[0] + w0[1] * o[1] + w0[2] * o[2],
    u = norm(w0.map((v, i) => v - o[i] * d));
  let v = [o[1] * u[2] - o[2] * u[1], o[2] * u[0] - o[0] * u[2], o[0] * u[1] - o[1] * u[0]],
    ax = u;
  if (v[1] < 0) v = v.map((q) => -q);
  else ax = u.map((q) => -q);
  return { c, o, u, v, ax, r: EYE.r };
}); // u runs to the outer corner, v is up, ax is what an upper lid turns about
export function lids() {
  const pos = [],
    ex = [],
    col = [],
    prt = [],
    idx = [],
    len = [],
    tan = [],
    lift = [];
  LID.forEach((L, side) =>
    [1, -1].forEach((s) => {
      const base = pos.length / 3,
        na = 16,
        nb = 28;
      for (let i = 0; i <= na; i++)
        for (let j = 0; j <= nb; j++) {
          const f = i / na,
            b = (j / nb - 0.5) * 2.5,
            cb = Math.cos(b * 1.2),
            a = 0.12 - 0.27 * Math.max(0, cb) + s * f * 1.3,
            R = L.r * (1.035 + 0.035 * smooth(0.25, 0, f)),
            n = [0, 1, 2].map(
              (k) => Math.cos(b) * (Math.cos(a) * L.o[k] + Math.sin(a) * L.v[k]) + Math.sin(b) * L.u[k],
            ),
            t = [0, 1, 2].map(
              (k) =>
                s * (-Math.sin(a) * L.o[k] + Math.cos(a) * L.v[k]) * 0.7 -
                Math.sign(b) * L.u[k] * 0.5 * Math.min(1, Math.abs(b) * 2),
            ),
            p = n.map((v, k) => L.c[k] + v * R);
          pos.push(...p);
          ex.push(...n.map(pack), 0);
          const rim = smooth(0.055, 0.03, f),
            c0 = dye(...p, n, 0, 0).map((v, k) =>
              mix(v, [0.96, 0.66, 0.36][k], 0.55 * smooth(0, 0.5, f + 0.2)),
            ),
            c = c0.map((v, k) => mix(v, [0.13, 0.06, 0.05][k], rim));
          col.push(...c.map((v) => clamp(v) * 255), 235);
          prt.push(5 + side * 2 + (s < 0 ? 1 : 0), 255 * clamp(cb) ** 0.7, rim > 0.6 ? 2 : 0, 0);
          len.push(
            mix(
              mix(0.24, 0.42, Math.max(smooth(0.25, 0.5, f), smooth(0.75, 1.05, Math.abs(b)))),
              0.05,
              smooth(0.14, 0.04, f),
            ),
          );
          lift.push(0.2);
          const d = t[0] * n[0] + t[1] * n[1] + t[2] * n[2];
          tan.push(...norm(t.map((v, k) => v - n[k] * d)));
          if (i && j) {
            const q = base + i * (nb + 1) + j,
              w = [q - nb - 2, q - nb - 1, q, q - nb - 2, q, q - 1];
            if (s < 0) w.reverse();
            idx.push(...w);
          }
        }
    }),
  );
  return {
    pos: new Float32Array(pos),
    ex: new Int8Array(ex),
    col: new Uint8Array(col),
    prt: new Uint8Array(prt),
    idx: new Uint32Array(idx),
    len: new Float32Array(len),
    tan: new Float32Array(tan),
    lift: new Float32Array(lift),
  };
}
// whiskers are only very long hairs: on the cheeks, and a few over each eye
export function whiskers() {
  const r = rng(12),
    H = [];
  for (const s of [1, -1]) {
    for (let i = 0; i < 13; i++) {
      const row = i % 4,
        k = ((i / 4) | 0) / 3,
        a = 3.95 - k * 0.55 + row * 0.05,
        b = -0.8 - row * 0.2,
        up = 0.34 - row * 0.2 + (r() - 0.5) * 0.16;
      H.push([a, b, s, [-0.1 - k * 0.34, up, 1], 3.6 + 2.0 * k + r() * 0.9]);
    }
    for (let i = 0; i < 4; i++)
      H.push([
        1.9 - i * 0.1,
        2.05,
        s,
        [0.12 - i * 0.1, 1.0, 0.52 + i * 0.2],
        2.2 + r() * 0.8,
        1.0 + i * 0.22,
      ]);
  }
  const buf = new ArrayBuffer(H.length * 32),
    F = new Float32Array(buf),
    J = new Int8Array(buf),
    U = new Uint8Array(buf);
  H.forEach(([a, b, s, dir, L, c0], i) => {
    let c = c0 || 0.3;
    for (let k = 0; k < 60; k++) {
      const d = c0 ? face(a, b + (k ? 0 : 0), c) : face(a, b, c);
      if (c0) {
        if (d < 0.02) break;
        b -= d * 0.8;
      } else {
        if (d > -0.02) break;
        c += Math.max(0.01, -d * 0.8);
      }
    }
    const e = 0.05,
      g = [
        face(a + e, b, c) - face(a - e, b, c),
        face(a, b + e, c) - face(a, b - e, c),
        face(a, b, c + e) - face(a, b, c - e),
      ],
      w = (v) => {
        const q = fromHead(v[0], v[1], v[2] * s);
        return norm([q[0] - HX, q[1] - HY, q[2] - HZ]);
      },
      n = w(norm(g)),
      t = w(norm(dir)),
      p = fromHead(a, b, c * s),
      B = i * 32,
      o = i * 8,
      dn = t[0] * n[0] + t[1] * n[1] + t[2] * n[2],
      tt = norm(t.map((v, k) => v - n[k] * dn));
    F.set([...p, L], o);
    J.set([...n.map(pack), r() * 200 - 100], B + 16);
    J.set([...tt.map(pack), 60], B + 20);
    U.set([255, 250, 238, 255], B + 24);
    U.set([0, 0, 210, 0], B + 28);
  });
  return { buf, n: H.length };
}
// the skin of the nose, finer than the rest
export function nose() {
  const f = (x, y, z) => {
      const [a, b, c] = toHead(x, y, z),
        m = Math.abs(c);
      let d = egg(a, b, m, NOSE[0] - 0.06, NOSE[1] + 0.06, 0.17, 0.3, 0.25, 0.34);
      d = smin(d, egg(a, b, c, NOSE[0] - 0.04, NOSE[1] - 0.2, 0, 0.25, 0.26, 0.17), 0.16);
      d = smax(
        d,
        -bone(a, b, m, NOSE[0] + 0.26, NOSE[1] - 0.02, 0.2, NOSE[0] + 0.1, NOSE[1] - 0.1, 0.5, 0.085, 0.05),
        0.05,
      );
      return smax(
        d,
        -bone(a, b, c, NOSE[0] + 0.3, NOSE[1] - 0.12, 0, NOSE[0] + 0.22, NOSE[1] - 0.6, 0, 0.022, 0.03),
        0.04,
      );
    },
    p = fromHead(...NOSE);
  return { f, min: p.map((v) => v - 0.95), max: p.map((v) => v + 0.95) };
}
// the grass at its feet, grown the same way
export function turf() {
  const nx = 130,
    nz = 78,
    n = (nx + 1) * (nz + 1),
    pos = new Float32Array(n * 3),
    ex = new Int8Array(n * 4),
    col = new Uint8Array(n * 4),
    prt = new Uint8Array(n * 4),
    idx = [],
    len = new Float32Array(n),
    tan = new Float32Array(n * 3),
    lift = new Float32Array(n);
  for (let j = 0; j <= nz; j++)
    for (let i = 0; i <= nx; i++) {
      const v = j * (nx + 1) + i,
        x = -12 + (82 * i) / nx,
        z = -14 + (48 * j) / nz,
        k = 0.7 + 0.5 * fbm(x * 0.3, 1, z * 0.3, 3),
        d = solid(x, 0.3, z),
        a = noise(x * 0.25, 7, z * 0.25) * 1.8 + 0.6,
        edge = smooth(-12, -5, x) * smooth(70, 52, x) * smooth(34, 26, z) * smooth(-14, -5, z);
      pos.set([x, 0.03, z], v * 3);
      ex.set([0, 127, 0, 0], v * 4);
      const c = [0.5, 0.6, 0.25].map((q, i) => q * k * mix([0.86, 0.86, 0.88][i], 1, edge));
      col.set([...c.map((q) => q * 255), 255 * clamp(0.3 + d * 0.3)], v * 4);
      len[v] =
        d < -0.1 || (z < 2 && x < 38) || (z > 25 && x < 23)
          ? 0
          : (0.12 + 0.24 * k * edge) * smooth(0, 0.12, edge);
      lift[v] = 1;
      tan.set([Math.cos(a), 0, Math.sin(a)], v * 3);
      if (i && j && (len[v] || len[v - nx - 2] || len[v - 1]))
        idx.push(v - nx - 2, v - 1, v, v - nx - 2, v, v - nx - 1);
    }
  return { pos, ex, col, prt, idx: new Uint32Array(idx), len, tan, lift, wild: 0.35 };
}
