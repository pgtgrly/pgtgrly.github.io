/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// A cloud dragon: a long scaled body laid along a line, fins of flame down its back, a horned head and four feet with claws.
// It is painted once; the wind moves it as one piece.
import { P, mix } from '../paint/pigments.js';
import { arc, lengths, lift, spline, swell } from '../paint/brush.js';
import { lock, wind } from './hair.js';

const TAU = Math.PI * 2;
const clamp = (v) => Math.max(0, Math.min(1, v));
const soft = (a, b, v) => clamp((v - a) / (b - a)) ** 2 * (3 - 2 * clamp((v - a) / (b - a)));
// back, belly, the marks between the scales, fins and mane
export const COATS = [
  {
    back: mix(P.sky, P.leaf, 0.35),
    dark: P.deep,
    belly: P.straw,
    rib: P.minium,
    line: P.indigo,
    fin: [P.cinnabar, P.orpiment],
    mane: [P.moss, P.leaf],
  },
  {
    back: P.orpiment,
    dark: P.cinnabar,
    belly: P.chalk,
    rib: P.sky,
    line: P.lac,
    fin: [P.azurite, P.pale],
    mane: [P.cinnabar, P.orpiment],
  },
  {
    back: P.chalk,
    dark: P.sky,
    belly: P.blush,
    rib: P.rose,
    line: P.indigo,
    fin: [P.moss, P.leaf],
    mane: [P.azurite, P.pale],
  },
  {
    back: mix(P.cinnabar, P.minium, 0.4),
    dark: P.lac,
    belly: P.straw,
    rib: P.earth,
    line: P.lac,
    fin: [P.moss, P.mint],
    mane: [P.deep, P.sky],
  },
  {
    back: P.leaf,
    dark: P.moss,
    belly: P.blush,
    rib: P.rose,
    line: P.indigo,
    fin: [P.lac, P.rose],
    mane: [P.cinnabar, P.straw],
  },
];
// the ways a dragon can lie, from the tail to the neck, in units of its size. feet: where along it each grows, and where each foot is
export const POSES = [
  {
    line: [
      [-3.1, -0.5],
      [-2.7, -1.15],
      [-1.9, -1.1],
      [-1.5, -0.3],
      [-1.75, 0.55],
      [-1.1, 1.05],
      [-0.25, 0.7],
      [0.0, -0.15],
      [-0.05, -0.95],
      [0.6, -1.4],
      [1.25, -1.15],
    ],
    feet: [
      [0.36, [-2.4, 0.95], 2.5],
      [0.5, [-0.95, 1.9], 1.2],
      [0.72, [1.05, 0.35], 0.5],
      [0.8, [1.0, -0.5], 0.1],
    ],
    head: [1.6, -1.02, 0.16],
  },
  {
    line: [
      [-3.0, 0.9],
      [-2.3, 1.2],
      [-1.6, 0.75],
      [-1.65, -0.15],
      [-1.0, -0.8],
      [-0.25, -0.45],
      [-0.1, 0.45],
      [0.5, 1.0],
      [1.2, 0.6],
      [1.2, -0.2],
      [1.45, -0.75],
    ],
    feet: [
      [0.3, [-2.6, -0.1], 3.4],
      [0.47, [-0.4, -1.6], -1.2],
      [0.68, [0.2, 1.9], 1.9],
      [0.82, [2.2, 0.75], 0.5],
    ],
    head: [1.82, -0.95, -0.1],
  },
  {
    line: [
      [-3.2, -1.0],
      [-2.5, -0.55],
      [-2.0, 0.25],
      [-1.2, 0.5],
      [-0.6, -0.1],
      [-0.75, -0.95],
      [-0.05, -1.35],
      [0.6, -0.85],
      [0.5, -0.05],
      [0.95, 0.5],
      [1.5, 0.3],
    ],
    feet: [
      [0.28, [-2.5, 1.1], 2.2],
      [0.42, [-0.95, 1.4], 1.1],
      [0.68, [1.45, -1.4], -0.5],
      [0.83, [0.8, 1.55], 1.2],
    ],
    head: [1.9, 0.14, 0.02],
  },
];

// a line of colour with an outline of its own
const tube = (B, line, wide, skin, edge, w) => {
  B.ink(line, wide, edge);
  B.ink(line, (k) => Math.max(0, wide(k) - w), skin);
};
// a foot with four hooked claws, pointing along a
function foot(B, x, y, a, s, coat, line) {
  const [c, n] = [Math.cos(a), Math.sin(a)];
  const at = (u, v) => [x + (c * u - n * v) * s, y + (n * u + c * v) * s];
  const toes = [
    [2.7, 0.62, 0.34],
    [-0.62, 0.9, 0.5],
    [-0.05, 1.0, 0.56],
    [0.52, 0.9, 0.5],
  ].map(([b, long, knuckle]) => {
    const ray = (d, turn = 0) => at(0.12 + d * Math.cos(b + turn), d * Math.sin(b + turn));
    return {
      toe: spline([ray(0.02), ray(knuckle * 0.6, -0.14), ray(knuckle)], { n: 4 }),
      hook: spline([ray(knuckle - 0.02), ray(knuckle + (long - knuckle) * 0.55, -0.1), ray(long, 0.34)], {
        n: 4,
      }),
    };
  });
  const palm = spline(
    [at(-0.2, -0.17), at(0.1, -0.27), at(0.34, -0.2), at(0.36, 0.2), at(0.1, 0.27), at(-0.2, 0.17)],
    { closed: true, n: 4 },
  );
  for (const { hook } of toes) tube(B, hook, lift(s * 0.12, 0.02), P.chalk, coat.line, line * 0.8);
  const fat = (k) => s * (0.15 - 0.02 * k);
  for (const { toe } of toes) B.ink(toe, fat, coat.line);
  B.ink(palm, line, coat.line, { closed: true });
  B.flat(palm, coat.back);
  for (const { toe } of toes) {
    B.ink(toe, (k) => fat(k) - line * 0.9, coat.back);
    B.dots(toe, (k) => fat(k) - line * 0.9, coat.dark, 0.7);
    for (const k of [3, 5])
      B.ink(
        [
          toe[k],
          [toe[k][0] + (toe[k + 1][1] - toe[k][1]) * 0.9, toe[k][1] - (toe[k + 1][0] - toe[k][0]) * 0.9],
        ],
        line * 0.5,
        coat.dark,
      );
  }
  B.dots([...palm, palm[0]], s * 0.14, coat.dark, 0.55, { side: 1 });
}
// a leg: two bones, scaled, with a flame at the elbow
function leg(B, from, to, a, s, coat, line, bend) {
  const mid = [
    (from[0] + to[0]) / 2 - (to[1] - from[1]) * 0.36 * bend,
    (from[1] + to[1]) / 2 + (to[0] - from[0]) * 0.36 * bend,
  ];
  const bone = spline([from, mid, to], { n: 8 });
  const out = Math.atan2(mid[1] - (from[1] + to[1]) / 2, mid[0] - (from[0] + to[0]) / 2);
  for (let i = -1; i <= 1; i++)
    lock(
      B,
      wind(mid[0], mid[1], out + i * 0.55, s * (0.7 - 0.12 * Math.abs(i)), 1.4 * (i || 1), { n: 9 }),
      s * 0.12,
      { root: coat.fin[0], tip: coat.fin[1], line: line * 0.7, hairs: 1 },
    );
  const wide = (k) => s * (0.3 - 0.13 * k);
  tube(B, bone, wide, coat.back, coat.line, line);
  B.dots(bone, (k) => wide(k) - line, coat.dark, 0.7);
  for (let i = 2; i < bone.length - 2; i++) {
    const [p, q] = [bone[i], bone[i + 1]];
    const b = Math.atan2(q[1] - p[1], q[0] - p[0]);
    const w = wide(i / bone.length);
    for (const v of i % 2 ? [-0.45, 0.45] : [0])
      B.ink(
        arc(p[0] - Math.sin(b) * v * w, p[1] + Math.cos(b) * v * w, w * 0.42, b - 1.2, b + 1.2, 5),
        swell(line * 0.6, 0.1),
        coat.dark,
      );
  }
  foot(B, to[0], to[1], a, s, coat, line);
}

function head(B, x, y, a, s, coat, line) {
  const [c, n] = [Math.cos(a), Math.sin(a)];
  const at = ([u, v]) => [x + (c * u - n * v) * s, y + (n * u + c * v) * s];
  const curve = (pts, m = 6, closed = false) => spline(pts.map(at), { n: m, closed });
  const ring = (loop, w) => B.ink([...loop, loop[0]], swell(w, 0.55), coat.line);
  // mane: flames that stream backwards
  for (let i = 0; i < 9; i++) {
    const k = i / 8;
    const o = at([-0.3 + 0.12 * Math.sin(k * 3), -0.42 + 0.9 * k]);
    lock(
      B,
      wind(
        o[0],
        o[1],
        a + Math.PI * (1.22 - 0.46 * k),
        s * (1.0 + 0.4 * Math.sin(i * 2.3)),
        (i % 2 ? 1 : -1) * (1.5 + 0.3 * (i % 3)),
        { n: 14, tight: 2.4 },
      ),
      s * 0.14,
      { root: coat.mane[0], tip: coat.mane[1], line: line * 0.8, hairs: 2 },
    );
  }
  // antlers
  for (const [d, m] of [
    [0.12, 0.88],
    [0, 1],
  ]) {
    const horn = curve(
      [
        [-0.12 + d, -0.38],
        [-0.3 + d, -0.72 * m],
        [-0.72 + d, -0.95 * m],
        [-1.1 + d, -0.9 * m],
      ],
      7,
    );
    const prong = curve(
      [
        [-0.42 + d, -0.8 * m],
        [-0.56 + d, -1.08 * m],
        [-0.8 + d, -1.2 * m],
      ],
      5,
    );
    for (const [l, w] of [
      [prong, 0.06],
      [horn, 0.09],
    ]) {
      tube(B, l, (k) => s * w * (1 - 0.8 * k), P.straw, coat.line, line * 0.8);
      B.dots(l, s * w * 0.9, P.earth, 0.8);
    }
  }
  // the lower jaw, the mouth, the tongue
  const jaw = curve(
    [
      [-0.38, 0.1],
      [0.02, 0.14],
      [0.36, 0.34],
      [0.62, 0.33],
      [0.72, 0.4],
      [0.6, 0.54],
      [0.3, 0.55],
      [-0.05, 0.43],
      [-0.36, 0.34],
    ],
    5,
    true,
  );
  const mouth = curve(
    [
      [-0.05, 0.08],
      [0.3, 0.02],
      [0.68, -0.02],
      [0.66, 0.32],
      [0.4, 0.38],
      [0.05, 0.24],
    ],
    5,
    true,
  );
  B.flat(jaw, coat.belly);
  B.dots([...jaw, jaw[0]], s * 0.12, coat.rib, 0.6);
  B.flat(mouth, P.lac);
  tube(
    B,
    curve([
      [0.1, 0.22],
      [0.36, 0.23],
      [0.58, 0.13],
      [0.86, 0.17],
      [1.0, 0.04],
    ]),
    (k) => s * 0.075 * (1 - k * 0.9),
    P.minium,
    P.lac,
    line * 0.6,
  );
  ring(jaw, line);
  const tooth = (u, v, l, w) => {
    const t = [
      [u - w, v],
      [u + w, v],
      [u + w * 0.2, v + l],
    ].map(at);
    B.flat(t, P.chalk);
    B.ink(t, line * 0.45, coat.line, { closed: true });
  };
  for (const u of [0.26, 0.38, 0.5]) tooth(u, 0.35 - (0.5 - u) * 0.2, -0.1, 0.035);
  // skull and snout
  const skull = curve(
    [
      [-0.42, 0.22],
      [-0.46, -0.14],
      [-0.24, -0.42],
      [0.04, -0.44],
      [0.2, -0.26],
      [0.42, -0.22],
      [0.56, -0.36],
      [0.76, -0.32],
      [0.84, -0.14],
      [0.74, 0.02],
      [0.5, 0.0],
      [0.24, 0.06],
      [0.02, 0.16],
      [-0.16, 0.24],
    ],
    5,
    true,
  );
  B.dots([...skull, skull[0]], s * 0.14, P.indigo, 0.4, { side: -1 });
  B.flat(skull, coat.back);
  B.dots([...skull, skull[0]], s * 0.24, coat.dark, 0.7);
  for (const [u, l] of [
    [0.32, 0.1],
    [0.44, 0.1],
    [0.56, 0.11],
    [0.7, 0.24],
  ])
    tooth(u, 0.0, l, u > 0.6 ? 0.05 : 0.036);
  ring(skull, line);
  B.ink(
    curve([
      [0.02, 0.16],
      [0.24, 0.05],
      [0.5, -0.02],
      [0.74, 0.0],
    ]),
    swell(line * 1.6, 0.3),
    coat.fin[0],
  );
  // nose, cheeks
  B.ink(
    curve([
      [0.56, -0.2],
      [0.66, -0.28],
      [0.76, -0.2],
      [0.7, -0.12],
      [0.62, -0.15],
    ]),
    swell(line * 0.9, 0.2),
    coat.line,
  );
  B.disc(...at([0.68, -0.19]), s * 0.035, coat.line, { n: 8 });
  for (const k of [0, 1, 2])
    B.ink(
      curve([
        [-0.32 + k * 0.1, 0.16],
        [-0.22 + k * 0.1, 0.05],
        [-0.24 + k * 0.1, -0.06],
      ]),
      swell(line * 0.7, 0.1),
      coat.dark,
    );
  // ear
  const ear = curve(
    [
      [-0.3, -0.2],
      [-0.52, -0.38],
      [-0.76, -0.34],
      [-0.6, -0.16],
      [-0.36, -0.06],
    ],
    4,
    true,
  );
  B.flat(ear, coat.back);
  B.dots([...ear, ear[0]], s * 0.08, coat.dark, 0.8);
  ring(ear, line * 0.8);
  // eye, with a burning brow
  const [ex, ey] = at([0.06, -0.2]);
  B.disc(ex, ey, s * 0.16, P.orpiment, { n: 18 });
  B.disc(ex, ey, s * 0.125, P.chalk, { n: 16 });
  B.disc(ex + s * 0.03, ey + s * 0.01, s * 0.066, P.soot, { n: 12 });
  B.disc(ex + s * 0.05, ey - s * 0.02, s * 0.02, P.chalk, { n: 6 });
  B.ink(arc(ex, ey, s * 0.16, 0, TAU, 18), line * 0.8, coat.line);
  // a heavy lid
  const lid = curve(
    [
      [-0.13, -0.24],
      [-0.02, -0.4],
      [0.16, -0.38],
      [0.25, -0.2],
      [0.08, -0.27],
    ],
    5,
    true,
  );
  B.flat(lid, coat.back);
  B.ink(
    curve([
      [-0.12, -0.23],
      [0.08, -0.275],
      [0.25, -0.2],
    ]),
    swell(line * 1.3, 0.3),
    coat.line,
  );
  for (const [u, l, t] of [
    [0.22, 0.34, 1.3],
    [0.08, 0.46, -1.2],
    [-0.06, 0.4, 1.4],
  ]) {
    const o = at([u, -0.35]);
    lock(B, wind(o[0], o[1], a - 2.2, s * l, t, { n: 8 }), s * 0.065, {
      root: coat.fin[0],
      tip: coat.fin[1],
      line: line * 0.6,
      hairs: 1,
    });
  }
  // beard and whiskers
  for (const [u, v, l, t] of [
    [0.5, 0.5, 0.46, 1.8],
    [0.3, 0.53, 0.6, -1.6],
    [0.08, 0.44, 0.54, 1.7],
  ]) {
    const o = at([u, v]);
    lock(B, wind(o[0], o[1], a + 2.0, s * l, t, { n: 9 }), s * 0.075, {
      root: coat.mane[0],
      tip: coat.mane[1],
      line: line * 0.65,
      hairs: 1,
    });
  }
  for (const [u, v, b, l, t] of [
    [0.72, -0.1, -0.5, 1.5, -2.6],
    [0.6, 0.0, 0.75, 1.35, 2.4],
  ]) {
    const o = at([u, v]);
    tube(
      B,
      wind(o[0], o[1], a + b, s * l, t, { n: 22, wave: 0.7, tight: 1.3 }),
      lift(s * 0.05, 0.1),
      coat.fin[1],
      coat.line,
      line * 0.6,
    );
  }
}

// size: how big one unit of the pose is. way: 1 looks right, -1 left
export function dragon(B, x, y, size, way = 1, { pose = 0, coat = 0, line = 0.013 } = {}) {
  const from = B.nv;
  const Q = POSES[pose % POSES.length];
  const C = COATS[coat % COATS.length];
  const put = ([u, v]) => [x + u * size, y + v * size];
  const course = spline(Q.line.map(put), { n: 14 });
  const L = lengths(course);
  const all = L.at(-1);
  const wide = (k) => size * (0.04 + 0.27 * soft(0, 0.5, k) * (1 - 0.2 * soft(0.75, 1, k)));
  const N = course.map((p, i) => {
    const [a, b] = [course[Math.max(0, i - 1)], course[Math.min(course.length - 1, i + 1)]];
    const l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
    return [-(b[1] - a[1]) / l, (b[0] - a[0]) / l]; // towards the belly
  });
  const at = (i, v) => {
    const w = wide(L[i] / all);
    return [course[i][0] + N[i][0] * w * v, course[i][1] + N[i][1] * w * v];
  };
  const spot = (k) =>
    at(
      Math.max(
        1,
        L.findIndex((l) => l >= k * all),
      ),
      0.35,
    );
  // tail
  const end = Math.atan2(course[0][1] - course[3][1], course[0][0] - course[3][0]);
  for (const [a, l, t] of [
    [-0.5, 0.95, 1.6],
    [0.5, 0.9, -1.5],
    [0, 1.2, 1.1],
  ])
    lock(B, wind(course[2][0], course[2][1], end + a, size * l, t, { n: 12 }), size * 0.15, {
      root: C.fin[0],
      tip: C.fin[1],
      line: line * 0.85,
      hairs: 3,
    });
  const legs = (near) =>
    Q.feet.forEach(
      ([k, to, a], i) => i % 2 === near && leg(B, spot(k), put(to), a, size * 0.62, C, line, i < 2 ? -1 : 1),
    );
  legs(1);
  // the body, a length at a time, so that a coil lies over the one before it
  const step = 7;
  for (let i = 0; i < course.length - 1; i += step) {
    const to = Math.min(course.length - 1, i + step);
    const run = Array.from({ length: to - i + 1 }, (_, j) => i + j);
    const [back, low, seam] = [-1, 1, 0.34].map((v) => run.map((j) => at(j, v)));
    B.dots(back, size * 0.2, P.indigo, 0.32, { side: -1 });
    B.dots(low, size * 0.2, P.indigo, 0.32, { side: 1 });
    // fins stand up along the back
    for (const j of run) {
      if (j % 3 || j < 8 || j > course.length - 6 || j === to) continue;
      const w = wide(L[j] / all);
      const q = at(j, -0.86);
      const b = Math.atan2(course[j - 1][1] - course[j + 1][1], course[j - 1][0] - course[j + 1][0]);
      const out = Math.atan2(-N[j][1], -N[j][0]);
      const d = Math.atan2(Math.sin(out - b), Math.cos(out - b));
      lock(B, wind(q[0], q[1], b + d * 0.62, w * 1.4, d > 0 ? -1 : 1, { n: 6 }), w * 0.32, {
        root: C.fin[0],
        tip: C.fin[1],
        line: line * 0.65,
        hairs: 1,
      });
    }
    B.flat([...back, ...seam.slice().reverse()], C.back);
    B.flat([...seam, ...low.slice().reverse()], C.belly);
    B.dots(back, size * 0.18, C.dark, 0.85, { side: 1 });
    B.dots(low, size * 0.1, C.rib, 0.8, { side: -1 });
    for (const j of run) {
      if (j === to) continue;
      const w = wide(L[j] / all);
      const b = Math.atan2(course[j + 1][1] - course[j][1], course[j + 1][0] - course[j][0]) + Math.PI;
      // scales
      for (const v of j % 2 ? [-0.62, 0.02] : [-0.3]) {
        const [u, q] = at(j, v);
        B.ink(arc(u, q, w * 0.27, b - 1.25, b + 1.25, 6), swell(line * 0.7, 0.1), C.dark);
        B.gold(arc(u, q, w * 0.17, b - 1.0, b + 1.0, 4), swell(line * 0.45, 0.1));
      }
      // ribs of the belly
      const [p, m, e] = [at(j, 0.36), at(j, 0.7), at(j, 0.97)];
      B.ink(
        [p, [m[0] + Math.cos(b) * w * 0.12, m[1] + Math.sin(b) * w * 0.12], e],
        swell(line * 0.6, 0.3),
        C.rib,
      );
    }
    B.ink(seam, line * 0.55, C.line);
    B.ink(back, line, C.line);
    B.ink(low, line, C.line);
  }
  legs(0);
  const [hx, hy, ha] = Q.head;
  const h = put([hx, hy]);
  head(B, h[0], h[1], ha, size * 0.82, C, line);
  if (way < 0) B.flip(from, x);
}
