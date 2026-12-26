/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The map: islands made from a few round shapes, seen from above at a slant. Ground that stands higher has a cliff on its south side.
import { Px, ramp, hex, rng, clamp } from './px.js';
import { GRASS, EARTH, CREAM, SNOW, letter } from './land.js';
import * as M from './mini.js';
import * as T from './things.js';
import words from '../words.js';

const [FIRST, SECOND] = words.name.toUpperCase().split(' '); // the letters themselves are in land.js
// the islands are laid out on 720 x 450, with a strip of open sea round them
export const OX = 46,
  OY = 28;
export const W = 720 + OX * 2,
  H = 450 + OY * 2;
const SAND = ramp('8a5a4c c88c60 ecc080 fce4a8 fff6d0'),
  COLD = ramp('5b79c0 8fb4e6 c4e0f8 eef9ff ffffff'),
  DUST = ramp('74264c b8504c ec9058 ffc47c ffe4a4');
const RUST = ramp('4c1838 8c3040 d06438 f09848 ffc868 ffe898'),
  BLUE = ramp('28286c 40489c 5c70c4 7c9ce0 a4c8f4 d8ecff'),
  PALE = ramp('1c1c54 343c8c 4c5cb0 6c88d4 98bcf0 c8e4ff'),
  ROSE = ramp('4a1a4c 8a3a6c c8608c f090a4 ffc0b8 ffe4d0'),
  MINT = ramp('0b3546 12645c 209c78 58d090 a8f0a4 e8ffc0'),
  DUSK = ramp('201c58 34508c 3c8c9c 60bca4 a8e4a0 f0fcc0');
const BW = 330,
  BH = 210,
  STEP = 13;
// each island: where it is, its colours, its beach, and the ground above the beach, one step after another. Shapes are [x, y, half width, half height]
export const ISLES = [
  {
    id: 'name',
    at: [142, 338],
    grass: GRASS,
    sand: SAND,
    dirt: [EARTH, CREAM],
    low: [
      [-62, 14, 58, 36],
      [26, 12, 84, 46],
      [92, 26, 30, 22],
      [-10, 40, 70, 22],
    ],
    up: [
      [
        [-34, 6, 68, 32],
        [36, 6, 74, 34],
        [78, 20, 26, 16],
      ],
      [
        [-32, -8, 52, 15],
        [30, -10, 54, 16],
      ],
    ],
  },
  {
    id: 'work',
    at: [128, 122],
    grass: SNOW,
    sand: COLD,
    dirt: [BLUE, PALE],
    low: [
      [0, 12, 90, 46],
      [-58, 4, 46, 34],
      [62, 18, 48, 30],
      [10, 40, 50, 20],
    ],
    up: [
      [
        [0, 4, 82, 36],
        [-42, 0, 42, 28],
        [56, 10, 34, 20],
      ],
    ],
  },
  {
    id: 'studio',
    at: [366, 118],
    grass: RUST,
    sand: DUST,
    dirt: [EARTH, CREAM],
    low: [
      [0, 12, 84, 46],
      [-64, 24, 38, 22],
      [68, 6, 40, 28],
      [20, 42, 48, 18],
    ],
    up: [
      [
        [2, 4, 74, 36],
        [-50, 14, 28, 16],
        [58, 0, 26, 18],
      ],
      [[2, -8, 54, 17]],
    ],
  },
  {
    id: 'talks',
    at: [600, 140],
    grass: MINT,
    sand: SAND,
    dirt: [ROSE, CREAM],
    low: [
      [0, 10, 74, 42],
      [48, 20, 48, 28],
      [-48, 24, 40, 22],
    ],
    up: [
      [
        [4, 2, 62, 32],
        [48, 10, 30, 18],
      ],
      [[16, -10, 34, 15]],
    ],
  },
  {
    id: 'writing',
    at: [388, 312],
    grass: GRASS,
    sand: SAND,
    dirt: [EARTH, CREAM],
    low: [
      [-70, 0, 30, 28],
      [-46, -32, 38, 16],
      [2, -42, 40, 13],
      [46, -32, 32, 16],
      [72, -4, 26, 28],
      [58, 26, 18, 12],
    ],
    up: [
      [
        [-64, -14, 22, 15],
        [-44, -32, 20, 9],
      ],
    ],
  },
  {
    id: 'end',
    at: [606, 338],
    grass: DUSK,
    sand: SAND,
    dirt: [ROSE, CREAM],
    low: [
      [0, 10, 72, 44],
      [-44, 24, 38, 24],
      [46, 14, 40, 32],
    ],
    up: [
      [
        [4, 0, 58, 30],
        [38, 10, 30, 18],
      ],
    ],
  },
  {
    id: 'secret',
    at: [260, 226],
    grass: GRASS,
    sand: SAND,
    dirt: [EARTH, CREAM],
    low: [
      [0, 0, 30, 17],
      [14, 7, 22, 12],
    ],
    up: [[[-6, -3, 15, 8]]],
  },
];
const blob = (L, x, y) => {
  let m = null;
  for (const [a, b, rx, ry] of L) {
    const d = (Math.hypot((x - a) / rx, (y - b) / ry) - 1) * Math.min(rx, ry);
    if (m === null) {
      m = d;
      continue;
    }
    const h = clamp(0.5 + (0.5 * (m - d)) / 9);
    m = m * (1 - h) + d * h - 9 * h * (1 - h);
  }
  return m;
};
const rough = (x, y) =>
  1.9 * Math.sin(x * 0.17 + y * 0.09) +
  1.4 * Math.sin(y * 0.24 - x * 0.12) +
  0.5 * Math.sin(x * 0.41 + y * 0.3);
const patch = (x, y) =>
  Math.sin(x * 0.11 + 2.2 * Math.sin(y * 0.09)) + Math.sin(y * 0.17 + 1.7 * Math.sin(x * 0.06 + 1));

// one island as its own picture
function island(o) {
  const w = BW,
    h = BH,
    p = new Px(w, h),
    ox = w / 2,
    oy = h / 2,
    [X0, Y0] = [o.at[0] - ox, o.at[1] - oy],
    field = (L) => {
      const A = new Float32Array(w * h);
      for (let y = 0; y < h; y++)
        for (let x = 0; x < w; x++) A[y * w + x] = blob(L, x - ox, y - oy) + rough(x + X0, y + Y0);
      return A;
    },
    at = (A, x, y) => (x < 0 || y < 0 || x >= w || y >= h ? 99 : A[y * w + x]);
  const L = field(o.low),
    S = o.sand,
    G = o.grass,
    [A, B] = o.dirt,
    R = rng(o.at[0]);
  for (let y = 0; y < h; y++)
    for (let x = 0; x < w; x++) {
      const d = L[y * w + x];
      if (d >= 0) continue;
      const south = [1, 2, 3].findIndex((k) => at(L, x, y + k) >= 0);
      p.set(
        x,
        y,
        south === 0
          ? S[0]
          : south > 0
            ? S[1]
            : at(L, x, y - 1) >= 0 || at(L, x - 1, y) >= 0 || at(L, x + 1, y) >= 0
              ? S[1]
              : d > -3.4
                ? S[2]
                : S[3],
      );
    }
  for (let i = 0; i < 260; i++) {
    const x = (R() * w) | 0,
      y = (R() * h) | 0;
    if (at(L, x, y) < -5) p.rect(x, y, 1 + ((R() * 2) | 0), 1, R() < 0.5 ? S[2] : S[4]);
  }
  o.up.forEach((shape, k) => {
    const U = field(shape),
      E = k * STEP,
      hi = STEP,
      inside = (x, y) => at(U, x, y) < 0,
      ground = k ? G : S;
    for (let y = 0; y < h; y++)
      for (let x = 0; x < w; x++) {
        const b = y + E;
        let c = 0;
        if (inside(x, b + hi)) {
          const t = b + hi,
            q = patch(x + X0, t + Y0),
            edge = !inside(x, t - 1) || !inside(x - 1, t) || !inside(x + 1, t);
          c = edge
            ? G[0]
            : !inside(x, t - 2) || !inside(x - 2, t)
              ? G[5]
              : !inside(x, t - 3) || !inside(x - 3, t)
                ? G[4]
                : !inside(x + 2, t) || !inside(x + 3, t)
                  ? G[2]
                  : q > 0.95
                    ? G[4]
                    : q > 0.8 && (x + y) & 1
                      ? G[4]
                      : G[3];
        } else if (inside(x, b)) {
          let f = 0;
          while (f < hi && !inside(x, b + hi - f)) f++;
          const hang = 3.2 + 2.4 * Math.abs(Math.sin((x + X0) * 0.48)),
            left = !inside(x - 1, b),
            right = !inside(x + 1, b);
          if (!inside(x, b + 1)) c = A[0];
          else if (f <= hang)
            c =
              left || right
                ? G[0]
                : f > hang - 1.1
                  ? G[0]
                  : f > hang - 2.2
                    ? G[1]
                    : f > hang - 3.3
                      ? G[2]
                      : G[4];
          else if (left || right) c = A[0];
          else {
            const s = f + 0.9 * Math.sin((x + X0) * 0.3),
              C = Math.floor(s / 3.4) & 1 ? B : A;
            c = C[f < hang + 1.3 ? 1 : !inside(x + 3, b) ? 2 : !inside(x - 3, b) ? 4 : s % 3.4 < 1 ? 4 : 3];
          }
        } else if (
          at(L, x, b) < 0 &&
          (inside(x, b - 1) ||
            inside(x, b - 2) ||
            inside(x, b - 3) ||
            inside(x - 1, b - 1) ||
            inside(x - 2, b - 1))
        )
          c = k ? G[2] : ground[1];
        if (c) p.set(x, y, c);
      }
    for (let i = 0; i < 900; i++) {
      const x = (R() * w) | 0,
        y = (R() * h) | 0;
      if (at(U, x, y + E + hi) < -6 && at(U, x, y + E + hi + 5) < 0) {
        const d = R();
        if (d < 0.5)
          p.set(x, y, G[2])
            .set(x + 1, y - 1, G[2])
            .set(x + 2, y, G[2]);
        else if (d < 0.62) p.set(x, y, G[5]).set(x + 1, y, G[5]);
      }
    }
  });
  p.low = L;
  return p;
}

/* the way from place to place. The letter says what it is made of there: b bridge, w water, s steps, and otherwise a trodden path */
export const PLACES = [
  [66, 372],
  [128, 150],
  [370, 166],
  [566, 176],
  [388, 296],
  [596, 372],
];
export const WAY = [
  [
    [66, 372],
    [40, 352],
    [34, 318],
    [46, 292],
    [52, 268, 'b'],
    [62, 212, 'b'],
    [74, 178],
    [92, 158, 's'],
    [128, 150],
  ],
  [
    [128, 150],
    [170, 148],
    [196, 156, 's'],
    [222, 160],
    [240, 160, 'b'],
    [292, 156, 'b'],
    [306, 158],
    [330, 164, 's'],
    [370, 166],
  ],
  [
    [370, 166],
    [414, 156],
    [436, 144, 's'],
    [456, 142],
    [470, 144, 'b'],
    [518, 160, 'b'],
    [534, 172],
    [566, 176],
  ],
  [
    [566, 176],
    [574, 194],
    [556, 226, 'w'],
    [500, 244, 'w'],
    [448, 250, 'w'],
    [404, 272, 'w'],
    [388, 296, 'w'],
  ],
  [
    [388, 296],
    [412, 334, 'w'],
    [460, 372, 'w'],
    [512, 384, 'w'],
    [548, 380],
    [596, 372],
  ],
];
export const SECRET = [
  [128, 294],
  [166, 272, 'w'],
  [208, 252, 'w'],
  [240, 238],
  [266, 234],
];
// a smooth line through the points, one step for every pixel: [x, y, kind]
export function walk(way) {
  const P = way.map(([x, y, ...k]) => [x + OX, y + OY, ...k]),
    out = [],
    q = (i, k) => P[clamp(i, 0, P.length - 1)][k];
  for (let i = 0; i < P.length - 1; i++) {
    const n = Math.ceil(Math.hypot(P[i + 1][0] - P[i][0], P[i + 1][1] - P[i][1]));
    for (let j = 0; j < n; j++) {
      const t = j / n,
        f = (k) =>
          0.5 *
          (2 * q(i, k) +
            (q(i + 1, k) - q(i - 1, k)) * t +
            (2 * q(i - 1, k) - 5 * q(i, k) + 4 * q(i + 1, k) - q(i + 2, k)) * t * t +
            (3 * q(i, k) - q(i - 1, k) - 3 * q(i + 1, k) + q(i + 2, k)) * t * t * t);
      out.push([f(0), f(1), P[i + 1][2] ?? 'l']);
    }
  }
  out.push([...P[P.length - 1].slice(0, 2), 'l']);
  return out;
}
const WOOD = ramp('3a1c38 7a3c2c b8683c e8a45c ffe0a0');
// draws a way up to `k` of its length
export function lay(p, L, k, snow = null) {
  const n = Math.floor(L.length * k),
    dark = SAND[1],
    lite = SAND[3];
  for (const pass of [0, 1])
    for (let i = 0; i < n; i++) {
      const [a, b, kind] = L[i],
        x = Math.round(a),
        y = Math.round(b);
      if (kind === 'l') p.disc(x + 0.5, y + 0.5, pass ? 2.7 : 3.9, pass ? 2.1 : 3.1, pass ? lite : dark);
    }
  let last = -9,
    run = 0;
  for (let i = 0; i < n; i++) {
    const [a, b, kind] = L[i],
      x = Math.round(a),
      y = Math.round(b),
      [c, d] = L[Math.min(L.length - 1, i + 1)],
      flat = Math.abs(c - a) > Math.abs(d - b);
    if (kind === 's') {
      if (i - last >= 3) {
        last = i;
        if (flat)
          p.rect(x - 1, y - 5, 4, 10, WOOD[0])
            .rect(x, y - 4, 2, 8, WOOD[3])
            .rect(x, y - 4, 1, 8, WOOD[4]);
        else
          p.rect(x - 5, y - 1, 11, 4, WOOD[0])
            .rect(x - 4, y, 9, 2, WOOD[3])
            .rect(x - 4, y, 9, 1, WOOD[4]);
      }
    } else if (kind === 'b') {
      if (i - last >= 4) {
        last = i;
        run++;
        if (flat)
          p.rect(x - 1, y - 4, 5, 10, WOOD[0])
            .rect(x, y - 3, 3, 7, WOOD[3])
            .rect(x, y - 3, 1, 7, WOOD[4])
            .rect(x, y + 3, 3, 1, WOOD[2]);
        else
          p.rect(x - 6, y - 1, 13, 5, WOOD[0])
            .rect(x - 5, y, 11, 3, WOOD[3])
            .rect(x - 5, y, 11, 1, WOOD[4]);
        if (run % 4 === 1) {
          if (flat)
            p.rect(x, y - 8, 3, 5, WOOD[0])
              .rect(x + 1, y - 7, 1, 4, WOOD[4])
              .rect(x, y + 3, 3, 6, WOOD[0])
              .rect(x + 1, y + 4, 1, 4, WOOD[3]);
          else
            p.rect(x - 7, y - 4, 3, 6, WOOD[0])
              .rect(x - 6, y - 3, 1, 4, WOOD[4])
              .rect(x + 5, y - 4, 3, 6, WOOD[0])
              .rect(x + 6, y - 3, 1, 4, WOOD[4]);
        }
      }
    } else if (kind === 'w' && i - last >= 11) {
      last = i;
      p.rect(x - 2, y - 2, 5, 5, WOOD[0])
        .rect(x - 1, y - 1, 3, 3, hex('#ff8440'))
        .rect(x - 1, y - 1, 2, 1, hex('#ffe4a4'))
        .rect(x - 4, y + 3, 9, 1, hex('#f4ffff'));
    }
  }
  return p;
}

// everything that stands on the land, by its foot. Woods are rows, one behind the other, as they were laid out by hand
function wood(list, R, kind, x, y, n, rows, gap = 11) {
  for (let j = 0; j < rows; j++)
    for (let i = 0; i < n - (j & 1); i++)
      list.push([kind, OX + x + i * gap + (j & 1 ? gap / 2 : 0) + ((R() * 2) | 0), OY + y + j * 7]);
}
const FACE = ramp('f08c48 ffe4a0 ffffff'),
  LINE = hex('#3a1030');
export function things() {
  const R = rng(5),
    L = [],
    put = (pic, x, y) => L.push([pic, x + OX, y + OY]);
  const { tree, blossom, hut, light, nap } = M,
    [green, pine, gold] = tree,
    pink = blossom;
  // the name, small, as hills
  const small = (word, x, y, w, h) => {
    let q = x;
    [...word].forEach((c) => {
      const cw = c === 'N' ? w + 2 : w,
        f = letter(c, cw, h, 2.6),
        pic = new Px(cw + 4, h + 5);
      for (let j = 0; j < h; j++)
        for (let i = 0; i < cw; i++)
          if (f(i + 0.5, j + 0.5) < 0)
            pic.set(
              i + 2,
              j + 2,
              f(i + 0.5, j - 0.5) >= 0 ? FACE[2] : f(i + 0.5, j + 1.5) >= 0 ? FACE[0] : FACE[1],
            );
      pic.outline(LINE, { diagonal: true });
      pic.outline(LINE);
      put(pic, q + cw / 2, y + 3);
      q += cw + 3;
    });
  };
  small(FIRST, 82, 315, 15, 21);
  small(SECOND, 108, 349, 17, 21);
  wood(L, R, green, 208, 332, 3, 3);
  wood(L, R, green, 84, 340, 2, 2);
  put(hut, 218, 368);
  put(T.palm(16, 5), 34, 390);
  put(T.palm(13, -4), 108, 398);
  put(T.palm(14, 5), 262, 372);
  put(pink, 74, 328);
  put(pink, 206, 374);
  // the library in the mountain
  put(M.peak(), 128, 142);
  wood(L, R, pine, 36, 126, 2, 4);
  wood(L, R, pine, 178, 118, 2, 3);
  wood(L, R, pine, 62, 170, 1, 1);
  put(pine, 160, 172);
  put(pine, 172, 176);
  put(pine, 104, 178);
  put(hut, 208, 142);
  // the studio's workshop
  put(M.castle(), 368, 140);
  L[L.length - 1].castle = true;
  wood(L, R, gold, 296, 138, 2, 2);
  wood(L, R, gold, 424, 122, 2, 3);
  put(gold, 330, 184);
  put(gold, 398, 182);
  put(gold, 410, 178);
  put(T.crate, 318, 152);
  put(T.crate, 330, 154);
  // the ship and its landing
  wood(L, R, pink, 640, 150, 3, 3);
  put(hut, 548, 156);
  wood(L, R, green, 602, 170, 2, 2);
  put(T.palm(15, -4), 536, 184);
  put(T.palm(15, 5), 654, 188);
  // the lagoon
  put(T.palm(17, 5), 318, 300);
  put(T.palm(13, -5), 336, 288);
  put(T.palm(16, -5), 462, 306);
  put(T.palm(14, 4), 446, 284);
  put(hut, 390, 268);
  wood(L, R, green, 324, 272, 3, 1);
  // the last island
  put(light, 640, 330);
  wood(L, R, green, 560, 324, 3, 2);
  put(nap, 606, 352);
  put(T.palm(15, -5), 556, 366);
  put(T.palm(17, 5), 660, 372);
  put(pink, 588, 316);
  // the small island nobody tells you about
  put(T.palm(18, 5), 252, 226);
  put(T.crate, 285, 232);
  return L.sort((a, b) => a[2] - b[2]);
}

// one piece of the work at a time, so that a page can do it while nothing else is going on
function* build() {
  const isles = [];
  for (const o of ISLES) {
    const q = { ...o, at: [o.at[0] + OX, o.at[1] + OY] };
    isles.push({ ...q, pic: island(q) });
    yield;
  }
  const base = new Px(W, H),
    D = new Float32Array(W * H).fill(99);
  for (const o of isles) {
    const x0 = o.at[0] - BW / 2,
      y0 = o.at[1] - BH / 2;
    for (let y = 0; y < BH; y++)
      for (let x = 0; x < BW; x++) {
        const X = x0 + x,
          Y = y0 + y;
        if (X >= 0 && Y >= 0 && X < W && Y < H) D[Y * W + X] = Math.min(D[Y * W + X], o.pic.low[y * BW + x]);
      }
  }
  yield;
  // the sea: deep, then rings of shallow water that follow the coast
  const C = ramp('1850b0 1f64c4 2a7ed2 3cacdc 70dcdc c4fce4');
  for (let y = 0; y < H; y++)
    for (let x = 0; x < W; x++) {
      const d = D[y * W + x] + 1.6 * Math.sin(x * 0.13 + y * 0.07) + 1.2 * Math.sin(y * 0.19 - x * 0.11),
        g =
          Math.sin(x * 0.019 + 1.9 * Math.sin(y * 0.031 + 1)) +
          Math.sin(y * 0.043 + 1.6 * Math.sin(x * 0.017)) +
          0.35 * Math.sin(x * 0.09 - y * 0.07),
        odd = (x + y) & 1,
        lag = Math.hypot((x - 388 - OX) / 42, (y - 306 - OY) / 26);
      let c =
        d < 3.4
          ? 5
          : d < 10
            ? 4
            : d < 12
              ? odd
                ? 4
                : 3
              : d < 20
                ? 3
                : d < 22
                  ? odd
                    ? 3
                    : 2
                  : g > 0.7
                    ? 2
                    : g > 0.5
                      ? odd
                        ? 2
                        : 1
                      : 1;
      if (lag < 1.1 && d > 3) c = lag < 0.55 ? 2 : lag < 0.66 ? (odd ? 3 : 2) : lag < 1 ? 3 : c;
      base.d[y * W + x] = C[c];
    }
  for (let j = 0; j < H / 14; j++)
    for (let i = 0; i < W / 22; i++) {
      const x = i * 22 + (j & 1 ? 11 : 0) + ((i * 7 + j * 5) % 5),
        y = j * 14 + ((i * 3 + j) % 4);
      if (x > W - 9 || y > H - 4) continue;
      const d = D[y * W + x];
      if (d < 12) continue;
      const c = d < 22 ? C[4] : C[3];
      base
        .rect(x, y, 3, 1, c)
        .rect(x + 3, y + 1, 2, 1, c)
        .rect(x + 5, y, 3, 1, c);
    }
  yield;
  for (let y = H - 5; y >= 0; y--)
    for (let x = 0; x < W; x++)
      if (D[y * W + x] < 0)
        for (let k = 1; k < 5; k++) if (D[(y + k) * W + x] >= 0) base.set(x, y + k, k < 2 ? C[2] : C[3]);
  for (const o of isles) base.blit(o.pic, o.at[0] - BW / 2, o.at[1] - BH / 2);
  return { base, isles, D, ways: WAY.map(walk), secret: walk(SECRET), things: things() };
}

/* after the bang there is less of the workshop */
export function ruin(S) {
  const c = S.things.find((a) => a.castle);
  if (c.gone) return;
  c.gone = true;
  c[0] = M.crater();
}
let kept = null,
  work = null;
export function warm() {
  if (kept) return true;
  work ??= build();
  const r = work.next();
  if (r.done) kept = r.value;
  return !!kept;
}
export const get = () => {
  while (!warm());
  return kept;
};
const ROCKS = [
  [22, 236, 0],
  [36, 242, 1],
  [292, 60, 1],
  [486, 60, 0],
  [502, 68, 1],
  [694, 262, 0],
  [500, 300, 1],
  [330, 402, 0],
  [346, 410, 1],
  [206, 428, 1],
  [700, 60, 1],
  [18, 40, 0],
  [508, 420, 0],
  [300, 268, 1],
];
const SHADE = hex('#17305c');
export function draw(
  p,
  S,
  t,
  { cx = 0, cy = 0, done = 0, dog = null, clouds = [], more = [], secret = 0, whale = true } = {},
) {
  cx = Math.round(cx);
  cy = Math.round(cy);
  const q = (S.sheet ??= new Px(W, H));
  q.d.set(S.base.d);
  const f = Math.floor(t * 2.5);
  S.ways.forEach((w, i) => lay(q, w, clamp(done - i)));
  if (secret) lay(q, S.secret, secret);
  S.things.forEach(([pic, x, y]) => {
    if (pic.h > 60) return;
    const r = pic.w > 40 ? 9 : pic.w * 0.46;
    for (let j = -2; j < 3; j++)
      for (let i = -Math.ceil(r); i < r + 4; i++) {
        if (((i - 2) / r) ** 2 + (j / 2.6) ** 2 >= 1) continue;
        const X = Math.round(x + (pic.foot ?? 0) + i),
          Y = y + j,
          c = q.get(X, Y);
        if (c && S.D[clamp(Y, 0, H - 1) * W + clamp(X, 0, W - 1)] < 0)
          q.set(
            X,
            Y,
            (((c & 0xfefefe) >>> 1) + ((SHADE & 0xfcfcfc) >>> 2) + ((c & 0xfcfcfc) >>> 2) + 0xff000000) >>> 0,
          );
      }
  });
  PLACES.forEach(([x, y], i) => q.blit(M.plate[i <= done ? 1 : 0], OX + x - 7, OY + y - 5));
  const list = S.things.map((a) => a);
  if (dog) {
    if (dog.wet) list.push([M.raft, dog.x, dog.y + 4]);
    list.push(
      [M.pup[dog.dig ? Math.floor(t * 9) & 1 : f & 1], dog.x, dog.y + (dog.wet ? 0 : 2) + 0.5, dog.flip],
      [M.arrow, dog.x + 2, dog.y - 23 + (f & 1)],
    );
    if (dog.dig)
      for (let i = 0; i < 6; i++) {
        const k = (t * 2 + i / 6) % 1;
        q.rect(
          Math.round(dog.x - 8 - k * (8 + i * 2)),
          Math.round(dog.y - Math.sin(k * Math.PI) * (8 + i)),
          2,
          2,
          SAND[1],
        );
      }
  }
  list.push(...more);
  list.sort((a, b) => a[2] - b[2]);
  for (const [pic, x, y, flip, h = pic.h] of list)
    q.blit(pic, x - pic.w / 2, Math.floor(y) - h + 1, { flip, h });
  // the ship hangs over its landing and never keeps quite still
  {
    const up = Math.round(Math.sin(t * 1.1) * 2),
      s = (S.ship ??= M.ship());
    for (let y = 0; y < 9; y++)
      for (let x = 0; x < 60; x++)
        if (((x - 30) / 30) ** 2 + ((y - 4.5) / 4.5) ** 2 < 1) {
          const c = q.get(OX + 578 + x, OY + 143 + y);
          q.set(
            OX + 578 + x,
            OY + 143 + y,
            (((c & 0xfefefe) >>> 1) + ((SHADE & 0xfefefe) >>> 1) + 0xff000000) >>> 0,
          );
        }
    q.blit(s, OX + 568, OY + 64 + up);
  }
  T.puffs(q, OX + 400, OY + 74, t, { n: 4, up: 24, size: 4 });
  {
    const up = Math.round(Math.sin(t) * 2);
    if (whale) q.blit(T.whale, OX + 260, OY + 392 + up, { h: 13 - Math.max(0, up) });
    q.blit(M.boat, OX + 470, OY + 214);
    q.blit(M.boat, OX + 236, OY + 96);
    for (const [x, y, n] of ROCKS) {
      q.blit(M.rock[n], OX + x, OY + y);
      q.rect(OX + x - 2, OY + y + M.rock[n].h - 1 + (f & 1), M.rock[n].w + 3, 1, hex('#f4ffff'));
    }
    for (let i = 0; i < 3; i++)
      q.blit(T.fish[(f + i) & 1], OX + 372 + i * 13, OY + 316 + (i & 1) * 6, { half: true });
  }
  for (let i = 0; i < 2; i++) {
    const k = (t * 0.35 + i * 0.5) % 1;
    q.blit(M.zed, OX + 616 + k * 10 + Math.round(Math.sin(k * 6) * 2), OY + 330 - k * 20);
  }
  for (const [pic, x, y] of clouds) q.blit(pic, x, y);
  p.blit(q, 0, 0, { x0: cx, y0: cy, w: Math.min(p.w, W - cx), h: Math.min(p.h, H - cy) });
  return p;
}
