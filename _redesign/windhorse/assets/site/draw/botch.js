/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Botch, the small orange robot, carrying his mug as carefully as the horse carries the jewel. About two and a half tall, his feet at y = 1.2.
import { P, mix } from '../paint/pigments.js';
import { arc, lift, spline, swell } from '../paint/brush.js';
import { scarf, wind } from './hair.js';
import { tongue } from './fire.js';

const TAU = Math.PI * 2;
const W = 0.0145;
const SKIN = mix(P.minium, P.cinnabar, 0.12);
const DEEP = mix(P.cinnabar, P.lac, 0.25);
const GLASS = mix(P.indigo, P.soot, 0.45);

// step: where he is in his walk (0..1, once round); tilt: how far the mug has tipped; look: -1..1 which way his eyes go; hi: 0..1 one hand up; shut: 0..1 eyes
export function botch(
  B,
  { step = 0, t = 0, tilt = 0, look = 0.6, down = 0.5, hi = 0, shut = 0, wide = 0, steam = 1 } = {},
) {
  const sway = 0.05 * Math.sin(step * TAU);
  const bob = 0.035 * Math.cos(step * TAU * 2);
  const at = ([x, y]) => [x - (y - 1.1) * sway, y + bob];
  const loopOf = (pts, n = 5) => spline(pts.map(at), { closed: true, n });
  const box = (cx, cy, w, h, r, n = 5, lean = 0) => {
    const out = [];
    for (const [sx, sy, a] of [
      [1, -1, -Math.PI / 2],
      [1, 1, 0],
      [-1, 1, Math.PI / 2],
      [-1, -1, Math.PI],
    ])
      for (let i = 0; i <= n; i++) {
        const [u, v] = [
          sx * (w - r) + Math.cos(a + (i / n) * Math.PI * 0.5) * r,
          sy * (h - r) + Math.sin(a + (i / n) * Math.PI * 0.5) * r,
        ];
        out.push(
          at([cx + u * Math.cos(lean) - v * Math.sin(lean), cy + u * Math.sin(lean) + v * Math.cos(lean)]),
        );
      }
    return out;
  };
  const shape = (loop, colour, { shade = DEEP, deep = 0.14, strong = 0.75, line = W, edge = P.lac } = {}) => {
    B.flat(loop, colour);
    B.dots([...loop, loop[0]], deep, shade, strong);
    B.ink([...loop, loop[0]], swell(line, 0.6), edge);
  };
  // the scarf flies behind him
  const knot = at([-0.34, 0.12]);
  scarf(
    B,
    Array.from({ length: 8 }, (_, j) => [
      knot[0] - j * 0.17,
      knot[1] - 0.03 * j + 0.1 * Math.sin(j * 0.9 - t * 4) * (j / 7),
    ]),
    0.09,
    { face: P.azurite, lining: P.pale, turns: 1.4, phase: 0.5, line: W * 0.7 },
  );

  // legs: he sets each foot down as if the ground might wake up
  const foot = (s, far) => {
    const p = (step + (s > 0 ? 0 : 0.5)) % 1;
    const up = Math.max(0, Math.sin(p * TAU));
    const x = s * 0.24 + 0.2 * Math.cos(p * TAU);
    const y = 1.1 - 0.2 * up;
    const a = -0.35 * up;
    const top = at([s * 0.2, 0.78]);
    const leg = spline([top, [(top[0] + x) / 2 + 0.05 * up, (top[1] + y) / 2 - 0.02], [x - 0.02, y - 0.06]], {
      n: 4,
    });
    B.ink(leg, 0.1, P.lac);
    B.ink(leg, 0.1 - W, far ? DEEP : SKIN);
    const boot = spline(
      [
        [-0.17, 0.09],
        [-0.18, -0.06],
        [-0.04, -0.12],
        [0.12, -0.09],
        [0.24, 0.0],
        [0.24, 0.09],
      ].map(([u, v]) => [x + u * Math.cos(a) - v * Math.sin(a), y + u * Math.sin(a) + v * Math.cos(a)]),
      { closed: true, n: 4 },
    );
    shape(boot, far ? DEEP : SKIN, { deep: 0.08 });
    // felt boots, banded, with a flower on the toe
    const lay = ([u, v]) => [x + u * Math.cos(a) - v * Math.sin(a), y + u * Math.sin(a) + v * Math.cos(a)];
    B.ink(
      [
        [-0.17, -0.0],
        [-0.02, -0.02],
        [0.12, 0.0],
        [0.23, 0.04],
      ].map(lay),
      0.03,
      far ? P.deep : P.azurite,
    );
    B.gold(
      [
        [-0.17, -0.035],
        [-0.02, -0.055],
        [0.12, -0.035],
        [0.22, 0.0],
      ].map(lay),
      W * 0.7,
    );
    B.ink(
      [
        [-0.17, 0.075],
        [0.23, 0.075],
      ].map(lay),
      0.022,
      P.shell,
    );
  };
  foot(-1, true);
  foot(1, false);

  // body, with a pale round tummy
  const trunk = loopOf([
    [-0.42, 0.2],
    [-0.3, 0.0],
    [0, -0.04],
    [0.3, 0.0],
    [0.42, 0.2],
    [0.46, 0.54],
    [0.34, 0.82],
    [0, 0.9],
    [-0.34, 0.82],
    [-0.46, 0.54],
  ]);
  shape(trunk, SKIN, { deep: 0.2 });
  const [bx, by] = at([0.06, 0.5]);
  B.disc(bx, by, 0.28, P.azurite, { n: 26 });
  B.gold(arc(bx, by, 0.262, 0, TAU, 26), W * 0.9);
  for (let i = 0; i < 9; i++) {
    const a = (i / 9) * TAU - Math.PI / 2;
    const p = (d, w) => [bx + Math.cos(a) * d - Math.sin(a) * w, by + Math.sin(a) * d + Math.cos(a) * w];
    const petal = [p(0.1, 0), p(0.17, -0.055), p(0.235, 0), p(0.17, 0.055)];
    B.flat(petal, i % 2 ? P.straw : P.blush);
    B.ink(petal, W * 0.5, P.lac, { closed: true });
  }
  B.disc(bx, by, 0.115, P.straw, { n: 18 });
  B.dots(arc(bx, by, 0.115, 0, TAU, 18), 0.06, P.minium, 0.7);
  B.ink(arc(bx, by, 0.28, 0, TAU, 26), W * 0.9, P.lac);
  // little clouds in gold on his sides
  for (const [u, v, a, s] of [
    [-0.36, 0.34, 0.6, 1],
    [-0.31, 0.62, -0.4, 1],
    [0.4, 0.62, Math.PI + 0.4, -1],
  ])
    B.gold(wind(...at([u, v]), a, 0.3, s * 4.6, { n: 12, tight: 1.6 }), lift(0.02, 0.3));
  // a sash of green brocade with two ends that swing
  const band = [
    [-0.43, 0.75],
    [-0.2, 0.83],
    [0.08, 0.85],
    [0.3, 0.8],
    [0.41, 0.72],
  ].map(at);
  for (const [k, l] of [
    [0, 0.32],
    [1, 0.25],
  ]) {
    const end = spline(
      [
        at([-0.2 - k * 0.1, 0.84]),
        at([-0.27 - k * 0.12, 0.98]),
        at([-0.25 - k * 0.16 + 0.05 * Math.sin(t * 3 + k), 0.84 + l]),
      ],
      { n: 4 },
    );
    B.ink(end, 0.056, P.moss);
    B.ink(end, 0.044, P.malachite);
    B.ink([end.at(-3), end.at(-1)], 0.044, P.orpiment);
  }
  B.ink(band, 0.07, P.moss);
  B.ink(band, 0.056, P.malachite);
  for (let i = 0; i < 6; i++) {
    const [u, v] = at([-0.34 + i * 0.13, 0.79 + 0.055 * Math.sin((i / 5) * Math.PI)]);
    B.disc(u, v, 0.025, i % 2 ? P.straw : P.blush, { n: 8 });
  }

  // head: ears, a big rounded screen, two tall pale eyes
  const nod = 0.05 * Math.sin(step * TAU * 2) + 0.05 * down;
  for (const s of [-1, 1]) {
    const [x, y] = at([s * 0.76, -0.56 + s * nod * 0.7]);
    B.disc(x, y, 0.17, SKIN, { n: 18 });
    B.dots(arc(x, y, 0.17, 0, TAU, 18), 0.1, DEEP, 0.8);
    for (let i = 0; i < 7; i++)
      B.disc(
        x + Math.cos((i / 7) * TAU) * 0.085,
        y + Math.sin((i / 7) * TAU) * 0.085,
        0.036,
        i % 2 ? P.azurite : P.sky,
        { n: 8 },
      );
    B.disc(x, y, 0.07, P.straw, { n: 12 });
    B.ink(arc(x, y, 0.07, 0, TAU, 12), W * 0.6, P.lac);
    B.ink(arc(x, y, 0.17, 0, TAU, 18), W, P.lac);
  }
  const mast = [
    [0.1, -1.06],
    [0.16, -1.34],
    [0.42, -1.44],
  ].map(at);
  B.ink(mast, 0.034, P.lac);
  B.ink(mast, 0.018, P.slate);
  shape(box(0.5, -1.46, 0.09, 0.09, 0.02, 1, 0.3), P.minium, { deep: 0.06, line: W * 0.8 });
  const skull = box(0, -0.56, 0.76, 0.54, 0.3, 7, nod);
  B.dots([...skull, skull[0]], 0.14, P.indigo, 0.4, { side: -1 });
  shape(skull, SKIN, { deep: 0.16, line: W * 1.15 });
  B.gold(box(0, -0.56, 0.715, 0.495, 0.26, 7, nod), W * 0.8, { closed: true });
  // the frame of his screen is painted: lozenges in blue and cream, and a flower at each corner
  const rim = (u, v) =>
    at([u * Math.cos(nod) - v * Math.sin(nod), -0.56 + u * Math.sin(nod) + v * Math.cos(nod)]);
  const lozenge = (u, v, l, w, colour) => {
    const loop = [rim(u - l, v), rim(u, v - w), rim(u + l, v), rim(u, v + w)];
    B.flat(loop, colour);
    B.ink(loop, W * 0.45, P.lac, { closed: true });
  };
  for (const s of [-1, 1]) {
    for (let i = 0; i < 7; i++) {
      const u = -0.44 + i * 0.15;
      lozenge(u, s * 0.462, 0.052, 0.03, i % 2 ? P.sky : P.straw);
      if (i < 6) B.disc(...rim(u + 0.075, s * 0.462), 0.014, P.orpiment, { n: 6 });
    }
    for (const v of [-0.14, 0, 0.14])
      lozenge(s * (s > 0 ? 0.695 : 0.65), v, 0.026, 0.048, v ? P.straw : P.sky);
  }
  for (const [u, v] of [
    [-0.62, -0.38],
    [0.64, -0.38],
    [-0.62, 0.38],
    [0.64, 0.38],
  ]) {
    const [x, y] = rim(u, v);
    for (let i = 0; i < 6; i++)
      B.disc(
        x + Math.cos((i / 6) * TAU) * 0.05,
        y + Math.sin((i / 6) * TAU) * 0.05,
        0.034,
        i % 2 ? P.azurite : P.malachite,
        { n: 7 },
      );
    B.disc(x, y, 0.034, P.straw, { n: 8 });
  }
  const glass = box(0.03, -0.55, 0.62, 0.4, 0.2, 7, nod);
  B.flat(glass, GLASS);
  B.dots([...glass, glass[0]], 0.22, P.azurite, 0.6);
  B.ink(glass, W * 0.8, P.lac, { closed: true });
  for (const s of [-1, 1]) {
    const [u, v] = [0.03 + s * 0.2 + look * 0.1, -0.55 + 0.05 * down];
    const h = 0.17 * (1 - shut) * (1 + 0.2 * wide);
    if (h > 0.03) B.flat(box(u, v, 0.075 + 0.015 * wide, h, 0.07, 4, nod), P.straw);
    else
      B.ink(
        spline(
          [
            [u - 0.1, v + 0.03],
            [u, v - 0.06],
            [u + 0.1, v + 0.03],
          ].map(at),
          { n: 4 },
        ),
        0.026,
        P.straw,
      );
  }

  // the mug, on a folded cloth, and both hands under it
  const [mx, my] = [0.74, 0.27];
  const arm = (from, to, bend) => {
    const [a, b] = [at(from), at(to)];
    const l = spline([a, [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2 + bend], b], { n: 5 });
    B.ink(l, 0.085, P.lac);
    B.ink(l, 0.085 - W, SKIN);
    B.dots(l, 0.08, DEEP, 0.7);
    for (const [k, c] of [
      [-6, P.malachite],
      [-5, P.straw],
      [-4, P.azurite],
    ])
      if (l.at(k - 1)) B.ink([l.at(k), l.at(k + 1)], 0.092, c);
    B.disc(...b, 0.115, SKIN, { n: 14 });
    B.ink(arc(...b, 0.115, 0, TAU, 14), W * 0.9, P.lac);
  };
  const [cs, sn] = [Math.cos(tilt), Math.sin(tilt)];
  const mug = ([u, v]) => at([mx + u * cs - v * sn, my + u * sn + v * cs]);
  const wave = [0.56 + 0.1 * Math.sin(t * 11) * hi, -0.02 - 0.0 * hi];
  if (steam)
    for (const [u, l, w] of [
      [-0.09, 0.3, 1],
      [0.09, 0.34, -1],
      [0, 0.44, 1],
    ])
      tongue(B, ...mug([u, -0.24]), l * steam, 0.1, -Math.PI / 2, w, {
        hot: P.chalk,
        cool: P.pale,
        line: W * 0.7,
        t: t * 0.6 + u,
        lines: 1,
      });
  const cup = [
    [-0.2, -0.24],
    [0.2, -0.24],
    [0.185, 0.1],
    [0.12, 0.16],
    [-0.12, 0.16],
    [-0.185, 0.1],
  ].map(mug);
  const ring = spline(
    [
      [0.19, -0.14],
      [0.34, -0.15],
      [0.35, 0.03],
      [0.18, 0.06],
    ].map(mug),
    { n: 5 },
  );
  B.ink(ring, 0.045, P.indigo);
  B.ink(ring, 0.026, P.azurite);
  B.flat(cup, P.azurite);
  B.dots([cup[1], cup[2], cup[3], cup[4]], 0.14, P.indigo, 0.8, { side: 1 });
  B.gold(
    [mug([-0.19, -0.1]), mug([-0.09, -0.04]), mug([0.01, -0.1]), mug([0.1, -0.04]), mug([0.19, -0.1])],
    W * 0.9,
  );
  B.gold([mug([-0.185, 0.04]), mug([0.185, 0.04])], W * 0.7);
  B.ink(cup, W, P.indigo, { closed: true });
  B.flat(
    spline(
      [
        [-0.2, -0.24],
        [0, -0.29],
        [0.2, -0.24],
        [0, -0.2],
      ].map(mug),
      { closed: true, n: 4 },
    ),
    P.earth,
  );
  B.ink(
    spline(
      [
        [-0.2, -0.24],
        [0, -0.29],
        [0.2, -0.24],
        [0, -0.2],
      ].map(mug),
      { closed: true, n: 4 },
    ),
    W * 0.8,
    P.indigo,
    { closed: true },
  );
  // petals under the mug, as under the jewel
  for (const [u, c] of [
    [-0.2, P.rose],
    [0.2, P.rose],
    [-0.07, P.blush],
    [0.07, P.blush],
  ]) {
    const petal = spline(
      [
        mug([u - 0.1, 0.27]),
        mug([u * 1.3 - 0.06, 0.17]),
        mug([u * 1.4, 0.1]),
        mug([u * 1.3 + 0.06, 0.17]),
        mug([u + 0.1, 0.27]),
      ],
      { n: 3 },
    );
    B.flat(petal, c);
    B.ink(petal, W * 0.7, P.lac);
  }
  arm([0.3, 0.2], [mx - 0.08, my + 0.32], 0.12);
  if (hi > 0.05) arm([-0.34, 0.2], [-0.34 - wave[0] * hi, 0.3 - 0.75 * hi], 0.16 * (1 - hi));
  else arm([-0.2, 0.26], [mx + 0.12, my + 0.34], 0.2);
}
