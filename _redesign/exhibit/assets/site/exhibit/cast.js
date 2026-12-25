// The visitors. Each one is modelled standing straight, facing +z, feet on y = 0, in metres.
import { Body, skin, clamp, mix, smooth, noise, fbm, rng, unit, dot, TAU, curve } from './clay.js';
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
const CLOTH = { skin: 0, wool: 1, bone: 2, nap: 3, knit: 4, hide: 5, cord: 6, brass: 7 };
const ink = (h) =>
  [1, 3, 5].map((i) => {
    const v = parseInt(h.slice(i, i + 2), 16) / 255;
    return v;
  }); // kept as the eye sees them; the shader squares them
const dye = (a, b, k) => [mix(a[0], b[0], k), mix(a[1], b[1], k), mix(a[2], b[2], k)],
  shadeOf = (c, k) => [c[0] * k, c[1] * k, c[2] * k];
const inside = (poly, x, y) => {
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

const X2 = (f) => [1, -1].forEach(f); // left and right
// a coat: trunk, two sleeves, folds, and flaps of cloth laid on top
function coat(o) {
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
      over = 0.05,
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
const flap = (poly, raise = 0.017, o = {}) => ({
  poly,
  raise,
  lo: Math.min(...poly.map((p) => p[1])) - 0.03,
  hi: Math.max(...poly.map((p) => p[1])) + 0.03,
  ...o,
});
// how a coat takes colour: worn on the raised parts, deep in the folds, a line of shadow and a line of light at every edge
const dyeCoat =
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
export function hand(o) {
  const { size: s = 1, long = 1, fat = 1, tone, pad, tip = tone, hairy = 0 } = o,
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
    0.0052 * s,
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
const eye = (at, r, o = {}) => ({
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
const socket = (b, e, o = {}) => {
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

const wash =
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
const line = (b, pts, r = 0.009, o = {}) =>
  ((b.drawn = curve(pts, 5)), b).limb(
    pts.map((p) => [...p, r]),
    { fine: 4, cut: true, k: 0.01, bone: HEAD, ...o },
  );
const joints = (arm, o) => ({
  [HIPS]: [0, 0.9, 0],
  [CHEST]: [0, 1.25, 0],
  [ARM]: arm[0],
  [FORE]: arm[1],
  [HAND]: arm[2],
  ...o,
});

export const CAST = {
  // very tall, a long gourd of a face, bottle-green overcoat, mustard scarf
  loden() {
    const tone = ink('#8f9c93'),
      dark = ink('#4d5a57'),
      blush = ink('#b07f70'),
      pale = ink('#b9bfae'),
      green = ink('#33594a'),
      nap = ink('#1f3a33');
    const arm = [
        [0.3, 1.8, -0.01],
        [0.415, 1.38, 0.02],
        [0.4, 0.99, 0.17],
      ],
      body = coat({
        seed: 3,
        waist: 1.12,
        folds: 0.028,
        pleats: 12,
        arm,
        rows: [
          [0.1, 0.47, 0.4, 0],
          [0.6, 0.425, 0.36, 0.01],
          [1.05, 0.365, 0.31, 0.015],
          [1.45, 0.335, 0.275, 0.01],
          [1.7, 0.315, 0.24, 0],
          [1.87, 0.24, 0.2, 0.01],
          [1.98, 0.155, 0.15, 0.03],
        ],
        flaps: [
          flap(
            [
              [-0.03, 0.1],
              [0.6, 0.1],
              [0.6, 1.36],
              [0.028, 1.36],
              [-0.045, 1.1],
            ],
            0.013,
          ),
          flap(
            [
              [0.05, 1.99],
              [0.17, 1.92],
              [0.245, 1.7],
              [0.165, 1.63],
              [0.185, 1.58],
              [0.03, 1.3],
              [0.005, 1.36],
            ],
            0.022,
            { both: true, roll: 0.5, trim: { c: nap, cloth: CLOTH.nap } },
          ),
          flap(
            [
              [0.13, 1.0],
              [0.3, 1.02],
              [0.3, 0.93],
              [0.13, 0.91],
            ],
            0.016,
            { both: true },
          ),
          flap(
            [
              [0.1, 1.6],
              [0.2, 1.62],
              [0.2, 1.585],
              [0.1, 1.565],
            ],
            0.012,
          ),
        ],
      });
    const head = new Body(0.05);
    head.limb(
      [
        [0, 1.84, 0, 0.1],
        [0, 2.02, 0.02, 0.095],
        [0, 2.18, 0.03, 0.1],
      ],
      { bone: NECK, k: 0.06 },
    );
    head.limb(
      [
        [0, 2.6, -0.02, 0.1],
        [0, 2.5, 0.03, 0.15],
        [0, 2.37, 0.085, 0.17],
        [0, 2.2, 0.165, 0.14],
        [0, 2.05, 0.225, 0.108],
        [0, 1.945, 0.262, 0.09],
      ],
      { fine: 3, bones: [HEAD, HEAD, HEAD, HEAD, NOSE], k: 0.06, tag: 1 },
    );
    head.egg([0, 1.925, 0.272], [0.132, 0.066, 0.088], { bone: NOSE, k: 0.05, tag: 2 });
    const E = [1, -1].map((s) =>
      eye([0.09 * s, 2.405, 0.222], 0.047, {
        iris: '#9a6a2c',
        lid: '#77847c',
        open: 0.6,
        low: 0.42,
        out: 0.3 * s,
        tilt: -0.16 * s,
        pupil: 0.46,
      }),
    );
    for (const e of E) {
      socket(head, e, { side: 0.5 });
      head.limb(
        [
          [e.at[0] * 0.42, 2.482, 0.235, 0.016],
          [e.at[0] * 1.0, 2.475, 0.222, 0.025],
          [e.at[0] * 1.62, 2.425, 0.155, 0.016],
        ],
        { bone: HEAD, k: 0.035 },
      );
    }
    X2((s) => {
      head.egg([0.03 * s, 1.968, 0.35], [0.01, 0.015, 0.022], {
        cut: true,
        k: 0.012,
        bone: NOSE,
        turn: [0, 0.3 * s, 0.5 * s],
      });
      for (const [y, a, l] of [
        [2.53, 0.85, 0.2],
        [2.43, 0.12, 0.235],
        [2.33, -0.62, 0.205],
      ]) {
        const c = Math.cos(a),
          e = Math.sin(a),
          x = 0.125;
        head.limb(
          [
            [x * s, y, -0.02, 0.02],
            [(x + c * l * 0.35) * s, y + e * l * 0.35 + 0.012, -0.035, 0.04],
            [(x + c * l * 0.72) * s, y + e * l * 0.72 + 0.006, -0.03, 0.036],
            [(x + c * l) * s, y + e * l - 0.022, -0.005, 0.011],
          ],
          { fine: 3, flat: 0.34, across: [0, 0.15, 1], bone: s > 0 ? EAR : EAR2, k: 0.02, tag: 3 },
        );
      }
    });
    line(
      head,
      [
        [0.122, 1.925, 0.29],
        [0.085, 1.892, 0.335],
        [0, 1.878, 0.362],
        [-0.085, 1.892, 0.335],
        [-0.122, 1.925, 0.29],
      ],
      0.008,
      { bone: NOSE },
    );
    head.egg([0, 1.848, 0.27], [0.094, 0.04, 0.074], { bone: NOSE, k: 0.025, tag: 4 });
    const paint = wash(tone, dark, blush, {
      on: head,
      fuzz: 0.5,
      thin: (x) => smooth(0.17, 0.22, Math.abs(x)),
      more(c, x, y, z, n, g) {
        const dap = smooth(0.58, 0.64, noise(x * 19 + 3, y * 16, z * 19)) * smooth(2.15, 2.45, y),
          muz = smooth(2.06, 1.9, y);
        c = dye(c, dark, 0.55 * dap);
        c = dye(c, blush, 0.7 * muz * smooth(0.25, 0.6, g + 0.15));
        c = dye(c, pale, 0.55 * smooth(0.06, 0, Math.abs(x)) * smooth(2.56, 2.3, y) * (1 - muz));
        if (y > 2.2 && n[2] > -0.2) c = dye(c, blush, 0.75 * smooth(0.175, 0.22, Math.abs(x)));
        return c;
      },
    });
    const scarf = new Body(0.02),
      wrap = [];
    for (let i = 0; i <= 26; i++) {
      const a = (i / 26) * TAU + 0.4;
      wrap.push([
        Math.sin(a) * 0.155,
        1.945 + 0.022 * Math.cos(a + 0.6) + 0.008 * Math.sin(a * 5),
        0.035 + Math.cos(a) * 0.15,
        0.058 + 0.008 * Math.sin(a * 3),
      ]);
    }
    scarf.limb(wrap, { bone: CHEST, flat: 1.25, across: [0, 1, 0], k: 0.02 });
    scarf.limb(
      [
        [-0.03, 1.95, 0.2, 0.05],
        [-0.055, 1.8, 0.275, 0.066],
        [-0.08, 1.6, 0.315, 0.072],
        [-0.09, 1.4, 0.325, 0.074],
        [-0.095, 1.24, 0.33, 0.076],
      ],
      { fine: 3, flat: 0.3, across: [0, 0, 1], bone: CHEST, k: 0.02 },
    );
    scarf.limb(
      [
        [0.03, 1.945, 0.2, 0.048],
        [0.06, 1.84, 0.27, 0.06],
        [0.08, 1.68, 0.295, 0.066],
        [0.09, 1.54, 0.3, 0.066],
      ],
      { fine: 3, flat: 0.3, across: [0, 0, 1], bone: CHEST, k: 0.02 },
    );
    scarf.after = (x, y, z, d) =>
      d -
      0.01 * (fbm(x * 14, y * 14, z * 14) - 0.5) -
      0.007 * Math.sin(x * 70 + noise(x * 9, y * 5, z * 9) * 6) * smooth(1.93, 1.8, y);
    const mus = ink('#b47c22');
    return {
      tone,
      joints: joints(arm, {
        [NECK]: [0, 1.9, 0],
        [HEAD]: [0, 2.24, 0.04],
        [NOSE]: [0, 2.05, 0.2],
        [EAR]: [0.12, 2.43, -0.02],
        [EAR2]: [-0.12, 2.43, -0.02],
      }),
      eyes: E,
      hands: { size: 1.18, long: 1.22, fat: 0.92, tone, pad: blush, tip: dark },
      parts: [
        {
          body,
          box: [-0.62, -0.03, -0.46, 0.62, 2.05, 0.48],
          cell: 0.0135,
          soft: 0.035,
          paint: dyeCoat(body, green, { warm: ink('#5b6f3c') }),
        },
        {
          body: head,
          box: [-0.4, 1.77, -0.2, 0.4, 2.86, 0.42],
          cell: 0.0078,
          soft: 0.02,
          paint,
          reach: [
            [0.012, 0.8],
            [0.04, 0.9],
            [0.12, 0.7],
          ],
        },
        {
          body: scarf,
          box: [-0.26, 1.14, -0.2, 0.26, 2.05, 0.43],
          cell: 0.0085,
          soft: 0.03,
          paint: (x, y, z, n, ao) => {
            const st = y < 1.42 ? smooth(0.3, 0.5, Math.abs(((y * 14) % 1) - 0.5)) : 0;
            return [
              ...shadeOf(
                dye(mus, ink('#5d3a22'), st * 0.8),
                (0.75 + 0.4 * fbm(x * 20, y * 20, z * 20)) * (0.45 + 0.55 * ao),
              ),
              0.12,
              0,
              0.9,
              CLOTH.knit,
              0,
            ];
          },
        },
      ],
      fur: [
        {
          on: 1,
          count: 15000,
          grow: (x, y, z, n, r) => {
            const ear = Math.abs(x) > 0.18 && y > 2.2,
              g = noise(x * 17 + 3, y * 15, z * 17),
              top = smooth(2.5, 2.6, y);
            return {
              len: (ear ? 0.013 : 0.01 + 0.05 * top * smooth(0.11, 0.03, Math.abs(x))) * (0.6 + 0.8 * r()),
              dir: [n[0] * 0.5 + x * (1 + 3 * top), -1 + 1.3 * top, 0.15 + 0.8 * top],
              c: dye(dye(tone, dark, smooth(0.45, 0.7, g) + top * 0.4), pale, r() * 0.22),
              wide: 0.0017,
              sag: 0.15,
            };
          },
        },
      ],
      buttons: {
        at: [
          [-0.012, 1.2],
          [-0.012, 1.0],
          [-0.012, 0.8],
        ],
        size: 0.024,
        ink: ink('#4a3524'),
      },
    };
  },
  // a great heap of hair in a plum coat. Somewhere in there, two small eyes
  moss() {
    const tone = ink('#86703f'),
      dark = ink('#43341d'),
      light = ink('#b79e63'),
      nose = ink('#a2604e'),
      plum = ink('#5a2f45'),
      nap = ink('#33192b');
    const arm = [
        [0.455, 1.62, -0.01],
        [0.6, 1.18, 0.05],
        [0.55, 0.8, 0.24],
      ],
      body = coat({
        seed: 8,
        waist: 1.0,
        folds: 0.034,
        pleats: 13,
        lumps: 0.026,
        pow: 2.2,
        thick: [0.165, 0.145, 0.125, 0.135],
        arm,
        rows: [
          [0.09, 0.66, 0.54, 0],
          [0.55, 0.67, 0.55, 0.02],
          [1.0, 0.62, 0.52, 0.04],
          [1.4, 0.535, 0.44, 0.02],
          [1.65, 0.43, 0.34, 0],
          [1.82, 0.3, 0.26, 0.01],
          [1.92, 0.2, 0.2, 0.02],
        ],
        flaps: [
          flap(
            [
              [-0.06, 0.08],
              [0.9, 0.08],
              [0.9, 1.22],
              [0.03, 1.22],
              [-0.06, 0.95],
            ],
            0.018,
          ),
          flap(
            [
              [0.03, 1.95],
              [0.27, 1.9],
              [0.385, 1.62],
              [0.34, 1.42],
              [0.19, 1.18],
              [0.045, 1.05],
              [-0.01, 1.1],
            ],
            0.034,
            { both: true, roll: 0.4, trim: { c: nap, cloth: CLOTH.nap } },
          ),
          flap(
            [
              [0.24, 0.86],
              [0.47, 0.9],
              [0.47, 0.74],
              [0.24, 0.7],
            ],
            0.022,
            { both: true },
          ),
        ],
      });
    const head = new Body(0.06);
    head.egg([0, 1.98, 0.02], [0.335, 0.3, 0.285], { bone: HEAD });
    head.egg([0, 2.2, -0.01], [0.235, 0.215, 0.215], { bone: HEAD, k: 0.12 });
    head.egg([0, 1.8, 0.1], [0.31, 0.2, 0.25], { bone: HEAD, k: 0.1 });
    head.egg([0, 1.955, 0.335], [0.088, 0.072, 0.08], { bone: NOSE, k: 0.03, tag: 2 });
    head.egg([0.03, 1.925, 0.395], [0.014, 0.01, 0.016], { cut: true, k: 0.012, bone: NOSE });
    head.egg([-0.03, 1.925, 0.395], [0.014, 0.01, 0.016], { cut: true, k: 0.012, bone: NOSE });
    const E = [1, -1].map((s) =>
      eye([0.1 * s, 2.058, 0.268], 0.05, {
        iris: '#4a6b52',
        lid: '#8a6f45',
        open: 0.72,
        low: 0.5,
        out: 0.22 * s,
        tilt: 0.06 * s,
        pupil: 0.5,
      }),
    );
    for (const e of E) socket(head, e, { side: 0.4 });
    X2((s) =>
      head.limb(
        [
          [0.11 * s, 2.33, -0.02, 0.04],
          [0.165 * s, 2.45, -0.03, 0.034],
          [0.235 * s, 2.5, -0.02, 0.03],
        ],
        { fine: 3, bone: HEAD, k: 0.04, tag: 6 },
      ),
    );
    X2((s) =>
      head.limb(
        [
          [0.165 * s, 2.44, -0.03, 0.028],
          [0.15 * s, 2.52, -0.01, 0.027],
        ],
        { bone: HEAD, k: 0.02, tag: 6 },
      ),
    );
    const isNose = (x, y, z) => Math.hypot(x / 0.095, (y - 1.955) / 0.08, (z - 0.345) / 0.085) < 1.12,
      isKnob = (x, y) => y > 2.4 && Math.abs(x) > 0.09;
    const paint = wash(tone, dark, light, {
      fuzz: 0.7,
      more: (c, x, y, z) =>
        isNose(x, y, z)
          ? dye(nose, ink('#6b3a33'), 0.5 * noise(x * 60, y * 60, z * 60))
          : isKnob(x, y)
            ? dye(ink('#8a6a48'), ink('#c4a67c'), smooth(2.44, 2.53, y))
            : c,
    });
    const eyesAt = E.map((e) => e.at),
      grow = (x, y, z, n, r) => {
        if (isNose(x, y, z)) return null;
        if (isKnob(x, y)) return { len: 0.012, dir: [x, 0.6, 0], c: ink('#bfa37a'), wide: 0.0016 };
        const lock = noise(x * 13, y * 6, z * 13),
          near = Math.min(...eyesAt.map((e) => Math.hypot(x - e[0], (y - e[1]) * 1.05, z - e[2]))),
          brow = smooth(0.055, 0.11, near),
          a = Math.atan2(x, z),
          up = smooth(2.12, 2.34, y);
        const side = x < 0 ? -1 : 1,
          part = Math.sign(x + 0.012 * Math.sin(y * 30));
        if (near < 0.07) return null;
        const fringe = y > 2.05 && z > 0.05 && Math.abs(x) < 0.24 ? Math.max(0.022, near - 0.045) : 1;
        return {
          len:
            Math.min(fringe, 0.03 + 0.17 * brow * (0.5 + 0.9 * lock)) *
            (0.7 + 0.5 * r()) *
            (1 - 0.45 * smooth(0.16, 0.05, Math.abs(x)) * smooth(2.0, 2.08, y)),
          dir: [
            part * (0.25 + 0.7 * up) + n[0] * 0.5 + (lock - 0.5) * 1.2,
            -0.95 + 0.35 * up,
            n[2] * 0.3 + 0.1,
          ],
          c: dye(
            dye(dark, tone, 0.25 + lock * 1.1),
            light,
            clamp(up * 0.3 + r() * 0.55 + (lock - 0.5) * 0.7),
          ),
          wide: 0.0046,
          sag: 0.75,
        };
      };
    return {
      tone,
      joints: joints(arm, {
        [HIPS]: [0, 0.8, 0],
        [CHEST]: [0, 1.1, 0],
        [NECK]: [0, 1.72, 0],
        [HEAD]: [0, 1.8, 0.02],
        [NOSE]: [0, 1.955, 0.28],
        [EAR]: [0, 2, 0],
        [EAR2]: [0, 2, 0],
      }),
      eyes: E,
      hands: {
        size: 1.5,
        long: 0.86,
        fat: 1.25,
        tone: ink('#a08552'),
        pad: ink('#cf9379'),
        tip: ink('#a8705a'),
      },
      parts: [
        {
          body,
          box: [-0.86, -0.03, -0.62, 0.86, 2.0, 0.68],
          cell: 0.0165,
          soft: 0.045,
          paint: dyeCoat(body, plum, { warm: ink('#7a4038'), fuzz: 0.8 }),
        },
        { body: head, box: [-0.4, 1.56, -0.32, 0.4, 2.6, 0.46], cell: 0.0092, soft: 0.02, paint },
      ],
      fur: [
        { on: 1, count: 17000, grow },
        {
          on: 'hand',
          count: 2600,
          grow: (x, y, z, n, r) =>
            n[2] > 0.1 || y > 0.22
              ? null
              : {
                  len: 0.035 * (0.5 + r()),
                  dir: [n[0] * 0.4, 1, n[2] * 0.5],
                  c: dye(tone, light, r()),
                  wide: 0.0024,
                  sag: 0.1,
                },
        },
      ],
      buttons: {
        at: [
          [-0.02, 1.02],
          [-0.02, 0.78],
          [-0.02, 0.54],
        ],
        size: 0.04,
        ink: ink('#8a6a42'),
      },
    };
  },
  // a long neck, a soft wide bill, camel herringbone, heavy lids
  vane() {
    const tone = ink('#b57c74'),
      dark = ink('#7a4a50'),
      pale = ink('#dcb29a'),
      bill = ink('#d8a05e'),
      camel = ink('#a57a48'),
      fox = ink('#3b2a26');
    const arm = [
        [0.245, 1.62, -0.01],
        [0.35, 1.22, 0.03],
        [0.34, 0.86, 0.18],
      ],
      body = coat({
        seed: 5,
        waist: 1.05,
        folds: 0.024,
        pleats: 11,
        thick: [0.108, 0.092, 0.08, 0.092],
        arm,
        rows: [
          [0.09, 0.43, 0.38, 0],
          [0.55, 0.385, 0.33, 0.01],
          [1.0, 0.3, 0.255, 0.01],
          [1.35, 0.275, 0.225, 0.01],
          [1.56, 0.245, 0.19, 0],
          [1.66, 0.15, 0.13, 0.0],
          [1.7, 0.09, 0.09, 0.01],
        ],
        flaps: [
          flap(
            [
              [-0.03, 0.1],
              [0.55, 0.1],
              [0.55, 1.36],
              [0.03, 1.36],
              [-0.05, 1.15],
            ],
            0.012,
          ),
          flap(
            [
              [0.02, 1.62],
              [0.16, 1.58],
              [0.205, 1.38],
              [0.02, 1.14],
              [-0.01, 1.18],
            ],
            0.02,
            { both: true, roll: 0.4 },
          ),
        ],
      });
    const head = new Body(0.04),
      up = 2.6;
    head.limb(
      [
        [0, 1.66, -0.01, 0.078],
        [0, 1.9, -0.035, 0.06],
        [0, 2.15, -0.03, 0.054],
        [0, 2.4, -0.005, 0.056],
        [0, up - 0.06, 0.03, 0.075],
      ],
      { fine: 3, bones: [NECK, NECK, NECK, HAT, HEAD], k: 0.05 },
    );
    head.egg([0, up, 0.045], [0.128, 0.112, 0.13], { bone: HEAD, k: 0.06 });
    head.limb(
      [
        [0, up - 0.055, 0.11, 0.08],
        [0, up - 0.085, 0.185, 0.08],
        [0, up - 0.09, 0.255, 0.092],
        [0, up - 0.078, 0.3, 0.074],
      ],
      { fine: 3, flat: 0.36, across: [0, 1, 0], bone: HEAD, k: 0.045, tag: 2 },
    );
    head.limb(
      [
        [0, up - 0.105, 0.12, 0.066],
        [0, up - 0.13, 0.195, 0.066],
        [0, up - 0.13, 0.258, 0.064],
      ],
      { fine: 3, flat: 0.3, across: [0, 1, 0], bone: NOSE, k: 0.02, tag: 4 },
    );
    const E = [1, -1].map((s) =>
      eye([0.084 * s, up + 0.08, 0.08], 0.068, {
        iris: '#3f7a74',
        lid: '#9c5f66',
        open: 0.52,
        low: 0.34,
        out: 0.34 * s,
        tilt: -0.1 * s,
        pupil: 0.4,
        big: 0.66,
      }),
    );
    for (const e of E) socket(head, e, { side: 0.6, tall: 1.2 });
    line(
      head,
      [
        [0.118, up - 0.066, 0.19],
        [0.106, up - 0.104, 0.255],
        [0.06, up - 0.11, 0.325],
        [0, up - 0.114, 0.345],
        [-0.06, up - 0.11, 0.325],
        [-0.106, up - 0.104, 0.255],
        [-0.118, up - 0.066, 0.19],
      ],
      0.007,
    );
    X2((s) => {
      head.egg([0.022 * s, up - 0.058, 0.3], [0.007, 0.008, 0.014], { cut: true, k: 0.008, bone: HEAD });
      head.limb(
        [
          [0.075 * s, up + 0.1, -0.02, 0.022],
          [0.17 * s, up + 0.16, -0.06, 0.026],
          [0.255 * s, up + 0.06, -0.07, 0.034],
          [0.275 * s, up - 0.12, -0.05, 0.042],
          [0.255 * s, up - 0.3, -0.03, 0.034],
          [0.235 * s, up - 0.4, -0.02, 0.012],
        ],
        { fine: 4, flat: 0.5, across: [0, 0, 1], bone: s > 0 ? EAR : EAR2, k: 0.02, tag: 3 },
      );
    });
    const isBill = (x, y, z) => smooth(0.135, 0.175, z) * smooth(up + 0.01, up - 0.02, y);
    const paint = wash(tone, dark, pale, {
      on: head,
      gloss: 0.36,
      fuzz: 0.3,
      thin: (x, y) => smooth(0.12, 0.2, Math.abs(x)),
      more(c, x, y, z, n, g) {
        const sp = smooth(0.62, 0.7, noise(x * 34, y * 26, z * 34));
        c = dye(c, dark, 0.75 * sp * (1 - isBill(x, y, z)));
        c = dye(c, dye(bill, ink('#7d4a33'), smooth(0.3, 0.39, z) * 0.7), isBill(x, y, z));
        c = dye(c, pale, 0.6 * smooth(0.02, 0.08, z) * smooth(2.5, 2.2, y) * smooth(1.8, 2.0, y));
        return c;
      },
    });
    const ruff = new Body(0.03),
      ring = [];
    for (let i = 0; i <= 24; i++) {
      const a = (i / 24) * TAU;
      ring.push([
        Math.sin(a) * (0.15 + 0.012 * Math.sin(a * 4)),
        1.72 - 0.06 * Math.cos(a),
        0.005 + Math.cos(a) * 0.135,
        0.072 + 0.01 * Math.sin(a * 5 + 1),
      ]);
    }
    ruff.limb(ring, { bone: CHEST, k: 0.03 });
    ruff.limb(
      [
        [0.07, 1.67, 0.13, 0.07],
        [0.1, 1.52, 0.2, 0.066],
        [0.085, 1.36, 0.235, 0.05],
      ],
      { fine: 3, bone: CHEST, k: 0.04 },
    );
    ruff.limb(
      [
        [-0.07, 1.67, 0.13, 0.07],
        [-0.1, 1.52, 0.2, 0.066],
        [-0.085, 1.36, 0.235, 0.05],
      ],
      { fine: 3, bone: CHEST, k: 0.04 },
    );
    return {
      tone,
      joints: joints(arm, {
        [CHEST]: [0, 1.2, 0],
        [NECK]: [0, 1.74, -0.01],
        [HAT]: [0, 2.15, -0.03],
        [HEAD]: [0, 2.5, 0.01],
        [NOSE]: [0, up - 0.07, 0.12],
        [EAR]: [0.08, up + 0.1, -0.02],
        [EAR2]: [-0.08, up + 0.1, -0.02],
      }),
      eyes: E,
      hands: { size: 1.05, long: 1.35, fat: 0.78, tone, pad: pale, tip: ink('#96626a') },
      parts: [
        {
          body,
          box: [-0.54, -0.03, -0.44, 0.54, 1.86, 0.46],
          cell: 0.0125,
          soft: 0.03,
          paint: dyeCoat(body, camel, { warm: ink('#8a4f35'), cloth: CLOTH.bone, fuzz: 0.7 }),
        },
        {
          body: head,
          box: [-0.35, 1.6, -0.16, 0.35, 2.82, 0.42],
          cell: 0.0072,
          soft: 0.016,
          paint,
          reach: [
            [0.01, 0.8],
            [0.035, 0.9],
            [0.1, 0.7],
          ],
        },
        {
          body: ruff,
          box: [-0.27, 1.28, -0.24, 0.27, 1.88, 0.32],
          cell: 0.011,
          soft: 0.03,
          paint: (x, y, z, n, ao) => [...shadeOf(fox, 0.6 + 0.6 * ao), 0.1, 0, 0.9, CLOTH.nap, 0],
        },
      ],
      fur: [
        {
          on: 2,
          count: 9000,
          grow: (x, y, z, n, r) => {
            const l = noise(x * 20, y * 20, z * 20);
            return {
              len: 0.055 * (0.6 + 0.7 * r()),
              dir: [n[0] * 0.7 + (l - 0.5), -0.7 + n[1] * 0.3, n[2] * 0.7],
              c: dye(dye(fox, ink('#6d4a38'), l), ink('#a88a72'), r() * r() * 0.9),
              wide: 0.0026,
              sag: 0.25,
            };
          },
        },
        {
          on: 1,
          count: 6000,
          grow: (x, y, z, n, r) =>
            isBill(x, y, z) > 0.3
              ? null
              : {
                  len: 0.008 * (0.5 + r()),
                  dir: [n[0] * 0.3, -1, 0.1],
                  c: dye(tone, pale, r() * 0.7),
                  wide: 0.0013,
                  sag: 0,
                },
        },
      ],
      buttons: {
        at: [
          [-0.015, 1.1],
          [-0.015, 0.92],
          [-0.015, 0.74],
        ],
        size: 0.021,
        ink: ink('#2c1d18'),
      },
    };
  },
  // wide as a loaf, eyes at the corners, a moustache, and a museum's navy with brass
  sexton() {
    const tone = ink('#6f8292'),
      dark = ink('#3f4c5b'),
      warm = ink('#a07d78'),
      hair = ink('#d8cdb4'),
      navy = ink('#27324f'),
      gold = ink('#b8862f');
    const arm = [
        [0.335, 1.66, -0.01],
        [0.445, 1.25, 0.03],
        [0.43, 0.87, 0.18],
      ],
      body = coat({
        seed: 12,
        waist: 1.05,
        folds: 0.02,
        pleats: 10,
        thick: [0.125, 0.108, 0.095, 0.108],
        arm,
        rows: [
          [0.12, 0.43, 0.37, 0],
          [0.6, 0.4, 0.345, 0.02],
          [1.05, 0.385, 0.34, 0.04],
          [1.4, 0.365, 0.29, 0.03],
          [1.62, 0.335, 0.235, 0.01],
          [1.75, 0.22, 0.19, 0.01],
          [1.86, 0.145, 0.145, 0.02],
        ],
        flaps: [
          flap(
            [
              [-0.115, 0.1],
              [0.6, 0.1],
              [0.6, 1.72],
              [-0.115, 1.72],
            ],
            0.013,
          ),
          flap(
            [
              [-0.17, 1.775],
              [0.17, 1.775],
              [0.17, 1.9],
              [-0.17, 1.9],
            ],
            0.012,
          ),
          flap(
            [
              [-0.17, 1.775],
              [0.17, 1.775],
              [0.17, 1.79],
              [-0.17, 1.79],
            ],
            0.018,
            { trim: { c: gold, cloth: CLOTH.cord } },
          ),
          flap(
            [
              [0.17, 0.92],
              [0.33, 0.94],
              [0.33, 0.85],
              [0.17, 0.83],
            ],
            0.015,
            { both: true },
          ),
        ],
      });
    X2((s) =>
      body.egg([0.345 * s, 1.795, 0], [0.105, 0.026, 0.085], {
        bone: CHEST,
        k: 0.01,
        turn: [0, 0, -0.36 * s],
      }),
    );
    const head = new Body(0.05);
    head.limb(
      [
        [0, 1.78, 0, 0.115],
        [0, 1.96, 0.02, 0.12],
      ],
      { bone: NECK, k: 0.07 },
    );
    head.limb(
      [
        [-0.27, 2.1, 0.02, 0.125],
        [-0.12, 2.06, 0.06, 0.16],
        [0.12, 2.06, 0.06, 0.16],
        [0.27, 2.1, 0.02, 0.125],
      ],
      { fine: 3, bone: HEAD, k: 0.07, across: [0, 0, 1], flat: 1.0 },
    );
    X2((s) => head.egg([0.295 * s, 2.165, 0.045], [0.082, 0.08, 0.08], { bone: HEAD, k: 0.06 }));
    const E = [1, -1].map((s) =>
      eye([0.3 * s, 2.18, 0.092], 0.05, {
        iris: '#a8782f',
        lid: '#5d6f80',
        open: 0.66,
        low: 0.46,
        out: 0.34 * s,
        tilt: 0.05 * s,
        pupil: 0.48,
      }),
    );
    for (const e of E) socket(head, e, { side: 0.3 });
    head.egg([0, 2.085, 0.225], [0.062, 0.048, 0.055], { bone: NOSE, k: 0.04, tag: 2 });
    line(
      head,
      [
        [0.235, 2.02, 0.135],
        [0.15, 1.965, 0.195],
        [0, 1.945, 0.215],
        [-0.15, 1.965, 0.195],
        [-0.235, 2.02, 0.135],
      ],
      0.01,
    );
    head.egg([0, 1.905, 0.13], [0.15, 0.05, 0.09], { bone: HEAD, k: 0.04 });
    const paint = wash(tone, dark, warm, {
      on: head,
      fuzz: 0.45,
      more: (c, x, y, z, n, g) => {
        c = dye(c, warm, 0.8 * smooth(0.09, 0.05, Math.hypot(x, y - 2.085)) * smooth(0.15, 0.22, z));
        return dye(c, warm, 0.4 * smooth(0.09, 0.03, Math.hypot(Math.abs(x) - 0.2, y - 2.03)));
      },
    });
    const cap = new Body(0.012);
    cap.trunk(
      [
        [2.205, 0.135, 0.135, 0.03],
        [2.255, 0.138, 0.138, 0.03],
        [2.285, 0.155, 0.15, 0.032],
        [2.325, 0.195, 0.18, 0.04],
        [2.35, 0.19, 0.176, 0.035],
        [2.362, 0.12, 0.11, 0.02],
      ],
      { bone: HEAD, pow: 2 },
    );
    cap.egg([0, 2.225, 0.165], [0.125, 0.012, 0.088], { bone: HEAD, turn: [0.32, 0, 0], k: 0.012, tag: 1 });
    const capInk = ink('#222b45');
    return {
      tone,
      joints: joints(arm, {
        [NECK]: [0, 1.82, 0],
        [HEAD]: [0, 1.95, 0.02],
        [NOSE]: [0, 2.08, 0.18],
        [EAR]: [0, 2, 0],
        [EAR2]: [0, 2, 0],
      }),
      eyes: E,
      hands: {
        size: 1.16,
        long: 1.0,
        fat: 1.1,
        tone: ink('#cfc7b4'),
        pad: ink('#cfc7b4'),
        tip: ink('#b5aa94'),
      },
      parts: [
        {
          body,
          box: [-0.62, -0.03, -0.46, 0.62, 1.94, 0.48],
          cell: 0.0135,
          soft: 0.035,
          paint: (() => {
            const d = dyeCoat(body, navy, { warm: ink('#3a3560'), fuzz: 0.55 });
            return (x, y, z, n, ao) => {
              const X = Math.abs(x) - 0.345,
                u = X * 0.936 - (y - 1.795) * -0.352,
                v = (y - 1.795) * 0.936 + X * 0.352,
                a = Math.hypot(u / 0.112, v / 0.036, z / 0.092);
              if (a < 1.0)
                return [
                  ...shadeOf(gold, (0.55 + 0.6 * fbm(x * 40, y * 40, z * 40)) * (0.4 + 0.6 * ao)),
                  0.5,
                  0,
                  0.3,
                  CLOTH.cord,
                  0,
                ];
              return d(x, y, z, n, ao);
            };
          })(),
        },
        { body: head, box: [-0.44, 1.68, -0.2, 0.44, 2.3, 0.33], cell: 0.008, soft: 0.02, paint },
        {
          body: cap,
          box: [-0.22, 2.17, -0.2, 0.22, 2.38, 0.29],
          cell: 0.0066,
          soft: 0.02,
          paint: (x, y, z, n, ao) => {
            const visor = z > 0.16 && y < 2.262,
              band = !visor && y < 2.262 && y > 2.212;
            return [
              ...shadeOf(
                visor ? ink('#14121a') : band ? gold : capInk,
                (0.8 + 0.3 * fbm(x * 20, y * 20, z * 20)) * (0.5 + 0.5 * ao),
              ),
              visor ? 0.95 : band ? 0.5 : 0.15,
              0,
              visor ? 0 : 0.5,
              visor ? CLOTH.hide : band ? CLOTH.cord : CLOTH.wool,
              0,
            ];
          },
        },
      ],
      fur: [
        {
          on: 1,
          count: 9000,
          grow: (x, y, z, n, r) => {
            const m = Math.hypot((Math.abs(x) - 0.1) / 0.13, (y - 2.015 + Math.abs(x) * 0.12) / 0.042);
            if (z > 0.12 && m < 1)
              return {
                len: 0.095 * (0.6 + 0.6 * r()) * (0.6 + Math.abs(x) * 5),
                dir: [x < 0 ? -1 : 1, -0.55 + Math.abs(x) * 1.6, 0.35],
                c: dye(hair, ink('#8f7f63'), r() * 0.6),
                wide: 0.0032,
                sag: 0.25,
                p: 1,
              };
            return {
              len: 0.009 * (0.5 + r()),
              dir: [n[0] * 0.4, -1, 0.1],
              c: dye(tone, warm, r() * 0.4),
              wide: 0.0014,
              sag: 0,
              p: 0.5,
            };
          },
        },
        {
          on: 1,
          count: 2600,
          grow: (x, y, z, n, r) => {
            const m = Math.hypot((Math.abs(x) - 0.09) / 0.12, (y - 2.02 + Math.abs(x) * 0.12) / 0.036);
            return z > 0.13 && m < 1
              ? {
                  len: 0.12 * (0.6 + 0.6 * r()),
                  dir: [x < 0 ? -1 : 1, -0.5 + Math.abs(x) * 1.8, 0.4],
                  c: dye(hair, ink('#fff4dc'), r()),
                  wide: 0.0034,
                  sag: 0.25,
                }
              : null;
          },
        },
      ],
      buttons: {
        at: [1.62, 1.42, 1.22, 1.02].flatMap((y) => [
          [-0.075, y],
          [0.105, y],
        ]),
        size: 0.021,
        ink: ink('#c9983f'),
        metal: true,
      },
    };
  },
  // the small one: a red duffel coat and a nose made for pressing against things
  pip() {
    const tone = ink('#c98a5c'),
      dark = ink('#8a5236'),
      pale = ink('#efc79a'),
      red = ink('#a82f22'),
      tip = ink('#a3503f');
    const arm = [
        [0.165, 0.76, -0.005],
        [0.235, 0.56, 0.03],
        [0.22, 0.385, 0.115],
      ],
      body = coat({
        seed: 21,
        waist: 0.5,
        folds: 0.016,
        pleats: 9,
        lumps: 0.014,
        pow: 2.2,
        thick: [0.076, 0.068, 0.062, 0.068],
        arm,
        rows: [
          [0.06, 0.275, 0.245, 0],
          [0.25, 0.265, 0.235, 0.01],
          [0.5, 0.235, 0.205, 0.01],
          [0.68, 0.185, 0.16, 0],
          [0.78, 0.125, 0.12, 0],
          [0.85, 0.09, 0.09, 0],
        ],
        flaps: [
          flap(
            [
              [-0.035, 0.06],
              [0.35, 0.06],
              [0.35, 0.8],
              [-0.035, 0.8],
            ],
            0.011,
          ),
          flap(
            [
              [0.08, 0.34],
              [0.2, 0.35],
              [0.2, 0.235],
              [0.08, 0.225],
            ],
            0.012,
            { both: true },
          ),
        ],
      });
    const head = new Body(0.035);
    head.limb(
      [
        [0, 0.78, 0, 0.062],
        [0, 0.88, 0.005, 0.062],
      ],
      { bone: NECK, k: 0.04 },
    );
    head.egg([0, 1.0, 0.0], [0.178, 0.165, 0.165], { bone: HEAD });
    head.egg([0, 0.935, 0.045], [0.165, 0.095, 0.13], { bone: HEAD, k: 0.06 });
    head.limb(
      [
        [0, 0.985, 0.13, 0.06],
        [0, 0.96, 0.205, 0.044],
        [0, 0.955, 0.275, 0.04],
        [0, 0.965, 0.325, 0.045],
      ],
      { fine: 3, bones: [HEAD, NOSE, NOSE, NOSE], k: 0.045, tag: 2 },
    );
    X2((s) => {
      head.limb(
        [
          [0.13 * s, 1.075, -0.015, 0.026],
          [0.205 * s, 1.125 + 0.018 * s, -0.03, 0.036],
          [0.262 * s, 1.07 + 0.03 * s, -0.02, 0.04],
          [0.275 * s, 0.985 + 0.05 * s, -0.005, 0.018],
        ],
        { fine: 3, flat: 0.36, across: [0, 0, 1], bone: s > 0 ? EAR : EAR2, k: 0.03, tag: 3 },
      );
    });
    const E = [1, -1].map((s) =>
      eye([0.066 * s, 1.05, 0.128], 0.036, {
        iris: '#5a3a20',
        lid: '#b87a50',
        open: 0.95,
        low: 0.62,
        out: 0.2 * s,
        tilt: 0.1 * s,
        pupil: 0.56,
        big: 0.8,
      }),
    );
    for (const e of E) socket(head, e, { side: 0.4 });
    line(
      head,
      [
        [0.095, 0.915, 0.13],
        [0.055, 0.89, 0.165],
        [0, 0.884, 0.176],
        [-0.055, 0.89, 0.165],
        [-0.095, 0.915, 0.13],
      ],
      0.0065,
    );
    const paint = wash(tone, dark, pale, {
      on: head,
      fuzz: 0.5,
      thin: (x, y) => smooth(0.17, 0.2, Math.abs(x)) * smooth(1.03, 1.06, y),
      more(c, x, y, z, n, g) {
        const fr =
          smooth(0.66, 0.72, noise(x * 62, y * 62, z * 62)) *
          smooth(0.12, 0.06, Math.abs(y - 0.985)) *
          smooth(0.03, 0.1, z);
        c = dye(c, dark, 0.8 * fr);
        c = dye(c, pale, 0.7 * smooth(0.95, 0.9, y) * smooth(0, 0.08, z));
        c = dye(c, tip, 0.85 * smooth(0.26, 0.35, z));
        return dye(c, tip, 0.35 * smooth(0.07, 0.02, Math.hypot(Math.abs(x) - 0.115, y - 0.955)));
      },
    });
    const hood = new Body(0.03),
      h = [];
    for (let i = 0; i <= 16; i++) {
      const a = mix(-2.05, 2.05, i / 16);
      h.push([
        Math.sin(a) * 0.15,
        0.845 + 0.022 * Math.cos(a) * -1 + 0.02,
        -0.035 - Math.cos(a) * 0.125,
        0.052,
      ]);
    }
    hood.limb(h, { bone: CHEST, k: 0.02 });
    hood.egg([0, 0.8, -0.17], [0.12, 0.1, 0.06], { bone: CHEST, k: 0.05 });
    const pegs = new Body(0.006);
    for (const y of [0.66, 0.52, 0.38]) {
      const z = 0.232 - (y - 0.38) * 0.2;
      pegs.limb(
        [
          [-0.075, y, z, 0.0075],
          [-0.03, y, z + 0.01, 0.0095],
          [0.015, y, z, 0.0075],
        ],
        { bone: y > 0.5 ? CHEST : HIPS },
      );
      pegs.limb(
        [
          [0.015, y + 0.009, z - 0.006, 0.0042],
          [0.1, y + 0.012, z - 0.03, 0.0042],
        ],
        { bone: y > 0.5 ? CHEST : HIPS, tag: 1 },
      );
      pegs.limb(
        [
          [0.015, y - 0.009, z - 0.006, 0.0042],
          [0.1, y - 0.012, z - 0.03, 0.0042],
        ],
        { bone: y > 0.5 ? CHEST : HIPS, tag: 1 },
      );
    }
    return {
      tone,
      joints: joints(arm, {
        [HIPS]: [0, 0.4, 0],
        [CHEST]: [0, 0.55, 0],
        [NECK]: [0, 0.79, 0],
        [HEAD]: [0, 0.87, 0],
        [NOSE]: [0, 0.97, 0.17],
        [EAR]: [0.12, 1.09, -0.01],
        [EAR2]: [-0.12, 1.09, -0.01],
      }),
      eyes: E,
      hands: { size: 0.72, long: 0.86, fat: 1.25, tone, pad: ink('#d98f74'), tip: tip },
      parts: [
        {
          body,
          box: [-0.36, -0.03, -0.29, 0.36, 0.9, 0.3],
          cell: 0.0085,
          soft: 0.02,
          paint: dyeCoat(body, red, { warm: ink('#c4552a'), fuzz: 0.9 }),
        },
        {
          body: head,
          box: [-0.3, 0.7, -0.2, 0.3, 1.22, 0.39],
          cell: 0.0058,
          soft: 0.012,
          paint,
          reach: [
            [0.008, 0.8],
            [0.028, 0.9],
            [0.08, 0.7],
          ],
        },
        {
          body: hood,
          box: [-0.25, 0.66, -0.28, 0.25, 0.94, 0.12],
          cell: 0.009,
          soft: 0.02,
          paint: (x, y, z, n, ao) => [
            ...shadeOf(red, (0.7 + 0.4 * fbm(x * 12, y * 12, z * 12)) * (0.45 + 0.55 * ao)),
            0.12,
            0,
            0.9,
            CLOTH.wool,
            0,
          ],
        },
        {
          body: pegs,
          box: [-0.1, 0.34, 0.1, 0.13, 0.7, 0.27],
          cell: 0.0036,
          soft: 0.01,
          paint: (x, y, z, n, ao) => [
            ...shadeOf(x < 0.012 ? ink('#c79a62') : ink('#e2cfa6'), 0.6 + 0.4 * ao),
            x < 0.012 ? 0.5 : 0.1,
            0,
            0.3,
            x < 0.012 ? CLOTH.hide : CLOTH.cord,
            0,
          ],
        },
      ],
      fur: [
        {
          on: 1,
          count: 9000,
          grow: (x, y, z, n, r) => {
            const top = smooth(1.09, 1.16, y) * smooth(0.09, 0.03, Math.abs(x));
            if (z > 0.24) return null;
            return {
              len: (0.011 + 0.055 * top) * (0.6 + 0.8 * r()),
              dir: [n[0] * 0.5 + x * 3 * top + (r() - 0.5) * top, -1 + 2 * top, 0.1 + 0.5 * top],
              c: dye(dye(tone, dark, noise(x * 12, y * 12, z * 12) * 0.55), pale, r() * 0.25),
              wide: 0.0016,
              sag: 0.1,
            };
          },
        },
        {
          on: 2,
          count: 5000,
          grow: (x, y, z, n, r) =>
            n[1] < -0.1
              ? null
              : {
                  len: 0.032 * (0.6 + 0.6 * r()),
                  dir: [n[0], n[1] * 0.6 - 0.2, n[2]],
                  c: dye(ink('#c9b08a'), ink('#f4e6c8'), r()),
                  wide: 0.0022,
                  sag: 0.2,
                },
        },
      ],
    };
  },
  // stands at the back and never sees a thing, so the eyes go up on stalks
  wick() {
    const tone = ink('#b9a25e'),
      dark = ink('#6d6a3a'),
      warm = ink('#c98a63'),
      pale = ink('#e6d6a0'),
      rust = ink('#6d3b26');
    const arm = [
        [0.25, 1.3, 0],
        [0.34, 0.98, 0.04],
        [0.32, 0.7, 0.19],
      ],
      body = coat({
        seed: 44,
        waist: 0.85,
        folds: 0.022,
        pleats: 11,
        thick: [0.105, 0.092, 0.08, 0.09],
        arm,
        rows: [
          [0.08, 0.39, 0.34, 0],
          [0.5, 0.37, 0.32, 0.01],
          [0.9, 0.34, 0.29, 0.02],
          [1.18, 0.3, 0.25, 0.01],
          [1.34, 0.23, 0.19, 0],
          [1.44, 0.13, 0.13, 0.01],
        ],
        flaps: [
          flap(
            [
              [-0.03, 0.07],
              [0.5, 0.07],
              [0.5, 1.3],
              [-0.03, 1.3],
            ],
            0.012,
          ),
          flap(
            [
              [0.02, 1.36],
              [0.15, 1.32],
              [0.19, 1.14],
              [0.02, 0.96],
              [-0.01, 1.0],
            ],
            0.018,
            { both: true, roll: 0.4 },
          ),
        ],
      });
    const head = new Body(0.05);
    head.limb(
      [
        [0, 1.36, 0, 0.1],
        [0, 1.48, 0.02, 0.12],
      ],
      { bone: NECK },
    );
    head.egg([0, 1.56, 0.04], [0.19, 0.135, 0.17], { bone: HEAD });
    const up = 1.98,
      E = [1, -1].map((s) =>
        eye([0.105 * s, up, 0.055], 0.052, {
          iris: '#6d7f2f',
          lid: '#a08b4c',
          open: 0.85,
          low: 0.56,
          out: 0.22 * s,
          tilt: 0.06 * s,
          pupil: 0.5,
        }),
      );
    X2((s) => {
      head.limb(
        [
          [0.075 * s, 1.62, 0.03, 0.05],
          [0.088 * s, 1.74, 0.01, 0.036],
          [0.098 * s, 1.86, 0.015, 0.034],
          [0.105 * s, up - 0.02, 0.025, 0.05],
        ],
        { fine: 3, bone: HEAD, k: 0.03 },
      );
      head.egg([0.105 * s, up, 0.035], [0.064, 0.066, 0.06], { bone: HEAD, k: 0.02 });
    });
    for (const e of E) socket(head, e, { side: 0.15 });
    line(
      head,
      [
        [0.1, 1.535, 0.185],
        [0.05, 1.512, 0.208],
        [0, 1.506, 0.214],
        [-0.05, 1.512, 0.208],
        [-0.1, 1.535, 0.185],
      ],
      0.008,
    );
    const paint = wash(tone, dark, warm, {
      on: head,
      fuzz: 0.3,
      gloss: 0.4,
      more: (c, x, y, z) =>
        dye(c, pale, 0.6 * smooth(0.05, 0.0, Math.abs(((y * 17) % 1) - 0.5) - 0.28) * smooth(1.66, 1.74, y)),
    });
    const hat = new Body(0.02);
    hat.trunk(
      [
        [1.655, 0.118, 0.115, 0.02],
        [1.7, 0.112, 0.108, 0.02],
        [1.76, 0.108, 0.104, 0.02],
        [1.8, 0.085, 0.08, 0.02],
        [1.812, 0.03, 0.03, 0.02],
      ],
      { bone: HEAD, pow: 2 },
    );
    hat.egg([0, 1.662, 0.02], [0.175, 0.012, 0.16], { bone: HEAD, k: 0.012 });
    return {
      tone,
      joints: joints(arm, {
        [HIPS]: [0, 0.7, 0],
        [CHEST]: [0, 0.95, 0],
        [NECK]: [0, 1.38, 0],
        [HEAD]: [0, 1.46, 0.02],
        [NOSE]: [0, 1.5, 0.15],
        [EAR]: [0, 1.6, 0],
        [EAR2]: [0, 1.6, 0],
      }),
      eyes: E,
      hands: { size: 0.95, long: 1.1, fat: 0.95, tone, pad: warm, tip: dark },
      parts: [
        {
          body,
          box: [-0.5, -0.03, -0.4, 0.5, 1.5, 0.42],
          cell: 0.0155,
          soft: 0.035,
          paint: dyeCoat(body, rust, { warm: ink('#8f5a30'), cloth: CLOTH.cord }),
        },
        {
          body: head,
          box: [-0.23, 1.28, -0.18, 0.23, 2.08, 0.25],
          cell: 0.0072,
          soft: 0.016,
          paint,
          reach: [
            [0.01, 0.8],
            [0.035, 0.9],
            [0.1, 0.7],
          ],
        },
        {
          body: hat,
          box: [-0.2, 1.63, -0.17, 0.2, 1.83, 0.21],
          cell: 0.0068,
          soft: 0.02,
          paint: (x, y, z, n, ao) => [
            ...shadeOf(
              y < 1.7 && y > 1.672 ? ink('#1f2a2c') : ink('#3b4a48'),
              (0.7 + 0.5 * fbm(x * 20, y * 20, z * 20)) * (0.5 + 0.5 * ao),
            ),
            0.12,
            0,
            0.9,
            CLOTH.nap,
            0,
          ],
        },
      ],
      fur: [
        {
          on: 1,
          count: 3000,
          grow: (x, y, z, n, r) => ({
            len: 0.006 * (0.5 + r()),
            dir: [n[0] * 0.3, -1, 0.1],
            c: dye(tone, pale, r() * 0.5),
            wide: 0.0013,
            sag: 0,
          }),
        },
      ],
    };
  },
  // an old one, round as an onion, with a single large eye and a shawl
  onion() {
    const tone = ink('#a597a6'),
      dark = ink('#64546b'),
      warm = ink('#c08f8c'),
      pale = ink('#d9ccc4'),
      teal = ink('#1f5a60'),
      wool = ink('#2a6f70');
    const arm = [
        [0.275, 1.34, 0.0],
        [0.37, 1.0, 0.05],
        [0.33, 0.72, 0.21],
      ],
      body = coat({
        seed: 31,
        waist: 0.85,
        folds: 0.024,
        pleats: 12,
        thick: [0.115, 0.1, 0.085, 0.095],
        arm,
        rows: [
          [0.07, 0.44, 0.38, 0],
          [0.45, 0.43, 0.37, 0.01],
          [0.85, 0.4, 0.35, 0.03],
          [1.15, 0.36, 0.3, 0.02],
          [1.35, 0.29, 0.235, 0],
          [1.47, 0.19, 0.17, 0.01],
          [1.55, 0.12, 0.12, 0.02],
        ],
        flaps: [
          flap(
            [
              [-0.03, 0.07],
              [0.6, 0.07],
              [0.6, 1.4],
              [-0.03, 1.4],
            ],
            0.012,
          ),
        ],
      });
    const head = new Body(0.04);
    head.trunk(
      [
        [1.49, 0.11, 0.11, 0.02],
        [1.57, 0.195, 0.185, 0.03],
        [1.68, 0.245, 0.225, 0.035],
        [1.8, 0.232, 0.215, 0.03],
        [1.92, 0.165, 0.155, 0.015],
        [2.03, 0.085, 0.083, 0.0],
        [2.12, 0.042, 0.042, -0.005],
      ],
      { bone: HEAD, pow: 2.05 },
    );
    head.limb(
      [
        [0, 2.08, -0.004, 0.044],
        [0.005, 2.18, -0.012, 0.026],
        [0.03, 2.27, -0.005, 0.018],
        [0.075, 2.31, 0.01, 0.015],
        [0.1, 2.28, 0.02, 0.018],
      ],
      { fine: 4, bone: EAR, k: 0.02, tag: 3 },
    );
    head.limb(
      [
        [0, 1.42, 0, 0.09],
        [0, 1.54, 0.01, 0.1],
      ],
      { bone: NECK },
    );
    const E = [
      eye([0, 1.775, 0.188], 0.074, {
        iris: '#8b4f86',
        lid: '#8d7c92',
        open: 0.7,
        low: 0.46,
        pupil: 0.42,
        big: 0.7,
      }),
    ];
    socket(head, E[0], { side: 0, tall: 1.3 });
    head.egg([0, 1.685, 0.268], [0.03, 0.025, 0.032], { bone: NOSE, k: 0.03, tag: 2 });
    line(
      head,
      [
        [0.125, 1.652, 0.212],
        [0.07, 1.612, 0.25],
        [0, 1.598, 0.262],
        [-0.07, 1.612, 0.25],
        [-0.125, 1.652, 0.212],
      ],
      0.0105,
    );
    X2((s) => {
      head.egg([0.125 * s, 1.645, 0.185], [0.062, 0.052, 0.052], { bone: HEAD, k: 0.05 });
      head.limb(
        [
          [0.245 * s, 1.72, 0.02, 0.03],
          [0.285 * s, 1.74, 0.015, 0.026],
        ],
        { bone: HEAD, k: 0.03 },
      );
    });
    const paint = wash(tone, dark, warm, {
      on: head,
      fuzz: 0.35,
      more(c, x, y, z, n, g) {
        const a = Math.atan2(x, z - 0.02),
          rib =
            Math.pow(0.5 + 0.5 * Math.cos(a * 13 + noise(x * 5, y * 5, z * 5) * 1.4), 6) *
            smooth(1.8, 1.95, y);
        c = dye(c, dark, 0.55 * rib);
        c = dye(
          c,
          warm,
          0.75 * smooth(0.075, 0.02, Math.hypot(Math.abs(x) - 0.125, y - 1.655)) +
            0.5 * smooth(0.05, 0.02, Math.hypot(x, y - 1.665)) * smooth(0.2, 0.26, z),
        );
        const lines =
          Math.max(
            ...[0.115, 0.14].map((r) => Math.exp(-(((Math.hypot(x * 0.85, y - 1.785) - r) / 0.004) ** 2))),
          ) * smooth(0.0, 0.05, 1.775 - y + 0.02);
        c = dye(c, dark, 0.45 * lines);
        return dye(c, pale, 0.4 * smooth(2.1, 2.28, y));
      },
    });
    const shawl = new Body(0.05);
    shawl.trunk(
      [
        [1.02, 0.47, 0.4, 0.02],
        [1.18, 0.445, 0.375, 0.02],
        [1.36, 0.36, 0.3, 0.01],
        [1.48, 0.245, 0.225, 0.01],
        [1.555, 0.185, 0.18, 0.02],
      ],
      {
        bones: [
          [1.0, CHEST],
          [1.6, CHEST],
        ],
        pow: 2.1,
      },
    );
    shawl.after = (x, y, z, d) => {
      const a = Math.atan2(x, z),
        f =
          Math.sin(a * 11 + noise(a * 2 + 5, y * 3, 1) * 4 + (1.5 - y) * 3 * Math.sign(x)) *
            0.018 *
            smooth(1.52, 1.2, y) +
          (fbm(x * 8, y * 8, z * 8) - 0.5) * 0.02,
        v = Math.abs(x) - 0.035 - (1.48 - y) * 0.52;
      const open = z > 0 ? smooth(0.02, -0.02, v) : 0;
      return Math.max(d - f, -v * (z > 0 ? 1 : -1) * 0.8 - (z > 0 ? 0 : 9));
    };
    return {
      tone,
      joints: joints(arm, {
        [HIPS]: [0, 0.7, 0],
        [CHEST]: [0, 0.95, 0],
        [NECK]: [0, 1.45, 0],
        [HEAD]: [0, 1.54, 0.02],
        [NOSE]: [0, 1.665, 0.23],
        [EAR]: [0, 2.08, 0],
        [EAR2]: [0, 2.08, 0],
      }),
      eyes: E,
      hands: { size: 1.02, long: 0.98, fat: 1.0, tone, pad: warm, tip: dark },
      parts: [
        {
          body,
          box: [-0.54, -0.03, -0.44, 0.54, 1.6, 0.46],
          cell: 0.0135,
          soft: 0.035,
          paint: dyeCoat(body, ink('#3b3530'), { warm: ink('#5c4433') }),
        },
        {
          body: head,
          box: [-0.33, 1.36, -0.24, 0.33, 2.36, 0.34],
          cell: 0.0075,
          soft: 0.018,
          paint,
          reach: [
            [0.01, 0.8],
            [0.035, 0.9],
            [0.1, 0.7],
          ],
        },
        {
          body: shawl,
          box: [-0.54, 0.96, -0.46, 0.54, 1.6, 0.5],
          cell: 0.0115,
          soft: 0.03,
          paint: (x, y, z, n, ao) => {
            const a = Math.atan2(x, z),
              b = smooth(0.35, 0.45, Math.abs(((y * 9 + Math.abs(x) * 2.2) % 1) - 0.5));
            return [
              ...shadeOf(
                dye(wool, ink('#c9a765'), b * 0.55),
                (0.72 + 0.4 * fbm(x * 18, y * 18, z * 18)) * (0.45 + 0.55 * ao),
              ),
              0.1,
              0,
              0.9,
              CLOTH.knit,
              0,
            ];
          },
        },
      ],
      fur: [
        {
          on: 1,
          count: 7000,
          grow: (x, y, z, n, r) => {
            const tuft = y > 2.24;
            if (!tuft && y < 1.74) return null;
            return {
              len: (tuft ? 0.05 : 0.007) * (0.5 + r()),
              dir: tuft ? [x * 4, 0.4, 1] : [n[0] * 0.3, -1, 0.1],
              c: dye(tone, pale, r() * 0.8),
              wide: 0.0014,
              sag: tuft ? 0.2 : 0,
            };
          },
        },
        {
          on: 2,
          count: 5000,
          grow: (x, y, z, n, r) =>
            y > 1.12 && r() > 0.25
              ? { len: 0.014 * r(), dir: [n[0], -0.6, n[2]], c: wool, wide: 0.0016, sag: 0 }
              : {
                  len: y < 1.06 ? 0.075 : 0.01,
                  dir: [0, -1, 0],
                  c: dye(wool, ink('#c9a765'), r() * 0.7),
                  wide: 0.0034,
                  sag: 0.4,
                },
        },
      ],
    };
  },
};

export const RECIPE = [coat, dyeCoat, wash, socket, line, hand, fur, flap, inside, Body, skin]
  .map(String)
  .join('');
