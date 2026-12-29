/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// What a visitor is made with: joints, cloth, coats, hands, fur and eyes.
import { Body, skin, clamp, mix, smooth, noise, fbm, rng, unit, dot, curve } from './clay.js';

export const HIPS = 0,
  CHEST = 1,
  NECK = 2,
  HEAD = 3,
  ARM = 4,
  FORE = 5,
  HAND = 6,
  ARM2 = 7,
  FORE2 = 8,
  HAND2 = 9,
  NOSE = 10,
  EAR = 11,
  EAR2 = 12,
  HAT = 13;
export const CLOTH = { skin: 0, wool: 1, bone: 2, nap: 3, knit: 4, hide: 5, cord: 6, brass: 7 };
export const ink = (h) =>
  [1, 3, 5].map((i) => {
    const v = parseInt(h.slice(i, i + 2), 16) / 255;
    return v;
  }); // kept as the eye sees them; the shader squares them
export const dye = (a, b, k) => [mix(a[0], b[0], k), mix(a[1], b[1], k), mix(a[2], b[2], k)],
  shadeOf = (c, k) => [c[0] * k, c[1] * k, c[2] * k];
export const inside = (poly, x, y) => {
  let d = 1e9,
    s = 1;
  for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
    const [ax, ay] = poly[i],
      [bx, by] = poly[j],
      ex = bx - ax,
      ey = by - ay,
      wx = x - ax,
      wy = y - ay,
      t = clamp((wx * ex + wy * ey) / (ex * ex + ey * ey)),
      dx = wx - ex * t,
      dy = wy - ey * t;
    d = Math.min(d, dx * dx + dy * dy);
    const a = y >= ay,
      b = y < by,
      c = ex * wy > ey * wx;
    if ((a && b && c) || (!a && !b && !c)) s = -s;
  }
  return s * Math.sqrt(d);
};

export const X2 = (f) => [1, -1].forEach(f); // left and right
// a coat: trunk, two sleeves, folds, and flaps of cloth laid on top
export function coat(o) {
  const b = new Body(0.05),
    {
      rows,
      arm,
      folds = 0.02,
      pleats = 13,
      flaps = [],
      waist = 1.15,
      lumps = 0.018,
      thick = [0.125, 0.105, 0.092, 0.1],
      seed = 1,
    } = o;
  b.trunk(rows, {
    bones: [
      [waist - 0.1, HIPS],
      [waist + 0.45, CHEST],
    ],
    pow: o.pow ?? 2.4,
  });
  for (const s of [1, -1]) {
    const [S, E, W] = arm.map((p) => [p[0] * s, p[1], p[2]]),
      M = [mix(S[0], E[0], 0.5) + 0.012 * s, mix(S[1], E[1], 0.5), mix(S[2], E[2], 0.5)],
      L = [mix(E[0], W[0], 0.55), mix(E[1], W[1], 0.55), mix(E[2], W[2], 0.55)],
      a = s > 0 ? 0 : 3;
    b.limb(
      [
        [...S, thick[0]],
        [...M, thick[0] * 0.98],
        [...E, thick[1]],
      ],
      { k: 0.09, bone: ARM + a },
    );
    b.limb(
      [
        [...E, thick[1]],
        [...L, thick[2]],
        [...W, thick[3]],
      ],
      { k: 0.035, bone: FORE + a },
    );
    const u = unit([W[0] - E[0], W[1] - E[1], W[2] - E[2]]);
    b.egg([W[0] + u[0] * 0.035, W[1] + u[1] * 0.035, W[2] + u[2] * 0.035], [0.066, 0.066, 0.066], {
      cut: true,
      k: 0.012,
      bone: FORE + a,
    });
  }
  {
    const w = rows[0][1],
      y = rows[0][0],
      k = w / 0.45;
    X2((s) =>
      b.egg([0.42 * w * s, 0.045 * k, rows[0][2] * 0.3], [0.115 * k, 0.062 * k, 0.19 * k], {
        bone: HIPS,
        k: 0.012,
        tag: 9,
      }),
    );
    b.hem = y;
  }
  const armAt = (x, y, z) => {
    const s = x < 0 ? -1 : 1,
      q = [x * s, y, z];
    let best = [9, 0];
    for (let i = 0; i < 2; i++) {
      const a = arm[i],
        c = arm[i + 1],
        e = [c[0] - a[0], c[1] - a[1], c[2] - a[2]],
        w = [q[0] - a[0], q[1] - a[1], q[2] - a[2]],
        t = clamp(dot(w, e) / dot(e, e)),
        d = Math.hypot(w[0] - e[0] * t, w[1] - e[1] * t, w[2] - e[2] * t);
      if (d < best[0]) best = [d, i + t, Math.atan2(w[2] - e[2] * t, w[0] - e[0] * t)];
    }
    return best;
  };
  const top = rows[rows.length - 1][0],
    hem = rows[0][0];
  const lay = (x, y, z, arm = 0) => {
      let r = 0,
        edge = 1,
        trim = null;
      if ((z > -0.02 || o.round) && arm < 0.5)
        for (const f of flaps) {
          if (y < f.lo || y > f.hi) continue;
          const e = inside(f.poly, f.both ? Math.abs(x) : x, y);
          edge = Math.min(edge, Math.abs(e));
          const v = f.raise * smooth(0.007, -0.005, e) * (f.roll ? 1 + f.roll * smooth(-0.09, -0.0, e) : 1);
          if (v > r) {
            r = v;
            if (e < 0) trim = f.trim || null;
          }
        }
      return [r, edge, trim];
    },
    sleeve = (x, y, z) => {
      const a = armAt(x, y, z);
      return smooth(0.17, 0.12, a[0]) * smooth(-0.02, 0.25, a[1]);
    };
  b.after = (x, y, z, d) => {
    if (d > 0.12 || d < -0.16) return d;
    const [ad, at, an] = armAt(x, y, z),
      onArm = smooth(0.17, 0.12, ad) * smooth(-0.02, 0.25, at),
      th = Math.atan2(x, z),
      low = smooth(waist + 0.15, hem + 0.1, y);
    let f = (fbm(x * 4 + seed, y * 2.6, z * 4) - 0.5) * lumps * 2.4;
    const wob = 2.6 * noise(th * 1.7 + 9, y * 0.9 + seed, 3),
      pl = Math.sin(th * pleats + wob + y * 0.5),
      deep = (pl > 0 ? Math.pow(pl, 0.8) : -Math.pow(-pl, 1.4)) * folds * (0.12 + 0.88 * low);
    f += deep * (1 - onArm);
    // cloth pulled from the armpit across the chest, and heaped round the elbow and wrist
    const pull = Math.abs(x) * 5.2 + (top - y) * 7.5;
    f +=
      Math.sin(pull * 3.1 + noise(x * 5, y * 5, seed) * 3) *
      0.0065 *
      smooth(top - 0.7, top - 0.3, y) *
      smooth(0.06, 0.2, Math.abs(x)) *
      (1 - onArm);
    if (onArm > 0.01) {
      const e = Math.exp(-(((at - 1.02) / 0.3) ** 2)),
        w = smooth(1.55, 1.95, at),
        r = Math.sin(at * 23 + Math.sin(an + seed) * 1.5 + noise(at * 6, an, seed) * 3.2);
      f +=
        onArm * (0.45 + 0.55 * Math.cos(an - 0.6)) * (r > 0 ? r : r * 0.5) * (0.0135 * e + 0.009 * w + 0.003);
    }
    return d - f - lay(x, y, z, onArm)[0];
  };
  b.lay = lay;
  b.sleeve = sleeve;
  return b;
}
export const flap = (poly, raise = 0.017, o = {}) => ({
  poly,
  raise,
  lo: Math.min(...poly.map((p) => p[1])) - 0.03,
  hi: Math.max(...poly.map((p) => p[1])) + 0.03,
  ...o,
});
// how a coat takes colour: worn on the raised parts, deep in the folds, a line of shadow and a line of light at every edge
export const dyeCoat =
  (b, base, o = {}) =>
  (x, y, z, n, ao) => {
    if (y < b.hem - 0.012) return [...shadeOf(ink('#3a241a'), 0.5 + 0.5 * ao), 0.7, 0, 0, CLOTH.hide, 0];
    const [r, e, t] = b.lay(x, y, z, b.sleeve(x, y, z)),
      g = fbm(x * 7, y * 5, z * 7),
      f = fbm(x * 26, y * 26, z * 26);
    let c = shadeOf(base, 0.8 + 0.34 * g + 0.1 * (f - 0.5));
    if (o.warm) c = dye(c, o.warm, smooth(0.45, 0.75, fbm(x * 3 + 9, y * 2, z * 3)) * 0.22);
    const cl = t;
    if (cl) c = shadeOf(cl.c, 0.84 + 0.3 * g);
    const k = smooth(0.0, 0.012, e);
    c = shadeOf(c, r > 0.006 ? 1.06 - 0.06 * k + 0.16 * (1 - k) : 0.52 + 0.48 * k);
    c = shadeOf(c, 0.62 + 0.38 * ao);
    return [...c, 0.16, 0, o.fuzz ?? 0.7, cl?.cloth ?? o.cloth ?? CLOTH.wool, 0];
  };

// one soft hand: palm, a thumb and three fingers, each with two bones. Fingers up, palm to +z, thumb to -x
export const FINGERS = 9;
export function hand(o, step = 1) {
  const { size: s = 1, long = 1, fat = 1, tone, pad, tip = tone } = o,
    b = new Body(0.022 * s),
    J = [[0, 0, 0]],
    F = (x, y, len, r, lean, i) => {
      const a = [x, y, 0.004 * s],
        m = [x + lean * len * 0.5, y + len * 0.5, 0.01 * s],
        e = [x + lean * len, y + len, 0.004 * s];
      J[i] = a;
      J[i + 1] = m;
      b.limb(
        [
          [...a, r * 1.08],
          [...m, r * 1.0],
        ],
        { bone: i, k: 0.024 * s },
      );
      b.limb(
        [
          [...m, r * 1.02],
          [mix(m[0], e[0], 0.6), mix(m[1], e[1], 0.6), 0.004 * s, r * 0.92],
          [...e, r * 1.0],
        ],
        { bone: i + 1, k: 0.006 * s },
      );
    };
  b.egg([0, 0.052 * s, 0], [0.056 * s, 0.062 * s, 0.029 * s * fat]);
  b.egg([-0.028 * s, 0.034 * s, 0.012 * s], [0.026 * s, 0.038 * s, 0.022 * s], { bone: 0 });
  b.limb(
    [
      [0, -0.09 * s, -0.004 * s, 0.036 * s],
      [0, 0.0, 0, 0.038 * s],
    ],
    { bone: 0, k: 0.04 * s },
  );
  F(-0.036 * s, 0.098 * s, 0.098 * s * long, 0.0172 * s * fat, -0.2, 3);
  F(0.001 * s, 0.108 * s, 0.112 * s * long, 0.0182 * s * fat, 0.0, 5);
  F(0.037 * s, 0.096 * s, 0.094 * s * long, 0.0168 * s * fat, 0.22, 7);
  {
    const a = [-0.044 * s, 0.032 * s, 0.01 * s],
      m = [-0.074 * s, 0.064 * s, 0.018 * s],
      e = [-0.092 * s, 0.1 * s, 0.016 * s];
    J[1] = a;
    J[2] = m;
    b.limb(
      [
        [...a, 0.021 * s * fat],
        [...m, 0.0185 * s * fat],
      ],
      { bone: 1, k: 0.026 * s },
    );
    b.limb(
      [
        [...m, 0.0185 * s * fat],
        [...e, 0.0178 * s * fat],
      ],
      { bone: 2, k: 0.006 * s },
    );
  }
  const paint = (x, y, z, n, ao) => {
    const g = fbm((x * 30) / s, (y * 30) / s, (z * 30) / s),
      palm = smooth(0.1, 0.7, n[2]),
      far = smooth(0.12 * s, 0.2 * s, y);
    let c = dye(tone, tip, far * 0.7);
    c = dye(c, pad, palm * 0.75);
    const crease =
      [0.15, 0.164, 0.178].reduce((m, v) => Math.max(m, Math.exp(-(((y - v * s) / (0.0026 * s)) ** 2))), 0) *
      0.25;
    c = shadeOf(c, (0.8 + 0.3 * g) * (1 - crease) * (0.55 + 0.45 * ao));
    return [...c, 0.3, smooth(0.6, 1, far) * 0.5, 0.25, CLOTH.skin, 0];
  };
  const m = skin(
    b,
    [-0.16 * s, -0.13 * s, -0.06 * s, 0.13 * s, 0.27 * s * Math.max(1, long * 0.98), 0.06 * s],
    0.0052 * s * step,
    paint,
    {
      soft: 0.004 * s,
      reach: [
        [0.006 * s, 0.8],
        [0.018 * s, 0.9],
      ],
    },
  );
  m.joints = J;
  m.size = s;
  return m;
}

// fur: hairs planted on a skin. grow(x, y, z, n) says how long, which way, what colour
export function fur(m, count, seed, grow) {
  const F = new Float32Array(m.v),
    I = new Int8Array(m.v),
    C = new Uint8Array(m.v),
    r = rng(seed),
    out = new ArrayBuffer(count * 48),
    A = new Float32Array(out),
    B = new Uint8Array(out),
    S = new Int8Array(out);
  let n = 0,
    tries = 0;
  const T = m.i,
    tn = T.length / 3;
  while (n < count && tries++ < count * 6) {
    const t = Math.floor(r() * tn) * 3,
      a = T[t],
      b = T[t + 1],
      c = T[t + 2];
    let u = r(),
      v = r();
    if (u + v > 1) {
      u = 1 - u;
      v = 1 - v;
    }
    const w = 1 - u - v,
      P = [0, 1, 2].map((k) => F[a * 8 + k] * w + F[b * 8 + k] * u + F[c * 8 + k] * v),
      N = unit(
        [0, 1, 2].map((k) => I[a * 32 + 12 + k] * w + I[b * 32 + 12 + k] * u + I[c * 32 + 12 + k] * v),
      ),
      g = grow(P[0], P[1], P[2], N, r, I[a * 32 + 15] / 127);
    if (!g || r() > (g.p ?? 1)) continue;
    const o = n * 12,
      q = n * 48;
    A[o] = P[0];
    A[o + 1] = P[1];
    A[o + 2] = P[2];
    A[o + 3] = g.len;
    const d = g.dir;
    for (let k = 0; k < 3; k++) {
      S[q + 16 + k] = clamp(d[k], -1, 1) * 127;
      S[q + 20 + k] = N[k] * 127;
      B[q + 24 + k] = clamp(g.c[k]) * 255;
    }
    S[q + 19] = clamp(g.sag ?? 0) * 127;
    S[q + 23] = I[a * 32 + 15];
    B[q + 27] = r() * 255;
    for (let k = 0; k < 4; k++) {
      B[q + 28 + k] = C[a * 32 + 20 + k];
      B[q + 32 + k] = C[a * 32 + 24 + k];
    }
    A[o + 9] = g.wide;
    n++;
  }
  return { b: new Uint8Array(out, 0, n * 48), n };
}
export const eye = (at, r, o = {}) => ({
  at,
  r,
  iris: ink(o.iris || '#6b4a24'),
  white: ink(o.white || '#e8dcc6'),
  lid: ink(o.lid || '#8a8f7a'),
  open: o.open ?? 0.62,
  low: o.low ?? 0.5,
  tilt: o.tilt || 0,
  out: o.out || 0,
  pupil: o.pupil ?? 0.42,
  big: o.big ?? 0.72,
});
export const socket = (b, e, o = {}) => {
  const [x, y, z] = e.at,
    r = e.r,
    d = unit([x * (o.side ?? 0.6), 0, z]);
  b.egg([x - d[0] * r * 0.15, y, z - d[2] * r * 0.15], [r * 1.42, r * (o.tall ?? 1.36), r * 1.25], {
    k: r * 1.1,
    bone: HEAD,
    tag: 5,
  });
  b.egg([x + d[0] * r * 0.52, y - r * 0.02, z + d[2] * r * 0.52], [r * 1.12, r * 1.02, r * 1.05], {
    cut: true,
    k: r * 0.3,
    bone: HEAD,
  });
};

export const wash =
  (tone, dark, warm, o = {}) =>
  (x, y, z, n, ao) => {
    const g = fbm(x * 8 + 2, y * 8, z * 8),
      f = fbm(x * 24, y * 24, z * 24);
    let c = dye(
      tone,
      dark,
      clamp(0.62 * smooth(0.42, 0.74, g) + 0.3 * smooth(0.03, -0.16, z) + 0.22 * smooth(0.2, -0.7, n[1])),
    );
    c = dye(c, warm, 0.3 * smooth(0.45, 0.7, f));
    if (o.more) c = o.more(c, x, y, z, n, g);
    const D = o.on?.drawn;
    if (D) {
      let q = 1;
      for (const p of D) q = Math.min(q, Math.hypot(x - p[0], y - p[1], (z - p[2]) * 0.25));
      c = dye(c, shadeOf(dark, 0.35), 0.85 * smooth(0.013, 0.005, q));
    }
    return [
      ...shadeOf(c, (0.86 + 0.24 * f) * (0.36 + 0.64 * ao)),
      o.gloss ?? 0.26,
      o.thin ? o.thin(x, y, z) : 0,
      o.fuzz ?? 0.4,
      CLOTH.skin,
      0,
    ];
  };
export const line = (b, pts, r = 0.009, o = {}) =>
  ((b.drawn = curve(pts, 5)), b).limb(
    pts.map((p) => [...p, r]),
    { fine: 4, cut: true, k: 0.01, bone: HEAD, ...o },
  );
export const joints = (arm, o) => ({
  [HIPS]: [0, 0.9, 0],
  [CHEST]: [0, 1.25, 0],
  [ARM]: arm[0],
  [FORE]: arm[1],
  [HAND]: arm[2],
  ...o,
});
