/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Up again: a street of old houses with the snow coming down, and the river at the end of it as the sun rises.
import * as T from '../kit/three.min.js';
import { Bag, Lamps, K } from './stuff.js';
import { Yard, BRICK, DARK } from './build.js';
import { stairs } from './subway.js';
import { clamp, mix, rng } from '../kit/shape.js';

export const VX = 300,
  END = -88;
const RD = 4.6,
  WL = 9.6,
  BROWN = ['#6b3f2f', '#7a4a36', '#5a342a', '#8a4132', '#74362c', '#93583f'];
export function* village(w, signs) {
  const b = new Bag(1 << 17),
    g = new Bag(512),
    L = new Lamps([VX - 26, -7, -128], [VX + 26, 22, 46], 1.25),
    r = rng(19),
    y = new Yard(b, L, signs, r),
    { narrow, boards } = w,
    at = (x, h, z, t = 0) => b.to(VX + x, h, z, t);
  const lay = (x0, z0, x1, z1, h, c, k) =>
      g.face(
        [
          [VX + x0, h, z1],
          [VX + x1, h, z1],
          [VX + x1, h, z0],
          [VX + x0, h, z0],
        ],
        [0, 1, 0],
        c,
        k,
        null,
        0,
        0,
        0,
        255,
      ),
    curb = (x0, z0, x1, z1) => {
      g.to(0, 0, 0);
      lay(x0, z0, x1, z1, 0.15, '#8a8680', K.walk);
      g.box(VX + (x0 + x1) / 2, 0, (z0 + z1) / 2, x1 - x0, 0.149, z1 - z0, '#76726b', K.walk, { no: 'tu' });
    };
  lay(-60, END - 14, 60, 70, 0, '#5b5650', K.cobble);
  const SX = 6.4;
  curb(-WL - 1, END + 2, -RD, 60);
  curb(RD, 16, WL + 1, 60);
  curb(RD, END + 2, WL + 1, 6);
  curb(SX + 1.2, 6, WL + 1, 16);
  curb(RD, 6, SX - 1.2, 16);
  curb(-60, END - 14, 60, END - 8);
  g.box(VX, -4, END - 14.1, 120, 4.1, 0.2, '#57534c', K.stone, { no: 'b' });
  stairs(b, y, L, VX + SX, 16, { dir: -1 });
  b.to(0, 0, 0);
  b.face(
    [
      [VX + SX + 1.2, -5.5, 19],
      [VX + SX - 1.2, -5.5, 19],
      [VX + SX - 1.2, -5.5, 16],
      [VX + SX + 1.2, -5.5, 16],
    ],
    [0, 1, 0],
    '#77736b',
    K.plain,
  );
  yield;
  /* the houses: stoops both sides, with a bookshop by the newsstand and a corner shop where you come up */
  const line = (x, turn, list) => {
      let z = turn > 0 ? 52 : END;
      const q = turn > 0 ? -1 : 1;
      for (const [ww, o] of list) {
        at(x, 0, z, (turn * Math.PI) / 2);
        y.house(ww, {
          floors: 3 + (r() < 0.4 ? 1 : 0),
          depth: 11,
          brick: y.pick(BROWN),
          trim: y.pick(['#8a6a55', '#a58a6c', '#7d5b49', '#c9b795']),
          ground: 'stoop',
          fh: 3.5,
          gh: 4.4,
          bays: 3,
          escape: false,
          win: [1.05, 2.2],
          ...o,
        });
        z += q * ww;
      }
    },
    S = (sign, o = {}) => ({ ground: 'shop', sign, floors: 4, escape: r() < 0.5, ...o });
  // right side, from the river back to where you come up
  line(WL, -1, [
    [7, {}],
    [6.6, {}],
    [7, {}],
    [6.8, {}],
    [6.8, {}],
    [6.4, {}],
    [7.2, {}],
    [7, {}],
    [12, S('books', { bays: 5, brick: BRICK[2] })],
    [7, {}],
    [8, S('coffee')],
    [12, S('flowers', { bays: 5 })],
    [11, S('records', { bays: 4 })],
    [10, S('laundry', { bays: 4 })],
    [10, S('tailor', { bays: 4 })],
  ]);
  yield;
  line(-WL, 1, [
    [10, S('bagels', { bays: 4 })],
    [10, S('diner', { bays: 4 })],
    [7, {}],
    [7, {}],
    [6.6, {}],
    [7.2, {}],
    [6.8, {}],
    [7, {}],
    [6.8, {}],
    [7, {}],
    [7, {}],
    [6.6, {}],
    [7, {}],
    [6.8, {}],
    [6.8, {}],
    [7, {}],
    [6.8, {}],
    [7, {}],
  ]);
  yield;
  /* trees with snow on them, lamps, cars, a hydrant */
  w.trees = [];
  at(0, 0.15, 0);
  const twig = (x, h, z, a, e, l, t, n) => {
    const X = x + Math.cos(a) * Math.cos(e) * l,
      H = h + Math.sin(e) * l,
      Z = z + Math.sin(a) * Math.cos(e) * l;
    b.bar([x, h, z], [X, H, Z], t, '#2a2320', K.plain);
    if (n > 0)
      for (let i = 0; i < 3; i++)
        twig(
          X,
          H,
          Z,
          a + (r() - 0.5) * 2.4,
          clamp(e + (r() - 0.55) * 0.9, 0.1, 1.45),
          l * (0.62 + r() * 0.2),
          t * 0.58,
          n - 1,
        );
  };
  for (const [x, zs] of [
    [-RD - 0.75, [38, 22, 8, -8, -24, -40, -56, -72]],
    [RD + 0.75, [28, -9.4, -33, -48, -63, -77]],
  ])
    for (const z of zs) {
      w.trees.push([x, z]);
      b.drum(x, 0, z, 0.17, 0.13, 2.5, '#2a2320', K.plain, 7);
      for (let i = 0; i < 4; i++)
        twig(x, 2.45, z, i * 1.6 + r(), 0.95 + r() * 0.35, 1.5 + r() * 0.5, 0.07, 3);
      for (const s of [-1, 1]) {
        b.box(x + s * 0.6, 0, z, 0.04, 0.4, 1.2, DARK, K.metal);
        b.box(x, 0, z + s * 0.6, 1.2, 0.4, 0.04, DARK, K.metal);
      }
    }
  for (const z of [32, 14, -4, -28, -44, -60, -82]) y.crook(-RD - 0.6, z - 6, 1);
  for (const z of [22, -8, -38, -56, -72]) y.crook(RD + 0.6, z, -1);
  y.hydrant(RD + 0.8, -11);
  y.basket(RD + 0.9, -30);
  y.boxes(-RD - 2.6, -15, 3);
  yield;
  /* the newsstand, and the paper on the front of it */
  const px = narrow ? 350 : 500,
    m = narrow ? 1.3 : 2.94,
    B = boards.lay('paper', px, m),
    nz = -19.6;
  if (narrow) {
    const X = 4.5,
      top = 0.3 + B.h;
    boards.hang(B, [VX + X, top, nz + 2.5 + 0.06], 0, 3, 2.62, 3.55);
    at(0, 0, 0);
    b.box(X, 0.26, nz + 2.5, m + 0.08, B.h + 0.08, 0.05, '#e9dfc8', K.plain);
    for (const s of [-1, 1]) {
      b.bar([X + s * m * 0.46, 0.1, nz + 2.52], [X + s * m * 0.46, top + 0.1, nz + 2.47], 0.03, '#1c5a45');
      b.bar([X + s * m * 0.46, 0.1, nz + 1.8], [X + s * m * 0.46, top, nz + 2.44], 0.02, '#1c5a45');
    }
  }
  {
    const X = 6.35,
      W = 3.5,
      D = 2,
      H = 2.75,
      G = '#1c5a45';
    at(X, 0.15, nz - D / 2);
    b.box(0, 0, 0, W, H, D, G, K.metal, { no: 'lfu' });
    b.box(-W / 2 + 0.05, 0, 0, 0.1, H, D, G, K.metal, { no: 'u' });
    b.box(0, H, 0.3, W + 0.5, 0.12, D + 0.9, '#174a38', K.metal);
    b.wall(-W / 2, H - 0.42, W / 2, H, D / 2 + 0.3, '#ffffff', K.sign, {
      seed: 1,
      a: signs.id.news,
      b: 14,
      uv: [0, 0.15, 1, 0.85],
    });
    b.box(0, H - 0.42, D / 2 + 0.16, W, 0.42, 0.26, G, K.metal, { no: 'f' });
    // the open side faces the road
    b.face(
      [
        [-W / 2 - 0.01, 0.1, -D / 2 + 0.1],
        [-W / 2 - 0.01, 0.1, D / 2 - 0.1],
        [-W / 2 - 0.01, 0.95, D / 2 - 0.1],
        [-W / 2 - 0.01, 0.95, -D / 2 + 0.1],
      ],
      [-1, 0, 0],
      '#ffffff',
      K.news,
      [0, 0, 0.5, 1],
      9,
    );
    b.face(
      [
        [-W / 2 - 0.012, 1.05, -D / 2 + 0.1],
        [-W / 2 - 0.012, 1.05, D / 2 - 0.1],
        [-W / 2 - 0.012, 2.2, D / 2 - 0.1],
        [-W / 2 - 0.012, 2.2, -D / 2 + 0.1],
      ],
      [-1, 0, 0],
      '#ffdca0',
      K.lamp,
      null,
      14,
    );
    if (!narrow) {
      const top = 0.15 + Math.max(B.h + 0.2, 2.2) + 0.1;
      b.wall(-W / 2, 0, W / 2, H - 0.42, D / 2, G, K.metal);
      b.box(0, top - B.h - 0.05 - 0.15, D / 2 + 0.02, m + 0.1, B.h + 0.1, 0.04, '#d8ccb0', K.plain, {
        no: 'b',
      });
      b.wall(-m / 2, top - B.h - 0.15, m / 2, top - 0.15, D / 2 + 0.045, '#e9dfc8', K.plain);
      boards.hang(B, [VX + X, top, nz + 0.06], 0, 3, 2.62, 3.55);
    } else {
      b.wall(-W / 2, 0, W / 2, H - 0.42, D / 2, G, K.metal);
      b.wall(-W / 2 + 0.12, 0.7, W / 2 - 0.12, 2.2, D / 2 + 0.02, '#ffffff', K.news, {
        uv: [0, 0, 0.33, 1],
        seed: 4,
      });
    }
    for (const x of [-1.1, 0, 1.1]) {
      b.orb(x, H - 0.5, D / 2 + 0.55, 0.07, '#ffe2b0', K.lamp, 8, { seed: 80 });
      y.lamp(x, H - 0.62, D / 2 + 0.7, [8.5, 6, 3.4], 0.5, 10);
    }
    y.lamp(-W / 2 - 0.7, 1.7, 0, [12, 8, 4.2], 0.7, 13);
    for (const [x, h, z] of [
      [-W / 2 - 0.3, 0, 0.5],
      [-W / 2 - 0.32, 0, -0.1],
      [-W / 2 - 0.3, 0, -0.65],
    ])
      b.box(x, h, z, 0.34, 0.3 + r() * 0.25, 0.46, '#d9d2c2', K.plain);
  }
  yield;
  /* the water's edge */
  at(0, 0, 0);
  const RZ = END - 13.6;
  for (let x = -58; x <= 58; x += 2.2) {
    b.box(x, 0.15, RZ, 0.09, 1.15, 0.09, '#23302c', K.metal, { no: 'u' });
    b.orb(x, 1.38, RZ, 0.07, '#23302c', K.metal, 6);
  }
  for (const h of [0.4, 0.75, 1.2]) b.box(0, h, RZ, 118, 0.05, 0.05, '#23302c', K.metal);
  for (const x of [-26, -13, 13, 26]) y.crook(x, RZ + 0.8, x > 0 ? -1 : 1);
  for (const x of [-8, 9.5]) {
    b.box(x, 0.6, RZ + 2.4, 1.9, 0.06, 0.5, '#6b4a30', K.wood);
    b.box(x, 0.75, RZ + 2.16, 1.9, 0.4, 0.05, '#6b4a30', K.wood);
    for (const s of [-0.8, 0.8]) b.box(x + s, 0.15, RZ + 2.4, 0.08, 0.45, 0.45, DARK, K.metal);
  }
  // warehouses along the front
  for (const s of [-1, 1]) {
    at(s > 0 ? WL + 1 : -60, 0, END, 0);
  }
  const pB = narrow ? 1.3 : 2.6,
    ppx = narrow ? 350 : 460,
    Q = boards.lay('plates', ppx, pB),
    pz = -96,
    pX = narrow ? 1.5 : 4.4,
    ptop = narrow ? 0.3 + Q.h : Math.max(Q.h + 0.45, 3.1);
  boards.hang(Q, [VX + pX, ptop, pz + 0.1], 0, 4, 3.5, 9);
  const pole = pX - pB / 2 - 0.02;
  at(0, 0, 0);
  b.drum(pole, 0.0, pz, 0.13, 0.1, 0.3, '#5b6266', K.metal, 10);
  b.drum(pole, 0.3, pz, 0.055, 0.05, Math.max(ptop, 3) + (narrow ? 0 : 0.3), '#8b9296', K.metal, 10);
  b.orb(pole, Math.max(ptop, 3) + (narrow ? 0.32 : 0.62), pz, 0.08, '#8b9296', K.metal, 8);
  /* the bridge: two steel towers, a deck and two great cables, with a lamp at every hanger */
  {
    const o = [-84, -118],
      dl = Math.hypot(0.5, 0.866),
      dx = 0.5 / dl,
      dz = -0.866 / dl,
      nx = -dz,
      nz2 = dx,
      D = 25,
      T1 = 70,
      T2 = 300,
      TH = 78,
      wd = 8.5,
      P = (s, h, k = 0) => [o[0] + dx * s + nx * k, h, o[1] + dz * s + nz2 * k],
      c = '#25323f',
      cb = '#31424f';
    at(0, 0, 0);
    for (let s = -90; s < 470; s += 10) {
      for (const k of [-wd, wd]) {
        b.bar(P(s, D, k), P(s + 10, D, k), 0.5, c);
        b.bar(P(s, D - 4, k), P(s + 10, D - 4, k), 0.35, c);
        b.bar(P(s, D - 4, k), P(s + 5, D, k), 0.2, c);
        b.bar(P(s + 5, D, k), P(s + 10, D - 4, k), 0.2, c);
      }
      b.bar(P(s, D, -wd), P(s, D, wd), 0.3, c);
      const q = [P(s, D + 0.3, -wd), P(s + 10, D + 0.3, -wd), P(s + 10, D + 0.3, wd), P(s, D + 0.3, wd)];
      b.face([q[0], q[1], q[2], q[3]], [0, 1, 0], '#33363b', K.plain);
      b.face(
        [q[3], q[2], q[1], q[0]].map((p) => [p[0], D - 4, p[2]]),
        [0, -1, 0],
        '#2a333d',
        K.plain,
      );
    }
    for (const s of [T1, T2]) {
      for (const k of [-wd, wd]) {
        b.bar(P(s, -4, k * 1.25), P(s, TH, k), 1.5, c);
        b.box(...((p) => [p[0], TH, p[2]])(P(s, 0, k)), 4, 2.4, 4, cb, K.metal);
        b.orb(...P(s, TH + 3.6, k), 0.7, '#ff4a33', K.lamp, 8, { seed: 150, b: 255 });
      }
      for (const [y0, y1] of [
        [6, 21],
        [30, 46],
        [46, 62],
        [62, 76],
      ]) {
        const f = (h) => mix(1.25, 1, h / TH) * wd;
        b.bar(P(s, y0, -f(y0)), P(s, y1, f(y1)), 0.55, cb);
        b.bar(P(s, y0, f(y0)), P(s, y1, -f(y1)), 0.55, cb);
        b.bar(P(s, y1, -f(y1)), P(s, y1, f(y1)), 0.8, cb);
      }
      b.box(...((p) => [p[0], -4, p[2]])(P(s, 0)), 30, 5, 14, '#6e6a62', K.stone);
    }
    const cab = (s) => {
      if (s < T1) return mix(D + 2, TH, Math.pow(clamp((s + 90) / (T1 + 90)), 1.5));
      if (s > T2) return mix(D + 2, TH, Math.pow(clamp((T2 + 170 - s) / 170), 1.5));
      const t = ((s - T1) / (T2 - T1)) * 2 - 1;
      return D + 5 + (TH - D - 5) * t * t;
    };
    w.beads = [];
    for (const k of [-wd, wd])
      for (let s = -90; s < 470; s += 5) {
        b.bar(P(s, cab(s), k), P(s + 5, cab(s + 5), k), 0.38, cb);
        if (Math.abs(s - T1) > 3 && Math.abs(s - T2) > 3) {
          b.bar(P(s, D, k), P(s, cab(s), k), 0.07, cb);
        }
        const q = P(s, cab(s) + 0.7, k);
        w.beads.push([VX + q[0], q[1], q[2], 20]);
      }
  }
  yield;
  /* the far shore */
  {
    const row = (z, n, h0, h1, col) => {
      for (let i = 0; i < n; i++) {
        const x = -420 + (840 * (i + r() * 0.8)) / n,
          W = 14 + r() * 22,
          mid = Math.exp(-(((x - 70) / 150) ** 2)),
          h = h0 + (h1 - h0) * r() * r() + mid * h1 * 0.9 * r(),
          c = y.pick(col);
        at(x, -2, z - r() * 40);
        const q = (a, k) => ({ uv: [0, 0, a, k], seed: Math.floor(r() * 200), a: 86, b: 108 });
        b.wall(0, 0, W, h, 0, c, r() < 0.4 ? K.curtain : K.wall, q(W, h));
        b.face(
          [
            [W, 0, 0],
            [W, 0, -W],
            [W, h, -W],
            [W, h, 0],
          ],
          [1, 0, 0],
          c,
          K.wall,
          [0, 0, W, h],
          7,
          86,
          108,
        );
        b.face(
          [
            [0, 0, -W],
            [0, 0, 0],
            [0, h, 0],
            [0, h, -W],
          ],
          [-1, 0, 0],
          c,
          K.wall,
          [0, 0, W, h],
          9,
          86,
          108,
        );
        if (h > 70) {
          b.box(W / 2, h, -W / 2, W * 0.6, h * 0.16, W * 0.6, c, K.plain, { no: 'u' });
          if (r() < 0.7)
            b.drum(W / 2, h * 1.16, -W / 2, W * 0.14, 0.1, h * 0.26, '#8d9296', K.metal, 6, { open: true });
        }
      }
    };
    row(-470, 26, 10, 60, ['#5b5148', '#6d5f52', '#4b4a4e']);
    row(-540, 26, 30, 130, ['#4d5561', '#5b6470', '#676055']);
  }
  const uL = L.done(),
    m1 = new T.Mesh(b.done(), w.stuff.city(uL)),
    m2 = new T.Mesh(g.done(), w.stuff.ground(uL));
  m1.frustumCulled = m2.frustumCulled = false;
  w.sx = SX;
  w.nz = nz;
  w.pz = pz;
  return { city: m1, ground: m2, uL, paper: B, plates: Q };
}
