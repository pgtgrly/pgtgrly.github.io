/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Pictures made of points, for stars to be aimed at. Each point is [across, up, which salt, a number of its own from 0 to 1].
import { GLYPH } from './kit/strokes.js';
import { rng, clamp, TAU } from './kit/shape.js';
import { along, ring, letter, OTHER } from './letters.js';
import { dots, loops } from './marks.js';

/* one letter, 1 high, in two rows of stars */
const glyph = (c, r, gap = 0.0155, salt = 0) => {
  const [w, st] = letter(c);
  return st.flatMap((s) =>
    along([s], gap).flatMap(([x, y], i, p) => {
      const a = p[Math.max(0, i - 1)],
        b = p[Math.min(p.length - 1, i + 1)],
        l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
      return [0.013, -0.013].map((o) => [
        x - w / 2 - ((b[1] - a[1]) / l) * o,
        y - 0.5 + ((b[0] - a[0]) / l) * o,
        salt,
        r(),
      ]);
    }),
  );
};
const heart = (r) => {
  const line = Array.from({ length: 121 }, (_, i) => {
    const a = (i / 120) * TAU;
    return [
      0.031 * 16 * Math.sin(a) ** 3,
      0.031 * (13 * Math.cos(a) - 5 * Math.cos(2 * a) - 2 * Math.cos(3 * a) - Math.cos(4 * a)) + 0.06,
    ];
  });
  return along([line], 0.03).map(([x, y]) => [x, y, 0, r()]);
};
function bomb(r) {
  // the studio's mark, 64 units across: ivory ring, orange disc, and on it a bomb outlined in cold white stars round a dark inside.
  // The last number picks the salt: 1 orange, 2 the shine on the bomb, 3 its rim, 4 crack, fuse and spark, 5 the ring
  const M = [],
    m = (x, y, c) => M.push([(x - 32) / 64, (32 - y) / 64, c, r()]),
    sx = 47,
    sy = 15.5,
    bx = 28.5,
    by = 36,
    B = 16.5,
    arms = [0, 1, 2, 3, 4, 5].map((i) => [Math.sin((i * Math.PI) / 3), -Math.cos((i * Math.PI) / 3)]),
    cap = [
      [34.2, 23.4],
      [32, 21.2],
      [35.6, 15.2],
      [44.4, 20.6],
      [40.6, 26.6],
      [38.4, 25.9],
    ],
    body = (x, y) => B - Math.hypot(x - bx, y - by);
  const neck = (x, y) => {
      let q = 9;
      for (let i = 0; i < cap.length; i++) {
        const [ax, ay] = cap[i],
          [cx, cy] = cap[(i + 1) % cap.length];
        q = Math.min(q, ((cx - ax) * (y - ay) - (cy - ay) * (x - ax)) / Math.hypot(cx - ax, cy - ay));
      }
      return q;
    },
    spark = (x, y) => {
      let q = 99;
      for (const [ax, ay] of arms) {
        const t = clamp((x - sx) * ax + (y - sy) * ay, 0, 8.4);
        q = Math.min(q, Math.hypot(x - sx - ax * t, y - sy - ay * t));
      }
      return q;
    };
  for (const R of [31.2, 30.1, 29])
    for (let i = 0, n = Math.round(R * 6.6); i < n; i++)
      m(
        32 + R * Math.cos(((i + ((R * 7) % 1)) / n) * TAU),
        32 + R * Math.sin(((i + ((R * 7) % 1)) / n) * TAU),
        5,
      );
  for (let i = 0; i < 2300; i++) {
    const R = 25.6 * Math.sqrt((i + 0.5) / 2300),
      a = i * 2.39996,
      x = 32 + R * Math.cos(a),
      y = 32 + R * Math.sin(a);
    if (body(x, y) < -1.7 && neck(x, y) < -1.7 && spark(x, y) > 3.1) m(x, y, 1);
  }
  for (const R of [B, B - 0.8])
    for (const [x, y] of along([ring(bx, by, R, 0, TAU, 90)], 0.36)) if (spark(x, y) > 1.8) m(x, y, 3);
  for (const q of [1, 0.88])
    for (const [x, y] of along(
      [[...cap, cap[0]].map(([x, y]) => [38 + (x - 38) * q, 20.8 + (y - 20.8) * q])],
      0.36,
    ))
      if (body(x, y) < -0.3 && spark(x, y) > 1.5) m(x, y, 3);
  const Z = [
    [40.3, 26.6],
    [38.5, 30.2],
    [34.8, 30.1],
    [32.4, 33.8],
    [35.2, 30.9],
    [39.2, 31.7],
    [42.4, 28.1],
  ].map(([x, y]) => [41.4 + (x - 41.4) * 1.3, 27.4 + (y - 27.4) * 1.3]);
  for (const [x, y] of along([Z], 0.36)) m(x, y, 4);
  for (const [ax, ay] of arms)
    for (const o of [-0.7, 0.7])
      for (let j = 2; j < 21; j++) m(sx + ax * j * 0.42 - ay * o, sy + ay * j * 0.42 + ax * o, 6);
  for (const [x, y] of along(
    [
      [
        [39.9, 18.2],
        [41.2, 16],
        [43, 15.6],
      ],
    ],
    0.4,
  ))
    m(x, y, 6);
  for (const [x, y] of along(
    [
      [
        [17.2, 32.4],
        [18.4, 29.4],
        [20.4, 27.2],
        [23, 25.8],
      ],
    ],
    0.6,
  ))
    for (const o of [-0.45, 0.45]) m(x + o * 0.7, y + o * 0.7, 2);
  return M.slice(0, 3072);
}

/* what hangs in the sky at the studio's stop. The salts here are the numbers of `salt()` in stars.js */
const GOLD = 0,
  WHITE = 3,
  BLUE = 4,
  ICE = 5,
  FILL = [0, 4, 7, 8, 9, 6];
const box = (a, q) => [
  ...ring(a - q, a - q, q, 0, TAU / 4, 6),
  ...ring(q - a, a - q, q, TAU / 4, TAU / 2, 6),
  ...ring(q - a, q - a, q, TAU / 2, TAU * 0.75, 6),
  ...ring(a - q, q - a, q, TAU * 0.75, TAU, 6),
  [a, a - q],
];
// letter tiles in a row, one unit wide each. places: which place each of them hangs in
export const tilePicture = (tiles, places, all) => {
  const r = rng(5 + tiles.length);
  return tiles.flatMap((t, i) => {
    const x0 = (places[i] - (all - 1) / 2) * 1.1,
      late = i / Math.max(1, tiles.length);
    return [
      ...along([box(0.5, 0.16), box(0.455, 0.13)], 0.05).map(([x, y]) => [x, y, t.late ? WHITE : GOLD]),
      ...glyph(t.letter, r, 0.02, ICE).map(([x, y, c]) => [x * 0.6, y * 0.6, c]),
    ].map(([x, y, c]) => [x + x0, y, c, 0.7 * late + 0.3 * r()]);
  });
};
// the featured game's own character: a penguin
export const guestPicture = {
  fizz() {
    const r = rng(9),
      wing = [
        [0.35, 0.1],
        [0.53, -0.12],
        [0.46, -0.19],
        [0.34, -0.1],
      ],
      both = (line) => [line, line.map(([x, y]) => [-x, y])];
    return [
      [[ring(0, 0.02, 0.36, 0, TAU, 50, 0.47), ...both(wing)], BLUE],
      [[ring(0, -0.1, 0.235, -0.62, Math.PI + 0.62, 30, 0.3)], WHITE],
      [both(ring(0.115, 0.2, 0.055, 0, TAU, 9)), WHITE],
      [
        [
          [
            [-0.09, 0.1],
            [0, 0.01],
            [0.09, 0.1],
            [-0.09, 0.1],
          ],
          ...both([
            [0.24, -0.47],
            [0.07, -0.47],
          ]),
        ],
        GOLD,
      ],
    ].flatMap(([lines, c]) => along(lines, 0.027).map(([x, y]) => [x, y, c, r()]));
  },
};
// any app's own outline, white along its edge and one colour inside
const portraits = new Map();
export const markPicture = (app, i) => {
  if (portraits.has(app)) return portraits.get(app);
  const r = rng(3),
    fill =
      app.motion === 'attract'
        ? 6
        : app.motion === 'orbit'
          ? 9
          : app.motion === 'pour'
            ? 4
            : FILL[i % FILL.length];
  const picture = [
    ...loops(app, 1.3).flatMap((l) => l.map(([x, y]) => [x, y, WHITE, r()])),
    ...dots(app, 1060).map(([x, y]) => [x, y, fill, 0.22 + 0.78 * r()]),
  ].slice(0, 2530);
  if (portraits.size >= 3) portraits.delete(portraits.keys().next().value);
  portraits.set(app, picture);
  return picture;
};

export const pictures = {
  // the pictures that are always at hand, each in rows of its own
  rows() {
    const r = rng(9);
    let k = 0;
    const put = (list) => {
      const p = { row: k, n: list.length };
      this.sky.points(k, list);
      k += Math.ceil(list.length / 1024);
      return p;
    };
    this.row = {};
    for (const c of [...Object.keys(GLYPH), ...Object.keys(OTHER)])
      if (c !== ' ') this.row[c] = put(glyph(c, r));
    this.bomb = bomb(r);
    this.row.mark = put(this.bomb);
    this.row.heart = put(heart(r));
    this.free = k;
  },
};
