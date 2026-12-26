/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Land you could stand on, from any shape: a grassy cap that hangs over striped earth, lit from the upper left.
import { Px, ramp, rng, clamp } from './px.js';

export const GRASS = ramp('0b3546 12645c 1b9457 4fc04b a4e04e f0fa8c'),
  EARTH = ramp('3a1236 74264c b0433f e0753c f8ac52 ffdf8e'),
  CREAM = ramp('3a1236 87345a c85c56 ee9560 ffc880 fff0b8'),
  SNOW = ramp('2a3a78 5b79c0 8fb4e6 c4e0f8 eef9ff ffffff'),
  ROCK = ramp('2b1f4a 4a3f78 6f6ba4 9c9fca c9d2e8 f2f6fb');

/* shapes: a path of straight pieces with rounded corners, and how far a point is from it */
export function path(P, R = 0) {
  if (!R) return P;
  const out = [P[0]];
  for (let i = 1; i < P.length - 1; i++) {
    const [a, b, c] = [P[i - 1], P[i], P[i + 1]],
      la = Math.hypot(a[0] - b[0], a[1] - b[1]),
      lc = Math.hypot(c[0] - b[0], c[1] - b[1]),
      q = Math.min(R, la / 2, lc / 2),
      s = [b[0] + ((a[0] - b[0]) / la) * q, b[1] + ((a[1] - b[1]) / la) * q],
      e = [b[0] + ((c[0] - b[0]) / lc) * q, b[1] + ((c[1] - b[1]) / lc) * q];
    for (let k = 0; k <= 8; k++) {
      const t = k / 8,
        u = 1 - t;
      out.push([
        u * u * s[0] + 2 * u * t * b[0] + t * t * e[0],
        u * u * s[1] + 2 * u * t * b[1] + t * t * e[1],
      ]);
    }
  }
  out.push(P[P.length - 1]);
  return out;
}
export const away = (paths, x, y) => {
  let d = 1e9;
  for (const P of paths)
    for (let i = 1; i < P.length; i++) {
      const [x0, y0] = P[i - 1],
        [x1, y1] = P[i],
        dx = x1 - x0,
        dy = y1 - y0,
        t = clamp(((x - x0) * dx + (y - y0) * dy) / (dx * dx + dy * dy || 1)),
        q = Math.hypot(x - x0 - dx * t, y - y0 - dy * t);
      if (q < d) d = q;
    }
  return d;
};
const LETTERS = {
  P: (w, h, r) => {
    const b = h * 0.6 - r;
    return [
      [
        [r, h - r],
        [r, r],
      ],
      path(
        [
          [r, r],
          [w - r, r],
          [w - r, b],
          [r, b],
        ],
        (b - r) / 2,
      ),
    ];
  },
  R: (w, h, r) => {
    const b = h * 0.56 - r;
    return [
      [
        [r, h - r],
        [r, r],
      ],
      path(
        [
          [r, r],
          [w - r, r],
          [w - r, b],
          [r, b],
        ],
        (b - r) / 2,
      ),
      [
        [w * 0.5, b],
        [w - r, h - r],
      ],
    ];
  },
  A: (w, h, r) => [
    path(
      [
        [r, h - r],
        [w * 0.3, r],
        [w * 0.7, r],
        [w - r, h - r],
      ],
      7,
    ),
    [
      [w * 0.22, h * 0.68],
      [w * 0.78, h * 0.68],
    ],
  ],
  N: (w, h, r) => [
    [
      [r, h - r],
      [r, r],
    ],
    [
      [r, r],
      [w - r, h - r],
    ],
    [
      [w - r, h - r],
      [w - r, r],
    ],
  ],
  V: (w, h, r) => [
    path(
      [
        [r, r],
        [w * 0.5, h - r],
        [w - r, r],
      ],
      6,
    ),
  ],
  G: (w, h, r) => [
    path(
      [
        [w - r, h * 0.27],
        [w - r, r],
        [r, r],
        [r, h - r],
        [w - r, h - r],
        [w - r, h * 0.56],
        [w * 0.58, h * 0.56],
      ],
      Math.min(w, h) * 0.3,
    ),
  ],
};
export const letter = (c, w, h, r) => {
  const P = LETTERS[c](w, h, r);
  return (x, y) => away(P, x, y) - r;
};

/* the land itself. shape(x, y) is below zero inside. m: room round it for grass, roots and the outline */
export function land(
  shape,
  w,
  h,
  {
    m = 6,
    seed = 1,
    grass = GRASS,
    a = EARTH,
    b = CREAM,
    cap = 7,
    band = 7,
    tilt = 0.06,
    wave = 2.2,
    roots = true,
    flat = false,
  } = {},
) {
  const W = w + m * 2,
    H = h + m * 2,
    p = new Px(W, H),
    M = new Float32Array(W * H),
    R = rng(seed),
    S = R() * 9;
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) M[y * W + x] = shape(x + 0.5 - m, y + 0.5 - m);
  const at = (x, y) => (x < 0 || y < 0 || x >= W || y >= H ? 9 : M[y * W + x]),
    tops = new Int16Array(W).fill(-1);
  // tufts: round bunches of grass hanging over the edge
  const hang = new Float32Array(W),
    notch = new Uint8Array(W);
  {
    let x = -4 + R() * 4;
    while (x < W) {
      const q = 4 + R() * 2.6,
        L = cap - 2.5 + R() * 5;
      for (let i = Math.floor(x - q); i <= x + q; i++)
        if (i >= 0 && i < W) {
          const t = (i + 0.5 - x) / q;
          if (Math.abs(t) < 1) hang[i] = Math.max(hang[i], L * Math.sqrt(1 - t * t * 0.92));
        }
      const e = Math.round(x + q);
      if (e >= 0 && e < W) notch[e] = 1;
      x += q * 1.82;
    }
  }
  for (let x = 0; x < W; x++) {
    let up = -1;
    for (let y = 0; y < H; y++) {
      const d = at(x, y);
      if (d >= 0) {
        up = -1;
        continue;
      }
      up++;
      if (up === 0 && tops[x] < 0) tops[x] = y;
      const gx = at(x + 1, y) - at(x - 1, y),
        gy = at(x, y + 1) - at(x, y - 1),
        edge = -d,
        lit = -(gx * 0.5 + gy * 0.62),
        g = hang[x] + 2;
      let c;
      if (up < g) {
        const left = g - up;
        c =
          up < 1
            ? 5
            : up < 2
              ? 4
              : up < 3 + (hang[x] > cap ? 1 : 0)
                ? 4
                : left < 1.2
                  ? 0
                  : left < 2.6
                    ? 1
                    : left < 4.4
                      ? 2
                      : 3;
        if (notch[x] && up > 2 && left < g * 0.62) c = Math.min(c, 1);
        if (up < 2 && gx > 1.1) c = 3;
        if (edge < 1.6 && gx > 0.9 && up > 1) c = Math.min(c, 1);
        p.set(x, y, grass[c]);
        continue;
      }
      const s = y + tilt * x + wave * Math.sin(x / 11 + S) + 1.3 * Math.sin(x / 4.3 + S * 2),
        k = Math.floor(s / band),
        f = s / band - k,
        C = k & 1 ? b : a;
      let tone = 3;
      if (f < 1.05 / band) tone = 4;
      else if (f > 1 - 1.05 / band) tone = 2;
      if (edge < 5) {
        if (lit > 0.55 && edge > 1 && edge < 3.4) tone++;
        else if (lit < -0.45) tone -= edge < 2.2 ? 2 : 1;
      }
      if (up < g + 2.2) tone = Math.min(tone, 1);
      else if (up < g + 3.4) tone = Math.min(tone, 2);
      p.set(x, y, C[clamp(tone, 1, 5)]);
    }
  }
  // small things in the ground: pebbles and little hollows
  for (let i = 0, n = Math.round((w * h) / 260); i < n; i++) {
    const x = Math.floor(R() * W),
      y = Math.floor(R() * H),
      q = 1 + R() * 1.4;
    let ok = true;
    for (let j = -4; j <= 4 && ok; j++) if (at(x + j, y) > -2.4 || at(x, y + j) > -2.4) ok = false;
    for (let j = 0; j < cap + 8 && ok; j++) if (at(x, y - j) >= 0) ok = false;
    if (!ok) continue;
    const C = R() < 0.5 ? a : b;
    if (R() < 0.6) {
      p.disc(x + 0.5, y + 1.2, q + 1, q * 0.8 + 0.8, C[1]);
      p.disc(x + 0.5, y + 0.5, q + 0.6, q * 0.8 + 0.3, C[4]);
      p.set(x - 1, y, C[5]);
    } else {
      p.rect(x - 1, y, 3, 1, C[1]);
      p.rect(x, y + 1, 1, 1, C[1]);
    }
  }
  const dark = new Set(grass); // roots under the ceilings
  if (roots)
    for (let x = 2; x < W - 2; x++)
      for (let y = 3; y < H - 3; y++)
        if (at(x, y) < 0 && at(x, y + 1) >= 0 && at(x - 1, y + 1) >= 0 && R() < 0.13) {
          const L = (1 + R() * 3) | 0;
          for (let j = 0; j <= L; j++) if (at(x, y + 1 + j) > 0) p.set(x, y + 1 + j, a[j === L ? 2 : 1]);
          x += 3;
        }
  // blades that stand up from the top
  for (let x = 1; x < W - 1; x++)
    for (let y = 3; y < H; y++)
      if (at(x, y) < 0 && at(x, y - 1) >= 0 && Math.abs(at(x + 1, y) - at(x - 1, y)) < 0.8 && R() < 0.16) {
        p.set(x, y - 1, grass[4]);
        if (R() < 0.4) {
          p.set(x, y - 2, grass[4]);
          p.set(x + 1, y - 1, grass[3]);
        }
      }
  p.outline((c) => (dark.has(c) ? grass[0] : a[0]));
  p.m = m;
  p.tops = tops;
  return p;
}
