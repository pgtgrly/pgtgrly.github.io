/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The wind horse. He gallops to the right, carrying three jewels in their own fire. The middle of his barrel is 0, 0 and he is about four long.
import { P, mix } from '../paint/pigments.js';
import { arc, spline, swell } from '../paint/brush.js';
import { JOINT, limb, stride } from './gait.js';
import { lock, scarf, sides, wind } from './hair.js';
import { flames, jewel } from './fire.js';

const TAU = Math.PI * 2;
const clamp = (v) => Math.max(0, Math.min(1, v));
const W = 0.0145; // his outline
const SHADE = mix(P.slate, P.sky, 0.45);
const BACK = [
  [-1.2, -0.2],
  [-1.04, -0.46],
  [-0.74, -0.56],
  [-0.36, -0.42],
  [0.0, -0.34],
  [0.34, -0.44], // rump to withers
  [0.55, -0.74],
  [0.7, -1.1],
  [0.92, -1.4],
  [1.18, -1.52],
  [1.38, -1.45], // the arch of the neck
  [1.48, -1.28],
  [1.55, -1.06],
  [1.65, -0.86],
  [1.72, -0.7],
  [1.69, -0.58],
  [1.58, -0.55],
  [1.49, -0.61], // the face
  [1.41, -0.76],
  [1.28, -0.86],
  [1.16, -0.88], // jaw
  [1.1, -0.7],
  [1.14, -0.46],
  [1.26, -0.22],
  [1.24, 0.08],
  [1.02, 0.34], // throat and breast
  [0.66, 0.48],
  [0.24, 0.46],
  [-0.18, 0.34],
  [-0.5, 0.18],
  [-0.82, 0.16],
  [-1.1, 0.12],
  [-1.25, -0.02], // belly, drawn up behind, to buttock
];
const NECK = [0.5, -0.3]; // what the neck turns on

const BONES = { hind: [0.5, 0.56, 0.5, 0.2], fore: [0.34, 0.58, 0.44, 0.19] };
const FLESH = { hind: [0.35, 0.265, 0.108, 0.066, 0.064], fore: [0.24, 0.19, 0.1, 0.064, 0.064] };
const GALLOP = { hindFar: 0.13, hindNear: 0, foreFar: -0.36, foreNear: -0.5 }; // how much later each foot lands
const mixn = (a, b, k) => a + (b - a) * k;

function leg(B, root, f, kind, far, name, spread, tip) {
  const angles = stride(kind, f, spread);
  const { pts, line, p, q } = limb(
    root,
    angles,
    BONES[kind],
    FLESH[kind].map((v, i) => (far && i < 2 ? v * 0.8 : v)),
    tip,
  );
  const colour = far ? mix(P.chalk, SHADE, 0.42) : P.chalk;
  B.flat([...p, ...q.slice().reverse()], colour);
  const skip = Math.floor(JOINT * (kind === 'hind' ? 0.9 : 1.05)); // near the body there is no line: leg and body are one
  B.dots(p.slice(skip - 3), (k) => 0.18 * (1 - 0.62 * k), SHADE, far ? 0.9 : 0.75, { side: -1 });
  if (!far) B.dots(q.slice(skip), (k) => 0.09 * (1 - 0.5 * k), SHADE, 0.4, { side: 1 });
  B.ink(p.slice(kind === 'hind' ? skip - 4 : skip), swell(W, 0.35, 0.2), P.indigo);
  B.ink(q.slice(skip), swell(W, 0.35, 0.2), P.indigo);
  if (!far) {
    // the sinew down the cannon, and the muscle over the joint above it
    const sinew = line
      .slice(JOINT * 2 + 2, JOINT * 3 - 1)
      .map((o, i) => [
        o[0] + (p[JOINT * 2 + 2 + i][0] - o[0]) * 0.3,
        o[1] + (p[JOINT * 2 + 2 + i][1] - o[1]) * 0.3,
      ]);
    B.ink(sinew, swell(W * 0.5, 0.1), P.indigo, { strong: 0.7 });
    const calf = line
      .slice(JOINT + 1, JOINT * 2)
      .map((o, i) => [
        o[0] + (q[JOINT + 1 + i][0] - o[0]) * 0.35,
        o[1] + (q[JOINT + 1 + i][1] - o[1]) * 0.35,
      ]);
    B.dots(calf, 0.07, SHADE, 0.5, { side: 1 });
    B.ink(calf, swell(W * 0.5, 0.05), P.indigo, { strong: 0.6 });
  }
  const hoofAt = pts[4];
  const a = Math.PI / 2 - (angles[3] - tip);
  // hoof
  const c = Math.cos(a);
  const s = Math.sin(a);
  const at = (u, v) => [hoofAt[0] + (c * u - s * v) * 0.86, hoofAt[1] + (s * u + c * v) * 0.86];
  const hoof = spline(
    [
      at(-0.045, -0.085),
      at(0.02, -0.105),
      at(0.12, -0.145),
      at(0.155, -0.12),
      at(0.16, 0.1),
      at(0.13, 0.13),
      at(0.03, 0.11),
      at(-0.03, 0.09),
    ],
    { closed: true, n: 3 },
  );
  B.flat(hoof, mix(P.soot, P.slate, far ? 0.5 : 0.25), { key: name });
  B.gold([at(-0.03, -0.09), at(0.0, 0), at(-0.015, 0.1)], 0.012);
  B.ink(hoof, W * 0.75, P.indigo, { closed: true });
  // feathers over the hoof, in the colour of the mane
  for (const [u, k] of [
    [0.02, 1],
    [-0.03, 0.8],
  ]) {
    const o = at(-0.06, u * 2);
    lock(B, wind(o[0], o[1], a + Math.PI * 0.8 + u * 3, 0.27 * k, -1.7, { n: 8 }), 0.05, {
      line: W * 0.55,
      hairs: 1,
    });
  }
}

// gait: which moment of the bound (0..1, once round); spread: how far he reaches; lean: how much the wind of his own running lays mane and tail back
export function horse(B, { gait = 0, t = 0, nod = 0, blow = 1, glow = 1, spread = 1 } = {}) {
  const bob = -0.1 * spread * Math.sin((gait - 0.62) * TAU);
  const tip = 0.09 * spread * Math.sin((gait + 0.02) * TAU) - 0.04;
  const [ct, st] = [Math.cos(tip), Math.sin(tip)];
  const body = ([x, y]) => [x * ct - y * st, x * st + y * ct + bob];
  const swing = nod - 0.1 * spread * Math.sin((gait + 0.1) * TAU);
  const head = ([x, y]) => {
    const k = clamp((-y - 0.1) * 0.9) * clamp((x - 0.2) * 1.6);
    const a = swing * k;
    const [dx, dy] = [x - NECK[0], y - NECK[1]];
    return body([
      NECK[0] + dx * Math.cos(a) - dy * Math.sin(a),
      NECK[1] + dx * Math.sin(a) + dy * Math.cos(a),
    ]);
  };
  const outline = spline(BACK.map(head), { closed: true, n: 5 });
  const i = (k) => k * 5; // from a point of BACK to a point of the outline
  const [shoulder, hip] = [body([0.84, 0.0]), body([-0.84, -0.12])];

  // the far side
  leg(B, body([0.92, 0.02]), gait + GALLOP.foreFar, 'fore', true, 'ha', spread, tip);
  leg(B, body([-0.72, -0.08]), gait + GALLOP.hindFar, 'hind', true, 'hb', spread, tip);
  // tail: long locks that stream behind
  const dock = body([-1.12, -0.26]);
  const gust = (k) => 0.16 * Math.sin(t * 4.2 + k * 1.3) * blow;
  // every hair of him lies in the one wind: back and a little up, and only the tips curl
  [
    [-0.34, 1.3, -1.5, 0.12],
    [-0.2, 1.75, -1.2, 0.15],
    [0.3, 1.45, 1.5, 0.13],
    [0.16, 1.95, 1.3, 0.16],
    [-0.05, 2.15, -1.4, 0.17],
    [0.05, 1.7, 1.9, 0.13],
  ].forEach(([a, long, turn, fat], k) =>
    lock(
      B,
      wind(dock[0] + 0.05, dock[1] + 0.025 * k - 0.06, Math.PI - a * 0.9 + 0.12 + gust(k), long, turn, {
        wave: 0.34,
        phase: t * 3 + k * 0.7,
        n: 18,
        tight: 3.2,
      }),
      fat,
      { line: W * 0.8, hairs: 4 },
    ),
  );
  // the far ear and the far side of the forelock
  const ear = (x, y, a, s, c) => {
    const [px, py] = head([x, y]);
    const cs = Math.cos(a + swing);
    const sn = Math.sin(a + swing);
    const pt = ([u, v]) => [px + (u * cs - v * sn) * s, py + (u * sn + v * cs) * s];
    const e = spline(
      [
        [0, -0.07],
        [0.12, -0.1],
        [0.24, -0.05],
        [0.34, 0.03],
        [0.2, 0.08],
        [0.06, 0.08],
      ].map(pt),
      { closed: true, n: 4 },
    );
    B.flat(e, c);
    B.flat(
      spline(
        [
          [0.04, -0.03],
          [0.15, -0.05],
          [0.27, 0.01],
          [0.14, 0.045],
        ].map(pt),
        { closed: true, n: 4 },
      ),
      P.blush,
    );
    B.ink(e, W * 0.8, P.indigo, { closed: true });
  };
  ear(1.27, -1.48, -1.75, 1, mix(P.chalk, SHADE, 0.4));

  // barrel, neck and head are one shape
  B.flat(outline, P.chalk, { key: 'body' });
  const belly = outline.slice(i(24), i(32));
  B.dots(belly, (k) => 0.42 * Math.sin(Math.PI * (0.12 + 0.84 * k)), SHADE, 0.95, { side: 1 });
  B.dots(outline.slice(i(19), i(25)), 0.2, SHADE, 0.7, { side: 1 });
  B.dots(outline.slice(i(0), i(3)), 0.2, SHADE, 0.4, { side: 1 });
  B.dots(outline.slice(i(6), i(10)), 0.26, SHADE, 0.75, { side: 1 });
  B.dots(outline.slice(i(12), i(19)), 0.09, P.rose, 0.5, { side: 1 });
  // the swell of the shoulder and of the haunch
  const curve = (pts, w, d, side, how = 0.6) => {
    const c = spline(pts.map(head), { n: 7 });
    B.dots(c, (k) => d * Math.sin(Math.PI * (0.1 + 0.8 * k)), SHADE, how, { side });
    if (w) B.ink(c, swell(W * w, 0.05), P.indigo, { strong: 0.85 });
  };
  curve(
    [
      [0.5, -0.46],
      [0.44, -0.14],
      [0.52, 0.16],
      [0.7, 0.36],
    ],
    0.6,
    0.22,
    1,
    0.75,
  );
  curve(
    [
      [0.98, -0.34],
      [0.84, -0.12],
      [0.88, 0.14],
    ],
    0.4,
    0.16,
    1,
    0.55,
  );
  curve(
    [
      [-0.42, -0.36],
      [-0.36, -0.08],
      [-0.46, 0.18],
      [-0.6, 0.3],
    ],
    0.55,
    0.24,
    1,
  );
  curve(
    [
      [1.0, -1.0],
      [0.9, -0.66],
      [0.98, -0.3],
      [1.08, -0.06],
    ],
    0.4,
    0.26,
    1,
    0.6,
  );
  curve(
    [
      [1.24, -1.2],
      [1.17, -1.02],
      [1.24, -0.89],
      [1.38, -0.86],
    ],
    0.6,
    0.1,
    -1,
  );
  curve(
    [
      [1.52, -1.1],
      [1.47, -0.95],
      [1.54, -0.78],
    ],
    0.4,
    0.07,
    1,
    0.5,
  );
  B.ink([...outline.slice(i(0)), outline[0]], swell(W * 1.1, 0.8), P.indigo);

  // the near legs
  leg(B, hip, gait + GALLOP.hindNear, 'hind', false, 'hc', spread, tip);
  leg(B, shoulder, gait + GALLOP.foreNear, 'fore', false, 'hd', spread, tip);

  // face
  const f = (pts, n = 5) => spline(pts.map(head), { n });
  const eye = f([
    [1.3, -1.17],
    [1.355, -1.225],
    [1.43, -1.205],
    [1.465, -1.14],
    [1.385, -1.13],
  ]);
  B.flat([...eye], P.chalk);
  const [ex, ey] = head([1.395, -1.172]);
  B.disc(ex, ey, 0.036, P.soot, { n: 12 });
  B.disc(ex + 0.012, ey - 0.012, 0.01, P.chalk, { n: 6 });
  B.ink(eye, swell(W * 0.8, 0.3), P.indigo);
  B.ink(
    f([
      [1.385, -1.13],
      [1.3, -1.17],
    ]),
    W * 0.5,
    P.lac,
  );
  B.ink(
    f([
      [1.27, -1.23],
      [1.35, -1.295],
      [1.45, -1.26],
    ]),
    swell(W * 0.7, 0.1),
    P.indigo,
  );
  B.flat(
    spline(
      [
        [1.635, -0.76],
        [1.68, -0.73],
        [1.665, -0.675],
        [1.62, -0.7],
      ].map(head),
      { closed: true, n: 3 },
    ),
    P.lac,
  );
  B.ink(
    f([
      [1.6, -0.77],
      [1.655, -0.8],
      [1.705, -0.74],
      [1.675, -0.655],
    ]),
    swell(W * 0.7, 0.1),
    P.indigo,
  );
  B.ink(
    f([
      [1.695, -0.59],
      [1.62, -0.61],
      [1.56, -0.65],
    ]),
    swell(W * 0.7, 0.1),
    P.lac,
  );

  // saddle cloth: red silk, gold in the middle, a scalloped edge
  const cloth = [
    [-0.36, -0.46],
    [-0.02, -0.47],
    [0.34, -0.46],
    [0.38, -0.2],
    [0.42, 0.06],
    [0.36, 0.2],
    [0.2, 0.17],
    [0.06, 0.26],
    [-0.08, 0.17],
    [-0.22, 0.24],
    [-0.36, 0.12],
    [-0.44, 0.0],
    [-0.4, -0.22],
  ];
  const edge = spline(cloth.map(body), { closed: true, n: 4 });
  const [mx, my] = body([0, -0.14]);
  const inner = (k) => edge.map(([x, y]) => [mx + (x - mx) * k, my + (y - my) * k]);
  B.dots([...edge, edge[0]], 0.12, P.indigo, 0.5, { side: -1 });
  B.flat(edge, P.azurite, { key: 'cloth' });
  B.dots([...edge, edge[0]], 0.12, P.indigo, 0.8, { side: 1 });
  B.gold(inner(0.9), 0.016, { closed: true });
  B.flat(inner(0.8), P.rose, { key: 'cloth2' });
  B.flat(inner(0.7), P.malachite, { key: 'cloth3' });
  B.dots([...inner(0.7), inner(0.7)[0]], 0.14, P.moss, 0.8, { side: 1 });
  B.ink(inner(0.7), W * 0.5, P.indigo, { closed: true });
  // an open flower in thread, eight petals round a red eye
  for (let k = 0; k < 8; k++) {
    const a = (k / 8) * TAU + tip;
    const [fx, fy] = [mx + 0.105 * Math.cos(a), my + 0.03 + 0.105 * Math.sin(a)];
    B.disc(fx, fy, 0.062, k % 2 ? P.straw : P.chalk, { n: 9, squash: 0.62, turn: a });
    B.ink(arc(fx, fy, 0.05, a - 1.3, a + 1.3, 5), W * 0.4, P.lac);
  }
  B.disc(mx, my + 0.03, 0.055, P.cinnabar, { n: 10 });
  B.ink(inner(0.8), W * 0.5, P.indigo, { closed: true });
  B.ink(edge, W * 0.9, P.indigo, { closed: true });
  // straps, with bells
  const strap = (pts, bells) => {
    const s = spline(pts.map(head), { n: 7 });
    B.ink(s, 0.036, P.cinnabar);
    B.gold(s, 0.009);
    const [a, b] = sides(s, () => 0.036);
    B.ink(a, W * 0.45, P.lac);
    B.ink(b, W * 0.45, P.lac);
    for (let k = 1; k <= bells; k++) {
      const [x, y] = s[Math.round((k / (bells + 1)) * (s.length - 1))];
      const w = 0.03 * Math.sin(t * 9 + k * 2);
      B.disc(x + w, y + 0.075, 0.05, P.orpiment, { n: 12 });
      B.dots(arc(x + w, y + 0.075, 0.05, 0, TAU, 12), 0.035, P.minium, 0.8);
      B.ink(arc(x + w, y + 0.075, 0.05, 0, TAU, 12), W * 0.5, P.lac);
    }
  };
  strap(
    [
      [0.38, -0.12],
      [0.66, 0.05],
      [0.96, 0.08],
      [1.24, -0.06],
    ],
    3,
  );
  strap(
    [
      [-0.42, -0.14],
      [-0.7, -0.06],
      [-1.0, -0.12],
      [-1.22, -0.14],
    ],
    3,
  );
  strap(
    [
      [1.4, -0.75],
      [1.48, -0.84],
      [1.6, -0.94],
    ],
    0,
  );
  strap(
    [
      [1.14, -0.87],
      [1.17, -1.14],
      [1.27, -1.46],
    ],
    0,
  );
  strap(
    [
      [1.18, -1.02],
      [1.32, -0.97],
      [1.47, -0.85],
    ],
    0,
  );

  ear(1.2, -1.47, -1.95, 1.08, P.chalk);
  // mane: from the withers up to the brow
  for (let k = 0; k < 15; k++) {
    const q = k / 14;
    const at = outline[Math.round(mixn(i(5.3), i(9.9), q))];
    const long = 0.62 + 0.34 * Math.sin(Math.PI * (0.15 + 0.7 * q)) + 0.12 * (k % 3);
    lock(
      B,
      wind(
        at[0] + 0.12,
        at[1] + 0.05,
        Math.PI * (1.0 + 0.1 * (1 - q)) + 0.12 * ((k % 3) - 1) + gust(k + 3) * 0.7,
        long,
        (k % 4 === 1 ? 1 : -1) * (1.2 + 0.3 * (k % 3)),
        { wave: 0.3, phase: t * 3.4 + k * 0.5, n: 14, tight: 3 },
      ),
      0.092,
      { line: W * 0.75, hairs: 3, open: false },
    );
  }
  const brow = head([1.34, -1.46]);
  for (const [a, long, turn] of [
    [-2.72, 0.5, -1.3],
    [-2.95, 0.62, 1.2],
    [2.95, 0.46, -1.2],
  ])
    lock(B, wind(brow[0], brow[1], a + gust(a) * 0.6, long, turn, { n: 10 }), 0.07, {
      line: W * 0.7,
      hairs: 2,
      open: false,
    });

  // silk that flies from the saddle
  const tie = body([-0.1, -0.36]);
  for (const [k, face, lining, up] of [
    [0, P.malachite, P.straw, -0.62],
    [1, P.azurite, P.blush, -0.26],
  ]) {
    const pts = Array.from({ length: 9 }, (_, j) => {
      const u = j / 8;
      return [
        tie[0] - u * (2.3 + 0.35 * k),
        tie[1] + up * u + 0.2 * Math.sin(u * 6.2 - t * 5 + k * 1.1) * u ** 0.6 * (0.5 + blow * 0.5) - 0.1,
      ];
    });
    scarf(B, pts, 0.1, {
      face,
      lining,
      turns: 2.1 + k * 0.6,
      phase: 0.3 + 0.5 * Math.sin(t * 1.9 + k),
      line: W * 0.6,
    });
  }
  // the jewels, on a cushion of petals
  const seat = body([-0.04, -0.42]);
  const petals = (n, wide, y0, tall, colour) => {
    const order = Array.from({ length: n }, (_, k) => k - (n - 1) / 2).sort(
      (p, q) => Math.abs(q) - Math.abs(p),
    );
    for (const k of order) {
      const x = seat[0] + k * wide;
      const y = seat[1] + y0;
      const out = k * wide * 0.42;
      const petal = spline(
        [
          [x - wide * 0.62, y],
          [x - wide * 0.66 + out * 0.4, y - tall * 0.52],
          [x + out - wide * 0.1, y - tall * 0.92],
          [x + out, y - tall],
          [x + out + wide * 0.1, y - tall * 0.92],
          [x + wide * 0.66 + out * 0.4, y - tall * 0.52],
          [x + wide * 0.62, y],
        ],
        { n: 3 },
      );
      B.flat(petal, (_, v) => mix(P.chalk, colour, clamp((y - v) / tall) ** 1.4));
      B.ink(petal, W * 0.65, P.lac);
    }
  };
  petals(5, 0.135, -0.06, 0.24, P.rose);
  petals(6, 0.12, -0.03, 0.15, P.cinnabar);
  const pad = spline(
    [
      [-0.36, -0.03],
      [0, -0.075],
      [0.36, -0.03],
      [0.4, 0.02],
      [0.34, 0.055],
      [0, 0.035],
      [-0.34, 0.055],
      [-0.4, 0.02],
    ].map(([x, y]) => [seat[0] + x, seat[1] + y]),
    { closed: true, n: 4 },
  );
  B.flat(pad, P.azurite);
  B.dots(pad.slice(0, 18), 0.05, P.pale, 0.8, { side: 1 });
  B.gold(
    pad.map(([x, y]) => [seat[0] + (x - seat[0]) * 0.9, seat[1] + (y - seat[1]) * 0.55]),
    0.008,
    { closed: true },
  );
  B.ink(pad, W * 0.75, P.indigo, { closed: true });
  const [jx, jy] = [seat[0], seat[1] - 0.4];
  if (glow) flames(B, jx, jy + 0.02, 0.44 * glow, { n: 11, t, line: W * 0.6, seed: 4, rise: 1.05 });
  jewel(B, jx - 0.15, jy + 0.06, 0.135, P.cinnabar, { light: P.straw, line: W * 0.6 });
  jewel(B, jx + 0.15, jy + 0.06, 0.135, P.malachite, { light: P.mint, line: W * 0.6 });
  jewel(B, jx, jy - 0.05, 0.165, P.azurite, { light: P.pale, line: W * 0.65 });
}
