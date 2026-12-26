/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Everything in the room, as distance functions and planed boxes. One unit is ten centimetres; the room is six metres by five.
import { clamp, mix, smooth, smin, smax, ball, bone, noise, rng } from '../kit/shape.js';
import { GLYPH } from '../kit/strokes.js';
import { ROOM, WIN, S, C, Thing } from './thing.js';
import { viol, bow, guitar, metronome, stand, score } from './instruments.js';
import { jug, cup, loaf, letter, book, lamp, chair, cards } from './objects.js';
import { bomb, botch, dog, tile } from './studio.js';

/* ---- the room, put together. name: two rows of letters ---- */
const TYPE = (n) =>
    n
      ? { sx: 0.455, H: [7.7, 7.3], gap: 0.12, fat: 0.074, base: 17.34 }
      : { sx: 0.92, H: [5.9, 5.5], gap: 0.72, fat: 0.125, base: 15.44 },
  wideOf = (l, h, T) => GLYPH[l][0] * h * T.sx + h * T.fat * 2;
export const rowWide = (rows, narrow) => {
  const T = TYPE(narrow);
  return Math.max(
    ...rows.map(
      (row, k) => [...row].reduce((a, l) => a + wideOf(l, T.H[k] ?? T.H[1], T), 0) + T.gap * (row.length - 1),
    ),
  );
};
export function furnish(rows, word, narrow) {
  const L = [],
    add = (...o) => {
      for (const x of o.flat()) L.push(x);
      return o[0];
    },
    r = rng(31);
  // 0: a dresser with the name on its two shelves
  {
    const o = add(new Thing('dresser', 0)),
      g = C.deep,
      w = narrow ? 11.6 : 17.2,
      y1 = narrow ? 17.05 : 15.15,
      y2 = narrow ? 25.9 : 22.2;
    o.axis = 0;
    o.board(0, 8.6, -21.6, w, 0.32, 3.2, C.wood, S.varnish)
      .board(0, 4.4, -21.6, w - 0.5, 4.0, 2.8, g, S.paint)
      .board(0, y1, -22.7, w - 0.5, 0.28, 2.0, C.wood, S.varnish)
      .board(0, (8.9 + y1) / 2, -24.6, w - 0.4, (y1 - 8.9) / 2, 0.15, g, S.paint)
      .board(0, (y1 + y2) / 2, -24.7, w - 0.4, (y2 - y1) / 2, 0.1, g, S.paint)
      .board(0, y2, -23.2, w, 0.3, 1.5, g, S.paint);
    o.axis = 1;
    for (const s of [-1, 1])
      o.board(s * (w - 0.45), (8.9 + y2) / 2, -23.1, 0.26, (y2 - 8.9) / 2, 1.55, g, S.paint);
    o.board(0, 0.35, -21.6, w - 0.8, 0.35, 2.6, C.black, S.paint);
    const n = narrow ? 2 : 4;
    for (let i = 0; i < n; i++) {
      const x = mix(-w + 0.5, w - 0.5, (i + 0.5) / n),
        h = (w - 0.5) / n - 0.22;
      o.board(x, 4.5, -18.75, h, 3.4, 0.12, g, S.paint).board(
        x,
        4.5,
        -18.62,
        h - 0.6,
        2.8,
        0.05,
        [0.17, 0.37, 0.295],
        S.paint,
      );
      o.shape(
        (a, b, c) => ball(a, b, c, x + (i % 2 ? -1 : 1) * (h - 0.35), 4.9, -18.4, 0.2),
        [x - h - 0.3, 4.6, -18.7],
        [x + h + 0.3, 5.2, -18.1],
        0.08,
        () => [...C.brass, S.brass],
      );
    }
    o.turn([0, 0, 0]);
  }
  const T0 = TYPE(narrow),
    { sx, H, gap, base, fat } = T0,
    sides = [C.red, C.ochre, C.blue, C.red, C.ochre, C.red];
  rows.forEach((row, k) => {
    const h = H[k],
      wide = [...row].map((l) => wideOf(l, h, T0)),
      all = wide.reduce((a, b) => a + b, 0) + gap * (row.length - 1);
    let x = -all / 2;
    [...row].forEach((l, i) => {
      add(
        letter(
          l,
          0,
          [x + wide[i] / 2, k ? 8.93 : base, k ? -20.4 : -22.1],
          h,
          C.bone,
          sides[(i + k * 2) % 6],
          sx,
          (r() - 0.5) * 0.1,
          1.05,
          fat,
        ),
      );
      x += wide[i] + gap;
    });
    void all;
  });
  if (!narrow) {
    add(
      jug(0, [-14.0, 8.93, -21.6], C.green, 4.6),
      cup(0, [-11.2, 8.93, -19.9], C.red, -0.6),
      loaf(0, [13.4, 8.93, -20.2], 0.32),
    );
    add(...metronome(0, [11.5, 8.93, -22.9], -0.25));
    add(cards(0, [-11.6, 8.94, -19.2], 0.2));
  }
  add(
    viol('cello', 0, {}).turn(
      narrow ? [-12.8, 0, -17.2] : [-19.8, 0, -17.6],
      0.24,
      -0.13,
      narrow ? 0.05 : 0.09,
      narrow ? 0.95 : 1.12,
    ),
  );
  add(
    viol('bass', 0, {
      H: 10.6,
      lo: 3.25,
      up: 2.4,
      wa: 1.75,
      T: 0.52,
      neck: 8.0,
      col: C.bass,
      base: 1.6,
      cell: 0.15,
    }).turn(narrow ? [13.6, 0, -18.4] : [20.4, 0, -18.0], -0.28, -0.12, -0.07, narrow ? 0.95 : 1.04),
  );
  {
    const b = bow('bow', 0, 8);
    b.turn(narrow ? [-15.5, 6.2, -14.9] : [-23.2, 6.9, -14.7], 0.2, 0, -0.06, 1);
    add(b);
  }
  add(guitar(0).turn(narrow ? [0, 1.0, -16.6] : [6.2, 0.2, -16.2], 0.12, -0.17, 0.1, 0.98));
  add(chair(0, [-7.6, 0, -13.0], 2.6), score(0, [-7.6, 4.62, -13.0], 2.3, 1));
  add(lamp(0, [narrow ? 0 : 2, 25.2, -15.5], C.red, 3));
  // 1: a round table by the window: the studio
  {
    const o = add(new Thing('table', 1));
    o.shape(
      (x, y, z) => smax(Math.hypot(x, z) - 5.6, Math.abs(y - 7.2) - 0.24, 0.12),
      [-5.8, 6.8, -5.8],
      [5.8, 7.6, 5.8],
      0.21,
      () => [...C.wood, S.varnish],
    );
    o.shape(
      (x, y, z) => {
        const R = Math.hypot(x, z);
        let d = R - 0.5 - 0.35 * smooth(0.3, 0, Math.abs(y - 4.4)) - 0.25 * Math.sin(y * 1.4) ** 2;
        d = smax(d, Math.abs(y - 3.9) - 3.1, 0.1);
        return Math.min(d * 0.7, smax(R - 2.9 + y * 1.6, Math.abs(y - 0.5) - 0.5, 0.12) * 0.6);
      },
      [-3.1, -0.05, -3.1],
      [3.1, 7.05, 3.1],
      0.16,
      () => [...C.wood, S.varnish],
    );
    o.sheet(
      (u, v) => {
        const a = u * 6.2832,
          q = v * 6.9,
          d = Math.max(0, q - 5.62),
          w = 0.22 * Math.sin(a * 11) * clamp(d);
        return [
          Math.cos(a) * (Math.min(q, 5.68) + w),
          7.5 - d * 1.35 + 0.012 * (1 - v),
          Math.sin(a) * (Math.min(q, 5.68) + w),
        ];
      },
      110,
      12,
      C.cream,
      S.check,
    );
    o.turn([-20, 0, 4]);
  }
  add(
    bomb(narrow ? [-21.8, 9.45, 1.9] : [-21.4, 9.45, 2.2], 1.85, 1.35),
    botch(narrow ? [-21.9, 7.5, 5.7] : [-19.6, 7.5, 6.9], 2.45, narrow ? 1.5 : 1.75),
    dog(narrow ? [-18.7, 7.5, -0.2] : [-18.7, 7.5, -1.0], 2.2, 1.3),
  );
  const apart = Math.min(1, 5 / Math.max(1, word.length)); // five blocks at full size, or more of them smaller
  [...word].forEach((l, i) =>
    add(
      tile(
        l,
        [-16.9 - Math.abs(i * apart - 2) * 0.12, 7.57 + 0.64 * apart, 5.75 - i * 1.46 * apart],
        [C.cream, C.red, [0.55, 0.7, 0.5], C.ochre, C.cream][i % 5],
        1.28 * apart,
        1.5708 + (r() - 0.5) * 0.16,
      ),
    ),
  );
  add(
    jug(1, [-23.4, 7.5, -0.2], C.blue, 3.6),
    chair(1, [-23.6, 0, 11.4], 2.4),
    cup(1, [-22.6, 7.5, 8.4], C.green, 1),
    lamp(1, [-20, 22.6, 4], C.ochre, 6),
  );
  // the window it stands at, and its curtains
  {
    const o = add(new Thing('window', 1));
    const { z0, z1, y0, y1 } = WIN,
      zc = (z0 + z1) / 2,
      yc = (y0 + y1) / 2,
      a = (z1 - z0) / 2,
      b = (y1 - y0) / 2,
      X = -30;
    for (const z of [z0, z1]) o.board(X, yc, z, 0.5, b + 0.35, 0.35, C.cream, S.paint);
    for (const y of [y0, y1]) o.board(X, y, zc, 0.5, 0.35, a + 0.35, C.cream, S.paint);
    for (const z of [zc - a / 3, zc + a / 3]) o.board(X, yc, z, 0.22, b, 0.16, C.cream, S.paint);
    for (const y of [yc - b * 0.05]) o.board(X, y, zc, 0.24, 0.17, a, C.cream, S.paint);
    o.board(X + 0.9, y0 - 0.45, zc, 1.3, 0.16, a + 1, C.cream, S.paint);
    o.turn([0, 0, 0]);
    for (const s of [-1, 1]) {
      const c = add(new Thing('curtain', 1, 3));
      c.sheet(
        (u, v) => {
          const k = (s > 0 ? z1 : z0) + s * mix(-1.6, 3.2, u);
          return [X + 1.5 + 0.42 * Math.sin(u * 27) * mix(0.5, 1, 1 - v), mix(0.8, 26.6, v), k];
        },
        56,
        10,
        C.red,
        S.cloth,
      );
      c.F.push([
        (x, y, z) =>
          Math.max(Math.abs(x - X - 1.5) - 0.4, Math.abs(z - (s > 0 ? z1 + 0.8 : z0 - 0.8)) - 2.4, 0),
        [X + 1, 0.8, s > 0 ? z1 - 1.6 : z0 - 3.2],
        [X + 2, 26.6, s > 0 ? z1 + 3.2 : z0 + 1.6],
      ]);
      c.pivot = [0, 26.6, 0];
      c.turn([0, 0, 0]);
      const rail = o;
      void rail;
    }
    add(
      new Thing('rail', 1)
        .tube(
          [
            [X + 1.5, 26.8, z0 - 4],
            [X + 1.5, 26.8, z1 + 4],
          ],
          0.16,
          C.brass,
          S.brass,
          8,
        )
        .turn([0, 0, 0]),
    );
  }
  add(
    new Thing('sky', 1)
      .sheet((u, v) => [-58, mix(-30, 70, v), mix(70, -70, u)], 2, 2, C.bone, 15)
      .turn([0, 0, 0]),
  );
  // 2: three music stands and a microphone: talks
  add(
    stand(2, [15.2, 0, -8.6], -1.15, 1),
    stand(2, [16.6, 0, -2.2], -1.45, 2.4),
    stand(2, [15.4, 0, 4.4], -1.85, 4),
    chair(2, [21.5, 0, -7.4], -1.2),
    chair(2, [22.4, 0, 0.4], -1.5),
    chair(2, [21.6, 0, 7.6], -1.9),
  );
  {
    const o = add(new Thing('microphone', 2));
    o.tube(
      [
        [0, 0.2, 0],
        [0, 12.4, 0],
      ],
      0.1,
      C.brass,
      S.brass,
      8,
    );
    o.shape(
      (x, y, z) => smax(Math.hypot(x, z) - 1.5 + y * 0.9, Math.abs(y - 0.2) - 0.22, 0.08),
      [-1.6, -0.05, -1.6],
      [1.6, 0.5, 1.6],
      0.1,
      () => [...C.black, S.ebony],
    );
    o.shape(
      (x, y, z) => smax(smax(Math.abs(x) - 0.72, Math.abs(z) - 0.42, 0.28), Math.abs(y - 13.5) - 1.15, 0.4),
      [-0.85, 12.2, -0.55],
      [0.85, 14.8, 0.55],
      0.075,
      (x, y, z) =>
        Math.abs(x) < 0.5 && Math.abs(z) > 0.3 && Math.sin(y * 17) > 0.1
          ? [0.04, 0.04, 0.04, 0]
          : Math.abs(y - 13.4) < 0.12
            ? [...C.red, 0]
            : [0.78, 0.74, 0.66, S.brass],
    );
    o.turn([9.4, 0, -4.6], -1.2);
  }
  add(viol('cello', 2, {}).turn([25.4, 0, -3.4], -1.5, -0.16, 0.04, 1.1));
  add(lamp(2, [17, 21.4, -2], C.green, 7));
  {
    const o = add(new Thing('picture', 2));
    o.board(29.6, 17.6, -2, 0.22, 4.4, 5.6, C.black, S.varnish)
      .board(29.42, 17.6, -2, 0.12, 3.9, 5.1, C.bone, S.paper)
      .board(29.28, 17.0, -3.2, 0.06, 2.1, 1.5, C.red, S.paint)
      .board(29.26, 18.2, -0.6, 0.06, 1.2, 2.2, C.black, S.paint)
      .board(29.24, 16.4, 0.9, 0.06, 1.6, 0.5, C.ochre, S.paint);
    o.turn([0, 0, 0]);
  }
  // 3: a desk against the near wall: the day job
  {
    const o = add(new Thing('desk', 3));
    o.axis = 0;
    o.board(10, 7.2, 21.6, 8.4, 0.28, 3.2, C.wood, S.varnish);
    o.axis = 1;
    for (const x of [2.2, 17.8])
      for (const z of [18.9, 24.2]) o.board(x, 3.5, z, 0.22, 3.5, 0.22, C.wood, S.varnish);
    o.board(15.2, 5.2, 21.6, 2.4, 1.7, 2.7, C.deep, S.paint).board(
      15.2,
      5.2,
      18.86,
      2.2,
      1.5,
      0.06,
      [0.17, 0.37, 0.295],
      S.paint,
    );
    o.turn([0, 0, 0]);
    const p = add(new Thing('laptop', 3));
    p.board(0, 0.12, 0, 2.5, 0.11, 1.7, [0.55, 0.55, 0.55], S.brass);
    for (let j = 0; j < 4; j++)
      for (let i = 0; i < 11; i++)
        p.board(-2.0 + i * 0.4, 0.25, 0.75 - j * 0.38 + -0.6 + 0.6, 0.16, 0.03, 0.14, C.black, 0, 0.02);
    p.board(0, 1.85, 1.95, 2.5, 1.62, 0.07, [0.5, 0.5, 0.5], S.brass).board(
      0,
      1.88,
      1.87,
      2.32,
      1.44,
      0.02,
      [0.93, 0.96, 0.9],
      S.print,
    );
    p.turn([8.2, 7.5, 21.2], -0.12);
    const a = add(new Thing('desk lamp', 3));
    a.shape(
      (x, y, z) => smax(Math.hypot(x, z) - 1.15, Math.abs(y - 0.14) - 0.14, 0.06),
      [-1.3, -0.05, -1.3],
      [1.3, 0.4, 1.3],
      0.09,
      () => [...C.black, S.ebony],
    );
    a.tube(
      [
        [0, 0.2, 0],
        [-0.9, 3.4, 0.2],
        [1.2, 6.0, 0],
      ],
      0.09,
      C.brass,
      S.brass,
      7,
    );
    a.shape(
      (x, y, z) => {
        const u = x - 1.7,
          v = y - 5.6,
          k = u * 0.82 - v * 0.57,
          q = Math.hypot(u * 0.57 + v * 0.82, z),
          w = mix(0.35, 1.25, smooth(-0.5, 1.0, k));
        return Math.min(
          Math.max(Math.abs(q - w) - 0.1, Math.abs(k - 0.25) - 0.85) * 0.7,
          ball(k, q, 0, 0.45, 0, 0, 0.36),
        );
      },
      [0.2, 3.9, -1.5],
      [3.6, 7.3, 1.5],
      0.1,
      (x, y, z) => {
        const u = x - 1.7,
          v = y - 5.6,
          k = u * 0.82 - v * 0.57,
          q = Math.hypot(u * 0.57 + v * 0.82, z);
        return Math.hypot(k - 0.45, q) < 0.42
          ? [1, 0.8, 0.48, S.light]
          : q < mix(0.35, 1.25, smooth(-0.5, 1, k))
            ? [1, 0.84, 0.58, S.glaze]
            : [...C.red, S.glaze];
      },
    );
    a.turn([3.4, 7.48, 23.2], 0.5);
    add(
      cup(3, [13.0, 7.48, 20.2], C.ochre, 0.8),
      book(3, [15.6, 7.48, 22.4], 0.3, [1.9, 0.32, 1.4], C.red),
      book(3, [15.5, 8.12, 22.3], -0.15, [1.7, 0.28, 1.3], C.green),
      score(3, [11.9, 7.5, 22.2], 0.5, 3, 1.3, 1.7),
      chair(3, [8.6, 0, 15.8], 0.2),
    );
    {
      const g = add(new Thing('glass', 3));
      g.shape(
        (x, y, z) =>
          Math.min(
            Math.max(Math.abs(Math.hypot(x, y - 1.1) - 1.05) - 0.1, Math.abs(z) - 0.13),
            bone(x, y, z, 0.75, 0.35, 0, 2.3, -1.2, 0, 0.13, 0.17),
          ),
        [-1.3, -1.5, -0.3],
        [2.6, 2.4, 0.3],
        0.075,
        (x, y) => (Math.hypot(x, y - 1.1) < 1.3 ? [...C.brass, S.brass] : [...C.black, S.ebony]),
      );
      g.turn([14.7, 8.88, 20.9], 0.4, -1.35);
    }
  }
  // 4: an upright piano with books and papers: writing
  {
    const o = add(new Thing('piano', 4));
    const X = 26.6,
      z = 14.6;
    o.board(X + 1.4, 6.2, z, 1.9, 6.2, 7.4, [0.44, 0.2, 0.09], S.varnish, 0.12)
      .board(X - 1.4, 6.35, z, 1.9, 0.35, 7.4, [0.44, 0.2, 0.09], S.varnish, 0.1)
      .board(X + 1.2, 12.6, z, 2.3, 0.22, 7.7, [0.44, 0.2, 0.09], S.varnish, 0.08);
    for (const s of [-1, 1])
      o.board(X - 1.4, 7.1, z + s * 7.05, 1.9, 0.6, 0.35, [0.44, 0.2, 0.09], S.varnish, 0.1).board(
        X - 2.7,
        3.0,
        z + s * 6.8,
        0.35,
        3.0,
        0.35,
        [0.44, 0.2, 0.09],
        S.varnish,
        0.1,
      );
    for (let i = 0; i < 36; i++)
      o.board(X - 1.65, 6.92, z - 6.55 + i * 0.374, 1.35, 0.22, 0.178, C.cream, S.glaze, 0.03);
    for (let i = 0; i < 35; i++)
      if (![2, 6].includes(i % 7))
        o.board(X - 1.15, 7.22, z - 6.36 + i * 0.374, 0.85, 0.2, 0.1, C.black, S.ebony, 0.03);
    o.board(X - 0.7, 9.4, z, 0.1, 1.5, 3.6, [0.44, 0.2, 0.09], S.varnish, 0.05).board(
      X - 0.95,
      7.95,
      z,
      0.35,
      0.06,
      3.6,
      [0.44, 0.2, 0.09],
      S.varnish,
      0.03,
    );
    o.turn([0, 0, 0]);
    const pg = add(new Thing('music', 4));
    for (const s of [-1, 1])
      pg.sheet(
        (u, v) => [
          X - 1.12 + 0.1 * v - 0.14 * Math.sin(u * 3.1),
          mix(8.05, 11.4, v),
          z + s * mix(0.02, 2.5, s > 0 ? 1 - u : u),
        ],
        8,
        5,
        C.cream,
        S.music,
      );
    pg.turn([0, 0, 0]);
    const cs = [C.red, C.ochre, C.green, C.bone, C.blue];
    let y = 12.82;
    for (let i = 0; i < 5; i++) {
      const h = 0.3 + 0.1 * (i % 3) * 0.5;
      add(
        book(
          4,
          [27.4, y, 10.4 + (r() - 0.5) * 0.3],
          1.5 + (r() - 0.5) * 0.5,
          [1.75 - i * 0.1, h, 1.25 - i * 0.06],
          cs[i],
        ),
      );
      y += h * 2;
    }
    add(
      cup(4, [27.0, 12.82, 13.4], C.red, 2),
      jug(4, [27.8, 12.82, 18.6], C.ochre, 3.3),
      score(4, [27.2, 12.84, 15.8], 1.2, 5, 1.3, 1.8),
    );
    add(...metronome(4, [27.6, 12.92, 21.0], -1.5));
    {
      const s = add(new Thing('stool', 4));
      s.shape(
        (x, y, z) => smax(Math.hypot(x, z) - 1.9, Math.abs(y - 4.9) - 0.42, 0.25),
        [-2.1, 4.3, -2.1],
        [2.1, 5.5, 2.1],
        0.14,
        (x, y) => (y > 4.7 ? [...C.green, S.cloth] : [...C.black, S.ebony]),
      );
      s.tube(
        [
          [0, 4.6, 0],
          [0, 1.2, 0],
        ],
        0.22,
        C.black,
        S.ebony,
        8,
      );
      for (let i = 0; i < 4; i++) {
        const a = i * 1.571 + 0.4;
        s.tube(
          [
            [0, 1.6, 0],
            [Math.cos(a) * 1.6, 0.12, Math.sin(a) * 1.6],
          ],
          0.15,
          C.black,
          S.ebony,
          6,
        );
      }
      s.turn([20.6, 0, 14.4]);
    }
    add(lamp(4, [23, 20.6, 15], C.red, 7));
  }
  // 5: the door, coats, and the light on the stairs: elsewhere
  {
    const X = -12,
      Z = 25,
      o = add(new Thing('door frame', 5));
    o.board(X - 4.6, 10.4, Z, 0.5, 10.4, 0.5, C.cream, S.paint)
      .board(X + 4.6, 10.4, Z, 0.5, 10.4, 0.5, C.cream, S.paint)
      .board(X, 21.2, Z, 5.1, 0.5, 0.5, C.cream, S.paint);
    o.turn([0, 0, 0]);
    const d = add(new Thing('door', 5, 7));
    d.board(4.1, 10.3, 0, 4.1, 10.3, 0.22, C.red, S.paint);
    for (const y of [4.6, 11.6, 17.4])
      for (const x of [2.2, 6.0]) {
        const h = y > 15 ? 1.9 : y > 9 ? 3.4 : 2.7;
        d.board(x, y, 0.2, 1.45, h, 0.06, [0.68, 0.11, 0.07], S.paint).board(
          x,
          y,
          -0.2,
          1.45,
          h,
          0.06,
          [0.68, 0.11, 0.07],
          S.paint,
        );
      }
    d.shape(
      (x, y, z) =>
        Math.min(
          ball(x, y, z, 7.5, 9.4, 0.55, 0.3),
          ball(x, y, z, 7.5, 9.4, -0.55, 0.3),
          bone(x, y, z, 7.5, 9.4, -0.5, 7.5, 9.4, 0.5, 0.1, 0.1),
        ),
      [7.1, 9.0, -0.9],
      [7.9, 9.8, 0.9],
      0.08,
      () => [...C.brass, S.brass],
    );
    d.turn([X - 4.1, 0.1, Z - 0.2], 0.95);
    const c = add(new Thing('coats', 5));
    c.axis = 0;
    c.board(1.6, 15.2, 24.6, 5.0, 0.4, 0.22, C.wood, S.varnish);
    c.axis = 1;
    [
      [-1.8, C.ochre, 8.6],
      [1.4, C.green, 10.0],
      [4.6, C.black, 7.4],
    ].forEach(([x, col, len], i) => {
      c.tube(
        [
          [x, 15.2, 24.4],
          [x, 15.0, 23.6],
          [x, 15.5, 23.3],
        ],
        0.09,
        C.brass,
        S.brass,
        6,
      );
      c.shape(
        (a, b, q) => {
          const v = (15.1 - b) / len,
            w = mix(0.5, 1.45, smooth(0, 0.22, v)) * mix(1, 1.25, v),
            k = Math.sin((a - x) * 4.2 + i * 2 + v * 1.5) * 0.13 * smooth(0.1, 0.8, v),
            arm = bone(Math.abs(a - x), b, q, 1.15, 13.6, 23.7, 1.62, 15.1 - len * 0.72, 23.5, 0.42, 0.34);
          return (
            smin(
              smax(
                smax(Math.abs(a - x) - w, Math.abs(q - 23.75) - 0.52 - k, 0.35),
                Math.abs(b - 15.1 + len / 2) - len / 2,
                0.2,
              ),
              arm,
              0.2,
            ) * 0.85
          );
        },
        [x - 2.2, 14.9 - len, 22.8],
        [x + 2.2, 15.4, 24.6],
        0.15,
        (a, b) => (Math.abs(a - x) < 0.05 ? [...col.map((v) => v * 0.4), S.cloth] : [...col, S.cloth]),
      );
    });
    c.shape(
      (a, b, q) =>
        Math.min(
          smax(Math.hypot(a - 4.6, q - 23.3) - 1.6, Math.abs(b - 15.9) - 0.07, 0.05),
          smax(Math.hypot(a - 4.6, q - 23.3) - 0.95 + 0.12 * (b - 16), Math.abs(b - 16.6) - 0.75, 0.2),
        ),
      [2.8, 15.7, 21.6],
      [6.4, 17.5, 25],
      0.11,
      (a, b) => (b > 16 && b < 16.35 ? [...C.red, S.cloth] : [...C.black, S.cloth]),
    );
    c.turn([0, 0, 0]);
    const s = add(new Thing('stairs', 5));
    for (let i = 0; i < 9; i++)
      s.board(X - 1, 0.5 + i * 1.7, 30 + i * 2.2, 7, 0.85, 1.3, i % 1 ? C.wood : C.pale, S.wood);
    s.board(X, 12, 52, 12, 14, 0.3, C.bone, S.wall)
      .board(X - 8, 12, 39, 0.3, 14, 14, C.ochre, S.wall)
      .board(X + 8, 12, 39, 0.3, 14, 14, C.ochre, S.wall);
    s.turn([0, 0, 0]);
    {
      const u = add(new Thing('umbrella', 5));
      u.shape(
        (x, y, z) => {
          const r = Math.hypot(x, z),
            a = Math.atan2(z, x);
          return (
            Math.max(
              r -
                mix(0.12, 0.52, smooth(0, 5.4, y)) * (1 - 0.16 * Math.cos(a * 8)) * smooth(7.0, 5.2, y) -
                0.06,
              -y,
              y - 7,
            ) * 0.7
          );
        },
        [-0.7, -0.05, -0.7],
        [0.7, 7.1, 0.7],
        0.09,
        () => [...C.red, S.cloth],
      );
      u.tube(
        [
          [0, 6.6, 0],
          [0, 8.8, 0],
          [0.2, 9.3, 0],
          [0.6, 9.4, 0],
          [0.85, 9.0, 0],
        ],
        0.13,
        C.wood,
        S.varnish,
        7,
      );
      u.turn([-3.6, 0.1, 23.6], 0.3, -0.1, 0.06);
    }
    add(
      chair(5, [2.4, 0, 20.4], 2.9),
      score(5, [2.4, 4.62, 20.4], 0.4, 7),
      lamp(5, [-4, 21.5, 18], C.green, 6),
    );
    {
      const p = new Thing('case', 5);
      p.board(0, 2.0, 0, 3.4, 2.0, 1.1, C.black, S.cloth, 0.2)
        .board(0, 2.0, 0, 3.45, 0.08, 1.14, C.brass, S.brass)
        .board(-1.4, 3.2, 1.14, 0.25, 0.3, 0.06, C.brass, S.brass)
        .board(1.4, 3.2, 1.14, 0.25, 0.3, 0.06, C.brass, S.brass);
      p.tube(
        [
          [-0.8, 4.0, 0],
          [-0.7, 4.45, 0],
          [0.7, 4.45, 0],
          [0.8, 4.0, 0],
        ],
        0.11,
        C.wood,
        S.varnish,
        6,
      );
      p.turn([7.2, 0, 22.6], 0.25);
      add(p);
    }
  }
  // the rug they all stand round, and the room itself
  {
    const o = add(new Thing('rug', -1));
    o.sheet(
      (u, v) => [mix(-13, 13, u), 0.06 + 0.03 * noise(u * 9, 1, v * 7), mix(9, -9, v)],
      24,
      16,
      C.red,
      S.cloth,
    );
    o.turn([-1, 0, 1], 0.06);
  }
  return L;
}
// the shell: walls that can only be seen from the inside, with a hole for the window and one for the door
export function shell() {
  const o = new Thing('shell', -1),
    { x: X, y: Y, z: Z } = ROOM,
    wall = (P, n, col, s, holes = []) => {
      const N = 40,
        b = o.pos.length / 3;
      for (let j = 0; j <= N; j++) for (let i = 0; i <= N; i++) o.put(P(i / N, j / N), n, col, s);
      for (let j = 0; j < N; j++)
        for (let i = 0; i < N; i++) {
          const p = P((i + 0.5) / N, (j + 0.5) / N);
          void holes;
          const q = b + j * (N + 1) + i;
          o.idx.push(q, q + 1, q + N + 2, q, q + N + 2, q + N + 1);
          void p;
        }
    },
    quad = (a, b, c, d, n, col, s) => {
      const N = 14,
        k = o.pos.length / 3;
      for (let j = 0; j <= N; j++)
        for (let i = 0; i <= N; i++) {
          const u = i / N,
            v = j / N;
          o.put(
            [0, 1, 2].map((q) => mix(mix(a[q], b[q], u), mix(d[q], c[q], u), v)),
            n,
            col,
            s,
          );
          if (i && j) {
            const w = k + j * (N + 1) + i;
            o.idx.push(w - N - 2, w - N - 1, w, w - N - 2, w, w - 1);
          }
        }
    };
  void wall;
  quad([-X, 0, Z], [X, 0, Z], [X, 0, -Z], [-X, 0, -Z], [0, 1, 0], C.wood, S.floor);
  quad([-X, Y, -Z], [X, Y, -Z], [X, Y, Z], [-X, Y, Z], [0, -1, 0], C.bone, S.paint);
  quad([-X, 0, -Z], [X, 0, -Z], [X, Y, -Z], [-X, Y, -Z], [0, 0, 1], C.ochre, S.wall);
  quad([X, 0, -Z], [X, 0, Z], [X, Y, Z], [X, Y, -Z], [-1, 0, 0], C.ochre, S.wall);
  const { z0, z1, y0, y1 } = WIN;
  for (const [a, b, c, d] of [
    [-Z, z0, 0, Y],
    [z1, Z, 0, Y],
    [z0, z1, 0, y0],
    [z0, z1, y1, Y],
  ])
    quad([-X, c, b], [-X, c, a], [-X, d, a], [-X, d, b], [1, 0, 0], C.ochre, S.wall);
  for (const [a, b, c, d] of [
    [-7.4, X, 0, Y],
    [-X, -16.6, 0, Y],
    [-16.6, -7.4, 21, Y],
  ])
    quad([b, c, Z], [a, c, Z], [a, d, Z], [b, d, Z], [0, 0, -1], C.ochre, S.wall);
  return o.turn([0, 0, 0]);
}
// how open each point is to the room: near things darken it
export function shade(some, all = some) {
  const room = (x, y, z, near) => {
    let d = Math.min(
      ROOM.x - Math.abs(x),
      y,
      ROOM.y - y,
      ROOM.z - Math.abs(z) + (z > 24 && x < -7 && x > -17 ? 30 : 0),
    );
    for (const o of near) {
      const e = Math.hypot(x - o.mid[0], y - o.mid[1], z - o.mid[2]) - o.rad;
      if (e < d) d = Math.min(d, e > 0.5 ? e : o.dist(x, y, z));
    }
    return d;
  };
  for (const o of some) {
    if (o.name === 'stairs') continue;
    const near = all.filter(
        (q) =>
          q.F.length &&
          q.name !== 'shell' &&
          Math.hypot(q.mid[0] - o.mid[0], q.mid[1] - o.mid[1], q.mid[2] - o.mid[2]) < q.rad + o.rad + 3.5,
      ),
      R = o.R;
    for (let i = 0; i < o.pos.length; i += 3) {
      const j = (i / 3) * 4,
        w = o.world([o.pos[i], o.pos[i + 1], o.pos[i + 2]]),
        nx = o.nor[j] / 127,
        ny = o.nor[j + 1] / 127,
        nz = o.nor[j + 2] / 127,
        n = [
          R[0] * nx + R[3] * ny + R[6] * nz,
          R[1] * nx + R[4] * ny + R[7] * nz,
          R[2] * nx + R[5] * ny + R[8] * nz,
        ];
      let a = 1;
      for (const [h, k] of [
        [0.35, 0.28],
        [1.1, 0.34],
        [3.2, 0.38],
      ])
        a -= k * (1 - clamp(room(w[0] + n[0] * h, w[1] + n[1] * h, w[2] + n[2] * h, near) / h));
      o.col[j + 3] = 255 * clamp(a, 0.06, 1);
    }
  }
}
export function measure(o) {
  const lo = [1e9, 1e9, 1e9],
    hi = [-1e9, -1e9, -1e9],
    take = (p) => {
      const w = o.world(p);
      for (let k = 0; k < 3; k++) {
        lo[k] = Math.min(lo[k], w[k]);
        hi[k] = Math.max(hi[k], w[k]);
      }
    };
  for (let i = 0; i < o.pos.length; i += 3) take([o.pos[i], o.pos[i + 1], o.pos[i + 2]]);
  for (const [, a, b] of o.todo)
    for (let i = 0; i < 8; i++) take([i & 1 ? a[0] : b[0], i & 2 ? a[1] : b[1], i & 4 ? a[2] : b[2]]);
  o.mid = lo.map((v, k) => (v + hi[k]) / 2);
  o.rad = Math.hypot(...hi.map((v, k) => v - lo[k])) / 2;
  return o;
}
