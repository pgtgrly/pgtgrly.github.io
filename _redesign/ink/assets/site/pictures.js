// Everything that is painted rather than written. Each picture is a handful of strokes in the order a hand would make them, so it can be painted slowly, moved while it is wet, and washed away.
import { SUMI, INDIGO, VERM, GOLD, PINE, ROSE, SEPIA, ink, clamp, mix, TAU } from './paint.js';
import { rng } from './brush.js';
const L = (a, b, k) => [mix(a[0], b[0], k), mix(a[1], b[1], k)],
  wave1 = (x, s) =>
    Math.sin(x * 1.7 + s) * 0.5 +
    Math.sin(x * 3.9 + s * 2.3) * 0.27 +
    Math.sin(x * 8.3 + s * 4.1) * 0.13 +
    Math.sin(x * 17 + s * 1.3) * 0.06;
export const dim = (c, k) => c.map((v) => v * k);
export const disc = (S, x, y, r, o = {}) =>
  S.stroke(
    [
      [x - 0.5, y, 1],
      [x + 0.5, y, 1],
    ],
    { w: r * 2, flat: 1, soft: 0.1, step: 0.5, ...o },
  );
export const dots = (S, x, y, r, n, size, o = {}, R = rng(n * 31 + 3)) => {
  for (let i = 0; i < n; i++) {
    const a = R() * TAU,
      d = r * Math.sqrt(R()),
      X = x + Math.cos(a) * d,
      Y = y + Math.sin(a) * d * (o.squash || 1),
      z = size * (0.3 + R() * R() * 1.6);
    S.stroke(
      [
        [X, Y, 1],
        [X + 0.6, Y + 0.4, 1],
      ],
      { w: z, dry: 0, step: 0.5, take: 0.02, ...o, seed: R() * 9 },
    );
  }
};

export function sun(S, x, y, r, { c = VERM, k = 0.62 } = {}) {
  disc(S, x, y, r, { c, k, soft: 0.07 });
  disc(S, x - r * 0.12, y + r * 0.15, r * 0.74, { c, k: k * 0.22, soft: 0.8 });
}

export function hills(
  S,
  x0,
  x1,
  base,
  high,
  { c = SUMI, k = 0.3, seed = 1, peaks = [], ridge = 1, detail = 1, foot = 0.9 } = {},
) {
  const n = 90,
    top = [],
    ft = [];
  for (let i = 0; i <= n; i++) {
    const u = i / n,
      x = mix(x0, x1, u);
    let h = 0.34 + 0.22 * wave1(u * 4, seed);
    for (const [px, ph, pw] of peaks) {
      const d = Math.abs(u - px) / pw;
      h = Math.max(
        h,
        ph * Math.pow(Math.max(0, 1 - d), 1.25) + 0.1 * wave1(u * 26, seed + px * 9) * clamp(1 - d),
      );
    }
    h = Math.max(0.04, h + 0.05 * wave1(u * 19, seed * 3));
    top.push([x, base - h * high]);
    ft.push([x, base + high * foot * 0.25]);
  }
  S.band(top, ft, { c, k, soft: -0.03, side: -0.92, scale: high * 0.4, seed, take: 1.2 });
  if (ridge)
    for (let i = 1; i < n; i++) {
      const a = top[i - 1],
        b = top[i];
      if (b[1] < a[1] - high * 0.004 && ((i * 7 + seed * 3) | 0) % 3) continue;
      if ((i * 13) % 7 > 4 * detail) continue;
      const l = high * (0.1 + 0.2 * (((i * 37) % 11) / 11)),
        s = ((i * 29) % 10) / 10;
      S.stroke(
        [
          [b[0], b[1] + 1, 0.9],
          [b[0] + l * (0.16 + 0.3 * s), b[1] + l * 0.55, 0.7],
          [b[0] + l * (0.1 + 0.55 * s), b[1] + l * 1.15, 0.1],
        ],
        { w: high * (0.028 + 0.03 * s), c: dim(c, k * 1.35), dry: 1.25, seed: i * 0.7, take: 0.05 },
      );
    }
  return top;
}

export function pine(S, x, y, s, { c = SUMI, lean = 0.3, seed = 1 } = {}) {
  const R = rng(seed * 97 + 11),
    T = [
      [x, y, 0.9],
      [x + s * 0.06 * lean, y - s * 0.25, 0.8],
      [x - s * 0.1 * lean, y - s * 0.5, 0.6],
      [x + s * 0.22 * lean, y - s * 0.78, 0.45],
      [x + s * 0.46 * lean, y - s, 0.2],
    ],
    br = [];
  S.stroke(T, { w: s * 0.085, c, dry: 0.9, take: 0.3 });
  for (let i = 0; i < 9; i++) {
    const f = 0.32 + i * 0.078,
      j = f * 4,
      a = T[Math.floor(j)],
      b = T[Math.min(4, Math.floor(j) + 1)],
      p = L(a, b, j % 1),
      d = (i % 2 ? 1 : -1) * (1.12 - f) * s * (0.42 + R() * 0.24),
      q = [p[0] + d, p[1] - s * (0.02 + R() * 0.07) + Math.abs(d) * 0.12];
    S.stroke(
      [
        [p[0], p[1], 0.5],
        [mix(p[0], q[0], 0.55), mix(p[1], q[1], 0.5) - s * 0.02, 0.5],
        [q[0], q[1], 0.2],
      ],
      { w: s * 0.03, c, dry: 0.7, take: 0.06 },
    );
    br.push([p, q]);
  }
  br.push([T[4], [T[4][0] + s * 0.04, T[4][1] - s * 0.03]]);
  for (const [p, q] of br)
    for (let j = 0; j < 7; j++) {
      const m = L(p, q, 0.3 + R() * 0.8),
        r = s * (0.045 + R() * 0.035);
      disc(S, m[0], m[1] - r * 0.3, r * 1.15, { c, k: 0.2, soft: 0.7, take: 0.03 });
      for (let i = 0; i < 7; i++) {
        const a = -Math.PI * (0.08 + (0.84 * (i + R())) / 7);
        S.stroke(
          [
            [m[0], m[1], 0.8],
            [m[0] + Math.cos(a) * r * 1.5, m[1] + Math.sin(a) * r * 1.15, 0.1],
          ],
          { w: s * 0.011, c, dry: 0.2, step: 2, take: 0.01 },
        );
      }
    }
}

export function bird(S, x, y, s, f, { c = SUMI } = {}) {
  const u = s * (0.16 + 0.34 * f),
    o = { w: s * 0.22, c, dry: 0.2, step: 1.5, take: 0, at: 0 };
  S.stroke(
    [
      [x - s, y - u, 0.1],
      [x - s * 0.45, y - u * 1.12, 0.9],
      [x, y, 0.5],
    ],
    o,
  );
  S.stroke(
    [
      [x, y, 0.5],
      [x + s * 0.5, y - u * 1.25, 0.9],
      [x + s * 1.08, y - u * 0.8, 0.1],
    ],
    o,
  );
  S.stroke(
    [
      [x - s * 0.05, y - s * 0.04, 0.5],
      [x + s * 0.1, y + s * 0.1, 0.2],
    ],
    o,
  );
}

// Flying from left to right. f: wings, -1 down to 1 up
export function crane(S, x, y, s, f, { c = SUMI, red = VERM } = {}) {
  const o = { at: 0, take: 0 },
    P = (a, b) => [x + a * s, y + b * s - f * 0.02 * s];
  const wing = (rx, ry, up, len, k, back) => {
    const wx = rx - len * 0.1 + back,
      wy = ry - up * len * 0.46,
      tx = wx - len * 0.3,
      ty = wy - up * len * 0.6 + len * 0.05;
    S.band(
      [P(rx + 0.09, ry), P(wx + 0.1, wy), P(tx + 0.1, ty)],
      [P(rx - 0.22, ry + 0.02), P(wx - 0.3, wy + 0.14 * up + 0.06), P(tx - 0.16, ty + 0.1)],
      { c, k: 0.1 * k, soft: 0.35, ...o },
    );
    S.stroke(
      [
        [...P(rx + 0.06, ry), 0.5],
        [...P(wx + 0.08, wy), 0.8],
        [...P(tx + 0.1, ty), 0.3],
      ],
      { w: s * 0.035, c: dim(c, 0.55 * k), dry: 0.4, ...o },
    );
    for (let i = 0; i < 11; i++) {
      const j = i / 10,
        a =
          j < 0.5
            ? [mix(rx, wx, j * 2) + 0.03, mix(ry, wy, j * 2)]
            : [mix(wx, tx, j * 2 - 1) + 0.06, mix(wy, ty, j * 2 - 1)],
        l = len * (0.3 + 0.26 * Math.sin(j * 2.6)),
        an = mix(2.75, up > 0 ? 4.0 : 2.3, j * j),
        q = [a[0] + Math.cos(an) * l, a[1] + Math.sin(an) * l],
        dark = j > 0.45 || j < 0.22;
      S.stroke(
        [
          [...P(a[0], a[1]), 0.35],
          [...P(mix(a[0], q[0], 0.6), mix(a[1], q[1], 0.6) + 0.008), 1],
          [...P(q[0], q[1]), 0.1],
        ],
        { w: s * 0.046, c: dim(c, (dark ? 0.95 : 0.2) * k), dry: 0.7, seed: i * 1.3, step: 2, ...o },
      );
    }
  };
  wing(0.05, -0.06, f * 0.9 + 0.12, 0.62, 0.5, 0.05);
  S.stroke(
    [
      [...P(-0.34, 0.05), 0.1],
      [...P(-0.86, 0.09 - f * 0.01), 0.4],
      [...P(-1.02, 0.1), 0.1],
    ],
    { w: s * 0.022, c, dry: 0.3, ...o },
  );
  S.stroke(
    [
      [...P(-0.34, 0.03), 0.1],
      [...P(-0.84, 0.055), 0.4],
      [...P(-0.98, 0.05), 0.1],
    ],
    { w: s * 0.02, c, dry: 0.3, ...o },
  );
  S.stroke(
    [
      [...P(-0.4, 0.04), 0.1],
      [...P(-0.12, 0.02), 0.95],
      [...P(0.16, -0.02), 0.8],
      [...P(0.3, -0.05), 0.25],
    ],
    { w: s * 0.2, c, k: 0.13, soft: 0.35, side: 0.8, ...o },
  );
  S.stroke(
    [
      [...P(-0.36, 0.055), 0.1],
      [...P(-0.1, 0.085), 0.4],
      [...P(0.16, 0.055), 0.3],
      [...P(0.3, -0.01), 0.1],
    ],
    { w: s * 0.02, c: dim(c, 0.5), dry: 0.5, ...o },
  );
  for (let i = 0; i < 4; i++)
    S.stroke(
      [
        [...P(-0.2, 0.01 + i * 0.016), 0.3],
        [...P(-0.44 - i * 0.02, 0.02 + i * 0.025), 0.8],
        [...P(-0.54, 0.05 + i * 0.03), 0.1],
      ],
      { w: s * 0.035, c, dry: 0.7, ...o },
    );
  S.stroke(
    [
      [...P(0.24, -0.035), 0.8],
      [...P(0.42, -0.065), 0.75],
      [...P(0.6, -0.045), 0.55],
      [...P(0.74, -0.085), 0.7],
      [...P(0.79, -0.092), 0.5],
    ],
    { w: s * 0.046, c, dry: 0.15, ...o },
  );
  S.stroke(
    [
      [...P(0.79, -0.09), 0.8],
      [...P(0.94, -0.072), 0.1],
    ],
    { w: s * 0.02, c: dim(c, 0.7), dry: 0, ...o },
  );
  S.stroke(
    [
      [...P(0.735, -0.108), 0.6],
      [...P(0.785, -0.11), 0.6],
    ],
    { w: s * 0.034, c: red, dry: 0, step: 1, ...o },
  );
  wing(0.02, -0.04, f, 0.8, 1, -0.02);
}

// A fish seen from above, along a bent spine, head first
export function koi(S, sp, s, { c = SUMI, red = VERM, kind = 0, wag = 0, shade = 1 } = {}) {
  const o = { at: 0, take: 0 },
    n = sp.length - 1,
    at = (u) => {
      const j = clamp(u) * n,
        i = Math.min(n - 1, Math.floor(j));
      return L(sp[i], sp[i + 1], j - i);
    },
    dir = (u) => {
      const a = at(Math.max(0, u - 0.04)),
        b = at(Math.min(1, u + 0.04)),
        l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
      return [(b[0] - a[0]) / l, (b[1] - a[1]) / l];
    },
    off = (u, d) => {
      const p = at(u),
        q = dir(u);
      return [p[0] - q[1] * d * s, p[1] + q[0] * d * s];
    },
    W = (u) =>
      0.105 * Math.pow(Math.sin(Math.PI * Math.pow(clamp(u * 0.93 + 0.07), 0.56)), 0.8) * (1 - 0.3 * u);
  if (shade)
    S.stroke(
      [0, 0.2, 0.45, 0.7, 0.9].map((u) => {
        const p = at(u);
        return [p[0] + s * 0.1, p[1] + s * 0.2, W(u) / 0.1];
      }),
      { w: s * 0.26, c, k: 0.09, soft: 0.8, ...o },
    );
  for (const m of [-1, 1]) {
    const a = off(0.24, m * 0.085),
      d = dir(0.24),
      f = 0.75 + 0.25 * Math.sin(wag * 0.5 + m);
    for (let i = 0; i < 6; i++) {
      const t = m * (1.05 - i * 0.17) * f,
        e = [
          a[0] + (d[0] * Math.cos(t) - d[1] * Math.sin(t)) * s * 0.21,
          a[1] + (d[1] * Math.cos(t) + d[0] * Math.sin(t)) * s * 0.21,
        ];
      S.stroke(
        [
          [...a, 0.3],
          [...L(a, e, 0.6), 0.9],
          [...e, 0.3],
        ],
        { w: s * 0.05, c: dim(kind === 2 ? c : red, 0.16), dry: 0.9, seed: i, step: 2, ...o },
      );
    }
    const b = off(0.6, m * 0.06),
      d2 = dir(0.6);
    for (let i = 0; i < 3; i++) {
      const t = m * (0.75 - i * 0.2),
        e = [
          b[0] + (d2[0] * Math.cos(t) - d2[1] * Math.sin(t)) * s * 0.11,
          b[1] + (d2[1] * Math.cos(t) + d2[0] * Math.sin(t)) * s * 0.11,
        ];
      S.stroke(
        [
          [...b, 0.4],
          [...e, 0.4],
        ],
        { w: s * 0.035, c: dim(red, 0.14), dry: 0.8, step: 2, ...o },
      );
    }
  }
  const T = at(1),
    dT = dir(1),
    base = Math.atan2(dT[1], dT[0]);
  for (let i = 0; i < 9; i++) {
    const t = (i - 4) * 0.125 + Math.sin(wag) * 0.22,
      l = s * (0.2 + (0.1 * Math.abs(i - 4)) / 4),
      e = [T[0] + Math.cos(base + t) * l, T[1] + Math.sin(base + t) * l],
      md = [T[0] + Math.cos(base + t * 0.6) * l * 0.5, T[1] + Math.sin(base + t * 0.6) * l * 0.5];
    S.stroke(
      [
        [...at(0.93), 0.4],
        [...md, 0.8],
        [...e, 0.3],
      ],
      { w: s * 0.042, c: dim(kind === 2 ? c : red, 0.3), dry: 1, seed: i * 2, step: 2, ...o },
    );
  }
  S.stroke(
    [0, 0.1, 0.25, 0.45, 0.65, 0.85, 1].map((u) => [...at(u), clamp(W(u) / 0.105, 0.16, 1)]),
    { w: s * 0.215, c, k: kind === 2 ? 0.34 : 0.07, soft: -0.3, ...o },
  );
  const patch =
    kind === 1
      ? [
          [0.02, 0.15, 0.75, 0],
          [0.27, 0.52, 0.95, 0.1],
          [0.64, 0.84, 0.8, -0.1],
        ]
      : kind === 0
        ? [[0.0, 0.92, 0.92, 0]]
        : kind === 3
          ? [[0.04, 0.17, 0.7, 0]]
          : [];
  patch.forEach(([a, b, w, d], i) =>
    S.stroke(
      [0, 0.33, 0.66, 1].map((j) => {
        const u = mix(a, b, j),
          p = off(u, d * W(u));
        return [...p, clamp((W(u) / 0.105) * (j === 0 || j === 1 ? 0.75 : 1), 0.15, 1)];
      }),
      { w: s * 0.2 * w, c: red, k: kind === 0 ? 0.42 : 0.6, soft: -0.4, seed: i * 3 + kind, ...o },
    ),
  );
  if (kind === 1 || kind === 3)
    for (const [u, d] of [
      [0.22, 0.5],
      [0.45, -0.6],
      [0.58, 0.4],
    ])
      S.stroke(
        [
          [...off(u, d * W(u)), 0.6],
          [...off(u + 0.07, d * W(u + 0.07) * 0.7), 0.4],
        ],
        { w: s * 0.05, c, dry: 0.5, step: 1.5, ...o },
      );
  S.stroke(
    [0.24, 0.4, 0.56, 0.68].map((u, i) => [...at(u), [0.2, 0.8, 0.6, 0.1][i]]),
    { w: s * 0.032, c: dim(c, 0.75), dry: 0.9, ...o },
  );
  for (const m of [-1, 1]) {
    S.stroke(
      [0, 0.1, 0.25, 0.5, 0.75, 0.95].map((u) => [...off(u, m * W(u)), 0.5]),
      { w: s * 0.011, c: dim(c, 0.45), dry: 0.4, ...o },
    );
    const e = off(0.055, m * W(0.055) * 0.82);
    S.stroke(
      [
        [...e, 1],
        [e[0] + 0.5, e[1], 1],
      ],
      { w: s * 0.024, c, dry: 0, step: 0.5, ...o },
    );
    const b = off(0.0, m * 0.02),
      d = dir(0),
      q = [b[0] - d[0] * s * 0.05 - d[1] * m * s * 0.035, b[1] - d[1] * s * 0.05 + d[0] * m * s * 0.035];
    S.stroke(
      [
        [...b, 0.6],
        [...q, 0.1],
      ],
      { w: s * 0.01, c: dim(c, 0.7), dry: 0, step: 1.5, ...o },
    );
  }
}

export function pad(S, x, y, r, a, { c = PINE, k = 0.5 } = {}) {
  disc(S, x + r * 0.1, y + r * 0.22, r, { c: SUMI, k: 0.07, soft: 0.6 });
  disc(S, x, y, r, { c, k, soft: -0.4 });
  S.stroke(
    [
      [x, y, 0.1],
      [x + Math.cos(a) * r * 0.6, y + Math.sin(a) * r * 0.6, 0.7],
      [x + Math.cos(a) * r * 1.2, y + Math.sin(a) * r * 1.2, 1],
    ],
    { w: r * 0.5, soft: -0.1, resist: 1, k: 1 },
  );
  for (let i = 1; i < 9; i++) {
    const t = a + (i * TAU) / 9;
    S.stroke(
      [
        [x + Math.cos(a) * r * 0.1, y + Math.sin(a) * r * 0.1, 0.6],
        [x + Math.cos(t) * r * 0.82, y + Math.sin(t) * r * 0.82, 0.1],
      ],
      { w: r * 0.045, c: dim(c, 0.95), dry: 0.8 },
    );
  }
}

// The big one, breaking to the right. x, y: the eye of the curl
export function breaker(S, x, y, R, { c = INDIGO, w1 = 1e3 } = {}) {
  const rn = rng(77),
    O = [
      [-2.6, 1.75],
      [-1.9, 1.45],
      [-1.45, 0.95],
      [-1.1, 0.3],
      [-0.78, -0.34],
      [-0.32, -0.8],
      [0.22, -0.98],
      [0.7, -0.82],
      [1.02, -0.42],
      [1.1, -0.02],
    ],
    I = [
      [-2.6, 2.6],
      [-1.2, 2.45],
      [-0.3, 2.1],
      [-0.12, 1.45],
      [-0.3, 0.75],
      [-0.28, 0.16],
      [0.02, -0.24],
      [0.4, -0.34],
      [0.72, -0.2],
      [0.98, 0.06],
    ],
    pt = (A, t) => {
      const j = clamp(t) * (A.length - 1),
        i = Math.min(A.length - 2, Math.floor(j)),
        f = j - i,
        g = (q) => A[clamp(q, 0, A.length - 1)],
        a = g(i - 1),
        b = g(i),
        d = g(i + 1),
        e = g(i + 2);
      return [0, 1].map(
        (k) =>
          0.5 *
          (2 * b[k] +
            (d[k] - a[k]) * f +
            (2 * a[k] - 5 * b[k] + 4 * d[k] - e[k]) * f * f +
            (3 * b[k] - a[k] - 3 * d[k] + e[k]) * f * f * f),
      );
    },
    at = (v, t) => {
      const a = pt(O, t),
        b = pt(I, t);
      return [x + mix(a[0], b[0], v) * R, y + mix(a[1], b[1], v) * R];
    };
  // the trough and the swell behind it
  const sea = [],
    ft = [];
  for (let i = 0; i <= 40; i++) {
    const u = i / 40,
      X = mix(x - R * 0.35, w1, u);
    sea.push([X, y + R * (1.42 - 0.34 * Math.sin(u * 3.0 + 0.5) * u + 0.05 * wave1(u * 9, 2))]);
    ft.push([X, y + R * 3]);
  }
  S.band(sea, ft, { c, k: 0.46, soft: -0.05, side: -0.55, scale: R * 0.3 });
  for (let i = 0; i < 9; i++) {
    const q = sea
      .filter((_, j) => j % 4 === 0)
      .slice(i % 3)
      .map((p, j, a) => [
        p[0],
        p[1] + R * (0.07 + i * 0.13) + Math.sin(j * 1.3 + i) * R * 0.02,
        Math.sin(((j + 0.5) / a.length) * Math.PI) * (0.5 + 0.5 * rn()),
      ]);
    S.stroke(q, { w: R * (0.05 + 0.06 * rn()), c: dim(c, 0.5 + 0.5 * rn()), dry: 0.35, seed: i, take: 0.2 });
  }
  const row = (v) => Array.from({ length: 40 }, (_, i) => at(v, i / 39));
  S.band(row(0), row(1), { c, k: 0.2, soft: -0.05, scale: R * 0.3, take: 0.6 });
  const n = 13;
  for (let j = 0; j < n; j++) {
    const v = (j + 0.5) / n,
      wd = j % 3 === 1 ? 0.45 : 1;
    S.stroke(
      Array.from({ length: 12 }, (_, i) => {
        const t = (i / 11) * (0.99 - 0.1 * (j % 2));
        return [
          ...at(v + 0.012 * Math.sin(i * 1.7 + j), t),
          clamp((0.35 + 0.65 * Math.sin((1 - t) * 2.2)) * (t > 0.85 ? (1.02 - t) * 5 : 1), 0.08, 1),
        ];
      }),
      {
        w: R * 0.135 * wd,
        c: dim(c, [1.05, 0.55, 0.85][j % 3] * (1 - 0.25 * v)),
        dry: 0.1,
        seed: j * 1.7,
        take: 0.35,
      },
    );
  }
  // foam: the paper left bare, with a thin line round it
  const foam = [],
    hook = (px, py, r, a, m) => {
      const P = [0, 1, 2, 3, 4, 5, 6].map((i) => {
        const t = i / 6,
          an = a + m * t * 3.6,
          rr = r * (1 - t * 0.62);
        return [
          px + Math.cos(a) * r * 0.9 + Math.cos(an - m * 1.7) * rr,
          py + Math.sin(a) * r * 0.9 + Math.sin(an - m * 1.7) * rr,
        ];
      });
      foam.push([[[px, py, 0.9], ...P.map((p, i) => [...p, 0.8 - i * 0.1])], r]);
    };
  for (let i = 0; i < 30; i++) {
    const t = 0.5 + (i / 29) * 0.5,
      a = at(-0.02, t),
      b = at(0.02, Math.min(1, t + 0.02)),
      an = Math.atan2(b[1] - a[1], b[0] - a[0]);
    disc(S, a[0], a[1] + R * 0.02, R * (0.055 + 0.045 * rn()), { soft: -0.1, k: 1, resist: 1, take: 0.01 });
    if (t > 0.6) hook(a[0], a[1], R * (0.055 + 0.07 * rn()) * (0.6 + t * 0.6), an + (0.2 + rn() * 0.9), 1);
  }
  for (let i = 0; i < 10; i++) {
    const p = at(i / 9, 1);
    hook(p[0], p[1], R * (0.07 + 0.05 * rn()), 0.9 + rn() * 0.8, 1);
  }
  for (const [p, r] of foam) S.stroke(p, { w: r * 1.05, soft: -0.1, k: 1, resist: 1, take: 0.02 });
  for (const [p, r] of foam) S.stroke(p.slice(1), { w: r * 0.22, c: dim(c, 0.9), dry: 0.3, take: 0.03 });
  for (let i = 0; i < 16; i++) {
    const t = 0.48 + (i / 15) * 0.5,
      a = at(0.05 + 0.03 * rn(), t),
      b = at(0.05, Math.min(1, t + 0.035)),
      m = L(a, b, 0.5);
    S.stroke(
      [
        [a[0], a[1], 0.5],
        [m[0], m[1] + R * 0.025, 0.7],
        [b[0], b[1], 0.1],
      ],
      { w: R * 0.02, c: dim(c, 0.8), dry: 0.5, take: 0.01 },
    );
  }
  for (let i = 0; i < 46; i++) {
    const a = -1.2 + rn() * 1.7,
      d = R * (0.15 + rn() * rn() * 0.62),
      X = x + R * 0.72 + Math.cos(a) * d,
      Y = y - R * 0.62 + Math.sin(a) * d;
    S.stroke(
      [
        [X, Y, 1],
        [X + 0.5, Y + 0.5, 1],
      ],
      { w: R * (0.008 + rn() * rn() * 0.035), c, dry: 0, step: 0.5, take: 0.01, k: 0.7 + rn() * 0.5 },
    );
  }
  return { at, sea };
}

export function boat(S, x, y, s, { c = SUMI } = {}) {
  S.stroke(
    [
      [x - s, y - s * 0.2, 0.2],
      [x - s * 0.6, y + s * 0.02, 0.8],
      [x, y + s * 0.09, 1],
      [x + s * 0.6, y + s * 0.02, 0.8],
      [x + s * 1.05, y - s * 0.24, 0.15],
    ],
    { w: s * 0.17, c, dry: 0.3 },
  );
  S.stroke(
    [
      [x - s * 0.1, y - s * 0.05, 0.6],
      [x - s * 0.14, y - s * 0.35, 1],
      [x - s * 0.06, y - s * 0.5, 0.5],
    ],
    { w: s * 0.2, c: dim(c, 0.7), dry: 0.3 },
  );
  S.stroke(
    [
      [x - s * 0.24, y - s * 0.56, 0.3],
      [x - s * 0.06, y - s * 0.68, 1],
      [x + s * 0.12, y - s * 0.55, 0.3],
    ],
    { w: s * 0.12, c, dry: 0.2 },
  );
  S.stroke(
    [
      [x, y - s * 0.38, 0.5],
      [x + s * 0.7, y - s * 0.95, 0.5],
      [x + s * 1.35, y - s * 1.02, 0.1],
    ],
    { w: s * 0.028, c, dry: 0 },
  );
  S.stroke(
    [
      [x + s * 1.33, y - s * 1.0, 0.4],
      [x + s * 1.42, y - s * 0.3, 0.4],
      [x + s * 1.42, y + s * 0.22, 0.3],
    ],
    { w: s * 0.01, c: dim(c, 0.6), dry: 0 },
  );
  for (const [a, b, d] of [
    [-0.8, 0.9, 0.26],
    [-0.3, 1.3, 0.36],
    [1.2, 1.65, 0.22],
  ])
    S.stroke(
      [
        [x + a * s, y + d * s, 0.1],
        [x + ((a + b) / 2) * s, y + (d + 0.02) * s, 0.8],
        [x + b * s, y + d * s, 0.1],
      ],
      { w: s * 0.04, c: dim(c, 0.35), dry: 1 },
    );
}

// Sitting, looking at you. tail: swing, look: -1..1, blink: 0..1
export function cat(
  S,
  x,
  y,
  s,
  { c = SUMI, eye = GOLD, tail = 0, look = [0, 0], blink = 0, at = 0, happy = 0 } = {},
) {
  const o = { at, take: 0.25 },
    P = (a, b, p = 1) => [x + a * s, y + b * s, p],
    tw = Math.sin(tail) * 0.06,
    bare = { soft: -0.1, resist: 1, k: 1, ...o };
  S.stroke(
    [
      P(0.2, -0.06, 0.7),
      P(0.46, -0.02, 0.9),
      P(0.7, -0.14, 0.9),
      P(0.76 + tw, -0.38, 0.85),
      P(0.62 + tw * 2, -0.56, 0.7),
      P(0.7 + tw * 3, -0.74, 0.3),
    ],
    { w: s * 0.13, c, dry: 0.85, ...o },
  );
  S.stroke([P(0.02, -0.78, 0.55), P(0.04, -0.55, 0.72), P(0.07, -0.28, 1), P(0.06, -0.12, 0.95)], {
    w: s * 0.66,
    c,
    dry: 0.25,
    ...o,
    seed: 3,
  });
  S.stroke([P(0.0, -0.8, 0.6), P(0.01, -0.4, 0.9), P(0.0, -0.02, 0.9)], {
    w: s * 0.3,
    c,
    dry: 0.2,
    ...o,
    seed: 5,
  });
  S.stroke([P(0.3, -0.3, 0.7), P(0.35, -0.12, 1), P(0.18, -0.01, 0.8), P(0.06, 0.0, 0.4)], {
    w: s * 0.24,
    c,
    dry: 0.3,
    ...o,
    seed: 6,
  });
  for (const m of [-1, 1])
    S.stroke([P(m * 0.09 - 0.02, -0.42, 0.5), P(m * 0.1 - 0.03, -0.16, 0.9), P(m * 0.12 - 0.04, 0.0, 1)], {
      w: s * 0.13,
      c,
      dry: 0.15,
      ...o,
      seed: 7 + m,
    });
  S.stroke([P(-0.13, -0.9, 0.95), P(0.0, -0.885, 1), P(0.13, -0.9, 0.95)], {
    w: s * 0.4,
    c,
    dry: 0,
    ...o,
    seed: 2,
  });
  for (const m of [-1, 1])
    S.stroke([P(m * 0.15, -0.98, 1), P(m * 0.2, -1.1, 0.8), P(m * 0.235 + tw * 0.15, -1.23, 0.1)], {
      w: s * 0.2,
      c,
      dry: 0,
      ...o,
      seed: 4 + m,
    });
  const op = 1 - blink;
  for (const m of [-1, 1]) {
    const ex = m * 0.112,
      ey = -0.915;
    if (op > 0.25 && !happy) {
      S.stroke(
        [P(ex - 0.052, ey + m * 0.008, 0.55), P(ex, ey - 0.008, 1), P(ex + 0.052, ey - m * 0.008, 0.55)],
        { w: s * 0.105 * op, ...bare },
      );
      S.stroke(
        [P(ex - 0.046, ey + m * 0.008, 0.5), P(ex, ey - 0.006, 1), P(ex + 0.046, ey - m * 0.008, 0.5)],
        { w: s * 0.092 * op, c: eye, soft: -0.3, k: 0.6, ...o },
      );
      S.stroke(
        [
          P(ex + look[0] * 0.022, ey - 0.03 * op + look[1] * 0.01, 0.8),
          P(ex + look[0] * 0.022, ey + 0.026 * op + look[1] * 0.01, 0.8),
        ],
        { w: s * 0.034, c, dry: 0, ...o, step: 1 },
      );
    } else
      S.stroke(
        [
          P(ex - 0.055, ey + (happy ? 0.015 : -0.01), 0.3),
          P(ex, ey + (happy ? -0.022 : 0.018), 0.8),
          P(ex + 0.055, ey + (happy ? 0.015 : -0.01), 0.3),
        ],
        { w: s * 0.022, ...bare },
      );
    S.stroke([P(m * 0.165, -1.0, 0.8), P(m * 0.195, -1.09, 0.5), P(m * 0.215, -1.16, 0.1)], {
      w: s * 0.05,
      ...bare,
      soft: 0.2,
      k: 0.35,
    });
    for (let i = 0; i < 3; i++) {
      S.stroke(
        [
          P(m * 0.07, -0.825 + i * 0.012, 0.5),
          P(m * 0.2, -0.835 + i * 0.026, 0.6),
          P(m * 0.36, -0.86 + i * 0.055, 0.1),
        ],
        { w: s * 0.01, ...bare },
      );
      S.stroke(
        [
          P(m * 0.17, -0.832 + i * 0.024, 0.4),
          P(m * 0.27, -0.845 + i * 0.04, 0.6),
          P(m * 0.4, -0.87 + i * 0.062, 0.1),
        ],
        { w: s * 0.011, c, dry: 0.2, ...o },
      );
    }
  }
  S.stroke([P(-0.018, -0.846, 1), P(0.018, -0.846, 1)], { w: s * 0.034, ...bare });
  S.stroke([P(-0.016, -0.846, 1), P(0.016, -0.846, 1)], { w: s * 0.03, c: ROSE, k: 0.9, soft: -0.1, ...o });
  for (const m of [-1, 1])
    S.stroke([P(0, -0.826, 0.5), P(m * 0.022, -0.8, 0.7), P(m * 0.05, -0.81, 0.2)], {
      w: s * 0.012,
      ...bare,
    });
  S.stroke([P(-0.015, -0.3, 0.4), P(-0.022, -0.12, 0.7), P(-0.012, 0.0, 0.3)], {
    w: s * 0.014,
    ...bare,
    k: 0.7,
  });
}

export function fizz(S, x, y, s, { hop = 0, at = 0, fish = 0, dir = 1 } = {}) {
  const c = ink('#2f86c9'),
    d = ink('#163a6b'),
    o = { at, take: 0.2 },
    bare = { soft: -0.1, resist: 1, k: 1, ...o },
    P = (a, b, p = 1) => [x + a * s * dir, y + (b - Math.abs(hop) * 0.06) * s, p];
  for (const m of [-1, 1])
    S.stroke([P(m * 0.12, 0.0, 0.7), P(m * 0.19 + 0.03, 0.02, 0.8)], { w: s * 0.11, c: GOLD, dry: 0, ...o });
  S.stroke([P(0, -0.86, 0.7), P(0, -0.6, 0.82), P(0, -0.3, 1), P(0, -0.12, 0.9)], {
    w: s * 0.6,
    c: dim(c, 0.9),
    dry: 0.1,
    ...o,
  });
  S.stroke([P(0.03, -0.6, 0.6), P(0.03, -0.38, 0.95), P(0.03, -0.12, 0.85)], { w: s * 0.42, ...bare });
  for (const m of [-1, 1])
    S.stroke(
      [
        P(m * 0.24, -0.56, 0.5),
        P(m * (0.36 + hop * 0.05), -0.36 - hop * 0.1, 1),
        P(m * (0.4 + hop * 0.1), -0.18 - hop * 0.2, 0.2),
      ],
      { w: s * 0.16, c: d, dry: 0.4, ...o },
    );
  for (const m of [-1, 1]) {
    const a = P(m * 0.085 + 0.04, -0.8),
      b = P(m * 0.085 + 0.055, -0.795);
    disc(S, a[0], a[1], s * 0.068, bare);
    disc(S, b[0], b[1], s * 0.03, { soft: -0.1, c: SUMI, k: 1.1, ...o });
  }
  const bk = [P(0.03, -0.72, 0.9), P(0.13, -0.7, 0.7), P(0.2, -0.68, 0.1)];
  S.stroke(bk, { w: s * 0.11, ...bare });
  S.stroke(bk, { w: s * 0.1, c: GOLD, dry: 0, ...o });
  for (const a of [-0.06, 0.0, 0.06])
    S.stroke([P(a * 0.5, -1.06, 0.6), P(a * 1.6 - 0.04, -1.2, 0.1)], { w: s * 0.05, c: d, dry: 0.2, ...o });
  if (fish) {
    const f = (a, b, p) => [x + (a * 0.8 + 0.62) * s * dir, y + (b * 0.8 - 0.34) * s, p],
      e = f(-0.26, -0.03);
    S.stroke([f(-0.42, 0, 0.1), f(-0.1, -0.03, 1), f(0.2, 0, 0.8), f(0.4, 0.02, 0.15)], {
      w: s * 0.2,
      c: VERM,
      dry: 0.3,
      ...o,
    });
    for (const m of [-1, 1])
      S.stroke([f(0.36, 0.01, 0.4), f(0.52, m * 0.1, 0.8)], { w: s * 0.08, c: VERM, dry: 0.6, ...o });
    disc(S, e[0], e[1], s * 0.016, { soft: -0.1, c: SUMI, k: 1, ...o });
  }
}

// The studio's mark: a cracked black bomb on an orange disc in an ivory ring. t: seconds since the fuse was lit
export function bomb(S, x, y, r, { orange = ink('#ff5a1f'), t = 0, at = S.t, spark = 1 } = {}) {
  const u = r / 31.5,
    P = (a, b, p = 1) => [x + a * u, y + b * u, p],
    K = ink('#111215', 1.05),
    cx = -3.5 + (t ? Math.sin(t * 60) * 0.3 : 0),
    cy = 4,
    bare = { soft: -0.05, resist: 1, k: 1 };
  disc(S, x, y, r, { ...bare, at, take: 0.2 });
  disc(S, x, y, r * 0.826, { c: orange, k: 1, soft: -0.2, at, take: 0.3, seed: 3 });
  disc(S, ...P(cx, cy).slice(0, 2), 15.4 * u, {
    c: K,
    k: 1.7,
    soft: -0.05,
    at: at + 0.2,
    take: 0.3,
    seed: 1,
  });
  const sp = [];
  for (let i = 0; i <= 46; i++) {
    const a = (i / 46) * TAU * 2.35 + 2.2,
      q = 14.6 * (1 - (0.82 * i) / 46);
    sp.push(P(cx + Math.cos(a) * q, cy + Math.sin(a) * q, 0.85 + 0.15 * Math.sin(i)));
  }
  S.stroke(sp, { w: 5.4 * u, c: dim(K, 1.25), dry: 0.5, at: at + 0.3, take: 0.7 });
  S.stroke([P(cx + 6.9, -9.2, 1), P(cx + 11.7, -13.6, 1)], {
    w: 9.6 * u,
    c: dim(K, 1.2),
    dry: 0,
    flat: 1,
    at: at + 0.8,
    take: 0.2,
  });
  S.stroke([P(cx - 10, cy - 6.5, 0.2), P(cx - 7.6, cy - 9.6, 1), P(cx - 3.6, cy - 11.6, 0.2)], {
    w: 1.7 * u,
    ...bare,
    k: 0.85,
    at: at + 0.9,
  });
  const cr = [P(8.9, -6), P(5.7, -2.7), P(2.2, -2.6), P(-0.6, 1.5), P(-2.3, 1.9)];
  S.stroke(
    cr.flatMap((p, i) =>
      i ? [L(cr[i - 1], p, 0.08), L(cr[i - 1], p, 0.92)].map((q) => [...q, 1.1 - i * 0.2]) : [p],
    ),
    { w: 1.8 * u, ...bare, at: at + 1 },
  );
  if (spark) {
    const X = 15,
      Y = -16.5,
      z = 7.2 * (t ? 1 + 0.25 * Math.sin(t * 43) : 1);
    for (const [w, res] of [
      [7.4, 0],
      [3.7, 1],
    ])
      for (let i = 0; i < 3; i++) {
        const a = Math.PI / 2 + (i * Math.PI) / 3 + (t ? t * 3 : 0);
        S.stroke(
          [P(X - Math.cos(a) * z, Y - Math.sin(a) * z), P(X, Y), P(X + Math.cos(a) * z, Y + Math.sin(a) * z)],
          res
            ? { w: w * u, ...bare, flat: 1, at: at + 1.1 }
            : { w: w * u, c: dim(K, 1.2), dry: 0, flat: 1, at: at + 1.05 },
        );
      }
    disc(S, ...P(X, Y).slice(0, 2), 1.7 * u, { c: orange, k: 1, soft: -0.1, at: at + 1.2 });
  }
}

export function bamboo(
  S,
  x,
  y,
  h,
  w,
  { c = SUMI, lean = 0.05, sway = 0, seed = 1, leaves = 1, k = 1, at = 0, skip = [] } = {},
) {
  const R = rng(seed * 53 + 9),
    n = 6,
    P = (f) => [x + lean * h * f + sway * h * f * f * 0.04, y - h * f];
  for (let i = 0; i < n; i++) {
    const a = P(i / n + 0.006),
      b = P((i + 1) / n - 0.006);
    S.stroke(
      [
        [...a, 1],
        [...L(a, b, 0.1), 0.82],
        [...L(a, b, 0.5), 0.74],
        [...L(a, b, 0.9), 0.82],
        [...b, 1],
      ],
      { w: w * (1 - (0.25 * i) / n), c: dim(c, 0.42 * k), dry: 0.75, seed: seed + i, at, take: 0.2 },
    );
    S.stroke(
      [
        [b[0] - w * 0.55, b[1] - w * 0.02, 0.5],
        [b[0], b[1] + w * 0.12, 0.9],
        [b[0] + w * 0.55, b[1] - w * 0.1, 0.3],
      ],
      { w: w * 0.16, c: dim(c, k), dry: 0.2, at, take: 0.05 },
    );
  }
  if (leaves)
    for (let i = 2; i <= n; i++)
      for (const m of [-1, 1]) {
        if (R() < 0.25 || (m < 0 && skip.includes(i))) continue;
        const p = P(i / n),
          l = h * (0.13 + R() * 0.1),
          q = [p[0] + m * l, p[1] - l * (0.35 + R() * 0.3) + sway * m * 4];
        S.stroke(
          [
            [...p, 0.5],
            [...L(p, q, 0.5), 0.5],
            [...q, 0.3],
          ],
          { w: w * 0.13, c: dim(c, 0.8 * k), dry: 0.5, at, take: 0.06 },
        );
        for (let g = 0; g < 3; g++) {
          const o = L(p, q, 0.45 + g * 0.28);
          for (let j = 0; j < 4; j++) {
            const an = 1.35 - m * (j - 0.6) * 0.42 + (R() - 0.5) * 0.3 + sway * 0.1,
              l2 = h * (0.085 + R() * 0.07);
            S.stroke(
              [
                [...o, 0.15],
                [o[0] + Math.cos(an) * l2 * 0.38, o[1] + Math.sin(an) * l2 * 0.38, 1],
                [o[0] + Math.cos(an + sway * 0.05) * l2, o[1] + Math.sin(an + sway * 0.05) * l2, 0.02],
              ],
              { w: w * 0.52, c: dim(c, (0.55 + R() * 0.55) * k), dry: 0.45, seed: R() * 9, at, take: 0.03 },
            );
          }
        }
      }
}

export function sparrow(S, x, y, s, { c = SUMI, dir = 1, hop = 0, at = 0 } = {}) {
  const o = { at, take: 0.1 },
    P = (a, b, p) => [x + a * s * dir, y + (b - hop * 0.1) * s, p],
    e = P(0.29, -0.32);
  S.stroke([P(-0.3, 0.02, 0.3), P(-0.06, 0.06, 1), P(0.18, -0.1, 0.8), P(0.26, -0.22, 0.5)], {
    w: s * 0.42,
    c: SEPIA,
    k: 0.3,
    soft: -0.3,
    ...o,
  });
  S.stroke([P(0.18, -0.3, 0.8), P(0.28, -0.29, 0.9)], { w: s * 0.26, c: SEPIA, k: 0.75, soft: -0.2, ...o });
  S.stroke([P(0.16, -0.14, 0.4), P(-0.12, 0.0, 1), P(-0.42, 0.12, 0.2)], { w: s * 0.2, c, dry: 0.8, ...o });
  S.stroke([P(-0.32, 0.08, 0.4), P(-0.66, 0.2, 0.7), P(-0.78, 0.24, 0.2)], {
    w: s * 0.11,
    c,
    dry: 0.7,
    ...o,
  });
  S.stroke([P(0.36, -0.28, 0.8), P(0.5, -0.24, 0.1)], { w: s * 0.08, c, dry: 0, ...o });
  disc(S, e[0], e[1], s * 0.028, { c, k: 1, soft: -0.1, ...o });
  for (const a of [-0.02, 0.1])
    S.stroke([P(a, 0.14, 0.5), P(a + 0.03, 0.3, 0.4)], { w: s * 0.03, c, dry: 0, ...o });
}

export function enso(
  S,
  x,
  y,
  r,
  w,
  { c = SUMI, from = 2.2, dry = 0.62, sweep = 5.9, take = 1.4, at = S.t } = {},
) {
  const p = [];
  for (let i = 0; i <= 26; i++) {
    const f = i / 26,
      a = from + f * sweep;
    p.push([
      x + Math.cos(a) * r * (1 + 0.03 * Math.sin(f * 5)),
      y + Math.sin(a) * r * (0.97 + 0.03 * f),
      f < 0.06 ? 0.7 + f * 5 : 1 - 0.45 * f * f,
    ]);
  }
  S.stroke(p, { w, c, dry, take, at, seed: 4.3 });
}

export function seal(S, x, y, s, { c = VERM, at = S.t } = {}) {
  S.stroke(
    [
      [x, y - s * 0.02, 1],
      [x, y + s * 0.02, 1],
    ],
    { w: s, c, k: 0.95, soft: -0.06, flat: 1, at, take: 0.02 },
  );
  const o = { w: s * 0.09, soft: -0.02, resist: 1, k: 1, at, take: 0.01 },
    P = (a, b) => [x + a * s * 0.8, y + b * s * 0.8, 1];
  S.stroke([P(-0.3, 0.32), P(-0.3, -0.02), P(-0.3, -0.36)], o);
  S.stroke([P(-0.3, -0.36), P(-0.1, -0.34), P(-0.04, -0.18), P(-0.12, -0.02), P(-0.3, 0.0)], o);
  S.stroke(
    [
      P(0.32, -0.14),
      P(0.24, -0.32),
      P(0.1, -0.2),
      P(0.07, 0.08),
      P(0.16, 0.3),
      P(0.32, 0.24),
      P(0.33, 0.06),
      P(0.2, 0.06),
    ],
    o,
  );
}
