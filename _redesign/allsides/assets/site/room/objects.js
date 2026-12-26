/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Everything else that stands about: pots, bread, books, a lamp, a chair, cards, the letters of the name.
import { clamp, mix, smooth, smax, ball, egg, noise } from '../kit/shape.js';
import { GLYPH } from '../kit/strokes.js';
import { S, C, Thing } from './thing.js';
import { mix3 } from './instruments.js';

/* ---- things on the furniture ---- */
const turned = (o, prof, cell, col, s) => {
  let R = 0,
    Y = 0;
  for (const [r, y] of prof) {
    R = Math.max(R, r);
    Y = Math.max(Y, y);
  }
  const rad = (y) => {
    for (let i = 1; i < prof.length; i++)
      if (y <= prof[i][1]) {
        const [r0, y0] = prof[i - 1],
          [r1, y1] = prof[i],
          t = smooth(0, 1, (y - y0) / (y1 - y0 || 1));
        return mix(r0, r1, t);
      }
    return prof.at(-1)[0];
  };
  return [rad, R, Y];
};
export function jug(stop, at, col, h = 4) {
  const o = new Thing('jug', stop),
    P = [
      [0.95, 0],
      [1.45, 0.28],
      [1.62, 0.42],
      [0.8, 0.74],
      [0.98, 1],
    ].map(([r, y]) => [(r * h) / 4, y * h]),
    [rad, R, Y] = turned(o, P);
  o.shape(
    (x, y, z) => {
      const r = Math.hypot(x, z),
        lip = y > Y * 0.8 ? 0.35 * smooth(0.8, 1, y / Y) * smooth(0.3, 1, x / (r || 1)) : 0,
        w = rad(clamp(y, 0, Y)) + lip;
      let d = Math.max(r - w, -y, y - Y) * 0.85;
      d = smax(d, -Math.max(r - w + 0.24, 0.26 - y), 0.04);
      const hx = x + R * 0.72,
        hy = y - Y * 0.6;
      return Math.min(
        d,
        smax(Math.hypot(Math.hypot(hx, hy * 0.8) - Y * 0.25, z) - 0.13, x + rad(clamp(y, 0, Y)) * 0.8, 0.1),
      );
    },
    [-R - Y * 0.22, -0.1, -R - 0.1],
    [R + 0.3, Y + 0.1, R + 0.1],
    0.135,
    (x, y, z) => {
      const r = Math.hypot(x, z);
      return r < rad(clamp(y, 0, Y)) - 0.13 && y > 0.3
        ? [...C.deep, S.glaze]
        : Math.abs(y - Y * 0.56) < 0.14
          ? [...C.ochre, S.glaze]
          : [...(y < Y * 0.1 ? C.pale : col), y < Y * 0.1 ? S.crust : S.glaze];
    },
  );
  return o.turn(at, 2.6);
}
export function cup(stop, at, col, yaw = 0) {
  const o = new Thing('cup', stop);
  o.shape(
    (x, y, z) => {
      const r = Math.hypot(x, z),
        w = 0.52 + 0.1 * smooth(0, 0.4, y);
      let d = smax(Math.max(r - w, -y), y - 1.05, 0.05);
      d = smax(d, -Math.max(r - w + 0.13, 0.16 - y), 0.03);
      return Math.min(
        d,
        smax(Math.hypot(Math.hypot(x - 0.68, y - 0.52) - 0.28, z) - 0.065, -(r - w + 0.04), 0.04),
      );
    },
    [-0.75, -0.08, -0.75],
    [1.1, 1.15, 0.75],
    0.065,
    (x, y, z) =>
      Math.hypot(x, z) < 0.46 && y > 0.17
        ? y < 0.8
          ? [0.1, 0.05, 0.03, S.glaze]
          : [...C.cream, S.glaze]
        : [...col, S.glaze],
  );
  return o.turn(at, yaw);
}
export function loaf(stop, at, yaw) {
  const o = new Thing('bread', stop),
    cut = (x, z) => {
      let m = 9;
      for (let i = -2; i <= 2; i++) m = Math.min(m, Math.abs(x - i * 0.85 - z * 0.55));
      return m;
    };
  o.board(0, 0.12, 0, 3.0, 0.12, 1.25, C.pale, S.wood);
  o.shape(
    (x, y, z) => {
      const t = 1 - (x / 2.5) ** 2 * 0.55;
      return (
        Math.max(egg(x, y, z, 0, 0.72, 0, 2.45, 0.7 * Math.max(0.4, t), 0.86), 0.22 - y) -
        0.1 * smooth(0.26, 0.05, cut(x, z)) * smooth(0.8, 1.3, y) +
        0.02 * noise(x * 6, y * 6, z * 6)
      );
    },
    [-2.7, 0.15, -1.1],
    [2.7, 1.7, 1.1],
    0.095,
    (x, y, z) => {
      const c = cut(x, z),
        k = smooth(0.8, 1.2, y) * smooth(0.24, 0.08, c),
        n = noise(x * 3, y * 3, z * 3);
      return [
        ...mix3(mix3([0.55, 0.28, 0.1], [0.72, 0.43, 0.17], 0.5 + n), [0.93, 0.8, 0.56], k * 0.9),
        S.crust,
      ];
    },
  );
  return o.turn(at, yaw);
}
export function letter(l, stop, at, h, face, side, sx = 1, yaw = 0, deep = 1.05, fat = 0.125) {
  const G = GLYPH[l],
    o = new Thing('letter ' + l, stop),
    w = G[0],
    seg = [],
    W = h * fat;
  for (const s of G[1])
    for (let i = 1; i < s.length; i++)
      seg.push([
        (s[i - 1][0] - w / 2) * h * sx,
        s[i - 1][1] * (h - 2 * W) + W,
        (s[i][0] - w / 2) * h * sx,
        s[i][1] * (h - 2 * W) + W,
      ]);
  const line = (x, y) => {
      let m = 9;
      for (const [ax, ay, bx, by] of seg) {
        const dx = bx - ax,
          dy = by - ay,
          t = clamp(((x - ax) * dx + (y - ay) * dy) / (dx * dx + dy * dy || 1));
        const u = Math.hypot(x - ax - dx * t, y - ay - dy * t);
        if (u < m) m = u;
      }
      return m;
    },
    X = (w / 2) * h * sx + W;
  o.shape(
    (x, y, z) => smax(line(x, y) - W, Math.abs(z) - deep, 0.07),
    [-X - 0.1, -0.15, -deep - 0.12],
    [X + 0.1, h + 0.15, deep + 0.12],
    h * (fat < 0.1 ? 0.0215 : 0.031),
    (x, y, z, nx, ny, nz) => [
      ...(Math.abs(nz) > 0.74 ? face : side),
      S.old,
      1 + Math.max((line(x, y) - W) / (W * 0.7), (Math.abs(z) - deep) / 0.5 - (Math.abs(nz) > 0.74 ? 9 : 0)),
    ],
  );
  o.wide = X * 2;
  return o.turn(at, yaw);
}
export function book(stop, at, yaw, [a, b, c], col) {
  const o = new Thing('book', stop);
  o.board(0, b, 0, a, b * 0.16, c, col, S.cloth).board(
    0,
    b * 2 - b * 0.16 + b,
    0,
    a,
    b * 0.16,
    c,
    col,
    S.cloth,
  );
  o.pos.length = 0;
  o.nor.length = 0;
  o.col.length = 0;
  o.prt.length = 0;
  o.idx.length = 0;
  o.F.length = 0;
  o.board(0, b * 0.12, 0, a, b * 0.12, c, col, S.cloth)
    .board(0, b * 1.88, 0, a, b * 0.12, c, col, S.cloth)
    .board(0.05, b, 0, a - 0.1, b * 0.77, c - 0.1, C.cream, S.paper)
    .board(-a + 0.05, b, 0, 0.05, b, c, col, S.cloth)
    .board(-a - 0.005, b, c * 0.4, 0.012, b * 0.5, c * 0.3, C.brass, S.brass);
  return o.turn(at, yaw);
}
export function lamp(stop, at, col = C.red, cord = 6) {
  const o = new Thing('lamp', stop);
  o.shape(
    (x, y, z) => {
      const r = Math.hypot(x, z),
        w = mix(2.0, 0.38, smooth(0, 1.7, y) ** 0.8);
      let d = Math.max(Math.abs(r - w) - 0.11, Math.abs(y - 0.85) - 0.85);
      return Math.min(d * 0.7, ball(x, y, z, 0, 0.55, 0, 0.48));
    },
    [-2.3, -0.15, -2.3],
    [2.3, 1.9, 2.3],
    0.115,
    (x, y, z) => {
      const r = Math.hypot(x, z),
        w = mix(2.0, 0.38, smooth(0, 1.7, y) ** 0.8);
      return r < 0.56 && y < 1.1
        ? [1, 0.8, 0.48, S.light]
        : r < w
          ? [1, 0.84, 0.58, S.glaze]
          : [...col, S.glaze];
    },
  );
  o.tube(
    [
      [0, 1.7, 0],
      [0, 1.7 + cord, 0],
    ],
    0.04,
    C.black,
    0,
    5,
  );
  return o.turn(at);
}
export function chair(stop, at, yaw, col = C.wood) {
  const o = new Thing('chair', stop);
  o.board(0, 4.4, 0, 2.05, 0.16, 2.0, C.ochre, S.cloth, 0.12);
  for (const [x, z] of [
    [-1.8, 1.75],
    [1.8, 1.75],
  ])
    o.board(x, 2.15, z, 0.15, 2.15, 0.15, col, S.varnish);
  for (const x of [-1.8, 1.8]) o.board(x, 4.7, -1.85, 0.16, 4.7, 0.15, col, S.varnish);
  for (const y of [6.3, 7.7, 9.0]) o.board(0, y, -1.85, 1.75, y > 8.5 ? 0.42 : 0.2, 0.11, col, S.varnish);
  o.board(0, 1.7, 1.75, 1.7, 0.11, 0.08, col, S.varnish).board(
    0,
    1.7,
    -1.85,
    1.7,
    0.11,
    0.08,
    col,
    S.varnish,
  );
  return o.turn(at, yaw);
}
export function cards(stop, at, yaw, n = 5) {
  const o = new Thing('cards', stop);
  for (let i = 0; i < n; i++) {
    const a = (i - (n - 1) / 2) * 0.26,
      c = Math.cos(a),
      s = Math.sin(a),
      y = 0.02 + i * 0.018,
      P = (u, v) => {
        const x = u * 0.62,
          z = v * 0.92 - 2.2;
        return [x * c - z * s, y, x * s + z * c];
      };
    o.sheet((u, v) => P(u * 2 - 1, 1 - v * 2), 1, 1, C.cream, S.paper);
    const red = i % 2 ? C.black : C.red;
    for (const [u, v, k] of i % 3
      ? [
          [-0.4, -0.5, 0.2],
          [0.4, 0.5, 0.2],
          [-0.4, 0.5, 0.2],
          [0.4, -0.5, 0.2],
          [0, 0, 0.26],
        ]
      : [
          [0, -0.45, 0.24],
          [0, 0.45, 0.24],
          [0, 0, 0.24],
        ]) {
      const b = o.pos.length / 3;
      for (const [du, dv] of [
        [-1, 0],
        [0, 1],
        [1, 0],
        [0, -1],
      ]) {
        const p = P(u + du * k, v + dv * k * 0.9);
        p[1] += 0.008;
        o.put(p, [0, 1, 0], red, S.paper);
      }
      o.idx.push(b, b + 1, b + 2, b, b + 2, b + 3);
    }
  }
  return o.turn(at, yaw);
}
