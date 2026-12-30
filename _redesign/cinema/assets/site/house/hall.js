/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The picture palace, all of it from code: an arch of gilded plaster, a velvet curtain in folds, the stage, boxes at the sides,
// a vault with ribs, rows of seats, and at the back a balcony with the window of the projection room.
//
// The cloth hangs at z = 0. The hall lies on the side of +z, and what the cloth hides on the side of -z. Metres.
import {
  GOLD,
  LEAF,
  DULL,
  VELVET,
  SEAT,
  PAPER,
  PLASTER,
  CARPET,
  OAK,
  DARKWOOD,
  BLACK,
  BRASS,
} from './stuff.js';
import { RAYS, SIGNS } from './layers.js';
import { TAU, clamp, luck, mix } from './sums.js';

// a hall for an upright window is narrow and tall, or its walls would never be seen
export function plan(upright, many) {
  const r = upright
    ? { wide: 6.6, a: 4.45, low: 1.75, top: 11.1, deep: 30, eye: 19, seats: 9, gap: 0.76 }
    : { wide: 12.5, a: 7.7, low: 1.75, top: 11.6, deep: 32, eye: 20, seats: 21, gap: 0.9 };
  r.stage = 1.15; // how high the boards are
  r.floor = (z) => 0.085 * clamp(z - 3.5, 0, 30);
  r.lens = [0, 11.2, r.deep + 1.4];
  r.rows = upright ? 1.02 : 1.14;
  r.first = 5.1; // the first row
  // the arch: from the floor up, over and down, k from 0 to 1. `out` metres further out
  r.arch = (k, out = 0) => {
    const A = r.a + 0.55 + out,
      spring = r.top - 1.6,
      rise = 2.35 + out,
      up = spring - r.stage,
      half = 4.2, // about as long as the curve
      len = up * 2 + half * 2;
    const d = k * len;
    if (d < up) return [-A, r.stage + d, -1, 0];
    if (d > len - up) return [A, r.stage + len - d, 1, 0];
    const w = Math.PI * (1 - (d - up) / (half * 2)),
      e = 0.72,
      c = Math.cos(w),
      s = Math.sin(w);
    const x = Math.sign(c) * Math.abs(c) ** e * A,
      y = spring + s ** e * rise,
      n = Math.hypot(c / A, s / rise) || 1;
    return [x, y, c / A / n, s / rise / n];
  };
  // where everybody sits: x, y (the seat), z, the row, and which way he looks
  const list = [];
  const last = r.deep - 3.2;
  for (let z = r.first, row = 0; z < last; z += r.rows, row++)
    for (let i = 0; i < r.seats; i++) {
      const x = (i - (r.seats - 1) / 2 + (row % 2 ? 0.25 : -0.25)) * r.gap;
      list.push({
        x: x + 0.05 * (luck(i + row * 31) - 0.5),
        y: r.floor(z) + 0.46,
        z: z + 0.1 * luck(i * 3 + row),
        row,
        turn: -x * 0.012,
      });
    }
  r.stalls = list.length;
  // the boxes, two above each other on either side, and the balcony
  r.boxes = [];
  for (const side of [-1, 1])
    for (const [z, y] of upright
      ? [
          [3.1, 4.4],
          [3.1, 8.1],
          [8.2, 4.9],
          [8.2, 8.6],
          [13.4, 5.4],
          [13.4, 9.1],
        ]
      : [
          [3.6, 4.2],
          [3.6, 7.9],
          [9.2, 4.6],
          [9.2, 8.3],
          [14.8, 5.0],
          [14.8, 8.7],
        ])
      // prettier-ignore
      r.boxes.push({ x: side * r.wide, y, z, side, r: upright ? 1.55 : 2.0 });
  for (const q of r.boxes)
    for (let i = 0; i < 3; i++)
      list.push({
        x: q.x - q.side * (q.r * 0.5 - 0.12 * (i % 2)),
        y: q.y + 0.42,
        z: q.z + (i - 1) * 0.74,
        row: -1,
        box: true,
        turn: q.side * mix(0.9, 0.5, clamp(q.z / 15)),
      });
  r.balcony = { z: r.deep - 6.6, y: 6.2, bow: 1.6 };
  for (let row = 0; row < 3; row++)
    for (let i = 0; i < r.seats; i++) {
      const x = (i - (r.seats - 1) / 2 + (row % 2) * 0.5) * r.gap * 1.02;
      list.push({
        x,
        y: r.balcony.y + 0.35 + row * 0.55,
        z: r.balcony.z + 0.95 + row * 0.95 - r.balcony.bow * (1 - (x / r.wide) ** 2),
        row: 50 + row,
        box: true,
        turn: -x * 0.03,
      });
    }
  // nobody sits right before you, and nobody near you wears a tall hat
  for (const q of list) q.front = !q.box && q.z > r.eye - 5.5 && Math.abs(q.x) < 3;
  r.list = many
    ? list.filter((q) => q.box || q.z < r.eye - 1.6 || q.z > r.eye + 1.2 || Math.abs(q.x) > 1.7)
    : list;
  return r;
}

// along the arch: `line` is what it looks like cut through, [out, towards you]
function moulding(b, r, line, o, n, { us = 1, from = 0, to = 1 } = {}) {
  b.skin(
    n,
    line.length - 1,
    (s, t) => {
      const k = t * (line.length - 1),
        i = Math.min(line.length - 2, Math.floor(k)),
        f = k - i,
        out = mix(line[i][0], line[i + 1][0], f),
        z = mix(line[i][1], line[i + 1][1], f);
      const [x, y] = r.arch(from + (to - from) * s, out);
      return [x, y, z];
    },
    o,
    { us, vs: 1, flip: true },
  );
}

function arch(b, r, fine) {
  const n = fine ? 90 : 44;
  moulding(b, r, [[0.0, -0.5], [0.0, 0.05]], DULL, n); // prettier-ignore
  moulding(b, r, [[0.0, 0.05], [0.03, 0.14], [0.1, 0.19], [0.18, 0.17], [0.22, 0.1]], GOLD, n); // prettier-ignore
  moulding(b, r, [[0.22, 0.1], [0.3, 0.1]], { ...GOLD, c: [0.5, 0.25, 0.12] }, n); // prettier-ignore
  moulding(b, r, [[0.3, 0.1], [0.36, 0.17], [0.4, 0.17]], GOLD, n); // prettier-ignore
  moulding(b, r, [[0.4, 0.15], [1.18, 0.3]], LEAF, n, { us: 13 }); // prettier-ignore
  moulding(b, r, [[1.18, 0.3], [1.22, 0.42], [1.32, 0.5], [1.44, 0.48], [1.5, 0.38], [1.52, 0.2]], GOLD, n); // prettier-ignore
  moulding(b, r, [[1.52, 0.2], [1.62, 0.22], [1.7, 0.16], [1.72, 0.0]], DULL, n); // prettier-ignore
  const pearls = fine ? 110 : 62;
  for (let i = 0; i <= pearls; i++) {
    const [x, y] = r.arch(i / pearls, 0.26);
    b.ball(x, y, 0.13, 0.062, BRASS, { seg: fine ? 8 : 6, rows: fine ? 6 : 4 });
  }
  // the wall round it, up to the vault
  b.skin(
    n,
    3,
    (s, t) => {
      const [x, y] = r.arch(s, 1.7),
        w = mix(Math.PI, 0, s);
      const X = Math.sign(Math.cos(w)) * Math.min(r.wide, Math.abs(Math.cos(w)) * r.wide * 1.35),
        Y = s < 0.12 || s > 0.88 ? y : r.top + 3.8;
      return [mix(x, X, t), mix(y, Math.max(y, Y), t), 0.02];
    },
    { ...PAPER, c: [0.34, 0.12, 0.2] },
    { us: 6, vs: 1.2, flip: true, open: (_, t) => 1 - 0.45 * t },
  );
  // over the middle: a fan of leaves, a shield with letters
  const top = r.arch(0.5, 0.5)[1];
  for (let i = 0; i < 13; i++) {
    const a = ((i - 6) / 6) * 1.35,
      l = 1.35 - 0.05 * Math.abs(i - 6);
    b.at(
      [
        Math.cos(a),
        Math.sin(a),
        0,
        Math.sin(a) * 0.3,
        -Math.sin(a),
        Math.cos(a),
        0,
        top + 0.1 + Math.cos(a) * 0.3,
        0,
        0,
        1,
        0.42,
      ],
      () =>
      b.skin(4, 6, (s, t) => [(s - 0.5) * 0.34 * Math.sin(Math.PI * (0.12 + 0.86 * t)) ** 0.7, t * l, 0.3 * t * t + 0.1 * Math.cos((s - 0.5) * 3)], GOLD), // prettier-ignore
    );
  }
  b.at([0, top + 0.28, 0.62], () => {
    b.ball(0, 0, 0, 0.6, { ...BRASS, gloss: 0.7 }, { ry: 0.68, rz: 0.2, seg: 20, rows: 12 });
    b.skin(10, 10, (s, t) => { const x = (s - 0.5) * 0.94, y = (t - 0.5) * 1.06; return [x, y, 0.215 - 0.24 * (x * x + y * y)]; }, { c: [1, 1, 1], tile: SIGNS, cut: 0.5, gloss: 0.7, metal: 0.5 }, { us: 0.5, vs: 0.5, open: () => 1 }); // prettier-ignore
  });
  for (const s of [-1, 1]) {
    // a festoon of leaves on either side of the shield
    for (let i = 0; i < 9; i++) {
      const k = i / 8,
        [x, y] = r.arch(0.5 + s * (0.045 + k * 0.1), 0.72);
      b.ball(x, y + 0.02, 0.4, 0.2 - 0.1 * k, GOLD, { ry: 0.13, rz: 0.12, seg: 8, rows: 6 });
    }
  }
}

// one half of the curtain. `shut`: 1 when it meets the other one in the middle, 0 when it is all gathered at its side.
// `sway`: how far the air moves it
export function curtain(b, r, fine, side, shut, sway = 0, time = 0) {
  const A = r.a + 0.7,
    high = r.top + 1.2 - r.stage,
    folds = 9,
    wide = mix(0.95, A, shut);
  const at = (s, t) => {
    const a = s * folds * TAU,
      deep = mix(0.2, 0.13, shut) + 0.05 * Math.sin(s * 31),
      loose = 1 + 0.35 * (1 - t),
      hem = (1 - t) * (1 - t);
    const x =
      s * wide * (1 - 0.1 * (1 - shut) * Math.sin(t * Math.PI)) + 0.05 * shut * Math.sin(a * 2 + t * 2);
    return [
      side * (A + 0.05 - x + sway * hem * 0.5 * Math.sin(time * 2.1 + s * 2)),
      r.stage + 0.04 + t * high,
      0.46 +
        Math.sin(a + 0.5 * Math.sin(t * 3 + s * 9)) * deep * loose +
        sway * hem * (1.1 + 0.5 * Math.sin(time * 5 + s * 5)),
    ];
  };
  const flip = side > 0;
  b.skin(folds * (fine ? 12 : 7), fine ? 10 : 5, at, VELVET, {
    flip,
    open: (s) => 0.3 + 0.7 * (0.5 + 0.5 * Math.sin(s * folds * TAU)) ** 1.3,
  });
  b.skin(folds * (fine ? 12 : 7), 1, (s, t) => { const p = at(s, t * 0.045 + 0.004); return [p[0], p[1], p[2] + 0.02]; }, { ...GOLD, c: [1, 0.56, 0.3] }, { flip }); // prettier-ignore
}
// what hangs over it: bows of velvet with a fringe
function swags(b, r, fine) {
  const N = 5,
    A = r.a + 0.62;
  // the rod that the curtain runs on
  const rod = r.top + 1.24;
  b.tube([[-r.a - 0.95, rod, 0.46], [0, rod, 0.46], [r.a + 0.95, rod, 0.46]], 0.075, GOLD, { seg: 8 }); // prettier-ignore
  for (const s of [-1, 1]) b.ball(s * (r.a + 1.02), rod, 0.46, 0.16, GOLD, { seg: 10, rows: 8 });
  for (let i = 0; i < N; i++) {
    const x0 = -A + (i / N) * A * 2,
      w = (A * 2) / N;
    const at = (s, t) => {
      const [, y] = [0, topAt(r, x0 + s * w)],
        sag = Math.sin(Math.PI * s) ** 0.8,
        drop = (0.35 + 1.15 * sag) * t;
      return [
        x0 + s * w + 0.0,
        y - drop + 0.2,
        0.05 +
          0.24 * sag * Math.sin(Math.PI * Math.min(1, t * 1.02)) ** 0.6 +
          0.05 * Math.sin(t * 24 + s * 2) * (0.4 + sag),
      ];
    };
    b.skin(fine ? 18 : 10, fine ? 22 : 12, at, VELVET, { flip: false, open: (_, t) => 0.6 + 0.4 * t });
    b.skin(fine ? 18 : 10, 1, (s, t) => { const p = at(s, 1); return [p[0], p[1] - t * 0.17, p[2] + 0.015]; }, { ...GOLD, bump: 0 }); // prettier-ignore
    if (i) {
      const y = topAt(r, x0);
      b.lathe([[0.0, -0.95], [0.1, -0.9], [0.12, -0.5], [0.05, -0.42], [0.09, -0.34], [0.05, -0.26], [0.02, -0.2], [0.02, 0.2]].map(([q, h]) => [q, h + y]), 8, GOLD); // prettier-ignore
    }
  }
}
// how high the arch is over x
function topAt(r, x) {
  let a = 0.25,
    b = 0.5;
  for (let i = 0; i < 18; i++) {
    const m = (a + b) / 2;
    if (r.arch(m)[0] < -Math.abs(x)) a = m;
    else b = m;
  }
  return r.arch(b)[1];
}

function stage(b, r, fine) {
  const w = r.wide,
    h = r.stage;
  b.skin(8, 2, (s, t) => [(s - 0.5) * 2 * w, h, 2.3 - t * 2.3], { ...OAK, c: [0.66, 0.4, 0.22] }, { us: 3, vs: 1, open: () => 0.8 }); // prettier-ignore
  // its front bows towards the seats
  const bow = (x) => 2.3 + 0.5 * (1 - (x / w) ** 2);
  b.skin(fine ? 40 : 20, 1, (s, t) => { const x = (s - 0.5) * 2 * w; return [x, h * t, bow(x) - 0.06]; }, { ...LEAF, c: [0.9, 0.62, 0.3] }, { us: w * 0.7, vs: 0.94 }); // prettier-ignore
  for (const [y, r0] of [[h, 0.09], [0.1, 0.08]]) // prettier-ignore
    b.tube(Array.from({ length: 21 }, (_, i) => { const x = (i / 10 - 1) * w; return [x, y, bow(x)]; }), r0, GOLD, { seg: 6 }); // prettier-ignore
  b.skin(20, 1, (s, t) => { const x = (s - 0.5) * 2 * w; return [x, h + 0.02, mix(bow(x), 2.2, t)]; }, OAK, { us: 4 }); // prettier-ignore
  // the shells of the footlights: hollow towards the stage
  const N = Math.round(w * 1.7);
  for (let i = 0; i < N; i++) {
    const x = ((i + 0.5) / N - 0.5) * 2 * (w - 0.6);
    b.at([x, h + 0.02, bow(x) - 0.12], () => shell(b));
  }
}
function shell(b) {
  b.skin(10, 4, (s, t) => { const a = Math.PI * s, r = 0.2 * t; return [Math.cos(a) * r, Math.sin(a) * r * 1.1, 0.05 - 0.17 * (1 - t * t) + 0.012 * Math.cos(s * 40) * t]; }, GOLD); // prettier-ignore
}

function box(b, r, q, fine) {
  const n = fine ? 18 : 10,
    turned = q.side > 0 ? Math.PI : 0;
  b.at([q.x, q.y, q.z], () => {
    const from = q.side > 0 ? Math.PI / 2 : -Math.PI / 2,
      way = { from, to: from + Math.PI, us: 3 };
    b.lathe([[q.r - 0.12, 0.0], [q.r + 0.05, 0.05], [q.r + 0.1, 0.14], [q.r, 0.22]], n, GOLD, way); // prettier-ignore
    b.lathe([[q.r, 0.22], [q.r + 0.1, 0.5], [q.r, 0.86]], n, { ...LEAF, bump: 1.3 }, { ...way, vs: 1.4 }); // prettier-ignore
    b.lathe([[q.r, 0.86], [q.r + 0.1, 0.92], [q.r + 0.12, 1.0], [q.r, 1.06]], n, { ...VELVET, c: [0.72, 0.09, 0.14] }, way); // prettier-ignore
    b.lathe([[0.0, -1.0], [0.16, -0.92], [0.1, -0.7], [0.5, -0.42], [q.r - 0.1, 0.0]], n, { ...PLASTER, c: [0.8, 0.55, 0.36] }, way); // prettier-ignore
    b.ball(0, -1.02, 0, 0.13, GOLD, { seg: 8, rows: 6 });
    b.lathe(
      [
        [0, 0.3],
        [q.r, 0.3],
      ],
      n,
      CARPET,
      way,
    );
    for (const s of [-1, 1]) {
      b.rod([-q.side * 0.12, 0, s * (q.r + 0.08)], [-q.side * 0.12, 3.3, s * (q.r + 0.08)], 0.12, GOLD, {
        seg: 8,
      });
      b.box(-q.side * 0.12, 3.3, s * (q.r + 0.08), 0.42, 0.3, 0.42, GOLD);
    }
    // a small curtain at its back
    b.at(
      [Math.cos(turned), 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0],
      () =>
      b.skin(16, 3, (s, t) => [0.1 + 0.07 * Math.sin(s * 40), t * 3.2, (s - 0.5) * 2 * q.r], VELVET, { flip: q.side < 0, open: () => 0.5 }), // prettier-ignore
    );
  });
}

function walls(b, r, fine) {
  const { wide: w, deep } = r,
    spring = r.top + 0.6,
    rise = 3.4;
  for (const s of [-1, 1]) {
    b.skin(12, 6, (k, t) => [s * w, t * spring, k * deep], PAPER, { us: 10, vs: 4, flip: s > 0, open: (_, t) => 0.45 + 0.4 * t }); // prettier-ignore
    b.box(s * (w - 0.05), 1.1, deep / 2, 0.16, 2.2, deep, DARKWOOD, 0.03);
    b.box(s * (w - 0.08), 2.24, deep / 2, 0.22, 0.12, deep, GOLD, 0.03);
    b.skin(24, 1, (k, t) => [s * (w - 0.03 - 0.34 * t), spring - 0.8 + 0.8 * t, k * deep], LEAF, { us: 22, vs: 0.9, flip: s > 0 }); // prettier-ignore
    b.box(s * (w - 0.25), spring + 0.06, deep / 2, 0.5, 0.16, deep, GOLD, 0.05);
    // pillars between the boxes
    for (const z of r.boxes.filter((q) => q.side === s && q.y < 6).map((q) => q.z + (w < 10 ? 2.55 : 2.8))) {
      b.at([s * (w - 0.1), 0, z], () => {
        b.lathe([[0.42, 2.3], [0.42, 2.5], [0.3, 2.62], [0.27, spring - 1.5], [0.32, spring - 1.42], [0.3, spring - 1.3], [0.46, spring - 0.9], [0.5, spring - 0.8]], fine ? 14 : 8, { ...PLASTER, c: [0.42, 0.13, 0.17], gloss: 0.8 }); // prettier-ignore
        for (let i = 0; i < 7; i++) {
          const a = Math.PI * (i / 6) + (s > 0 ? Math.PI / 2 : -Math.PI / 2);
          b.ball(Math.cos(a) * 0.36, spring - 1.08, Math.sin(a) * 0.36, 0.09, GOLD, {
            ry: 0.24,
            seg: 6,
            rows: 5,
          });
        }
      });
    }
  }
  const vault = (x, z, dy = 0) => [x * w, spring + rise * Math.sqrt(Math.max(0, 1 - x * x)) + dy, z];
  const curve = (k) => -Math.cos(k * Math.PI);
  b.skin(fine ? 20 : 12, 14, (k, t) => vault(curve(k), t * deep), { c: [0.16, 0.3, 0.42], tile: RAYS, bump: 0.8, gloss: 0.4 }, { us: 2, vs: 5, open: () => 0.75 }); // prettier-ignore
  for (let z = 1.6; z < deep; z += 3.1)
    b.skin(fine ? 24 : 14, 2, (k, t) => { const [x, y] = vault(curve(k), 0); return [x, y - 0.3 * Math.sin(t * Math.PI) ** 0.5, z + (t - 0.5) * 0.66]; }, { ...LEAF, bump: 1.2 }, { us: 8, vs: 1 }); // prettier-ignore
}

function floor(b, r) {
  b.skin(4, 14, (s, t) => [(s - 0.5) * 2 * r.wide, r.floor(t * r.deep), t * r.deep], CARPET, { us: 4, vs: 9, flip: true, open: () => 0.5 }); // prettier-ignore
}

// behind you: the balcony, and over it the small window that all the light comes from
function back(b, r, fine) {
  const { balcony: q, wide: w } = r,
    n = fine ? 30 : 18;
  const edge = (x) => q.z - q.bow * (1 - (x / w) ** 2);
  const band = (line, o, us) =>
    b.skin(
      n,
      line.length - 1,
      (s, t) => {
        const x = (s - 0.5) * 2 * w,
          k = t * (line.length - 1),
          i = Math.min(line.length - 2, Math.floor(k));
        return [
          x,
          q.y + mix(line[i][0], line[i + 1][0], k - i),
          edge(x) - mix(line[i][1], line[i + 1][1], k - i),
        ];
      },
      o,
      { us, vs: 1, flip: true },
    );
  band([[-0.5, -0.5], [-0.42, 0.0], [-0.3, 0.12], [-0.16, 0.14], [-0.06, 0.04]], GOLD, 1); // prettier-ignore
  band(
    [
      [-0.06, 0.04],
      [0.3, 0.14],
      [0.72, 0.06],
    ],
    { ...LEAF, bump: 1.8 },
    w * 0.9,
  );
  band([[0.72, 0.06], [0.78, 0.16], [0.9, 0.2], [0.98, 0.1], [0.98, -0.2]], { ...VELVET, c: [0.7, 0.09, 0.14] }, 1); // prettier-ignore
  for (let i = 0; i < 17; i++) {
    const x = (i / 8 - 1) * (w - 0.3);
    b.ball(x, q.y - 0.3, edge(x) - 0.15, 0.1, BRASS, { ry: 0.12, seg: 8, rows: 6 });
  }
  b.skin(8, 3, (s, t) => [(s - 0.5) * 2 * w, q.y - 0.5 + 0.5 * t, mix(edge((s - 0.5) * 2 * w) + 0.5, r.deep, t)], { ...PLASTER, c: [0.5, 0.28, 0.24] }, { flip: false }); // prettier-ignore
  for (let i = 0; i < 4; i++)
    b.box(0, q.y - 0.1 + i * 0.55, q.z + 1.2 + i * 0.95, w * 2, 0.6, 1.0, CARPET, 0.02);
  b.skin(8, 6, (s, t) => [(s - 0.5) * 2 * w, t * (r.top + 4.2), r.deep], { ...PAPER, c: [0.4, 0.14, 0.2] }, { us: 5, vs: 5, flip: true, open: (_, t) => 0.5 + 0.3 * t }); // prettier-ignore
  // the window of the projection room, with a frame that somebody was proud of
  b.at([0, r.lens[1], r.deep - 0.02], () => {
    for (const x of [-2.1, 0, 2.1]) {
      const k = x ? 0.36 : 0.62;
      b.box(x, 0, -0.03, k * 2 + 0.3, k * 1.6 + 0.3, 0.14, GOLD, 0.05);
      b.box(x, 0, -0.09, k * 2, k * 1.6, 0.06, { ...BLACK, gloss: 0.8 }, 0.02);
    }
    for (let i = 0; i < 15; i++) {
      const a = Math.PI * (i / 14);
      b.ball(Math.cos(a) * 1.25, 0.1 + Math.sin(a) * 1.05, -0.08, 0.13, GOLD, {
        ry: 0.13,
        rz: 0.08,
        seg: 8,
        rows: 6,
      });
    }
  });
  for (const x of [-0.52, 0.52]) {
    b.at([x * w, 0, r.deep - 0.1], () => {
      b.box(0, 1.6, 0, 1.7, 3.2, 0.2, { ...DARKWOOD, c: [0.5, 0.2, 0.12] }, 0.05);
      b.box(0, 3.3, 0, 2.0, 0.26, 0.3, GOLD, 0.05);
      b.ball(0.12, 1.5, -0.14, 0.06, BRASS);
    });
  }
}

export function hall(b, r, fine) {
  arch(b, r, fine);
  swags(b, r, fine);
  stage(b, r, fine);
  walls(b, r, fine);
  floor(b, r);
  for (const q of r.boxes) box(b, r, q, fine);
}
export const rear = back;

// one seat, for somebody who looks to -z. Its origin is the middle of the seat
// `few`: for the many in the middle, whom nobody comes near to
export function seat(b, fine, few) {
  const back = (s, t) => {
    const w = 0.33,
      x = (s - 0.5) * 2 * w,
      round = 1 - Math.abs(s - 0.5) ** 3.2 * 2.6;
    return [x, -0.4 + t * (0.4 + 0.52 * round), 0.27 + 0.07 * t - 0.05 * Math.cos((s - 0.5) * 2.6)];
  };
  const n = fine ? 10 : few ? 4 : 6,
    m = few ? 2 : 5;
  b.skin(n, m, back, SEAT, { flip: true, open: (_, t) => 0.3 + 0.7 * t });
  b.skin(n, m, (s, t) => { const p = back(s, t); return [p[0], p[1], p[2] - 0.09]; }, SEAT, { open: (_, t) => 0.4 + 0.6 * t }); // prettier-ignore
  const rim = Array.from({ length: n + 1 }, (_, i) => { const p = back(i / n, 1); return [p[0], p[1] + 0.012, p[2] - 0.045]; }); // prettier-ignore
  b.tube([[-0.33, -0.3, 0.27], ...rim, [0.33, -0.3, 0.27]], 0.034, { ...DARKWOOD, tile: 0, c: [0.62, 0.32, 0.14], gloss: 0.8 }, { seg: few ? 3 : 6 }); // prettier-ignore
  b.box(0, -0.06, 0.0, 0.62, 0.13, 0.5, SEAT, few ? 0 : 0.05);
  for (const s of [-1, 1])
    b.box(s * 0.36, 0.08, 0.02, 0.055, 0.5, 0.46, { ...DARKWOOD, c: [0.5, 0.25, 0.12] }, few ? 0 : 0.02);
}
