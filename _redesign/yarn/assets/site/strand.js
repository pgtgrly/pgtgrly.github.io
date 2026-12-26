/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The one strand of wool that runs through all of it, and how it is pulled out and knitted again.
import { state } from './state.js';
import * as T from './kit/three.min.js';
import { clamp, smooth } from './kit/shape.js';
import { V } from './kit/geo.js';
import { Strand, along } from './wool.js';
import {
  phone,
  $,
  scene,
  rest,
  snd,
  parts,
  tall,
  Z,
  LEAN,
  A,
  B,
  DYES,
  dyeAt,
  dye,
  hillAt,
  stand,
  under,
  N,
} from './stage.js';
import { PIX } from './scene.js';

export let way = null,
  sRest = [0],
  thread = null,
  wayLen = 1;
const HOMES = tall
    ? [
        [0.8, 0.765],
        [0.8, 0.7],
        [0.9, 0.215],
        [0.88, 0.185],
        [0.93, 0.775],
        [0.6, 0.3],
      ]
    : [
        [0.905, 0.8],
        [0.25, 0.43],
        [0.455, 0.4],
        [0.6, 0.17],
        [0.95, 0.3],
        [0.6, 0.47],
      ],
  // the ways in and out, so that the thread keeps off the words
  INS = tall
    ? [
        [],
        [
          [0.5, 0.12],
          [0.5, 0.4],
        ],
        [[0.7, 0.05]],
        [[0.7, 0.06]],
        [
          [0.985, 0.3],
          [0.985, 0.6],
        ],
        [[0.4, 0.06]],
      ]
    : [
        [],
        [
          [0.47, 0],
          [0.42, 0.24],
        ],
        [
          [0.63, 0],
          [0.575, 0.27],
        ],
        [[0.55, 0.03]],
        [[0.95, 0]],
        [
          [0.62, 0],
          [0.61, 0.2],
        ],
      ],
  OUTS = tall
    ? [
        [[0.9, 1.04]],
        [
          [0.985, 0.76],
          [0.985, 1.03],
        ],
        [
          [0.985, 0.32],
          [0.99, 0.7],
          [0.95, 1.04],
        ],
        [
          [0.985, 0.3],
          [0.99, 0.7],
          [0.9, 1.04],
        ],
        [
          [0.985, 0.9],
          [0.9, 1.04],
        ],
        [],
      ]
    : [
        [[0.98, 1.06]],
        [
          [0.05, 0.46],
          [-0.02, 0.72],
          [0.06, 1.06],
        ],
        [
          [0.425, 0.62],
          [0.42, 0.86],
          [0.36, 1.07],
        ],
        [
          [0.96, 0.19],
          [0.99, 0.55],
          [0.94, 1.07],
        ],
        [
          [0.965, 0.7],
          [0.94, 1.07],
        ],
        [],
      ];
export function trail() {
  const pts = [],
    marks = [];
  parts.forEach((_, i) => {
    const h = under(
      stand(rest, i * state.stride, LEAN[i]),
      HOMES[i][0] * state.W,
      HOMES[i][1] * state.H,
      0,
    ).clone();
    const via = (l) =>
      l.forEach(([x, y]) => {
        stand(rest, i * state.stride, LEAN[i]);
        pts.push(under(rest, x * state.W, y * state.H, 0).clone());
      });
    if (i) {
      const z = (i - 0.5) * state.stride - (tall ? 2.6 : 1.5),
        s = tall ? 3.6 : 7.2,
        x = tall ? 0 : [4, -5, 3, -4, 2][i - 1],
        P = PIX[i - 1],
        flip = pts[pts.length - 1].x > 0 !== P[0][0] > 0 ? -1 : 1;
      for (const [a, b] of P) pts.push(V(x + a * s * flip, 0, z + b * s * 0.92));
      via(INS[i]);
    }
    marks.push(pts.length);
    pts.push(h);
    via(OUTS[i]);
  });
  const c = new T.CatmullRomCurve3(pts, false, 'catmullrom', 0.5);
  c.arcLengthDivisions = 1500;
  const L = c.getLengths();
  wayLen = c.getLength();
  sRest = marks.map((m) => L[Math.round((m / (pts.length - 1)) * 1500)] / wayLen);
  const n = phone ? 1100 : 1700,
    P = new Float32Array((n + 1) * 3);
  for (let i = 0; i <= n; i++) {
    c.getPointAt(i / n, A);
    const rr = 0.15 * Z;
    P.set([A.x, hillAt(A.x, A.z) + rr * 0.7 + 0.05 * Math.sin(i * 0.7), A.z], i * 3);
  }
  way = { c, P, n };
  if (thread) scene.remove(thread.mesh);
  thread = new Strand(n, 0.16 * Z, { sides: 6, colour: (t) => dye(t * 3 + 0.1) });
  thread.lay(P);
  scene.add(thread.mesh);
}

/* the loose end. Pull it and the stitches come out, the last one first */
export const RN = tall ? 56 : 74,
  rope = {
    p: new Float32Array(RN * 3),
    v: new Float32Array(RN * 3),
    a: 1,
    b: 1,
    a0: 1,
    b0: 1,
    peg: Math.round(RN * 0.45),
    held: false,
    to: V(),
    out: 0,
    rest: 0,
    went: 0,
    strand: null,
    quiet: 0,
  },
  tag = $('[data-pull]');
export const lastAt = (o) =>
  state.word.K.where((N.value > 9e8 ? state.word.n : N.value) - 1, o).applyMatrix4(state.word.g.matrixWorld);
export function ropeStart() {
  rope.strand = new Strand(phone ? 150 : 220, 0.165 * Z, { sides: 7, colour: (t) => dye(0.96 + t * 0.2) });
  scene.add(rope.strand.mesh);
}
export function ropeLay() {
  if (!state.word) return;
  lastAt(A);
  const e = way.c.getPointAt(0, V()),
    pts = tall
      ? [
          A.clone(),
          V(A.x + 0.5, 0.3, A.z + 1.4),
          V(A.x - 1.5, 0.15, A.z + 2.9),
          V(A.x - 4.2, 0.15, A.z + 2.6),
          V(A.x - 5.8, 0.15, A.z + 4.0),
          V(A.x - 3.6, 0.15, A.z + 5.2),
          V(A.x - 1.4, 0.15, e.z + 1.2),
          e.clone(),
        ]
      : [
          A.clone(),
          V(A.x + 1.5, 0.4, A.z + 0.4),
          V(A.x + 2.4, 0.2, A.z + 3.4),
          V(A.x - 0.5, 0.2, A.z + 5.0),
          V(A.x - 5, 0.2, A.z + 4.2),
          V(A.x - 7.5, 0.2, A.z + 6.2),
          V(A.x - 4.5, 0.2, A.z + 8.0),
          V(A.x - 1.5, 0.2, e.z + 0.6),
          e.clone(),
        ];
  const P = along(pts, RN - 1);
  rope.p.set(P);
  rope.v.set(P);
  rope.h = P;
  const L = P.len / (RN - 1);
  rope.a = rope.a0 = L * rope.peg * 1.002;
  rope.b = rope.b0 = L * (RN - 1 - rope.peg) * 1.002;
}
const RATIO = tall ? 170 : 150;
export function pullOn(dt) {
  const { p, v, peg } = rope,
    n0 = state.word.n,
    live = state.u < 0.6;
  if (!live && !rope.rest && N.value > 9e8) return;
  const have = N.value > 9e8 ? n0 : N.value,
    g = -46 * dt * dt;
  lastAt(B);
  const ex = way.P;
  for (let i = 1; i < RN - 1; i++) {
    const k = i * 3,
      low = p[k + 1] < 0.22 * Z,
      f = low ? 0.55 : 0.965;
    for (let a = 0; a < 3; a += 2) {
      const d = (p[k + a] - v[k + a]) * f;
      v[k + a] = p[k + a];
      p[k + a] += d;
    }
    const d = (p[k + 1] - v[k + 1]) * 0.96;
    v[k + 1] = p[k + 1];
    p[k + 1] += d + g;
  }
  if (!rope.held && rope.h && (!rope.out || rope.rest > 0.7)) {
    const e = Math.min(1, dt * (rope.out ? 1.1 : 1.5));
    for (let k = 3; k < RN * 3 - 3; k++) p[k] += (rope.h[k] - p[k]) * e;
  }
  let e0 = home.x + ballOff.x,
    e2 = home.z + ballOff.z,
    ey = 2.1 * Z * 0.5;
  if (state.u > 0.03) {
    e0 = ex[0];
    e2 = ex[2];
    ey = 0.15 * Z;
  }
  p[0] = B.x;
  p[1] = B.y + 0.1;
  p[2] = B.z;
  if (rope.held) {
    const k = peg * 3;
    p[k] += (rope.to.x - p[k]) * 0.6;
    p[k + 1] += (rope.to.y - p[k + 1]) * 0.6;
    p[k + 2] += (rope.to.z - p[k + 2]) * 0.6;
  }
  for (let it = 0; it < 26; it++) {
    for (let i = 0; i < RN - 1; i++) {
      const L = i < peg ? rope.a / peg : rope.b / (RN - 1 - peg),
        k = i * 3,
        dx = p[k + 3] - p[k],
        dy = p[k + 4] - p[k + 1],
        dz = p[k + 5] - p[k + 2],
        d = Math.hypot(dx, dy, dz) || 1e-6,
        m0 = i === 0 || (rope.held && i === peg) ? 0 : 1,
        m1 = i === RN - 2 || (rope.held && i + 1 === peg) ? 0 : 1;
      if (d < L || !(m0 + m1)) continue;
      const f = (d - L) / d / (m0 + m1);
      if (m0) {
        p[k] += dx * f;
        p[k + 1] += dy * f;
        p[k + 2] += dz * f;
      }
      if (m1) {
        p[k + 3] -= dx * f;
        p[k + 4] -= dy * f;
        p[k + 5] -= dz * f;
      }
    }
    p[(RN - 1) * 3] = e0;
    p[(RN - 1) * 3 + 1] = ey;
    p[(RN - 1) * 3 + 2] = e2;
    for (let i = 1; i < RN; i++) {
      const y = 0.16 * Z;
      if (p[i * 3 + 1] < y) p[i * 3 + 1] = y;
    }
  }
  if (rope.held) {
    const k = peg * 3,
      d = Math.hypot(rope.to.x - B.x, rope.to.y - B.y, rope.to.z - B.z),
      over = Math.max(0, d - rope.a * 0.985);
    if (over > 0 && have > 0) {
      const give = Math.min(over, dt * 60 * Z);
      rope.a += give * 1.0;
      rope.out += give;
      const take = ((give * RATIO) / Z) * 0.62;
      N.value = Math.max(0, have - take);
      rope.went += take;
      if (rope.went > 9) {
        rope.went = 0;
        snd.pop(Math.min(1, give));
      }
    }
    const d2 = Math.hypot(p[k] - e0, p[k + 2] - e2) - rope.b * 0.97;
    if (d2 > 0) {
      ballOff.x += ((p[k] - e0) / (d2 + rope.b)) * d2;
      ballOff.z += ((p[k + 2] - e2) / (d2 + rope.b)) * d2;
    }
    rope.rest = 0;
  } else if (N.value < 9e8) {
    rope.rest += dt;
    const back = smooth(0.7, 1.6, rope.rest);
    if (rope.rest > 0.7) {
      if (!rope.dyed) {
        rope.dyed = true;
        if (rope.out > 0) {
          state.dyeing = (state.dyeing + 1) % DYES.length;
          state.stripes = state.dyeing === 3 ? 26 : 0;
        }
      }
      const was = N.value,
        rate = Math.max(n0 / 4.2, 700) * back;
      N.value = Math.min(n0, N.value + rate * dt);
      for (let i = Math.floor(was); i < N.value; i++)
        state.word.K.tint(i, dyeAt(state.dyeing, state.word.frac(i), state.stripes));
      const left = n0 - N.value;
      rope.a = Math.max(
        rope.a0,
        rope.a - (rope.a - rope.a0) * Math.min(1, (rate * dt) / Math.max(1, left + rate * dt)),
      );
      state.clickT -= dt;
      if (state.clickT < 0) {
        state.clickT = 0.11;
        snd.click();
      }
      if (N.value >= n0) {
        N.value = 1e9;
        rope.rest = 0;
        rope.out = 0;
        rope.dyed = false;
      }
    }
  }
  if (!rope.held) {
    ballOff.x *= 1 - Math.min(1, dt * 0.8);
    ballOff.z *= 1 - Math.min(1, dt * 0.8);
  }
  const s = rope.strand,
    n = s.n,
    o = (pullOn.o ||= new Float32Array((n + 1) * 3)),
    slack = clamp((rope.a - ropeSpan()) / rope.a);
  for (let i = 0; i <= n; i++) {
    const f = (i / n) * (RN - 1),
      k = Math.min(RN - 2, Math.floor(f)),
      t = f - k,
      a = Math.max(0, k - 1) * 3,
      b = k * 3,
      c = (k + 1) * 3,
      d = Math.min(RN - 1, k + 2) * 3;
    for (let j = 0; j < 3; j++) {
      const p0 = p[a + j],
        p1 = p[b + j],
        p2 = p[c + j],
        p3 = p[d + j];
      o[i * 3 + j] =
        0.5 *
        (2 * p1 +
          (p2 - p0) * t +
          (2 * p0 - 5 * p1 + 4 * p2 - p3) * t * t +
          (3 * p1 - p0 - 3 * p2 + p3) * t * t * t);
    }
    const curl =
      clamp(rope.out / (6 * Z)) * slack * (k < peg ? 1 : 0) * Math.min(1, f, Math.max(0, peg - f)) * 0.34 * Z;
    if (curl > 0.001) {
      const q = i * 0.95;
      o[i * 3] += Math.cos(q) * curl;
      o[i * 3 + 2] += Math.sin(q) * curl;
      o[i * 3 + 1] += (1 + Math.sin(q * 2)) * curl * 0.4;
    }
  }
  s.lay(o);
  state.word.show(N.value > 9e8 ? n0 : N.value);
}
const ropeSpan = () => {
  const p = rope.p;

  const k = rope.peg * 3;
  return Math.hypot(p[k] - p[0], p[k + 1] - p[1], p[k + 2] - p[2]);
};

export const home = V(),
  ballOff = { x: 0, z: 0 },
  ballP = V(),
  tq = new T.Quaternion();
