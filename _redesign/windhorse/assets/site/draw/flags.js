/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Strings of flags in the wind. Five colours in their old order: blue for sky, white for air, red for fire, green for water, yellow for earth.
import { P, mix } from '../paint/pigments.js';
import { arc, lift, spline, swell } from '../paint/brush.js';

const TAU = Math.PI * 2;
const W = 0.012;
export const FIVE = [P.azurite, P.chalk, P.cinnabar, mix(P.malachite, P.indigo, 0.24), P.orpiment];
export const PRINT = [P.pale, P.azurite, P.straw, P.mint, P.lac]; // what each is printed with

// how a rope hangs between a and b
export const rope = (a, b, sag, n = 24) =>
  Array.from({ length: n + 1 }, (_, i) => {
    const k = i / n;
    return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k + sag * 4 * k * (1 - k)];
  });
export const along = (line, k) => {
  const f = Math.max(0, Math.min(0.9999, k)) * (line.length - 1);
  const i = Math.floor(f);
  const [p, q] = [line[i], line[i + 1]];
  return [
    p[0] + (q[0] - p[0]) * (f - i),
    p[1] + (q[1] - p[1]) * (f - i),
    Math.atan2(q[1] - p[1], q[0] - p[0]),
  ];
};

/* one flag, w by h, its top edge from -w/2 to w/2 at y = 0. wind: how hard it blows; back: fold(u, v) for anything printed on it.
   Returns the place of a point of the cloth, u and v from 0 to 1 */
export function flag(
  B,
  w,
  h,
  which,
  { t = 0, phase = 0, wind = 0.5, across = 8, down = 6, emblem = -1, tilt = 0, empty = false } = {},
) {
  const [c, print] = [FIVE[which % 5], PRINT[which % 5]];
  const wave = (u, v) =>
    Math.sin(u * 4.2 + v * 2.2 - t * (3.2 + wind) + phase * TAU) * 0.6 +
    Math.sin(u * 7.3 - v * 3.1 - t * 5.1 + phase * 9) * 0.28;
  const at = (u, v) => {
    const z = wave(u, v) * v ** 1.2;
    const lift2 = wind * 0.22 * v;
    const [x, y] = [
      (u - 0.5) * w + wind * w * 0.13 * v * v + z * w * 0.035,
      v * h * (1 - lift2 * 0.5) + z * h * 0.05 * (0.4 + u),
    ];
    return [x * Math.cos(tilt) - y * Math.sin(tilt) * 0.3, y + x * Math.sin(tilt)];
  };
  const shade = (u, v) => {
    const z = wave(u + 0.06, v) - wave(u - 0.06, v);
    return z > 0
      ? mix(c, P.chalk, Math.min(0.34, z * 0.34) * v)
      : mix(c, P.indigo, Math.min(0.42, -z * 0.42) * v);
  };
  const edge = [];
  for (let i = 0; i <= across; i++) edge.push(at(i / across, 0));
  for (let i = 1; i <= down; i++) edge.push(at(1, i / down));
  for (let i = across - 1; i >= 0; i--) edge.push(at(i / across, 1 + (i % 2 ? 0.02 : -0.01)));
  for (let i = down - 1; i > 0; i--) edge.push(at(0, i / down));
  B.dots(edge, 0.09, P.indigo, 0.35, { side: -1 });
  B.cloth(across, down, (u, v) => [...at(u, v), shade(u, v)]);
  // the printed frame
  const frame = (m) => {
    const out = [];
    for (let i = 0; i <= across; i++) out.push(at(m + ((1 - 2 * m) * i) / across, m * 1.1));
    for (let i = 1; i <= down; i++) out.push(at(1 - m, m * 1.1 + ((1 - 2.2 * m) * i) / down));
    for (let i = across - 1; i >= 0; i--) out.push(at(m + ((1 - 2 * m) * i) / across, 1 - m * 1.1));
    for (let i = down - 1; i > 0; i--) out.push(at(m, m * 1.1 + ((1 - 2.2 * m) * i) / down));
    return out;
  };
  if (emblem < 0 && !empty) {
    B.ink(frame(0.07), W * 1.1, print, { closed: true });
    B.ink(frame(0.11), W * 0.5, print, { closed: true });
    motif(B, at, which, print, Math.min(w, h), w / h);
  } else {
    woodcut(B, at, w, h, print);
    if (!empty)
      EMBLEMS[emblem % EMBLEMS.length](
        (pts, wide = 1) =>
          B.ink(
            spline(
              pts.map(([u, v]) => at(0.5 + (u * h) / w, 0.4 + v)),
              { n: 4 },
            ),
            swell(0.03 * h * wide, 0.22),
            print,
          ),
        (pts) =>
          B.flat(
            pts.map(([u, v]) => at(0.5 + (u * h) / w, 0.4 + v)),
            print,
          ),
      );
  }
  B.ink(edge, swell(W, 0.7), which % 5 === 1 ? P.slate : P.indigo, { closed: true });
  B.ink(edge.slice(0, across + 1), W * 1.8, P.shell);
  return at;
}
// a cloud, a wave, a flame, a leaf, a hill: what each colour stands for
function motif(B, at, which, ink, s, wide) {
  const put = (pts) =>
    spline(
      pts.map(([u, v]) => at(0.5 + u / Math.max(1, wide), 0.52 + v)),
      { n: 4 },
    );
  const w = s * 0.016;
  if (which % 5 === 0)
    for (const k of [-0.18, 0, 0.18])
      B.ink(put(arc(k, 0.03 - Math.abs(k) * 0.2, 0.13, Math.PI, TAU * 0.96, 8)), swell(w, 0.2), ink);
  else if (which % 5 === 1)
    for (const k of [-0.12, 0.02, 0.16])
      B.ink(
        put([
          [-0.28, k],
          [-0.05, k - 0.05],
          [0.16, k + 0.03],
          [0.26, k - 0.07],
          [0.17, k - 0.11],
        ]),
        swell(w, 0.2),
        ink,
      );
  else if (which % 5 === 2)
    for (const k of [-0.14, 0, 0.14])
      B.ink(
        put([
          [k, 0.2],
          [k - 0.08, 0.06],
          [k + 0.03, -0.08],
          [k - 0.02, -0.22 + Math.abs(k)],
        ]),
        lift(w * 1.6, 0.1),
        ink,
      );
  else if (which % 5 === 3)
    for (const k of [-0.1, 0.02, 0.14])
      B.ink(
        put([
          [-0.28, k],
          [-0.18, k - 0.08],
          [-0.08, k],
          [0.02, k - 0.08],
          [0.12, k],
          [0.22, k - 0.08],
          [0.3, k],
        ]),
        swell(w, 0.3),
        ink,
      );
  else
    for (const k of [0.3, 0.2, 0.1])
      B.ink(
        put([
          [-k, 0.16],
          [-k * 0.5, 0.14 - k * 0.9],
          [0, 0.14 - k * 1.2],
          [k * 0.5, 0.14 - k * 0.9],
          [k, 0.16],
        ]),
        swell(w, 0.3),
        ink,
      );
}
// a border cut in wood: a row of teeth between two lines, and a square in every corner
function woodcut(B, at, w, h, ink) {
  const m = 0.11; // how wide the border is, in units, and where it begins
  const o = 0.055;
  const put = (x, y) => at(x / w, y / h);
  const ring = (d) => {
    const out = [];
    for (let i = 0; i <= 10; i++) out.push(put(d + ((w - 2 * d) * i) / 10, d));
    for (let i = 1; i <= 7; i++) out.push(put(w - d, d + ((h - 2 * d) * i) / 7));
    for (let i = 9; i >= 0; i--) out.push(put(d + ((w - 2 * d) * i) / 10, h - d));
    for (let i = 6; i > 0; i--) out.push(put(d, d + ((h - 2 * d) * i) / 7));
    return out;
  };
  B.ink(ring(o), 0.012, ink, { closed: true });
  B.ink(ring(o + m), 0.012, ink, { closed: true });
  const across = Math.round((w - 2 * (o + m)) / 0.13);
  const down = Math.round((h - 2 * (o + m)) / 0.13);
  const tooth = (a, b, c) => B.flat([put(...a), put(...b), put(...c)], ink);
  const [x0, y0, sx, sy] = [o + m, o + m, (w - 2 * (o + m)) / across, (h - 2 * (o + m)) / down];
  for (let i = 0; i < across; i++) {
    const [a, b] = [x0 + i * sx, x0 + (i + 1) * sx];
    tooth([a, o + m], [b, o + m], [(a + b) / 2, o + 0.02]);
    tooth([a, h - o - m], [b, h - o - m], [(a + b) / 2, h - o - 0.02]);
  }
  for (let i = 0; i < down; i++) {
    const [a, b] = [y0 + i * sy, y0 + (i + 1) * sy];
    tooth([o + m, a], [o + m, b], [o + 0.02, (a + b) / 2]);
    tooth([w - o - m, a], [w - o - m, b], [w - o - 0.02, (a + b) / 2]);
  }
  for (const [x, y] of [
    [o, o],
    [w - o - m, o],
    [o, h - o - m],
    [w - o - m, h - o - m],
  ])
    B.flat(
      [
        put(x + 0.025, y + 0.025),
        put(x + m - 0.025, y + 0.025),
        put(x + m - 0.025, y + m - 0.025),
        put(x + 0.025, y + m - 0.025),
      ],
      ink,
    );
}
const curl = (x, y, r, a, turn) =>
  Array.from({ length: 9 }, (_, i) => [
    x + Math.cos(a + (turn * i) / 8) * r * (1 - i * 0.085),
    y + Math.sin(a + (turn * i) / 8) * r * (1 - i * 0.085),
  ]);
const round = (x, y, r, n = 14) =>
  Array.from({ length: n }, (_, i) => [x + Math.cos((i / n) * TAU) * r, y + Math.sin((i / n) * TAU) * r]);
/* what is printed on the large ones: the land, the weather and the animals of this painting. line(points, how fat), fill(points);
   0, 0 is a little over the middle of the flag, and its height is 1 */
const EMBLEMS = [
  // a cloud with its tail
  (line) => {
    line(curl(-0.13, 0.03, 0.1, Math.PI * 0.6, 5.4));
    line(curl(0.02, -0.04, 0.13, Math.PI * 0.95, 5.2));
    line(curl(0.17, 0.04, 0.09, Math.PI * 1.1, 5));
    line(
      [
        [-0.26, 0.13],
        [-0.05, 0.12],
        [0.2, 0.13],
        [0.42, 0.08],
      ],
      1.2,
    );
  },
  // a crane, flying
  (line, fill) => {
    line(
      [
        [-0.42, 0.08],
        [-0.16, 0.04],
        [0.08, 0.02],
        [0.24, -0.06],
        [0.42, -0.08],
      ],
      1.6,
    );
    fill([
      [-0.08, 0.02],
      [-0.2, -0.22],
      [-0.06, -0.14],
      [0.02, -0.21],
      [0.12, 0.0],
    ]);
    fill([
      [-0.04, 0.05],
      [-0.1, 0.18],
      [0.02, 0.13],
      [0.12, 0.03],
    ]);
    line(
      [
        [-0.2, 0.05],
        [-0.36, 0.13],
      ],
      0.8,
    );
  },
  // a flame
  (line, fill) => {
    fill([
      [0, 0.17],
      [-0.1, 0.1],
      [-0.12, -0.02],
      [-0.02, -0.2],
      [0.02, -0.05],
      [0.1, -0.12],
      [0.12, 0.05],
      [0.08, 0.13],
    ]);
    line(curl(-0.21, 0.07, 0.09, 1.2, -4.4));
    line(curl(0.22, 0.07, 0.09, 1.9, 4.4));
  },
  // hills, one behind another
  (line, fill) => {
    fill([
      [-0.4, 0.16],
      [-0.24, 0.0],
      [-0.16, 0.05],
      [0.0, -0.2],
      [0.13, 0.0],
      [0.22, -0.06],
      [0.4, 0.16],
    ]);
    line(curl(0.28, -0.14, 0.07, 0, 6.2), 0.9);
  },
  // a flower on the water
  (line, fill) => {
    for (const a of [-1.15, -0.6, 0, 0.6, 1.15]) {
      const [c, s] = [Math.sin(a), -Math.cos(a)];
      const p = (d, w) => [c * d - s * w, 0.11 + s * d + c * w];
      fill([p(0.04, 0), p(0.17, -0.05), p(0.3 - Math.abs(a) * 0.04, 0), p(0.17, 0.05)]);
    }
    line(
      [
        [-0.34, 0.17],
        [-0.17, 0.14],
        [0, 0.17],
        [0.17, 0.14],
        [0.34, 0.17],
      ],
      1,
    );
  },
  // a wave
  (line) => {
    line(
      [
        [-0.42, 0.14],
        [-0.24, 0.1],
        [-0.12, -0.1],
        [0.06, -0.17],
        [0.19, -0.08],
        [0.16, 0.04],
        [0.05, 0.04],
        [0.04, -0.03],
      ],
      1.5,
    );
    line(
      [
        [-0.3, 0.16],
        [-0.04, 0.1],
        [0.14, 0.15],
        [0.4, 0.07],
      ],
      1,
    );
  },
  // the sun
  (line, fill) => {
    fill(round(0, 0, 0.1));
    for (let i = 0; i < 10; i++) {
      const a = (i / 10) * TAU;
      line(
        [
          [Math.cos(a) * 0.14, Math.sin(a) * 0.14],
          [Math.cos(a + 0.14) * 0.18, Math.sin(a + 0.14) * 0.18],
          [Math.cos(a) * 0.23, Math.sin(a) * 0.23],
        ],
        0.8,
      );
    }
  },
  // a fish
  (line, fill) => {
    fill([
      [0.28, 0.0],
      [0.16, -0.09],
      [-0.02, -0.1],
      [-0.18, -0.02],
      [-0.36, -0.13],
      [-0.3, 0.02],
      [-0.34, 0.15],
      [-0.18, 0.05],
      [-0.02, 0.11],
      [0.16, 0.09],
    ]);
    line(
      [
        [-0.08, -0.13],
        [0.02, -0.2],
        [0.12, -0.13],
      ],
      0.9,
    );
  },
  // a tree
  (line, fill) => {
    line(
      [
        [0.02, 0.18],
        [-0.01, 0.06],
        [0.02, -0.05],
      ],
      1.8,
    );
    for (const [x, y, r] of [
      [-0.13, -0.02, 0.09],
      [0.14, -0.03, 0.09],
      [0.0, -0.13, 0.11],
    ])
      fill(round(x, y, r, 12));
  },
];
