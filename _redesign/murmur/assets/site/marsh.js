// Things you could walk up to and touch: reeds, the pier, the lantern, and the two who come every evening to watch.
import { rng, mix, TAU, clamp, nets, bone, egg, ball, smin, smax } from './kit/shape.js';

/* one reed, one unit tall, built the way they grow: a cane, leaves that leave it turn about and fold over, and a plume of silk.
   A vertex is a place, the way the strand runs there, half its width, and what it is (0 cane, 1 leaf, 2 plume) plus how far along */
export function reed(seed, { seg = 8, leaves = 6, strands = 46, bits = 4 } = {}) {
  const r = rng(seed),
    v = [],
    ix = [],
    strip = (P, wide, kind) => {
      const n = P.length,
        o = v.length / 9;
      P.forEach((p, i) => {
        const a = P[Math.max(0, i - 1)],
          b = P[Math.min(n - 1, i + 1)],
          d = [b[0] - a[0], b[1] - a[1], b[2] - a[2]],
          l = Math.hypot(...d) || 1,
          t = i / (n - 1),
          w = wide(t);
        for (const s of [-1, 1]) v.push(...p, d[0] / l, d[1] / l, d[2] / l, s * w, kind, t);
        if (i) {
          const k = o + i * 2;
          ix.push(k - 2, k - 1, k, k - 1, k + 1, k);
        }
      });
    };
  const bow = (r() - 0.5) * 0.05,
    cane = (y) => [bow * y * y + 0.004 * Math.sin(y * 21), y, 0.01 * Math.sin(y * 9 + seed)];
  strip(
    Array.from({ length: seg + 1 }, (_, i) => cane((i / seg) * 0.9)),
    (t) => 0.0046 - 0.003 * t,
    0,
  );
  for (let i = 0; i < leaves; i++) {
    const y = 0.16 + (0.62 * (i + r() * 0.6)) / leaves,
      side = i % 2 ? 1 : -1,
      yaw = (r() - 0.5) * 1.5 + (side > 0 ? 0 : Math.PI),
      len = (0.26 + 0.2 * r()) * (1 - 0.35 * Math.abs(y - 0.5)),
      a0 = 0.22 + r() * 0.35,
      fold = 0.5 + r() * 2.1 + (y < 0.35 ? 1.1 : 0),
      kink = 0.35 + r() * 0.5,
      tw = r() * 6,
      P = [];
    let [x, h, z] = cane(y),
      a = a0;
    const n = seg + 1;
    for (let j = 0; j <= n; j++) {
      P.push([x, h, z]);
      const t = j / n;
      a = a0 + fold * Math.pow(t, 1.3) + (t > kink ? 0.5 * fold * (t - kink) : 0);
      x += (Math.sin(a) * Math.cos(yaw) * len) / n;
      z += (Math.sin(a) * Math.sin(yaw) * len) / n;
      h += (Math.cos(a) * len) / n;
    }
    strip(
      P,
      (t) =>
        0.0125 *
          Math.pow(Math.sin(Math.PI * Math.min(1, 0.12 + t * 0.88)), 0.8) *
          (0.3 + 0.7 * Math.abs(Math.cos(tw + t * 3.1))) *
          (1 - 0.3 * t) +
        0.0006,
      1,
    );
  }
  const drift = 0.35 + r() * 0.5;
  for (let i = 0; i < strands; i++) {
    const q = i / strands,
      y = 0.79 + 0.17 * Math.pow(q, 0.9),
      a = r() * TAU,
      out = (1 - q * 0.72) * (0.5 + 0.6 * r()),
      len = 0.052 + 0.085 * (1 - q) * r() + 0.03 * r(),
      P = [];
    let [x, h, z] = cane(Math.min(y, 0.97)),
      dx = Math.cos(a) * out * 0.55 + drift * 0.4,
      dz = Math.sin(a) * out * 0.55,
      dy = 1.15;
    for (let j = 0; j <= bits; j++) {
      P.push([x, h, z]);
      const l = Math.hypot(dx, dy, dz);
      x += ((dx / l) * len) / bits;
      h += ((dy / l) * len) / bits;
      z += ((dz / l) * len) / bits;
      dy -= ((0.62 * (1 + out)) / bits) * 1.7;
      dx += (drift * 1.5) / bits;
    }
    strip(P, (t) => 0.0021 + 0.0022 * Math.sin(Math.PI * Math.min(1, t * 1.1)), 2);
  }
  return { v: new Float32Array(v), ix: new Uint16Array(ix), n: ix.length };
}

/* a body of vertices: place, which way it faces, what it is made of, and which moving part it belongs to */
export function shop() {
  const v = [],
    put = (p, n, m, part = 0) => v.push(p[0], p[1], p[2], n[0], n[1], n[2], m, part);
  const S = {
    v,
    // a sawn board with its corners taken off
    box(c, s, rot, m, soft = 0.012) {
      const C = Math.cos(rot),
        K = Math.sin(rot),
        h = s.map((x) => x / 2),
        world = (p, n) =>
          put(
            [c[0] + p[0] * C + p[2] * K, c[1] + p[1], c[2] - p[0] * K + p[2] * C],
            [n[0] * C + n[2] * K, n[1], -n[0] * K + n[2] * C],
            m,
          );
      const b = Math.min(soft, h[0] * 0.5, h[1] * 0.5, h[2] * 0.5),
        tri = (a, b2, c2, na, nb, nc) => {
          world(a, na);
          world(b2, nb);
          world(c2, nc);
        };
      for (let ax = 0; ax < 3; ax++)
        for (const sg of [-1, 1]) {
          const u = (ax + 1) % 3,
            w = (ax + 2) % 3,
            n = [0, 0, 0];
          n[ax] = sg;
          const at = (a, d) => {
            const p = [0, 0, 0];
            p[ax] = sg * h[ax];
            p[u] = a * (h[u] - b);
            p[w] = d * (h[w] - b);
            return p;
          };
          tri(at(-1, -1), at(1, -1), at(1, 1), n, n, n);
          tri(at(-1, -1), at(1, 1), at(-1, 1), n, n, n);
          for (const s2 of [-1, 1]) {
            const m2 = [0, 0, 0];
            m2[u] = s2;
            const e = (d, f) => {
              const p = [0, 0, 0];
              p[ax] = sg * (h[ax] - (f ? b : 0));
              p[u] = s2 * (h[u] - (f ? 0 : b));
              p[w] = d * (h[w] - b);
              return p;
            };
            {
              tri(e(-1, 0), e(1, 0), e(1, 1), n, n, m2);
              tri(e(-1, 0), e(1, 1), e(-1, 1), n, m2, m2);
            }
          }
        }
    },
    // a round thing that follows a line: posts, rope, wire
    tube(P, rad, m, sides = 9, cap = true) {
      const R = P.map((p, i) => {
        const a = P[Math.max(0, i - 1)],
          b = P[Math.min(P.length - 1, i + 1)],
          d = [b[0] - a[0], b[1] - a[1], b[2] - a[2]],
          l = Math.hypot(...d) || 1,
          t = d.map((x) => x / l),
          u = Math.abs(t[1]) > 0.9 ? [1, 0, 0] : [0, 1, 0],
          x = [u[1] * t[2] - u[2] * t[1], u[2] * t[0] - u[0] * t[2], u[0] * t[1] - u[1] * t[0]],
          k = Math.hypot(...x),
          X = x.map((q) => q / k),
          Y = [t[1] * X[2] - t[2] * X[1], t[2] * X[0] - t[0] * X[2], t[0] * X[1] - t[1] * X[0]],
          r = typeof rad === 'function' ? rad(i / (P.length - 1)) : rad;
        return Array.from({ length: sides + 1 }, (_, j) => {
          const a = (j / sides) * TAU,
            n = X.map((q, w) => q * Math.cos(a) + Y[w] * Math.sin(a));
          return [p.map((q, w) => q + n[w] * r), n];
        });
      });
      for (let i = 1; i < R.length; i++)
        for (let j = 0; j < sides; j++) {
          const a = R[i - 1][j],
            b = R[i - 1][j + 1],
            c = R[i][j + 1],
            d = R[i][j];
          for (const q of [a, b, c, a, c, d]) put(q[0], q[1], m);
        }
      if (cap) {
        const e = R.at(-1),
          c = P.at(-1),
          q = P.at(-2),
          d = [c[0] - q[0], c[1] - q[1], c[2] - q[2]],
          l = Math.hypot(...d),
          n = d.map((x) => x / l);
        for (let j = 0; j < sides; j++) for (const p of [c, e[j][0], e[j + 1][0]]) put(p, n, m);
      }
    },
    // a modelled thing, from a distance function
    clay(f, lo, hi, cell, at, turn, size, m, part = 0) {
      const g = nets(f, lo, hi, cell),
        C = Math.cos(turn),
        K = Math.sin(turn),
        rot = (p) => [p[0] * C + p[2] * K, p[1], -p[0] * K + p[2] * C];
      for (const i of g.idx) {
        const p = [g.pos[i * 3], g.pos[i * 3 + 1], g.pos[i * 3 + 2]],
          n = [g.nor[i * 3], g.nor[i * 3 + 1], g.nor[i * 3 + 2]],
          q = rot(p);
        put(
          [at[0] + q[0] * size, at[1] + q[1] * size, at[2] + q[2] * size],
          rot(n),
          typeof m === 'function' ? m(p) : m,
          part,
        );
      }
    },
  };
  return S;
}

// Wrapped up against the cold, with their back to us and their face to the birds. Heights are in metres
const COAT = 3,
  SKIN = 4,
  WOOL = 5,
  FUR = 6,
  BOOT = 7;
export function watcher(S, at, turn) {
  const f = (x, y, z) => {
    const Z = z * 1.18;
    let d = bone(x, y, Z, 0, 0.62, 0, 0, 1.33, -0.01, 0.232, 0.165);
    d = smin(d, bone(x, y, Z, -0.13, 1.38, 0, 0.13, 1.38, 0, 0.085, 0.085), 0.1);
    d = smax(d, 0.56 - y + 0.012 * Math.sin(x * 34), 0.03);
    d = smin(d, bone(x, y, z, -0.2, 1.36, 0, -0.27, 1.08, -0.02, 0.072, 0.062), 0.05);
    d = smin(d, bone(x, y, z, -0.27, 1.08, -0.02, -0.235, 0.84, -0.1, 0.062, 0.055), 0.03);
    const scarf = Math.hypot(Math.hypot(x, z) - 0.095, (y - 1.475 - 0.03 * Math.sin(x * 12)) * 0.72) - 0.055,
      tail = bone(x, y, z, 0.05, 1.44, 0.13, 0.085, 1.1, 0.185, 0.052, 0.04),
      legs = Math.min(
        bone(x, y, z, -0.1, 0.62, 0, -0.105, 0.16, 0, 0.085, 0.066),
        bone(x, y, z, 0.1, 0.62, 0, 0.115, 0.16, 0.02, 0.085, 0.066),
      ),
      boots = Math.min(
        smin(
          egg(x, y, z, -0.108, 0.07, -0.05, 0.068, 0.075, 0.135),
          bone(x, y, z, -0.105, 0.1, 0, -0.105, 0.22, 0, 0.074, 0.074),
          0.03,
        ),
        smin(
          egg(x, y, z, 0.125, 0.07, -0.03, 0.068, 0.075, 0.135),
          bone(x, y, z, 0.115, 0.1, 0.02, 0.115, 0.22, 0.02, 0.074, 0.074),
          0.03,
        ),
      ),
      head = egg(x, y, z, 0, 1.63, -0.005, 0.098, 0.122, 0.112),
      hat = smin(
        smax(egg(x, y, z, 0, 1.655, 0, 0.118, 0.135, 0.13), 1.625 - y, 0.02),
        Math.hypot(Math.hypot(x, z) - 0.108, y - 1.64) - 0.026,
        0.02,
      ),
      bob =
        ball(x, y, z, 0, 1.815, 0.01, 0.046) + 0.006 * Math.sin(x * 90) * Math.sin(y * 90) * Math.sin(z * 90);
    return Math.min(d, scarf, tail, legs, boots, head, hat, bob);
  };
  S.clay(f, [-0.4, -0.02, -0.3], [0.4, 1.9, 0.32], 0.032, at, turn, 1, (p) => {
    const [x, y, z] = p;
    if (y > 1.6) return y > 1.61 ? WOOL : SKIN;
    if (y > 1.4 && Math.hypot(x, z) < 0.165) return WOOL;
    if (z > 0.12 && y > 1.06 && x > 0.0 && x < 0.15) return WOOL;
    return y < 0.235 ? BOOT : y < 0.56 ? BOOT + 0.4 : COAT;
  });
  S.clay(
    (x, y, z) =>
      smin(
        smin(
          bone(x, y, z, 0.19, 1.36, 0, 0.265, 1.09, -0.02, 0.073, 0.062),
          bone(x, y, z, 0.265, 1.09, -0.02, 0.245, 0.85, -0.09, 0.062, 0.052),
          0.03,
        ),
        egg(x, y, z, 0.243, 0.8, -0.1, 0.04, 0.055, 0.04),
        0.02,
      ),
    [0.08, 0.7, -0.2],
    [0.4, 1.48, 0.12],
    0.03,
    at,
    turn,
    1,
    (p) => (p[1] < 0.83 ? WOOL : COAT),
    1,
  );
}
export function dog(S, at, turn) {
  const f = (x, y, z) => {
    let d = smin(
      egg(x, y, z, 0, 0.22, 0.1, 0.155, 0.2, 0.17),
      bone(x, y, z, 0, 0.28, 0.05, 0, 0.52, -0.1, 0.135, 0.098),
      0.12,
    );
    d = smin(d, bone(x, y, z, 0, 0.54, -0.1, 0, 0.66, -0.13, 0.085, 0.07), 0.06);
    d = smin(d, egg(x, y, z, 0, 0.735, -0.15, 0.08, 0.082, 0.094), 0.05);
    d = smin(d, bone(x, y, z, 0, 0.715, -0.2, 0, 0.69, -0.3, 0.048, 0.034), 0.03);
    for (const s of [-1, 1]) {
      d = smin(d, bone(x, y, z, s * 0.066, 0.765, -0.125, s * 0.105, 0.655, -0.1, 0.03, 0.034), 0.015);
      d = smin(d, bone(x, y, z, s * 0.075, 0.42, -0.13, s * 0.078, 0.05, -0.17, 0.045, 0.032), 0.05);
      d = smin(d, egg(x, y, z, s * 0.078, 0.035, -0.195, 0.038, 0.032, 0.055), 0.02);
      d = smin(d, egg(x, y, z, s * 0.125, 0.13, 0.06, 0.07, 0.125, 0.12), 0.05);
      d = smin(d, egg(x, y, z, s * 0.135, 0.035, -0.04, 0.042, 0.034, 0.095), 0.03);
    }
    return d;
  };
  S.clay(f, [-0.28, -0.02, -0.4], [0.28, 0.88, 0.34], 0.026, at, turn, 1, (p) =>
    p[1] > 0.5 && p[1] < 0.58 ? WOOL : FUR,
  );
  S.clay(
    (x, y, z) =>
      smin(
        bone(x, y, z, 0, 0.07, 0.24, 0.02, 0.06, 0.4, 0.036, 0.042),
        bone(x, y, z, 0.02, 0.06, 0.4, 0.08, 0.1, 0.56, 0.042, 0.018),
        0.03,
      ),
    [-0.08, -0.02, 0.16],
    [0.18, 0.2, 0.64],
    0.024,
    at,
    turn,
    1,
    FUR,
    2,
  );
}

/* the pier itself */
export function pier(S, tall, D) {
  const r = rng(31),
    from = tall ? [3.3, D - 7] : [9.6, D - 7.5],
    to = tall ? [1.9, D - 25] : [11.6, D - 28],
    len = Math.hypot(to[0] - from[0], to[1] - from[1]),
    rot = Math.atan2(to[0] - from[0], to[1] - from[1]),
    on = (k, o = 0, y = 0) => [
      mix(from[0], to[0], k) + Math.cos(rot) * o,
      y,
      mix(from[1], to[1], k) - Math.sin(rot) * o,
    ],
    wd = 2.1,
    top = 1.22,
    out = { perches: [], rot, wd, top };
  const n = Math.round(len / 0.215);
  for (let i = 0; i < n; i++) {
    if (r() < 0.035) continue;
    S.box(
      on((i + 0.5) / n, (r() - 0.5) * 0.07, top + (r() - 0.5) * 0.012),
      [wd + (r() - 0.5) * 0.16, 0.055, 0.185],
      rot + (r() - 0.5) * 0.018,
      r(),
    );
  }
  for (const s of [-1, 1]) S.box(on(0.5, s * wd * 0.36, top - 0.13), [0.1, 0.19, len], rot, 0.2 + r() * 0.4);
  const posts = tall ? 6 : 6,
    high = [0.62, 0.34, 0.66, 0.4, 0.7, 0.52, 0.78];
  for (const s of [-1, 1])
    for (let i = 0; i <= posts; i++) {
      const c = on(i / posts, s * (wd / 2 + 0.06)),
        h = top + high[(i + (s > 0 ? 0 : 3)) % 7] * (s > 0 ? 1.15 : 0.5),
        l = (r() - 0.5) * 0.05;
      S.tube(
        [
          [c[0], -0.6, c[2]],
          [c[0] + l * 0.5, h * 0.5, c[2]],
          [c[0] + l, h - 0.03, c[2]],
          [c[0] + l, h, c[2]],
        ],
        (t) => (t > 0.99 ? 0.07 : 0.088 - 0.008 * t),
        r() * 0.8,
        10,
      );
      out['p' + s + i] = [c[0] + l, h, c[2]];
      if (s > 0 && r() < 0.8) out.perches.push([c[0] + l, h + 0.06, c[2]]);
    }
  for (let i = 0; i < posts; i++) {
    const a = out['p1' + i],
      b = out['p1' + (i + 1)],
      N = 14,
      P = Array.from({ length: N + 1 }, (_, j) => {
        const t = j / N;
        return [
          mix(a[0], b[0], t) - 0.09 * Math.sign(1),
          mix(a[1], b[1], t) - 0.12 - 0.34 * 4 * t * (1 - t),
          mix(a[2], b[2], t),
        ];
      });
    S.tube(P, 0.017, 8, 6, false);
    for (let j = 1; j < N; j++) if (r() < 0.55) out.perches.push([P[j][0], P[j][1] + 0.06, P[j][2]]);
  }
  const L = on(1 - (0.5 / posts) * 0.5, wd / 2 - 0.02),
    H = 3.25;
  S.tube(
    [
      [L[0], 0.2, L[2]],
      [L[0] + 0.02, 1.8, L[2]],
      [L[0], H - 0.05, L[2]],
      [L[0], H, L[2]],
    ],
    0.055,
    0.3,
    9,
  );
  const arm = [
    [L[0], H - 0.3, L[2]],
    [L[0] - 0.12, H - 0.1, L[2]],
    [L[0] - 0.3, H - 0.02, L[2]],
    [L[0] - 0.46, H - 0.06, L[2]],
    [L[0] - 0.5, H - 0.14, L[2]],
  ];
  S.tube(arm, 0.018, 9, 6);
  const c = [L[0] - 0.5, H - 0.42, L[2]];
  out.lamp = c;
  S.tube(
    [
      [c[0], c[1] + 0.27, c[2]],
      [c[0], c[1] + 0.2, c[2]],
    ],
    0.012,
    9,
    6,
  );
  S.tube(
    [
      [c[0], c[1] + 0.135, c[2]],
      [c[0], c[1] + 0.16, c[2]],
      [c[0], c[1] + 0.215, c[2]],
    ],
    (t) => mix(0.12, 0.025, clamp(t * 1.4 - 0.4)),
    9,
    10,
  );
  S.tube(
    [
      [c[0], c[1] - 0.15, c[2]],
      [c[0], c[1] - 0.118, c[2]],
    ],
    0.105,
    9,
    10,
  );
  S.tube(
    [
      [c[0], c[1] - 0.12, c[2]],
      [c[0], c[1], c[2]],
      [c[0], c[1] + 0.135, c[2]],
    ],
    (t) => 0.078 + 0.014 * Math.sin(t * Math.PI),
    10,
    12,
    false,
  );
  for (let i = 0; i < 4; i++) {
    const a = (i * TAU) / 4 + 0.5;
    S.tube(
      [
        [c[0] + Math.cos(a) * 0.1, c[1] - 0.13, c[2] + Math.sin(a) * 0.1],
        [c[0] + Math.cos(a) * 0.1, c[1] + 0.14, c[2] + Math.sin(a) * 0.1],
      ],
      0.008,
      9,
      5,
      false,
    );
  }
  out.end = on(0.9, tall ? -0.1 : -0.35, top + 0.028);
  out.dog = on(0.86, tall ? 0.55 : 0.42, top + 0.028);
  return out;
}
