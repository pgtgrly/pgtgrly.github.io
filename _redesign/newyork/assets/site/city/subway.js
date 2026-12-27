/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Under the avenue: the stairs, a tiled platform, and trains that go where the talks were.
import * as T from '../kit/three.min.js';
import { Bag, Lamps, K } from './stuff.js';
import { Yard, DARK } from './build.js';
import { mix, rng } from '../kit/shape.js';
import { Limbs, beast } from '../kit/life.js';
import { V } from '../kit/geo.js';
import { word } from './word.js';

export const LOW = -5.5,
  CREAM = '#e6dcc4',
  GREEN = '#1c5a45',
  EDGE = -24;
const RAIL = -27.4;
// a stairway down, along -z, x its middle, z its top. Used at both ends of the ride. dir -1 climbs along -z instead
export function stairs(b, y, L, x, z, { dir = 1, rail = true } = {}) {
  const w = 1.2,
    top = 0.15,
    H = top - LOW,
    n = 32,
    a = x - w,
    e = x + w;
  b.to(0, 0, 0);
  const Z = (t) => (dir > 0 ? z - 10 * t : z - 10 + 10 * t); // t: 0 at the street, 1 at the bottom
  for (let i = 0; i < n; i++) {
    const h = top - (H * (i + 1)) / n,
      z0 = Z(i / n),
      z1 = Z((i + 1) / n),
      f = Math.max(z0, z1),
      k = Math.min(z0, z1),
      lip = i % 1 === 0;
    b.face(
      [
        [a, h, f],
        [e, h, f],
        [e, h, k],
        [a, h, k],
      ],
      [0, 1, 0],
      '#77736b',
      K.plain,
      null,
      0,
      0,
      0,
      190,
    );
    const up = h + H / n;
    dir > 0
      ? b.face(
          [
            [e, h, f],
            [a, h, f],
            [a, up, f],
            [e, up, f],
          ]
            .reverse()
            .map((_, j, q) => q[j]),
          [0, 0, -1],
          '#5d5952',
          K.plain,
          null,
          0,
          0,
          0,
          150,
        )
      : b.face(
          [
            [a, h, k],
            [e, h, k],
            [e, up, k],
            [a, up, k],
          ],
          [0, 0, 1],
          '#5d5952',
          K.plain,
          null,
          0,
          0,
          0,
          150,
        );
    if (lip)
      b.box(x, up - 0.035, z0 + (dir > 0 ? 0.02 : -0.02) * -1, w * 2, 0.04, 0.05, '#c9a227', K.metal, {
        no: 'u',
      });
  }
  const zt = Z(0),
    zb = Z(1),
    hi = Math.max(zt, zb),
    lo = Math.min(zt, zb),
    S = (X, nx, y0, y1, c, k = K.tile, ao = 235) =>
      b.face(
        nx > 0
          ? [
              [X, y0, hi],
              [X, y0, lo],
              [X, y1, lo],
              [X, y1, hi],
            ]
          : [
              [X, y0, lo],
              [X, y0, hi],
              [X, y1, hi],
              [X, y1, lo],
            ],
        [nx, 0, 0],
        c,
        k,
        null,
        0,
        0,
        0,
        ao,
      );
  S(a, 1, LOW, 0.14, CREAM);
  S(e, -1, LOW, 0.14, CREAM); // the walls
  for (const [X, s] of [
    [a + 0.06, 1],
    [e - 0.06, -1],
  ]) {
    b.bar([X, top + 0.85, zt], [X, LOW + 0.85, zb], 0.025, '#9aa1a5');
    for (const t of [0.05, 0.35, 0.65, 0.95])
      b.bar([X - s * 0.06, top + 0.85 - H * t, Z(t)], [X, top + 0.85 - H * t, Z(t)], 0.015, '#9aa1a5');
  }
  {
    const s = dir > 0 ? 1 : -1,
      y0 = LOW + 2.7;
    b.face(
      dir > 0
        ? [
            [a, y0, lo + 0.01],
            [e, y0, lo + 0.01],
            [e, 0.14, lo + 0.01],
            [a, 0.14, lo + 0.01],
          ]
        : [
            [e, y0, hi - 0.01],
            [a, y0, hi - 0.01],
            [a, 0.14, hi - 0.01],
            [e, 0.14, hi - 0.01],
          ],
      [0, 0, s],
      CREAM,
      K.tile,
    );
    b.face(
      dir > 0
        ? [
            [a, y0, lo + 0.02],
            [e, y0, lo + 0.02],
            [e, y0 + 0.3, lo + 0.02],
            [a, y0 + 0.3, lo + 0.02],
          ]
        : [
            [e, y0, hi - 0.02],
            [a, y0, hi - 0.02],
            [a, y0 + 0.3, hi - 0.02],
            [e, y0 + 0.3, hi - 0.02],
          ],
      [0, 0, s],
      GREEN,
      K.tile,
    );
  }
  for (const t of [0.42, 0.82]) {
    const q = top - H * t + 2.3;
    b.box(x, Math.min(q, -0.35), Z(t), 1.3, 0.07, 0.16, '#fff2d6', K.lamp, { seed: 32 });
    y.lamp(x, Math.min(q, -0.35) - 0.25, Z(t), [17, 14, 9.5], 0.6, 13);
  }
  if (rail) {
    const g = '#1d4a39',
      back = dir > 0 ? lo : hi,
      front = dir > 0 ? hi : lo;
    for (const X of [a - 0.1, e + 0.1]) {
      b.box(X, 0.15, (hi + lo) / 2, 0.14, 0.22, 10, '#6e6b64', K.stone);
      for (const h of [0.6, 1.15]) b.box(X, h, (hi + lo) / 2, 0.05, 0.05, 10, g, K.metal);
      for (let i = 0; i <= 62; i++)
        b.box(X, 0.3, lo + (i * 10) / 62, 0.025, 0.88, 0.025, g, K.metal, { no: 'tu' });
    }
    b.box(x, 0.15, back - 0.07 * dir, w * 2 + 0.34, 0.22, 0.14, '#6e6b64', K.stone);
    for (const h of [0.6, 1.15]) b.box(x, h, back - 0.07 * dir, w * 2 + 0.2, 0.05, 0.05, g, K.metal);
    for (let i = 0; i <= 15; i++)
      b.box(a - 0.1 + (i * (w * 2 + 0.2)) / 15, 0.3, back - 0.07 * dir, 0.025, 0.88, 0.025, g, K.metal, {
        no: 'tu',
      });
    for (const X of [a - 0.1, e + 0.1]) {
      b.drum(X, 0.15, front, 0.1, 0.07, 2.6, g, K.metal, 8);
      b.orb(X, 3, front, 0.24, '#7dffb0', K.lamp, 12, { seed: 34 });
      b.orb(X, 2.86, front, 0.225, '#fff3da', K.lamp, 12, { seed: 30 });
      y.lamp(X, 2.95, front, [9, 15, 9], 0.4, 14);
    }
  }
}
export function station(w, signs) {
  const b = new Bag(1 << 15),
    g = new Bag(256),
    L = new Lamps([-33, -8, -165], [-13, 1, -58], 0.8),
    r = rng(77),
    y = new Yard(b, L, signs, r),
    { narrow, boards } = w,
    F = LOW,
    C = -1.62,
    Z1 = -160,
    back = -15.4;
  b.to(0, 0, 0);
  stairs(b, y, L, -17.2, -62, { rail: false });
  const E = -19.4,
    ez = -126;
  stairs(b, y, L, E, ez + 10, { dir: -1, rail: false });
  // floors
  const lay = (x0, z0, x1, z1, a = 0, h = F) =>
    g.face(
      [
        [x0, h, z1],
        [x1, h, z1],
        [x1, h, z0],
        [x0, h, z0],
      ],
      [0, 1, 0],
      a ? '#c99a1a' : '#7b7770',
      K.floor,
      null,
      0,
      a,
      0,
      235,
    );
  lay(-18.4, -76, -16, -72);
  lay(EDGE + 0.62, Z1, back, -76);
  lay(EDGE, Z1, EDGE + 0.62, -76, 255);
  const W = (p, n, c, k = K.tile, o = 230) => b.face(p, n, c, k, null, 0, 0, 0, o),
    side = (X, nx, z0, z1, y0, y1, c, k, o) =>
      W(
        nx > 0
          ? [
              [X, y0, z1],
              [X, y0, z0],
              [X, y1, z0],
              [X, y1, z1],
            ]
          : [
              [X, y0, z0],
              [X, y0, z1],
              [X, y1, z1],
              [X, y1, z0],
            ],
        [nx, 0, 0],
        c,
        k,
        o,
      );
  // the way in from the stairs, then the long back wall with a band of colour
  side(-18.4, 1, -76, -72, F, C, CREAM);
  side(-16, -1, -76, -72, F, C, CREAM);
  W(
    [
      [-18.4, F + 2.7, -72],
      [-18.4, F + 2.7, -76],
      [-16, F + 2.7, -76],
      [-16, F + 2.7, -72],
    ],
    [0, -1, 0],
    '#d8d2c4',
    K.plain,
  );
  side(back, -1, Z1, -76, F, C, CREAM);
  side(back - 0.01, -1, Z1, -76, F + 2.35, F + 2.6, GREEN);
  side(back - 0.01, -1, Z1, -76, F + 2.68, F + 2.74, '#7a1f2b');
  side(back - 0.01, -1, Z1, -76, F, F + 0.2, '#2c3b35');
  // the far wall over the rails, dirtier
  const X1 = -30.6;
  side(X1, 1, Z1 - 60, -40, -6.9, C + 0.2, '#bfb49a', K.tile, 170);
  side(X1 + 0.01, 1, Z1 - 60, -40, F + 2.35, F + 2.6, GREEN, K.tile, 190);
  side(EDGE, -1, Z1, -76, -6.9, F - 0.001, '#3c3a36', K.stone, 120);
  W(
    [
      [X1, -6.9, -40],
      [EDGE, -6.9, -40],
      [EDGE, -6.9, -230],
      [X1, -6.9, -230],
    ],
    [0, 1, 0],
    '#1c1a18',
    K.plain,
    110,
  );
  for (let z = -60; z > -210; z -= 1.1) b.box(RAIL, -6.9, z, 2.5, 0.12, 0.26, '#2a221b', K.wood, { no: 'u' });
  for (const s of [-0.72, 0.72])
    b.box(RAIL + s, -6.78, -130, 0.08, 0.15, 170, '#8b8f92', K.metal, { no: 'u' });
  b.box(RAIL + 1.5, -6.7, -130, 0.16, 0.1, 170, '#59402b', K.wood, { no: 'u' });
  // ceiling: shallow vaults between beams
  W(
    [
      [X1, C, Z1],
      [EDGE, C, Z1],
      [EDGE, C, -40],
      [X1, C, -40],
    ],
    [0, -1, 0],
    '#6b655a',
    K.plain,
    150,
  );
  for (const [a, e, z1, z0] of [
    [EDGE, back, -116, -76],
    [EDGE, E - 1.35, ez, -116],
    [E + 1.35, back, ez, -116],
    [EDGE, back, Z1, ez],
  ])
    W(
      [
        [a, C, z1],
        [e, C, z1],
        [e, C, z0],
        [a, C, z0],
      ],
      [0, -1, 0],
      '#cfc8b6',
      K.plain,
      215,
    );
  side(E - 1.35, -1, ez, ez + 10, F, C, CREAM);
  side(E + 1.35, 1, ez, ez + 10, F, C, CREAM);
  side(E - 1.36, -1, ez, ez + 10, F + 2.35, F + 2.6, GREEN);
  side(E + 1.36, 1, ez, ez + 10, F + 2.35, F + 2.6, GREEN);
  for (const s of [-1, 1]) b.box(E + s * 1.275, F, ez + 10, 0.16, C - F, 0.1, CREAM, K.tile, { no: 'tu' });
  b.box(E, C - 0.5, ez + 10.05, 2.9, 0.5, 0.1, '#0b0b0d', K.metal, { no: 't' });
  for (let z = -79; z > Z1; z -= 5) {
    b.box((X1 + back) / 2, C - 0.34, z, back - X1, 0.36, 0.24, GREEN, K.metal, { no: 't' });
  }
  // iron posts in a row, and long lamps
  for (let z = -84; z > Z1; z -= 5) {
    if (z === -94) continue;
    const x = EDGE + 1.05,
      c = '#24624c';
    b.box(x, F, z, 0.07, C - F, 0.3, c, K.metal, { no: 'tu' });
    for (const s of [-1, 1]) b.box(x, F, z + s * 0.15, 0.3, C - F, 0.05, c, K.metal, { no: 'tu' });
    b.box(x, F, z, 0.44, 0.16, 0.44, '#143a2d', K.metal, { no: 'u' });
  }
  for (let z = -81.5; z > Z1; z -= 5)
    for (const x of [-22, -17.6]) {
      b.box(x, C - 0.2, z, 0.2, 0.09, 2.6, '#d9d5c8', K.metal, { no: 't' });
      b.box(x, C - 0.25, z, 0.12, 0.05, 2.4, '#f3fbee', K.lamp, { seed: 34 });
      y.lamp(x, C - 0.5, z, [12, 12.5, 10], 0.7, 12, [0, -1, 0]);
    }
  y.lamp(-17.2, -3.2, -74, [12, 11, 8], 0.6, 11);
  b.box(-17.2, F + 2.6, -74, 1.2, 0.07, 0.16, '#fff6e0', K.lamp, { seed: 34 });
  for (let z = -88; z > Z1 - 60; z -= 13) {
    b.orb(X1 + 0.3, -3.4, z, 0.09, '#ffd9a0', K.lamp, 6, { seed: 60 });
    y.lamp(X1 + 0.8, -3.4, z, [5, 3.4, 1.7], 0.4, 9);
  }
  // the end of the platform, and the tunnel beyond
  W(
    [
      [EDGE, F, Z1],
      [back, F, Z1],
      [back, C, Z1],
      [EDGE, C, Z1],
    ],
    [0, 0, 1],
    CREAM,
  );
  for (const z of [-96, -110, -124, -138]) {
    const X = X1 + 0.03;
    b.face(
      [
        [X, F + 0.75, z + 3],
        [X, F + 0.75, z - 3],
        [X, F + 2.46, z - 3],
        [X, F + 2.46, z + 3],
      ],
      [1, 0, 0],
      '#ffffff',
      K.sign,
      null,
      1,
      signs.id.talks,
      0,
    );
  }
  for (const z of [-88, -104, -119, -134, -148]) {
    const X = back - 0.03,
      h = 1.05;
    b.face(
      [
        [X, F + 1.2, z - 1.85],
        [X, F + 1.2, z + 1.85],
        [X, F + 1.2 + h, z + 1.85],
        [X, F + 1.2 + h, z - 1.85],
      ],
      [-1, 0, 0],
      '#ffffff',
      K.sign,
      null,
      1,
      signs.id.talks,
      0,
    );
  }
  // the board
  const px = narrow ? 350 : 480,
    m = narrow ? 1.3 : 2.82,
    B = boards.lay('enamel', px, m);
  w.enamel = B;
  const bz = -96,
    bx = narrow ? -21.5 : -19.35;
  if (narrow) {
    const top = F + 0.14 + B.h;
    boards.hang(B, [bx, top, bz + 0.06], 0, 2, 1.55, 2.5);
    b.box(bx, F + 0.1, bz, m + 0.08, B.h + 0.08, 0.05, '#0b0b0d', K.metal);
    for (const s of [-1, 1]) {
      b.bar([bx + s * m * 0.46, F, bz + 0.02], [bx + s * m * 0.46, top + 0.1, bz - 0.03], 0.03, '#c9ccce');
      b.bar([bx + s * m * 0.46, F, bz - 0.7], [bx + s * m * 0.46, top, bz - 0.06], 0.02, '#c9ccce');
    }
  } else {
    const top = F + 0.62 + Math.max(B.h, 2);
    boards.hang(B, [bx, top, bz + 0.1], 0, 2, 1.55, 2.5);
    b.box(bx, F, bz - 1.2, 3.5, C - F, 2.5, CREAM, K.tile, { no: 'tu' });
    b.box(bx, F, bz - 1.2, 3.54, 0.3, 2.54, '#2c3b35', K.tile, { no: 'u' });
    b.box(bx, top - B.h - 0.06, bz + 0.06, m + 0.12, B.h + 0.12, 0.06, '#c9ccce', K.metal, { no: 'b' });
    b.wall(bx - m / 2, top - B.h, bx + m / 2, top, bz + 0.092, '#0b0b0d', K.metal);
    b.box(bx, top + 0.06 + 0, bz + 0.07, m + 0.12, 0.07, 0.06, '#e8ecee', K.metal, { no: 'b' });
    const mh = Math.min(0.8, C - 0.1 - top - 0.28);
    if (mh > 0.3)
      b.wall(bx - mh * 1.75, top + 0.2, bx + mh * 1.75, top + 0.2 + mh, bz + 0.075, '#ffffff', K.sign, {
        seed: 1,
        a: signs.id.talks,
        b: 0,
      });
  }
  // benches, a bin, a phone that nobody has mended
  for (const z of [-100.5, -108]) {
    b.box(-16, F + 0.42, z, 0.5, 0.07, 2.6, '#8a5a34', K.wood);
    b.box(-15.75, F + 0.5, z, 0.06, 0.4, 2.6, '#8a5a34', K.wood);
    for (const s of [-1.1, 0, 1.1]) b.box(-16, F, z + s, 0.44, 0.42, 0.07, DARK, K.metal, { no: 'u' });
  }
  b.to(0, F, 0);
  y.basket(-16.1, -104.4);
  b.to(0, 0, 0);
  const uL = L.done(),
    m1 = new T.Mesh(b.done(), w.stuff.city(uL)),
    m2 = new T.Mesh(g.done(), w.stuff.ground(uL));
  m1.frustumCulled = m2.frustumCulled = false;
  return { city: m1, ground: m2, uL, up: [E, ez] };
}

/* A train. Its front is at its own z = 0 and it runs back along -z. */
const dest = (x, w, h, text) => {
  x.fillStyle = '#050505';
  x.fillRect(-3, -3, w + 6, h + 6);
  word(x, text.toUpperCase(), w / 2, h / 2, w * 0.86, h * 0.56, '#ffab2e', { weight: 0.15 });
  x.fillStyle = 'rgba(0,0,0,.5)';
  for (let i = 0; i < w; i += 5) x.fillRect(i, 0, 1.6, h);
  for (let j = 0; j < h; j += 5) x.fillRect(0, j, w, 1.6);
};
export const destSign = (s) => s.add('dest', 420, 56, (x, w, h) => dest(x, w, h, 'NOT IN SERVICE'));
export class Train {
  constructor(w, group, uL) {
    this.w = w;
    const b = new Bag(1 << 13),
      W = 1.42,
      y0 = -6.05,
      y1 = -3.05,
      len = 15.4,
      id = w.signs.id,
      S = '#b9bfc3';
    this.length = 5 * (len + 0.5);
    for (let k = 0; k < 5; k++) {
      const f = -k * (len + 0.5),
        e = f - len,
        wall = (z0, z1, a, c, col, kind, o = {}) => {
          for (const s of [-1, 1])
            b.face(
              s > 0
                ? [
                    [W, a, z0],
                    [W, a, z1],
                    [W, c, z1],
                    [W, c, z0],
                  ]
                : [
                    [-W, a, z1],
                    [-W, a, z0],
                    [-W, c, z0],
                    [-W, c, z1],
                  ],
              [s, 0, 0],
              col,
              kind,
              o.uv,
              o.seed,
              o.a,
              o.b,
            );
        };
      const wy = y0 + 1.15,
        wt = y0 + 2.35;
      wall(f, e, y0, wy, S, K.train);
      wall(f, e, wt, y1 - 0.12, S, K.train);
      let z = f;
      const doors = [2.6, 7.7, 12.8];
      for (let i = 0; i <= doors.length; i++) {
        const d = i < 3 ? f - doors[i] + 0.72 : e;
        wall(z, z - 0.3, wy, wt, S, K.train);
        if (z - 0.3 - d > 0.6) {
          wall(z - 0.3, d + 0.3, wy, wt, '#2a2e31', K.shop, {
            uv: [-1, -1, 1, 1],
            seed: 24 + ((i + k) % 3),
            a: ((z - 0.6 - d) / 2 / 4) * 255,
            b: (0.6 / 4) * 255,
          });
        }
        wall(d + 0.3, d, wy, wt, S, K.train);
        if (i < 3) {
          for (const q of [0, 0.72]) {
            for (const s of [-1, 1]) {
              const X = s * (W + 0.012),
                a = d - q,
                c = a - 0.72;
              b.face(
                s > 0
                  ? [
                      [X, y0 + 0.02, a],
                      [X, y0 + 0.02, c],
                      [X, wt + 0.1, c],
                      [X, wt + 0.1, a],
                    ]
                  : [
                      [X, y0 + 0.02, c],
                      [X, y0 + 0.02, a],
                      [X, wt + 0.1, a],
                      [X, wt + 0.1, c],
                    ],
                [s, 0, 0],
                '#8f979c',
                K.metal,
              );
              const p = a - 0.14,
                n = c + 0.14,
                Y = s * (W + 0.02);
              b.face(
                s > 0
                  ? [
                      [Y, wy, p],
                      [Y, wy, n],
                      [Y, wt - 0.08, n],
                      [Y, wt - 0.08, p],
                    ]
                  : [
                      [Y, wy, n],
                      [Y, wy, p],
                      [Y, wt - 0.08, p],
                      [Y, wt - 0.08, n],
                    ],
                [s, 0, 0],
                '#23282b',
                K.shop,
                [-1, -1, 1, 1],
                24,
                (0.22 / 4) * 255,
                (0.56 / 4) * 255,
              );
            }
          }
        }
        z = d - (i < 3 ? 1.44 : 0);
      }
      for (const s of [-1, 1]) {
        const X = s * (W + 0.02),
          a = f - 4.6,
          c = f - 6.6;
        b.face(
          s > 0
            ? [
                [X, wt + 0.08, a],
                [X, wt + 0.08, c],
                [X, wt + 0.4, c],
                [X, wt + 0.4, a],
              ]
            : [
                [X, wt + 0.08, c],
                [X, wt + 0.08, a],
                [X, wt + 0.4, a],
                [X, wt + 0.4, c],
              ],
          [s, 0, 0],
          '#ffffff',
          K.sign,
          null,
          1,
          id.dest,
          34,
        );
        b.face(
          s > 0
            ? [
                [X, y0 + 0.7, f],
                [X, y0 + 0.7, e],
                [X, y0 + 0.86, e],
                [X, y0 + 0.86, f],
              ]
            : [
                [X, y0 + 0.7, e],
                [X, y0 + 0.7, f],
                [X, y0 + 0.86, f],
                [X, y0 + 0.86, e],
              ],
          [s, 0, 0],
          '#ff5a1f',
          K.metal,
        );
      }
      b.box(0, y1 - 0.12, (f + e) / 2, W * 1.7, 0.26, len, '#8c9296', K.train, { no: 'u' });
      b.box(0, y0 - 0.5, (f + e) / 2, 2.3, 0.5, len - 1, '#151617', K.metal);
      for (const s of [-1, 1])
        for (const q of [2.6, 12.8]) b.box(s * 0.9, -6.75, f - q, 0.2, 0.7, 2.2, '#101112', K.metal);
      b.wall(-W, y0, W, y1 - 0.1, f - 0.001, '#6f777c', K.train);
      b.face(
        [
          [W, y0, e],
          [-W, y0, e],
          [-W, y1 - 0.1, e],
          [W, y1 - 0.1, e],
        ],
        [0, 0, -1],
        '#6f777c',
        K.train,
      );
    }
    // its face
    b.wall(-W + 0.05, y0 + 0.05, W - 0.05, y1 - 0.16, 0.02, '#c23a12', K.metal);
    b.wall(-W + 0.16, y0 + 1.2, -0.42, y0 + 2.2, 0.04, '#15181a', K.shop, {
      uv: [-1, -1, 1, 1],
      seed: 24,
      a: (0.42 / 4) * 255,
      b: (0.5 / 4) * 255,
    });
    b.wall(0.42, y0 + 1.2, W - 0.16, y0 + 2.2, 0.04, '#15181a', K.shop, {
      uv: [-1, -1, 1, 1],
      seed: 24,
      a: (0.42 / 4) * 255,
      b: (0.5 / 4) * 255,
    });
    b.box(0, y0 + 0.1, 0.04, 0.76, 2.2, 0.05, '#a92f0e', K.metal);
    b.wall(-0.28, y0 + 1.25, 0.28, y0 + 2.12, 0.08, '#15181a', K.shop, {
      uv: [-1, -1, 1, 1],
      seed: 24,
      a: (0.28 / 4) * 255,
      b: (0.43 / 4) * 255,
    });
    b.wall(-W + 0.16, y0 + 2.34, W - 0.16, y0 + 2.34 + ((2 * W - 0.32) * 56) / 420, 0.06, '#ffffff', K.sign, {
      seed: 1,
      a: id.dest,
      b: 60,
    });
    for (const s of [-1, 1]) {
      for (const q of [0.72, 0.98]) {
        for (let i = 0; i < 1; i++)
          b.orb(s * q, y0 + 0.62, 0.06, 0.1, '#fff6dc', K.lamp, 10, { seed: 120, b: 255 });
      }
      b.orb(s * 1.16, y0 + 0.95, 0.05, 0.06, '#ff2a18', K.lamp, 8, { seed: 60, b: 255 });
    }
    b.box(0, y0 - 0.2, 0.1, 2.5, 0.2, 0.3, '#1b1c1d', K.metal);
    for (const s of [-0.5, 0.5]) b.box(s, y0 + 0.2, 0.1, 0.05, 1, 0.05, '#d9dcdd', K.metal);
    const m = (this.mesh = new T.Mesh(b.done(), w.stuff.city(uL)));
    m.frustumCulled = false;
    m.position.set(RAIL, 0, -330);
    group.add(m);
    this.stop = w.narrow ? -106 : -102.5;
    this.z = -330;
    this.v = 0;
    this.state = 'off';
    this.first = true;
    this.stop = w.narrow ? -106 : -102.5;
    this.wait = 0;
    this.say(0);
    for (const li of document.querySelectorAll('[data-train]')) {
      const go = () => this.call(+li.dataset.train);
      li.querySelector('[data-call]')?.addEventListener('click', () => {
        go();
        if (w.still) {
          this.say(+li.dataset.train);
          w.run(1);
        }
      });
    }
  }
  names() {
    return (this.list ||= [...document.querySelectorAll('[data-train]')].map((l) => l.dataset.place));
  }
  say(i) {
    this.now = i;
    const t = this.names()[i] || '';
    this.w.signs.again('dest', (x, w, h) => dest(x, w, h, t));
  }
  call(i) {
    if (i === this.now && this.state !== 'leaving') return;
    this.want = i;
    if (this.state === 'here' || this.state === 'coming') this.state = 'leaving';
  }
  update(dt) {
    const { w } = this,
      D = w.stuff.u;
    if (this.state === 'off') {
      this.wait -= dt;
      if (this.wait <= 0 && w.u > 1.6) {
        const i = this.want ?? this.now;
        this.want = null;
        this.say(i);
        this.z = this.first ? (w.still || w.pinned ? this.stop - 0.2 : -185) : -300;
        this.first = false;
        this.v = 34;
        this.state = 'coming';
        w.noise?.train();
      }
    } else if (this.state === 'coming') {
      const d = this.stop - this.z,
        v = Math.min(34, Math.sqrt(Math.max(0, d) * 2 * 6.2) + 0.05);
      this.v = v;
      this.z += v * dt;
      if (d < 0.06) {
        this.v = 0;
        this.state = 'here';
        this.wait = 26;
        w.noise?.doors();
      }
    } else if (this.state === 'here') {
      this.wait -= dt;
      if (this.wait < 0) {
        this.want = (this.now + 1) % Math.max(1, this.names().length);
        this.state = 'leaving';
      }
    } else {
      this.v = Math.min(44, this.v + dt * (this.want != null ? 26 : 9));
      this.z += this.v * dt;
      if (this.z - this.length > -60) {
        this.state = 'off';
        this.wait = 0.5;
        this.v = 0;
      }
    }
    this.mesh.position.z = this.z;
    const L = D.uDyn.value[1],
      c = D.uDynC.value[1];
    if (this.z > -260 && this.z < -70 && this.state !== 'off') {
      L.set(RAIL, -4.9, this.z + 2.2, 26);
      c.set(30, 26, 18, 0);
    } else {
      L.w = 0;
    }
  }
}
/* A rat with a slice, who has somewhere to be. */
export class Rat {
  constructor(w, group, uL) {
    this.w = w;
    this.L = new Limbs(w, 120, { rough: 0.9, sheen: 0, a: 8, b: 3 });
    w.stuff.people(this.L.mesh.material, uL);
    this.L.mesh.castShadow = false;
    group.add(this.L.mesh);
    this.t = 9;
    this.p = V();
    this.kind = {
      body: [0, 0.055, 0.17, 0.065],
      h: 0.085,
      leg: [0.014, 0.009],
      neck: [0.03, 0.02, 0.04],
      head: [0.07, 0.036, 0.014],
      tail: [0.26, 0.1, 0.009],
      ears: 0.035,
      stride: 0.05,
      lift: 0.02,
    };
    this.c = [
      new T.Color('#4a3f38'),
      new T.Color('#c98d84'),
      new T.Color('#f2c14e'),
      new T.Color('#b5542a'),
      new T.Color('#b81f1a'),
    ];
    this.pace = 0;
  }
  run() {
    if (this.pace < 0.3) {
      this.pace = 1;
      this.w.noise?.squeak();
    }
  }
  update(dt) {
    this.t += dt * (1 + this.pace * 5);
    this.pace = Math.max(0, this.pace - dt * 0.4);
    const { L, c } = this,
      T0 = 24,
      k = (this.t % T0) / T0,
      n = this.w.narrow,
      z0 = n ? -99.5 : -93.4,
      x = mix(-24.4, -14.6, k),
      stop = Math.sin(this.t * 0.9) > 0.72 && !this.pace,
      z = z0 + 0.25 * Math.sin(this.t * 0.8);
    this.px = stop ? (this.px ?? x) : mix(this.px ?? x, x, Math.min(1, dt * 5));
    if (k < 0.02) this.px = x;
    L.begin();
    const p = this.p.set(this.px, LOW, z);
    beast(L, this.kind, p, 1, 0.1, {
      size: 1.7,
      ph: this.t * 3.2,
      go: stop ? 0 : 1,
      coat: c[0],
      dark: c[1],
      face: c[0],
      wag: 0.3,
    });
    const q = V(this.px + 0.32, LOW + 0.05, z + 0.03);
    L.add(q, V(this.px + 0.62, LOW + 0.025, z + 0.05), 0.035, 0.075, c[2]);
    L.add(V(this.px + 0.6, LOW + 0.03, z - 0.04), V(this.px + 0.6, LOW + 0.03, z + 0.14), 0.035, 0.035, c[3]);
    L.add(
      V(this.px + 0.5, LOW + 0.075, z + 0.05),
      V(this.px + 0.505, LOW + 0.075, z + 0.05),
      0.022,
      0.022,
      c[4],
    );
    L.end();
  }
}
