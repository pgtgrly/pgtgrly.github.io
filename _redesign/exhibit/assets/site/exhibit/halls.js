/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The rooms. Each gives its stones, its light, and where people may stand.
import { Mason, M, line_ } from './mason.js';
import { TAU, rng, mix, unit, clamp } from './clay.js';
export const lin = (h) => [1, 3, 5].map((i) => Math.pow(parseInt(h.slice(i, i + 2), 16) / 255, 2));
export const CORNICE = [
  [0.0, -0.95, 0.9],
  [0.05, -0.93],
  [0.06, -0.62],
  [0.1, -0.6],
  [0.12, -0.55],
  [0.08, -0.5],
  [0.08, -0.18],
  [0.16, -0.12, 0.7],
  [0.22, -0.02, 0.8],
  [0.34, 0.0],
  [0.36, 0.1],
  [0.4, 0.12],
  [0.44, 0.22],
  [0.44, 0.26],
  [0.0, 0.3, 0.8],
];
export const RIM = [
  [0.0, 0.0, 0.7],
  [0.05, 0.01],
  [0.07, 0.05],
  [0.05, 0.09],
  [0.09, 0.12],
  [0.1, 0.17],
  [0.06, 0.21],
  [0.0, 0.22, 0.8],
];

// long, old, and hung from the vault: a swimmer nobody here can name
function beast(b) {
  const bone = lin('#d8c49a');
  b.put().as(M.bone, bone, 0.25);
  const S = (t) => [
      mix(-3.3, 3.9, t) + Math.sin(t * 5) * 0.5,
      6.9 + Math.sin(t * 3.4 + 0.4) * 0.75 - t * 0.5,
      mix(-5.2, -17, t),
    ],
    n = 46;
  const pts = Array.from({ length: n + 1 }, (_, i) => S(i / n));
  b.tube(
    pts.map((p, i) => [...p, mix(0.13, 0.035, i / n)]),
    { seg: 8 },
  );
  for (let i = 1; i < n; i++) {
    const t = i / n,
      p = pts[i],
      q = pts[i + 1],
      d = unit([q[0] - p[0], q[1] - p[1], q[2] - p[2]]),
      side = unit([-d[2], 0, d[0]]),
      k = mix(0.26, 0.06, t);
    b.tube(
      [
        [p[0], p[1] - 0.02, p[2], 0.05],
        [p[0], p[1] + k * 1.5, p[2], 0.018],
      ],
      { seg: 5 },
    );
    b.tube(
      [
        [p[0] - d[0] * 0.05, p[1], p[2] - d[2] * 0.05, k * 0.72],
        [p[0] + d[0] * 0.05, p[1], p[2] + d[2] * 0.05, k * 0.72],
      ],
      { seg: 8 },
    );
    if (i > 2 && i < 27) {
      const g = Math.sin(((i - 2) / 25) * Math.PI) ** 0.7;
      for (const s of [-1, 1]) {
        const l = [];
        for (let j = 0; j <= 7; j++) {
          const a = (j / 7) * 2.5;
          l.push([
            p[0] + side[0] * s * Math.sin(a) * 1.25 * g - d[0] * a * 0.12,
            p[1] - (1 - Math.cos(a)) * 0.98 * g,
            p[2] + side[2] * s * Math.sin(a) * 1.25 * g - d[2] * a * 0.12,
            mix(0.05, 0.016, j / 7),
          ]);
        }
        b.tube(l, { seg: 6 });
      }
    }
  }
  // the head: a long beak, a round eye, a jaw a little open
  const h = pts[0];
  for (const s of [-1, 1]) {
    b.tube(
      [
        [h[0], h[1] + 0.12, h[2] + 0.1, 0.2],
        [h[0] + s * 0.34 - 0.15, h[1] + 0.22, h[2] + 0.7, 0.13],
        [h[0] + s * 0.24 - 0.45, h[1] - 0.02, h[2] + 1.6, 0.09],
        [h[0] - 0.85, h[1] - 0.28, h[2] + 2.6, 0.035],
      ],
      { seg: 8 },
    );
    b.tube(
      [
        [h[0] + s * 0.28, h[1] - 0.3, h[2] + 0.25, 0.09],
        [h[0] + s * 0.26 - 0.25, h[1] - 0.58, h[2] + 1.1, 0.075],
        [h[0] - 0.75, h[1] - 0.72, h[2] + 2.3, 0.03],
      ],
      { seg: 7 },
    );
    const e = [];
    for (let j = 0; j <= 14; j++) {
      const a = (j / 14) * TAU;
      e.push([
        h[0] + s * 0.42 - 0.1,
        h[1] + 0.16 + Math.sin(a) * 0.2,
        h[2] + 0.55 + Math.cos(a) * 0.22,
        0.05,
      ]);
    }
    b.tube(e, { seg: 6 });
    const f = pts[7];
    b.tube(
      [
        [f[0], f[1] - 0.5, f[2], 0.09],
        [f[0] + s * 1.5, f[1] - 1.1, f[2] + 0.3, 0.075],
        [f[0] + s * 2.4, f[1] - 1.9, f[2] - 0.3, 0.05],
        [f[0] + s * 2.7, f[1] - 2.6, f[2] - 0.9, 0.02],
      ],
      { seg: 7 },
    );
  }
  b.as(M.bone, bone, 0.3).lathe(
    [
      [0.02, 0.28],
      [0.24, 0.22],
      [0.36, 0.05],
      [0.34, -0.12],
      [0.2, -0.24],
      [0.02, -0.26],
    ],
    { x: h[0] - 0.05, y: h[1] + 0.12, z: h[2] + 0.3, seg: 16 },
  );
  b.as(M.iron, [0.02, 0.018, 0.015], 0.3);
  for (const i of [2, 14, 28, 40]) {
    const p = pts[i];
    b.tube(
      [
        [p[0], p[1], p[2], 0.012],
        [p[0], 14, p[2], 0.012],
      ],
      { seg: 4 },
    );
  }
}
// somebody seen from far off: a coat, a head, a hat perhaps
export function passer(kind) {
  const b = new Mason(),
    c = [
      ['#3f5a4a', '#8a937f'],
      ['#6b2f3a', '#a08a5a'],
      ['#2c3a5c', '#7f8c99'],
      ['#8a5a2c', '#b57c74'],
    ][kind % 4].map(lin);
  b.as(M.silk + 20, c[0], 0.1).lathe(
    [
      [0.02, 0],
      [0.3, 0.04],
      [0.27, 0.5],
      [0.2, 1.0],
      [0.21, 1.28],
      [0.1, 1.46],
      [0.02, 1.48],
    ],
    { seg: 12 },
  );
  b.as(M.silk + 20, c[1], 0.1);
  if (kind % 4 === 0)
    b.lathe(
      [
        [0.02, 1.4],
        [0.07, 1.45],
        [0.1, 1.7],
        [0.15, 1.9],
        [0.13, 2.1],
        [0.02, 2.2],
      ],
      { seg: 10 },
    );
  else if (kind % 4 === 1)
    b.lathe(
      [
        [0.02, 1.15],
        [0.26, 1.25],
        [0.31, 1.5],
        [0.25, 1.8],
        [0.02, 1.95],
      ],
      { seg: 10 },
    );
  else if (kind % 4 === 2) {
    b.lathe(
      [
        [0.02, 1.4],
        [0.14, 1.45],
        [0.17, 1.6],
        [0.12, 1.72],
        [0.02, 1.75],
      ],
      { seg: 10 },
    );
    b.as(M.silk + 20, [0.02, 0.02, 0.03], 0.1).lathe(
      [
        [0.2, 1.72],
        [0.13, 1.73],
        [0.12, 1.92],
        [0.02, 1.93],
      ],
      { seg: 10 },
    );
  } else
    b.lathe(
      [
        [0.04, 1.4],
        [0.045, 1.9],
        [0.1, 2.0],
        [0.12, 2.08],
        [0.07, 2.18],
        [0.02, 2.2],
      ],
      { seg: 10 },
    );
  return b.done();
}

export function nave() {
  // the great hall: tall windows on the sunny side, a painted vault
  const b = new Mason(),
    W = 6,
    BAY = 4.4,
    N = 7,
    z0 = 4.8,
    top = 8.6,
    wall = lin('#a98f6b'),
    pale = lin('#c9b28a'),
    marb = lin('#a88f78'),
    gold = lin('#b98a3e');
  for (let i = 0; i < N; i++) {
    const z = z0 - BAY * (i + 0.5);
    for (const s of [-1, 1]) {
      b.put([W * s, 0, z], s < 0 ? Math.PI / 2 : -Math.PI / 2).as(M.stone, wall, 0.12);
      const open = s < 0;
      b.arch(-BAY / 2, BAY / 2, 0, top, 0, 1.32, open ? 2.1 : 0.0, open ? 6.1 : 4.6, open ? 0.75 : 1.6);
      const P = b.pts;
      b.as(M.stone, pale, 0.15);
      b.run(
        RIM,
        P.map((p, k) => {
          const a = P[Math.max(0, k - 1)],
            c = P[Math.min(P.length - 1, k + 1)],
            l = Math.hypot(c[0] - a[0], c[1] - a[1]);
          return { p: [p[0], p[1], 0], out: [0, 0, 1], up: [-(c[1] - a[1]) / l, (c[0] - a[0]) / l, 0], u: k };
        }),
      );
      b.as(M.stone, pale, 0.15).box(-0.17, open ? 7.42 : 5.92, -0.02, 0.17, open ? 8.0 : 6.5, 0.2); // the key of the arch
      if (open) {
        b.as(M.sky, [1, 0.72, 0.36], 0);
        b.face(
          [
            [-1.4, 2.0, -0.72],
            [1.4, 2.0, -0.72],
            [1.4, 7.6, -0.72],
            [-1.4, 7.6, -0.72],
          ],
          {
            n: [0, 0, 1],
            uv: [
              [-1.4, 2],
              [1.4, 2],
              [1.4, 7.6],
              [-1.4, 7.6],
            ],
          },
        );
        b.as(M.iron, lin('#2a221b'), 0.3);
        for (const x of [-0.66, 0, 0.66]) b.box(x - 0.03, 2.1, -0.62, x + 0.03, 7.4, -0.52);
        for (const y of [3.1, 4.1, 5.1, 6.1]) b.box(-1.32, y - 0.03, -0.62, 1.32, y + 0.03, -0.52);
        b.as(M.stone, pale, 0.15).box(-1.6, 1.98, -0.3, 1.6, 2.12, 0.16);
      } else {
        b.as(M.slate, lin('#3b2a22'), 0.05);
        b.box(-1.5, 0, -1.7, 1.5, 6.2, -1.6); // a dark side room, with something lit in it
        b.as(M.lamp, [1.5, 0.95, 0.5], 0).box(-0.5, 1.0, -1.55, 0.5, 2.1, -1.5);
        b.as(M.wood, lin('#4a2f1d'), 0.3).box(-0.6, 0.0, -1.6, 0.6, 0.98, -1.1);
      }
      // a pair of half-round columns between the bays
      b.as(M.marble, marb, 0.5);
      b.lathe(
        [
          [0.34, 1.1],
          [0.335, 2.6],
          [0.31, 5.2],
          [0.285, 6.75],
        ],
        { x: -BAY / 2, z: 0.12, seg: 40, flute: 20 },
      );
      b.as(M.stone, pale, 0.15).box(-BAY / 2 - 0.45, 0, 0, -BAY / 2 + 0.45, 0.92, 0.55);
      b.lathe(
        [
          [0.44, 0.92],
          [0.46, 0.97],
          [0.42, 1.02],
          [0.37, 1.06],
          [0.4, 1.1],
          [0.34, 1.13],
        ],
        { x: -BAY / 2, z: 0.12, seg: 24 },
      );
      b.as(M.gilt, gold, 0.7).lathe(
        [
          [0.29, 6.75],
          [0.32, 6.79],
          [0.29, 6.83],
          [0.31, 6.95],
          [0.4, 7.18],
          [0.37, 7.22],
          [0.46, 7.34],
          [0.5, 7.38],
        ],
        { x: -BAY / 2, z: 0.12, seg: 24 },
      );
      b.as(M.stone, pale, 0.15).box(-BAY / 2 - 0.5, 7.38, -0.1, -BAY / 2 + 0.5, 7.62, 0.62);
      b.as(M.wood, lin('#5b3a22'), 0.35)
        .box(-BAY / 2 + 0.45, 0, 0, -1.55, 1.05, 0.1)
        .box(1.55, 0, 0, BAY / 2 - 0.45, 1.05, 0.1);
    }
    // the ribs of the vault
    b.put([0, 0, z0 - BAY * i]).as(M.gilt, lin('#a5814a'), 0.35);
    const R = W - 0.05,
      p = [];
    for (let k = 0; k <= 28; k++) {
      const a = (k / 28) * Math.PI;
      p.push({
        p: [Math.cos(a) * R, top + Math.sin(a) * R, 0],
        out: [-Math.cos(a), -Math.sin(a), 0],
        up: [0, 0, 1],
        u: a * R,
      });
    }
    b.run(
      [
        [0, -0.36],
        [0.14, -0.34],
        [0.16, -0.28],
        [0.1, -0.24],
        [0.1, 0.24],
        [0.16, 0.28],
        [0.14, 0.34],
        [0, 0.36],
      ],
      p,
    );
  }
  const L = z0 - BAY * N;
  b.put();
  b.as(M.paint, [0.5, 0.6, 0.7], 0.08);
  {
    const id = [];
    for (let k = 0; k <= 40; k++) {
      const a = (k / 40) * Math.PI,
        r = [];
      for (let j = 0; j <= N; j++)
        r.push(
          b.p(
            Math.cos(a) * W,
            top + Math.sin(a) * W,
            mix(z0, L, j / N),
            -Math.cos(a),
            -Math.sin(a),
            0,
            k / 40,
            j,
          ),
        );
      id.push(r);
    }
    for (let k = 0; k < 40; k++)
      for (let j = 0; j < N; j++) b.quad(id[k][j], id[k][j + 1], id[k + 1][j + 1], id[k + 1][j]);
  }
  for (const s of [-1, 1])
    b.as(M.stone, pale, 0.15).run(
      CORNICE,
      line_([W * s, top, z0], [W * s, top, L], [-s, 0, 0], [0, 1, 0], N),
    );
  b.as(M.floor, [0.8, 0.74, 0.64], 0.8).face(
    [
      [-W, 0, z0],
      [W, 0, z0],
      [W, 0, L],
      [-W, 0, L],
    ],
    {
      n: [0, 1, 0],
      uv: [
        [-W, z0],
        [W, z0],
        [W, L],
        [-W, L],
      ],
    },
  );
  // the far wall: a great round-headed window, all light
  b.put([0, 0, L])
    .as(M.stone, wall, 0.12)
    .arch(-W, W, 0, top + W, 0, 3.3, 3.4, 8.6, 0.8);
  {
    const P = b.pts;
    b.as(M.stone, pale, 0.15).run(
      RIM.map((r) => [r[0] * 2, r[1] * 2.2]),
      P.map((p, k) => {
        const a = P[Math.max(0, k - 1)],
          c = P[Math.min(P.length - 1, k + 1)],
          l = Math.hypot(c[0] - a[0], c[1] - a[1]);
        return { p: [p[0], p[1], 0], out: [0, 0, 1], up: [-(c[1] - a[1]) / l, (c[0] - a[0]) / l, 0], u: k };
      }),
    );
  }
  b.as(M.sky, [1.25, 0.84, 0.42], 0).face(
    [
      [-3.4, 3.3, -0.75],
      [3.4, 3.3, -0.75],
      [3.4, 12, -0.75],
      [-3.4, 12, -0.75],
    ],
    {
      n: [0, 0, 1],
      uv: [
        [-3.4, 2],
        [3.4, 2],
        [3.4, 11],
        [-3.4, 11],
      ],
    },
  );
  b.as(M.iron, lin('#2a221b'), 0.3);
  for (const x of [-2.2, -1.1, 0, 1.1, 2.2])
    b.box(x - 0.05, 3.4, -0.6, x + 0.05, 8.6 + Math.sqrt(3.3 * 3.3 - x * x), -0.5);
  for (const y of [4.7, 6, 7.3, 8.6]) b.box(-3.3, y - 0.05, -0.6, 3.3, y + 0.05, -0.5);
  b.put();
  // a wide stair up to the great window
  {
    const z1 = L + 7.2,
      z2 = L + 1.9,
      H = 3.1,
      n = 16,
      half = 3.1;
    b.as(M.stone, lin('#b9a27c'), 0.2);
    for (let i = 0; i < n; i++)
      b.box(
        -half,
        (H * i) / n,
        mix(z1, z2, (i + 1) / n) - 0.05,
        half,
        (H * (i + 1)) / n,
        mix(z1, z2, i / n),
        'bd',
      );
    b.box(-W + 0.6, 0, L, W - 0.6, H, z2, 'bd');
    b.as(M.velvet, lin('#7d1f1c'), 0.02);
    for (let i = 0; i < n; i++)
      b.box(
        -1.0,
        (H * i) / n,
        mix(z1, z2, (i + 1) / n) - 0.02,
        1.0,
        (H * (i + 1)) / n + 0.012,
        mix(z1, z2, i / n) + 0.012,
        'bdlr',
      );
    for (const s of [-1, 1]) {
      b.as(M.marble, lin('#cdb592'), 0.4);
      for (let i = 0; i <= 22; i++) {
        const k = i / 22,
          x = s * (half + 0.16),
          z = mix(z1, z2, k);
        b.lathe(
          [
            [0.05, 0],
            [0.085, 0.12],
            [0.045, 0.32],
            [0.06, 0.62],
            [0.05, 0.66],
          ],
          { x, y: H * k, z, seg: 8 },
        );
      }
      b.as(M.stone, pale, 0.2).run(
        [
          [-0.13, 0],
          [-0.15, 0.06],
          [-0.1, 0.15],
          [0.1, 0.15],
          [0.15, 0.06],
          [0.13, 0],
        ],
        line_([s * (half + 0.16), 0.66, z1], [s * (half + 0.16), H + 0.66, z2], [1, 0, 0], [0, 1, 0]),
        {},
      );
      b.box(s * (half + 0.16) - 0.26, 0, z1 - 0.1, s * (half + 0.16) + 0.26, 1.25, z1 + 0.42);
      b.as(M.iron, lin('#3a2c1c'), 0.5).lathe(
        [
          [0.12, 0],
          [0.05, 0.1],
          [0.04, 1.1],
          [0.09, 1.2],
          [0.03, 1.3],
        ],
        { x: s * (half + 0.16), y: 1.25, z: z1 + 0.16, seg: 10 },
      );
      b.as(M.lamp, [1, 0.74, 0.42], 0).lathe(
        [
          [0.03, 0],
          [0.15, 0.07],
          [0.19, 0.2],
          [0.14, 0.34],
          [0.02, 0.4],
        ],
        { x: s * (half + 0.16), y: 2.5, z: z1 + 0.16, seg: 12 },
      );
    }
  }
  // a bridge across the light, where the small far-off ones go by
  {
    const z = L + 3.4,
      y = 5.35,
      st = lin('#a58c66');
    b.put([0, 0, z]).as(M.stone, st, 0.15);
    b.box(-W, y - 0.34, -0.62, W, y, 0.62);
    for (const s of [-1, 1]) b.box(-W, y + 0.88, s * 0.56 - 0.09, W, y + 1.0, s * 0.56 + 0.09);
    for (let i = 0; i < 44; i++) {
      const x = -W + 0.15 + i * 0.27;
      b.box(x - 0.045, y, 0.5, x + 0.045, y + 0.88, 0.62, 'td');
    }
    for (const x of [-3.6, 3.6]) {
      b.box(x - 0.3, 0, -0.5, x + 0.3, y - 0.34, 0.5, 'td');
      b.box(x - 0.4, y - 0.62, -0.6, x + 0.4, y - 0.34, 0.6);
    }
    for (const x of [-3.6, 0, 3.6]) {
      b.as(M.iron, lin('#2c2218'), 0.5).box(x - 0.03, y + 1.0, 0.53, x + 0.03, y + 1.9, 0.59);
      b.as(M.lamp, [1, 0.74, 0.42], 0).lathe(
        [
          [0.03, 0],
          [0.13, 0.06],
          [0.16, 0.17],
          [0.12, 0.3],
          [0.02, 0.35],
        ],
        { x, y: y + 1.9, z: 0.56, seg: 12 },
      );
      b.as(M.stone, st, 0.15);
    }
    b.put();
  }
  beast(b);
  // other cases down the hall, lit from inside
  const r = rng(5);
  for (const [x, z, w, h] of [
    [-3.3, -6.5, 0.8, 1.25],
    [3.4, -7.8, 0.8, 1.25],
    [-3.3, -12.5, 0.8, 1.25],
    [3.4, -13.5, 0.8, 1.25],
    [-3.3, -19, 0.8, 1.2],
    [3.4, -20, 0.8, 1.2],
  ]) {
    b.put([x, 0, z], r() * 0.3 - 0.15);
    b.as(M.wood, lin('#3d2616'), 0.5).box(-w, 0, -w * 0.7, w, 0.86, w * 0.7);
    b.as(M.gilt, gold, 0.8);
    for (const a of [-w, w])
      for (const c of [-w * 0.7, w * 0.7]) b.box(a - 0.025, 0.86, c - 0.025, a + 0.025, 0.86 + h, c + 0.025);
    b.box(-w - 0.02, 0.86 + h, -w * 0.7 - 0.02, w + 0.02, 0.92 + h, w * 0.7 + 0.02);
    b.as(M.lamp, [2.2, 1.7, 1.05], 0).box(
      -w + 0.06,
      0.845 + h,
      -w * 0.7 + 0.06,
      w - 0.06,
      0.86 + h,
      w * 0.7 - 0.06,
      't',
    );
    b.as(M.velvet, lin('#6a1f22'), 0.05).box(-w, 0.86, -w * 0.7, w, 0.9, w * 0.7);
    b.as(M.bone, lin('#cbb48c'), 0.3).lathe(
      [
        [0.02, 0],
        [0.2, 0.02],
        [0.12, 0.12],
        [0.28, 0.34],
        [0.3, 0.5],
        [0.16, 0.68],
        [0.1, 0.74],
        [0.14, 0.8],
        [0.02, 0.82],
      ],
      { y: 0.9, seg: 14 },
    );
  }
  return {
    mesh: b.done(),
    yaw: 0.22,
    at: [0.7, 0, 0],
    sun: [-0.62, 0.47, -0.62],
    see: [[0, 3, -11], 17, 60],
    map: 2048,
    focus: [1.95, 0.005],
    near: {
      sun: [10.5, 5.9, 2.5],
      lamp: [1.35, 1.27, 1.1],
      sky: [0.055, 0.085, 0.13],
      up: [0.06, 0.056, 0.06],
      down: [0.075, 0.042, 0.022],
    },
    light: {
      uSunC: [7.8, 4.4, 1.9],
      uUp: [0.07, 0.074, 0.088],
      uDown: [0.115, 0.064, 0.032],
      uSkyC: [0.4, 0.27, 0.155],
      uWin: [-6, 5.5, 0, 1],
      uFogC: [0.135, 0.078, 0.04],
      uFog: [0.024, 2.8, 0.0085, 0],
    },
    folk: (T) =>
      PATHS.map(([a, z0, z1, x0, x1, v], k) => {
        const c = (((T * v + a) % 2) + 2) % 2,
          t = c > 1 ? 2 - c : c,
          z = mix(z0, z1, t),
          s = z0 === z1 ? 5.35 : z < -18.8 ? clamp((-18.8 - z) / 5.1) * 3.1 : 0;
        return {
          p: [mix(x0, x1, t), s, z],
          a: z0 === z1 ? (c > 1 ? -1.57 : 1.57) : (c > 1 ? 0 : Math.PI) + (x1 - x0) * 0.1,
          k,
          s: 0.95 + (k % 3) * 0.16,
        };
      }),
  };
}
// where the far-off visitors walk: [start, z from, z to, x from, x to, speed]
const PATHS = [
  [0.1, -22.6, -22.6, -5, 5, 0.02],
  [0.45, -22.5, -22.5, -4.6, 5, 0.026],
  [0.8, -22.7, -22.7, -5, 4.4, 0.018],
  [1.25, -22.5, -22.5, -4, 5, 0.022],
  [1.7, -22.6, -22.6, -5, 5, 0.03],
  [0.2, -18, -24, -1.6, -1.2, 0.035],
  [0.7, -17, -23.8, 1.7, 2.2, 0.03],
  [1.3, -24, -18, 0.3, -0.6, 0.04],
  [0.5, -9, -16, -4.2, -1.4, 0.03],
  [1.6, -8, -15, 4.4, 1.2, 0.034],
  [0.9, -12, -13, -1.2, 2.2, 0.05],
  [0.05, -24.6, -24.7, -2.6, 2.8, 0.03],
  [1.1, -23, -19, -2.4, -2.0, 0.028],
  [0.35, -15, -18, 0.9, 0.2, 0.04],
];

// the wall between two rooms, end on: it slides past the glass like a curtain
export function gate() {
  const b = new Mason(),
    h = 9;
  b.as(M.wood, lin('#4a2d1a'), 0.4).box(-0.34, 0, -30, 0.34, h, -0.34, 'b');
  b.as(M.wood, lin('#5b3a22'), 0.5);
  for (const s of [-1, 1]) b.box(s * 0.3 - 0.07, 0, -0.42, s * 0.3 + 0.07, h, -0.27, 'b');
  b.box(-0.16, 0.2, -0.36, 0.16, 1.0, -0.31, 'b').box(-0.16, 1.15, -0.36, 0.16, h, -0.31, 'b');
  b.as(M.gilt, lin('#b98a3e'), 0.7).box(-0.13, 1.18, -0.315, 0.13, h, -0.305, 'b');
  b.as(M.wood, lin('#3c2415'), 0.4).box(-0.115, 1.195, -0.31, 0.115, h, -0.3, 'b');
  return b.done();
}
