/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The town's mascot: a trout of painted concrete, four storeys tall, with a bow tie. He is waving.
// Nothing in here moves him. See walk.js for where he is, and when.
import * as T from './kit/three.min.js';
import { clamp, fbm, mix, noise, smin, smooth, TAU } from './kit/shape.js';
import { at, ball, blob, box, can, geo, join, mesh, pipe } from './kit/geo.js';
import { INK, gouache } from './paint.js';
import { whole } from './kit/detail.js';
import { dab } from './town/build.js';

export const TALL = 15.5; // metres, from the ground to the top of his head
const MAKE = 10; // he was drawn ten high

const knot = (rows) => (y) => {
  // smooth numbers along his height
  let i = 0;
  while (i < rows.length - 2 && y > rows[i + 1][0]) i++;
  const [a, b] = [rows[i], rows[i + 1]],
    p = rows[i - 1] ?? a,
    q = rows[i + 2] ?? b,
    t = clamp((y - a[0]) / (b[0] - a[0])),
    h = b[0] - a[0];
  return [1, 2, 3].map((k) => {
    const m0 = ((b[k] - p[k]) / (b[0] - p[0] || 1)) * h,
      m1 = ((q[k] - a[k]) / (q[0] - a[0] || 1)) * h,
      t2 = t * t,
      t3 = t2 * t;
    return (2 * t3 - 3 * t2 + 1) * a[k] + (t3 - 2 * t2 + t) * m0 + (-2 * t3 + 3 * t2) * b[k] + (t3 - t2) * m1;
  });
};
// height, half his width, half his depth, how far forward
const LINE = knot([
  [0, 0.5, 0.3, -0.9],
  [0.7, 0.56, 0.42, -0.95],
  [1.7, 0.74, 0.72, -0.78],
  [3, 1.22, 1.3, -0.3],
  [4.4, 1.58, 1.72, 0.08],
  [5.7, 1.56, 1.6, 0.12],
  [6.7, 1.38, 1.38, 0.12],
  [7.8, 1.36, 1.36, 0.2],
  [8.8, 1.2, 1.2, 0.16],
  [9.55, 0.78, 0.8, 0],
  [10.02, 0.05, 0.05, -0.1],
]);
const egg = (x, y, z, a, b, c) => {
  const k = Math.hypot(x / a, y / b, z / c),
    g = Math.hypot(x / (a * a), y / (b * b), z / (c * c)) || 1e-6;
  return (k * (k - 1)) / g;
};
function trunk(x, y, z) {
  const [w, d, f] = LINE(clamp(y, 0, 10.02));
  let q = Math.hypot(x / w, (z - f) / d);
  q = (q - 1) * Math.min(w, d);
  if (y < 0) q = Math.max(q, -y);
  if (y > 10) q = Math.hypot(Math.max(q, 0), y - 10);
  // the face: a broad muzzle, cheeks, and a brow over each eye
  q = smin(q, egg(x, y - 7.55, z - 1.35, 1.12, 0.74, 1.12), 0.55);
  for (const s of [-1, 1]) {
    q = smin(q, egg(x - s * 0.92, y - 7.42, z - 1.05, 0.52, 0.5, 0.55), 0.3);
    q = smin(q, egg(x - s * 0.66, y - 8.86, z - 0.98, 0.62, 0.68, 0.5), 0.16);
  }
  return q * 0.86;
}
// the nearest bit of him in front of (x, y)
const front = (x, y) => {
  let z = 3.2;
  for (let i = 0; i < 40; i++) {
    const d = trunk(x, y, z);
    if (d < 0.004) break;
    z -= d;
    if (z < -2) break;
  }
  return z;
};

// a fin: a fan of ribs between two edges. pts(u, v) gives the place
function fin(pts, nu, nv, ink, edge) {
  const P = [],
    I = [],
    C = [];
  const a = new T.Color(ink),
    b = new T.Color(edge),
    c = new T.Color();
  for (let i = 0; i <= nu; i++)
    for (let j = 0; j <= nv; j++) {
      const u = i / nu,
        v = j / nv;
      P.push(...pts(u, v));
      c.copy(a)
        .lerp(b, smooth(0.35, 0.95, v))
        .multiplyScalar(0.93 + 0.11 * Math.cos(u * nu * Math.PI));
      C.push(c.r, c.g, c.b);
    }
  for (let i = 0; i < nu; i++)
    for (let j = 0; j < nv; j++) {
      const o = i * (nv + 1) + j;
      I.push(o, o + 1, o + nv + 1, o + 1, o + nv + 2, o + nv + 1);
    }
  const g = dab(geo(P, null, I), ink, 0.35, 0.3);
  g.attributes.color.array.set(C);
  return g;
}

function skin() {
  const g = dab(blob(trunk, [-2.1, 0, -2.2], [2.1, 10.3, 2.9], 0.105), INK.cream, 0.75, 0.35),
    P = g.attributes.position,
    C = g.attributes.color,
    back = new T.Color('#2f8f86'),
    side = new T.Color('#8ecdb0'),
    band = new T.Color(INK.coral),
    belly = new T.Color('#fdf0d2'),
    spot = new T.Color(INK.navy),
    c = new T.Color();
  for (let i = 0; i < P.count; i++) {
    const x = P.getX(i),
      y = P.getY(i),
      z = P.getZ(i),
      [, , f] = LINE(clamp(y, 0, 10)),
      a = Math.abs(Math.atan2(x, z - f)) / Math.PI, // 0 in front, 1 at his back
      head = smooth(8.05, 8.5, y + 0.1 * noise(x * 3, y * 3, z * 3)),
      e = a + 0.02 * noise(x * 4, y * 2, z * 4);
    c.copy(belly);
    c.lerp(side, smooth(0.24, 0.33, e));
    c.lerp(band, smooth(0.34, 0.37, e) * (1 - smooth(0.47, 0.5, e)) * smooth(0.6, 1.6, y));
    c.lerp(back, Math.max(smooth(0.5, 0.56, e), head));
    if (e > 0.3 && y < 9.3) {
      // spots, each where a lattice of its own says
      const u = a * 11,
        v = y * 1.75,
        n = Math.floor(v),
        m = Math.floor(u + (n % 2) * 0.5);
      const d = Math.hypot(
        u + (n % 2) * 0.5 - m - 0.5 - 0.22 * noise(m, n, 3),
        v - n - 0.5 - 0.22 * noise(n, m, 8),
      );
      c.lerp(spot, (1 - smooth(0.17, 0.25, d + 0.05 * noise(m * 7, n * 5, x > 0 ? 1 : 2))) * 0.85);
    }
    c.multiplyScalar(1 + 0.05 * fbm(x, y * 0.5, z, 3));
    C.setXYZ(i, c.r, c.g, c.b);
  }
  return g;
}

// something painted on his face: a strip between two curves, lying on the skin
function strip(top, low, x0, x1, ink, lift, n = 26, m = 5, gloss = 0.5) {
  const P = [],
    I = [];
  for (let i = 0; i <= n; i++) {
    const x = mix(x0, x1, i / n);
    for (let j = 0; j <= m; j++) {
      const y = mix(top(x), low(x), j / m);
      P.push(x, y, front(x, y) + lift);
    }
    if (i < n)
      for (let j = 0; j < m; j++) {
        const o = i * (m + 1) + j;
        I.push(o, o + 1, o + m + 1, o + 1, o + m + 2, o + m + 1);
      }
  }
  return dab(geo(P, null, I), ink, 0.5, gloss);
}

function face() {
  const out = [],
    W = 1.3,
    top = (x) => 7.36 + 0.34 * (x / W) ** 2,
    low = (x) => 7.36 + 0.34 * (x / W) ** 2 - 0.5 * Math.sqrt(Math.max(0, 1 - (x / W) ** 2)),
    lip = (f, r) =>
      pipe(
        Array.from({ length: 21 }, (_, i) => ((x) => [x, f(x), front(x, f(x)) + 0.02])(mix(-W, W, i / 20))),
        r,
        8,
        60,
      );
  out.push(strip(top, low, -W, W, INK.plum, 0.03));
  // good teeth
  const teeth = (x) => mix(top(x), low(x), 0.62);
  out.push(strip(top, teeth, -W * 0.95, W * 0.95, '#fffaf0', 0.06));
  for (let i = -4; i <= 4; i++) {
    const x = i * 0.27;
    out.push(
      dab(
        pipe(
          [
            [x, top(x), front(x, top(x)) + 0.075],
            [x, teeth(x) + 0.02, front(x, teeth(x)) + 0.075],
          ],
          0.014,
          5,
          4,
        ),
        INK.rose,
      ),
    );
  }
  out.push(dab(lip(top, 0.07), INK.coral, 0.6, 0.6), dab(lip(low, 0.09), INK.coral, 0.6, 0.6));
  for (const s of [-1, 1]) {
    const [x, y] = [s * 0.68, 8.9],
      z = front(x, y) - 0.3;
    out.push(dab(at(ball(0.56, 28, 20), x, y, z, 0, 0, 0, [1, 1.12, 0.8]), '#fffaf0', 0.7, 1));
    out.push(
      dab(
        at(ball(0.25, 22, 14), x - s * 0.08, y - 0.02, z + 0.31, 0, 0, 0, [1, 1.12, 0.62]),
        INK.navy,
        0.3,
        0,
      ),
    );
    out.push(dab(at(ball(0.09, 12, 9), x - s * 0.09 - 0.1, y + 0.13, z + 0.44), '#fffaf0', 0.3));
    // a lid that never comes down, a cheek, a nostril
    out.push(
      dab(
        at(
          new T.SphereGeometry(0.6, 26, 10, 0, TAU, 0, 0.62),
          x,
          y + 0.03,
          z,
          0.1,
          0,
          s * -0.16,
          [1.02, 1.12, 0.84],
        ),
        '#2f8f86',
        0.7,
        0.3,
      ),
    );
    out.push(
      dab(
        at(ball(0.2, 14, 10), s * 1.12, 7.72, front(s * 1.12, 7.72) - 0.08, 0, s * 0.7, 0, [1.2, 0.85, 0.5]),
        INK.rose,
        0.9,
      ),
    );
    out.push(
      dab(
        at(ball(0.06, 10, 7), s * 0.22, 8.02, front(s * 0.22, 8.02) - 0.02, 0, 0, 0, [1, 1.3, 0.5]),
        INK.deep,
        0.5,
      ),
    );
  }
  return out;
}

function tie() {
  const z = front(0, 6.35) + 0.1,
    out = [dab(at(box(0.52, 0.56, 0.34, 0.13), 0, 6.35, z), INK.navy, 0.6, 0.4)];
  for (const s of [-1, 1]) {
    const g = blob(
      (x, y, q) => {
        const h = 0.24 + x * 0.42;
        return Math.max(
          Math.hypot(Math.max(Math.abs(y) - h + 0.1, 0), Math.max(Math.abs(q) - 0.06 - x * 0.08, 0)) - 0.1,
          x - 1.25,
          -x,
        );
      },
      [-0.1, -1, -0.4],
      [1.4, 1, 0.4],
      0.07,
    );
    out.push(dab(at(g, s * 0.16, 6.35, z - 0.06, 0, s > 0 ? 0.3 : Math.PI - 0.3), INK.coral, 0.6, 0.3));
  }
  for (const [x, y] of [
    [0.6, 0.12],
    [0.95, -0.2],
    [1.05, 0.3],
    [0.62, -0.18],
    [0.85, 0.42],
  ])
    for (const s of [-1, 1])
      out.push(
        dab(at(ball(0.075, 10, 7), s * x, 6.35 + y, z + 0.1 - x * 0.2, 0, 0, 0, [1, 1, 0.5]), INK.cream, 0.4),
      );
  return out;
}

function arms() {
  const out = [];
  // his right fin says hello
  const wave = (u, v) => {
    const a = mix(0.05, 1.2, u) + 0.12 * Math.sin(v * 3),
      r = 0.35 + v * (2 + 0.24 * Math.sin(u * Math.PI));
    return [
      -1.32 - Math.cos(a) * r,
      5.9 + Math.sin(a) * r,
      0.55 + 0.35 * v + 0.25 * Math.sin(u * Math.PI) * v,
    ];
  };
  out.push(
    fin(wave, 14, 10, INK.orange, INK.coral),
    dab(at(ball(0.4, 16, 12), -1.35, 5.95, 0.5, 0, 0, 0.6, [1.4, 0.9, 0.8]), '#8ecdb0', 0.8),
  );
  // the other is on his hip
  const hip = (u, v) => {
    const a = mix(-0.2, 0.95, u),
      r = v * (1.55 + 0.2 * Math.sin(u * Math.PI));
    return [
      1.35 + Math.cos(a) * r * 0.6 + 0.12 * Math.sin(v * Math.PI),
      5.75 - Math.sin(a) * r - v * 0.4,
      0.55 + 0.6 * v * Math.sin(v * 1.4),
    ];
  };
  out.push(
    fin(hip, 14, 9, INK.orange, INK.coral),
    dab(at(ball(0.36, 14, 10), 1.4, 5.75, 0.5, 0, 0, -0.5, [1.3, 0.9, 0.8]), '#8ecdb0', 0.8),
  );
  // back, belly and tail
  out.push(
    fin(
      (u, v) => [
        0,
        4.6 + u * 2.6,
        LINE(4.6 + u * 2.6)[2] - LINE(4.6 + u * 2.6)[1] + 0.1 - v * (0.4 + 1.25 * Math.sin(u * 2.6 + 0.4)),
      ],
      16,
      6,
      '#2f8f86',
      INK.orange,
    ),
  );
  for (const s of [-1, 1])
    out.push(
      fin(
        (u, v) => {
          const a = mix(-0.05, 1.25, u),
            r = 0.2 + v * (2.55 - 0.5 * Math.sin(u * 2.4));
          return [
            s * (0.25 + Math.cos(a) * r),
            0.12 + Math.sin(a) * r * 0.42 + 0.35 * (1 - v),
            -0.85 + Math.sin(u * 3) * 0.12 + Math.sin(a) * r * 0.22 + v * 0.5,
          ];
        },
        14,
        8,
        '#2f8f86',
        INK.coral,
      ),
      fin(
        (u, v) => [
          s * (0.35 + v * 0.9 + u * 0.15),
          3.1 - v * 1.15 + u * 0.75,
          LINE(3)[2] + 1.02 + v * 0.35 - u * 0.1,
        ],
        7,
        6,
        INK.orange,
        INK.coral,
      ),
    );
  return out;
}

const paintbox = () => gouache({ side: T.DoubleSide });
// him, looking along +z
export function trout() {
  const g = whole([skin(), face(), tie(), arms()]);
  g.scale(TALL / MAKE, TALL / MAKE, TALL / MAKE);
  const m = mesh(g, paintbox());
  m.name = 'mascot';
  m.frustumCulled = true;
  return m;
}
// what he used to stand on
export const plinth = () =>
  join([
    dab(can(4.2, 4.6, 0.7, 28).translate(0, 0.35, 0), INK.stone, 0.2),
    dab(can(3.4, 3.8, 0.7, 28).translate(0, 1, 0), INK.cream, 0.2),
    ...Array.from({ length: 22 }, (_, i) => {
      const a = (i / 22) * TAU;
      return dab(
        at(ball(0.42, 9, 7), Math.sin(a) * 4.9, 0.3, Math.cos(a) * 4.9, 0, 0, 0, [1, 0.8, 1]),
        [INK.coral, INK.butter, INK.rose, INK.leaf][i % 4],
        0.9,
      );
    }),
  ]);
