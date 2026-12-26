/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Everything that grows: flowers for the banks, trees with gold fruit, and the ivy and acanthus of the margins.
import { poly, curve, rng, TAU, mix, clamp, P, PIG } from './pen.js';
// what grows. h is up
const lf = (x, y, a, l, w) => {
  const c = Math.cos(a),
    s = Math.sin(a),
    q = (u, v) => `${(x + c * u - s * v).toFixed(1)},${(y + s * u + c * v).toFixed(1)}`;
  return `M${q(0, 0)} C${q(l * 0.3, -w)} ${q(l * 0.75, -w * 0.8)} ${q(l, 0)} C${q(l * 0.75, w * 0.8)} ${q(l * 0.3, w)} ${q(0, 0)} Z`;
};
const flower = (s, x, y, r, n, pig, heart = 'gold', wide = 0.52) => {
  for (let i = 0; i < n; i++) {
    const a = (i / n) * TAU - 1.57;
    s.fill(lf(x, y, a, r, r * wide), pig);
    s.line(lf(x, y, a, r, r * wide), 'ink', 1.1);
    s.line(
      poly([
        [x + Math.cos(a) * r * 0.4, y + Math.sin(a) * r * 0.4],
        [x + Math.cos(a) * r * 0.85, y + Math.sin(a) * r * 0.85],
      ]),
      'white',
      1.4,
      { a: 0.75 },
    );
  }
  s.dot(x, y, r * 0.3, 'ink');
  s.dot(x, y, r * 0.23, heart);
};
const stalk = (s, d, w = 3) => {
    s.line(d, 'ink', w + 2);
    s.line(d, 'leaf', w);
  },
  leaves = (s, list, pig = 'leaf') => {
    for (const [x, y, a, l, w] of list) {
      const d = lf(x, y, a, l, w);
      s.fill(d, pig);
      s.model(d, 'moss', 'lemon', 3, { a: 0.4, b: 0.3 });
      s.line(d, 'ink', 1.3);
      s.line(
        poly([
          [x, y],
          [x + Math.cos(a) * l * 0.85, y + Math.sin(a) * l * 0.85],
        ]),
        'lemon',
        1.1,
        { a: 0.7 },
      );
    }
  };
export const PLANTS = {
  daisy: [
    90,
    100,
    (s) => {
      stalk(s, 'M45,98 C44,70 40,50 32,30 M45,98 C48,74 58,60 64,46 M45,98 C40,84 26,72 16,62');
      leaves(s, [
        [45, 96, -2.7, 34, 6],
        [45, 96, -0.45, 36, 6],
        [45, 96, -2.2, 26, 5],
        [45, 96, -0.9, 24, 5],
      ]);
      flower(s, 32, 24, 17, 9, 'white', 'lemon', 0.26);
      flower(s, 66, 40, 14, 9, 'white', 'lemon', 0.26);
      flower(s, 14, 58, 11, 8, 'white', 'lemon', 0.28);
    },
  ],
  pink: [
    90,
    110,
    (s) => {
      stalk(s, 'M45,108 C46,80 42,56 46,30 M45,108 C38,84 26,70 20,54 M45,108 C54,86 66,78 72,64');
      leaves(s, [
        [45, 104, -2.5, 38, 4],
        [45, 104, -0.6, 38, 4],
        [45, 80, -2.6, 20, 3],
        [45, 82, -0.5, 20, 3],
      ]);
      flower(s, 46, 26, 18, 5, 'red', 'gold', 0.62);
      flower(s, 18, 50, 13, 5, 'red', 'gold', 0.62);
      flower(s, 74, 60, 13, 5, 'red', 'gold', 0.62);
    },
  ],
  bell: [
    90,
    120,
    (s) => {
      stalk(s, 'M40,118 C40,80 42,40 62,14 M42,72 C52,62 62,58 72,58 M41,92 C30,80 22,76 14,78');
      leaves(s, [
        [40, 116, -2.6, 38, 8],
        [40, 116, -0.7, 34, 8],
      ]);
      for (const [x, y, k] of [
        [66, 14, 1],
        [74, 58, 1],
        [50, 38, 0.8],
        [12, 80, 0.9],
      ]) {
        const d = `M${x},${y} c${-13 * k},${4 * k} ${-13 * k},${20 * k} ${-15 * k},${27 * k} l${7.5 * k},${-4 * k} l${7.5 * k},${6 * k} l${7.5 * k},${-6 * k} l${7.5 * k},${4 * k} c${-2 * k},${-7 * k} ${-2 * k},${-23 * k} ${-15 * k},${-27 * k} Z`;
        s.shape(d, 'sky', { dark: 'lapis', w: 1.6, s: 4, da: 0.5 });
      }
    },
  ],
  berry: [
    110,
    90,
    (s) => {
      stalk(s, 'M55,88 C50,60 40,44 24,40 M55,88 C60,62 74,50 88,50 M55,88 C55,60 56,44 56,24');
      for (const [x, y, a] of [
        [24, 40, -2.6],
        [88, 48, -0.4],
        [56, 22, -1.57],
      ])
        leaves(s, [
          [x, y, a, 22, 9],
          [x, y, a - 0.9, 18, 8],
          [x, y, a + 0.9, 18, 8],
        ]);
      for (const [x, y] of [
        [36, 62],
        [76, 68],
        [66, 48],
        [44, 78],
      ]) {
        s.shape(`M${x},${y} c-9,-3 -11,6 -7,12 c3,6 6,8 7,9 c1,-1 5,-3 7,-9 c4,-6 2,-15 -7,-12 Z`, 'red', {
          dark: 'wine',
          w: 1.6,
          s: 3,
        });
        s.dots(
          [
            [x - 3, y + 6],
            [x + 3, y + 5],
            [x, y + 11],
          ],
          1.1,
          'lemon',
        );
      }
    },
  ],
  iris: [
    90,
    150,
    (s) => {
      stalk(s, 'M45,148 C46,110 44,80 45,50', 4);
      leaves(s, [
        [45, 146, -1.95, 92, 7],
        [45, 146, -1.2, 84, 7],
        [45, 146, -2.5, 50, 6],
        [45, 146, -0.7, 46, 6],
      ]);
      s.shape(
        'M45,48 C24,40 10,50 12,72 C26,78 40,66 45,50 C50,66 64,78 78,72 C80,50 66,40 45,48 Z',
        'plum',
        { dark: 'night', lit: 'sky', w: 1.8, s: 5 },
      );
      s.shape('M45,50 C30,38 30,16 45,6 C60,16 60,38 45,50 Z', 'lapis', {
        dark: 'night',
        lit: 'sky',
        w: 1.8,
        s: 5,
      });
      s.line('M22,62 C30,62 38,56 43,50 M68,62 C60,62 52,56 47,50', 'gold', 3);
    },
  ],
  tuft: [
    90,
    60,
    (s) => {
      const l = [],
        r = rng(3);
      for (let i = 0; i < 15; i++)
        l.push([45 + (r() - 0.5) * 26, 58, -1.57 + (i - 7) * 0.14, 30 + 24 * r(), 3.2]);
      leaves(s, l);
    },
  ],
  fern: [
    120,
    100,
    (s) => {
      const l = [];
      for (const a of [-2.5, -2.0, -1.57, -1.1, -0.6]) {
        for (let i = 1; i < 9; i++) {
          const d = i * 9,
            x = 60 + Math.cos(a) * d,
            y = 96 + Math.sin(a) * d - i * i * 0.1;
          l.push([x, y, a - 1.0, 17 - i * 1.5, 3.4], [x, y, a + 1.0, 17 - i * 1.5, 3.4]);
        }
      }
      leaves(s, l);
    },
  ],
};
// a tree with every leaf painted. Fruit is gold, because it could be
export function tree(s, seed = 1, pig = 'green', lit = 'leaf') {
  const r = rng(seed);
  s.shape(
    'M136,418 C142,360 138,320 128,280 C112,262 92,254 76,240 L84,232 C104,240 122,246 134,256 C136,220 132,200 128,170 L142,166 C148,196 150,222 152,246 C164,232 184,222 206,212 L212,222 C190,238 170,252 162,280 C156,320 160,366 172,418 C160,410 148,410 136,418 Z',
    'brown',
    {
      dark: 'ink',
      lit: 'straw',
      w: 3,
      s: 9,
      da: 0.3,
      in: () => s.hatch('M0,0H300V420H0Z', [70, 170, 220, 418], 90, 24, 1.5, 'ink', 1.4, { a: 0.5 }),
    },
  );
  const clumps = [
    [150, 82, 78],
    [84, 132, 62],
    [216, 126, 64],
    [110, 196, 54],
    [196, 194, 54],
    [150, 150, 66],
  ];
  for (const [cx, cy, R] of clumps) {
    const e = new Path2D();
    for (let i = 0; i <= 40; i++) {
      const a = (i / 40) * TAU,
        q = R * (1 + 0.07 * Math.sin(a * 7 + cx));
      e[i ? 'lineTo' : 'moveTo'](cx + Math.cos(a) * q, cy + Math.sin(a) * q * 0.82);
    }
    e.closePath();
    s.fill(e, 'moss');
    s.line(e, 'ink', 2.4);
    for (let ring = 5; ring >= 0; ring--) {
      const n = 5 + ring * 5;
      for (let i = 0; i < n; i++) {
        const a = ((i + r() * 0.6) / n) * TAU,
          d = R * (0.1 + ring * 0.175),
          x = cx + Math.cos(a) * d,
          y = cy + Math.sin(a) * d * 0.82,
          b = Math.atan2(y - cy + R * 0.35, (x - cx) * 1.2) * 0.55 - 1.57 * 0.45 + (r() - 0.5) * 0.5,
          up = clamp(((cy - y) / R) * 0.5 + 0.5 - ((x - cx) / R) * 0.28),
          l = 13 + 6 * r(),
          dd = lf(x, y, b, l, 4.6);
        s.fill(dd, up > 0.62 ? lit : up > 0.36 ? pig : 'moss');
        s.line(dd, 'ink', 0.8, { a: 0.8 });
        if (up > 0.5)
          s.line(
            poly([
              [x, y],
              [x + Math.cos(b) * l * 0.8, y + Math.sin(b) * l * 0.8],
            ]),
            'lemon',
            1.2,
            { a: 0.85 },
          );
      }
    }
  }
  for (const [x, y] of [
    [96, 120],
    [140, 70],
    [184, 98],
    [226, 140],
    [128, 168],
    [178, 176],
    [84, 170],
    [200, 212],
    [156, 122],
  ]) {
    s.dot(x, y, 8, 'ink');
    s.dot(x, y, 6.4, 'gold');
    s.dot(x - 2, y - 2, 1.8, 'white', { a: 0.9 });
  }
}
// foliage in coils, the thing painters filled every empty place with
export function coil(s, x, y, R, a0, dir, pig, o = {}) {
  const n = 60,
    turns = o.turns || 1.55,
    pt = (t) => {
      const a = a0 + dir * turns * TAU * t,
        r = R * (1 - t * 0.8);
      return [x + Math.cos(a) * r, y + Math.sin(a) * r, a];
    },
    line = curve(Array.from({ length: n + 1 }, (_, i) => pt(i / n).slice(0, 2))),
    T = R * 0.13;
  const lit = { rose: 'blush', green: 'leaf', coral: 'straw', sky: 'white', straw: 'white' }[pig] || 'white',
    dk = { rose: 'wine', green: 'moss', coral: 'red', sky: 'lapis', straw: 'ochre' }[pig] || 'ink';
  for (let i = 1; i < 11; i++) {
    const t = i / 12,
      [px, py, a] = pt(t),
      out = i % 2 ? 1 : -1,
      b = a + (out > 0 ? dir * 0.75 : dir * 2.2 + (dir > 0 ? 0.2 : -0.2)),
      l = R * (0.52 - t * 0.24) * (out > 0 ? 1 : 0.62),
      w = l * 0.3,
      c = Math.cos(b),
      q = Math.sin(b),
      z = (u, v) => `${px + c * u - q * v},${py + q * u + c * v}`;
    const d = `M${z(0, -T * 0.3)} C${z(l * 0.25, -w * 1.3)} ${z(l * 0.65, -w * 1.2)} ${z(l, -w * 0.1)} C${z(l * 0.82, w * 0.1)} ${z(l * 0.8, w * 0.5)} ${z(l * 0.6, w * 0.65)} C${z(l * 0.52, w * 0.35)} ${z(l * 0.42, w * 1.0)} ${z(l * 0.28, w * 0.85)} C${z(l * 0.22, w * 0.5)} ${z(l * 0.1, w * 0.5)} ${z(0, T * 0.3)} Z`;
    const col = o.leaf ? o.leaf[i % o.leaf.length] : pig;
    s.fill(d, col);
    s.model(d, 'ink', 'white', l * 0.1, { a: 0.2, b: 0.3 });
    s.line(d, 'ink', R * 0.018);
    s.line(`M${z(l * 0.05, 0)} Q${z(l * 0.4, -w * 0.35)} ${z(l * 0.82, -w * 0.12)}`, 'white', R * 0.016, {
      a: 0.85,
    });
  }
  s.line(line, 'ink', T * 1.28);
  s.line(line, pig, T);
  s.line(line, dk, T * 0.3, { a: 0.5, soft: true });
  const c = s.a;
  c.save();
  c.translate(-T * 0.2, -T * 0.22);
  c.strokeStyle = PIG[lit];
  c.lineWidth = T * 0.24;
  c.stroke(line);
  c.restore();
  const [ex, ey] = pt(1);
  for (let i = 0; i < 5; i++) {
    const a = (i / 5) * TAU;
    s.dot(ex + Math.cos(a) * R * 0.115, ey + Math.sin(a) * R * 0.115, R * 0.105, 'ink');
    s.dot(ex + Math.cos(a) * R * 0.115, ey + Math.sin(a) * R * 0.115, R * 0.09, o.eye || 'red');
    s.dot(
      ex + Math.cos(a) * R * 0.125 - R * 0.02,
      ey + Math.sin(a) * R * 0.125 - R * 0.02,
      R * 0.026,
      'white',
    );
  }
  s.dot(ex, ey, R * 0.07, 'gold');
}
// one leaf of acanthus: a bent spine, scalloped on both sides, every lobe with its own light
const TONES = {
  rose: ['wine', 'blush'],
  green: ['moss', 'leaf'],
  leaf: ['green', 'lemon'],
  coral: ['red', 'straw'],
  sky: ['lapis', 'white'],
  lapis: ['night', 'sky'],
  straw: ['ochre', 'white'],
  red: ['wine', 'coral'],
  gold: ['ochre', 'white'],
};
export function acan(s, x, y, a, l, w, bend, pig) {
  const n = 5,
    M = 40,
    at = (t, v) => {
      const b = a + bend * t * t,
        k = l * t,
        cx = x + Math.cos(a + bend * t * 0.5) * k,
        cy = y + Math.sin(a + bend * t * 0.5) * k;
      return [cx - Math.sin(b) * v, cy + Math.cos(b) * v];
    },
    prof = (t) =>
      Math.sin(Math.PI * Math.min(1, t * 0.94 + 0.06) ** 0.85) *
      (0.62 + 0.38 * Math.abs(Math.sin(t * n * Math.PI)) ** 0.6),
    side = (q) =>
      Array.from({ length: M + 1 }, (_, i) => {
        const t = i / M,
          back = Math.min(1, t + 0.07 * Math.abs(Math.sin(t * n * Math.PI)));
        return at(back, q * w * prof(t) * (1 - t * 0.25));
      }),
    d = poly([...side(-1), ...side(1).reverse()], 1),
    [dk, lt] = TONES[pig];
  s.fill(d, pig);
  s.clip(d, () => {
    const u = poly([...side(1.3), ...Array.from({ length: 11 }, (_, i) => at(1 - i / 10, 0))], 1);
    s.fill(u, dk, { a: 0.62 });
    for (let i = 0; i < n; i++)
      for (const q of [-1, 1]) {
        const t0 = (i + 0.1) / n,
          t1 = (i + 0.62) / n;
        s.line(
          poly([at(t0, 0), at(mix(t0, t1, 0.6), q * w * 0.34), at(t1, q * w * 0.78 * prof(t1))]),
          q < 0 ? lt : pig,
          l * 0.03,
          { a: q < 0 ? 0.95 : 0.8 },
        );
        s.line(poly([at(t0 + 0.03, q * w * 0.1), at(t1 + 0.06, q * w * 0.62 * prof(t1))]), dk, l * 0.016, {
          a: 0.8,
        });
      }
  });
  s.line(d, 'ink', Math.max(1.2, l * 0.034));
  s.line(poly(Array.from({ length: 11 }, (_, i) => at((i / 10) * 0.92, 0))), 'ink', l * 0.04);
  s.line(poly(Array.from({ length: 11 }, (_, i) => at((i / 10) * 0.9, 0))), lt, l * 0.02);
}
// a coil that grows out of the one below it: the stem comes in at the bottom, climbs the left side and winds in on itself
const wound = (pig, leaf, eye) => [
  270,
  300,
  (s) => {
    const R = 78,
      x = 135,
      y = 124,
      T = R * 0.17,
      [dk, lt] = TONES[pig],
      n = 70,
      turns = 1.55,
      pt = (t) => {
        const a = Math.PI + turns * TAU * t,
          r = R * (1 - t * 0.84);
        return [x + Math.cos(a) * r, y + Math.sin(a) * r, a];
      },
      L = [];
    for (const [t, o, k] of [
      [0.02, 1, 1],
      [0.13, 1, 1.05],
      [0.24, 1, 1],
      [0.35, 1, 0.98],
      [0.46, 1, 0.92],
      [0.57, 1, 0.85],
      [0.07, -1, 0.62],
      [0.2, -1, 0.6],
      [0.33, -1, 0.56],
      [0.47, -1, 0.46],
    ]) {
      const [px, py, a] = pt(t);
      L.push([px, py, a + (o > 0 ? 1.02 : 2.25), R * 0.74 * k, R * 0.235 * k, o > 0 ? 0.9 : 1.1]);
    }
    L.push(
      [x - R * 0.92, y + R * 0.62, 2.75, R * 0.6, R * 0.2, 0.8],
      [x - R * 0.55, y + R * 1.22, 2.15, R * 0.56, R * 0.19, 0.9],
      [x - R * 0.62, y + R * 1.12, -0.35, R * 0.5, R * 0.17, 0.9],
    );
    L.forEach((q, i) => acan(s, ...q, leaf[i % leaf.length]));
    const line = curve(Array.from({ length: n + 1 }, (_, i) => pt(i / n).slice(0, 2))),
      t = `M${x + 26},${y + R * 1.98} C${x - R * 0.5},${y + R * 1.9} ${x - R * 1.02},${y + R * 0.85} ${x - R},${y - 2}`;
    for (const q of [t, line]) s.line(q, 'ink', T * 1.36);
    for (const q of [t, line]) s.line(q, pig, T);
    for (const [dx, c, w, al] of [
      [T * 0.2, dk, 0.34, 0.6],
      [-T * 0.22, lt, 0.24, 1],
    ]) {
      const m = new DOMMatrix([1, 0, 0, 1, dx, dx]);
      for (const q of [t, line]) {
        const g = new Path2D();
        g.addPath(P(q), m);
        s.line(g, c, T * w, { a: al });
      }
    }
    const [ex, ey] = pt(1);
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * TAU,
        X = ex + Math.cos(a) * R * 0.17,
        Y = ey + Math.sin(a) * R * 0.17;
      s.dot(X, Y, R * 0.135, 'ink');
      s.dot(X, Y, R * 0.115, eye);
      s.dot(X - R * 0.03, Y - R * 0.03, R * 0.034, 'white');
    }
    s.dot(ex, ey, R * 0.1, 'ink');
    s.dot(ex, ey, R * 0.085, 'gold');
  },
];
export const WOUND = {
  woundA: wound('rose', ['green', 'coral', 'rose'], 'red'),
  woundB: wound('green', ['leaf', 'coral', 'sky'], 'lapis'),
  woundC: wound('sky', ['lapis', 'straw', 'leaf'], 'red'),
  woundD: wound('coral', ['green', 'sky', 'straw'], 'lapis'),
};
// the border: ivy in gold, and a few flowers
export const IVY = {
  // a spray of gilded ivy on stems as thin as a hair
  spray: [
    150,
    110,
    (s) => {
      s.line(
        'M4,56 C30,40 60,40 84,54 M30,44 C40,24 58,18 74,18 M44,41 C58,58 70,78 92,88 M84,54 C98,60 110,58 122,48 M58,42 C76,34 92,32 108,24',
        'ink',
        1.9,
      );
      for (const [x, y, a, k] of [
        [72, 18, -0.5, 0.52],
        [90, 88, 0.5, 0.58],
        [120, 48, -0.6, 0.55],
        [106, 24, -0.35, 0.46],
        [84, 54, 0.15, 0.4],
      ])
        s.at(x, y, k, a, () => {
          const d =
            'M0,0 C10,-8 10,-18 6,-26 C18,-26 26,-22 30,-14 C38,-16 46,-10 53,0 C46,10 38,16 30,14 C26,22 18,26 6,26 C10,18 10,8 0,0 Z';
          s.shape(d, 'gold', { w: 2.6 });
          s.line('M4,0 H42 M14,0 L16,-16 M14,0 L16,16', 'ink', 1.4, { a: 0.8 });
        });
      for (const [x, y] of [
        [50, 26],
        [64, 66],
        [104, 44],
        [28, 60],
        [92, 40],
      ]) {
        s.dot(x, y, 4.2, 'ink');
        s.dot(x, y, 3.2, 'gold');
        s.line(`M${x},${y - 5} v-4 M${x - 5},${y} h-3 M${x + 5},${y} h3`, 'ink', 0.9);
      }
    },
  ],
  // the strip of turf that marginal beasts have always stood on
  turf: [
    420,
    64,
    (s) => {
      const r = rng(12),
        top = [];
      for (let i = 0; i <= 42; i++)
        top.push([i * 10, 26 + 5 * Math.sin(i * 0.299) + 3 * Math.sin(i * 0.748)]);
      const d = `M${top.map((p) => p.join(',')).join('L')}L420,58C380,64 360,54 320,60C280,64 250,54 210,60C170,64 140,54 100,60C60,64 40,54 0,58Z`;
      s.fill(d, 'green');
      s.clip(d, () => {
        const g = s.a.createLinearGradient(0, 18, 0, 62);
        g.addColorStop(0, '#8fbf6a');
        g.addColorStop(0.45, '#3f8a52');
        g.addColorStop(1, '#14402c');
        s.a.fillStyle = g;
        s.a.fillRect(0, 0, 420, 64);
      });
      s.hatch(d, [0, 24, 420, 62], 300, 12, -1.5, 'moss', 1.5, { a: 0.75 });
      s.hatch(d, [0, 22, 420, 44], 170, 10, -1.6, 'lemon', 1.2, { a: 0.7 });
      s.line(poly(top), 'ink', 2.2);
      for (let i = 0; i < 60; i++) {
        const x = r() * 420,
          y = 26 + 5 * Math.sin((x / 10) * 0.299) + 3 * Math.sin((x / 10) * 0.748),
          l = 8 + 9 * r(),
          a = -1.57 + (r() - 0.5) * 1.1;
        s.line(
          `M${x},${y + 2} q${Math.cos(a) * l * 0.3},${Math.sin(a) * l * 0.7} ${Math.cos(a) * l},${Math.sin(a) * l}`,
          r() < 0.5 ? 'moss' : 'leaf',
          2,
        );
      }
      for (let i = 0; i < 17; i++) {
        const x = 12 + i * 24.6 + r() * 8,
          y = 34 + r() * 16,
          p = ['white', 'red', 'lapis', 'blush'][i % 4];
        for (let j = 0; j < 5; j++)
          s.dot(x + Math.cos(j * 1.257) * 3.6, y + Math.sin(j * 1.257) * 3.6, 2.7, p);
        s.dot(x, y, 1.9, 'gold');
      }
    },
  ],
  ivy: [
    60,
    60,
    (s) => {
      s.shape(
        'M4,30 C14,22 14,12 10,4 C22,4 30,8 34,16 C42,14 50,20 57,30 C50,40 42,46 34,44 C30,52 22,56 10,56 C14,48 14,38 4,30 Z',
        'gold',
        { w: 2.2 },
      );
      s.line('M8,30 H46 M18,30 L20,14 M18,30 L20,46', 'ink', 1, { a: 0.8 });
    },
  ],
  bead: [
    24,
    24,
    (s) => {
      s.dot(12, 12, 9, 'ink');
      s.dot(12, 12, 7.6, 'gold');
    },
  ],
  bluet: [60, 60, (s) => flower(s, 30, 30, 27, 6, 'lapis', 'gold', 0.42)],
  rosette: [60, 60, (s) => flower(s, 30, 30, 27, 5, 'rose', 'gold', 0.58)],
  scarlet: [60, 60, (s) => flower(s, 30, 30, 26, 8, 'red', 'gold', 0.34)],
  frond: [
    90,
    50,
    (s) => {
      s.shape(
        'M4,26 C18,8 30,20 34,8 C44,14 48,4 56,6 C60,14 72,10 86,24 C74,28 70,40 60,36 C54,46 44,36 38,44 C30,34 18,44 4,26 Z',
        'lapis',
        { dark: 'night', lit: 'sky', w: 2, s: 6, da: 0.45 },
      );
      s.line(
        'M8,26 C30,24 56,24 80,24 M30,24 C34,18 36,14 36,10 M52,24 C55,18 57,14 57,9 M34,26 C38,32 39,36 39,40 M54,25 C57,30 59,32 60,34',
        'white',
        1.5,
        { a: 0.9 },
      );
    },
  ],
  leafy: [
    90,
    50,
    (s) => {
      s.shape(
        'M4,26 C18,8 30,20 34,8 C44,14 48,4 56,6 C60,14 72,10 86,24 C74,28 70,40 60,36 C54,46 44,36 38,44 C30,34 18,44 4,26 Z',
        'green',
        { dark: 'moss', lit: 'lemon', w: 2, s: 6, da: 0.45 },
      );
      s.line(
        'M8,26 C30,24 56,24 80,24 M30,24 C34,18 36,14 36,10 M52,24 C55,18 57,14 57,9 M34,26 C38,32 39,36 39,40 M54,25 C57,30 59,32 60,34',
        'lemon',
        1.5,
        { a: 0.9 },
      );
    },
  ],
};
