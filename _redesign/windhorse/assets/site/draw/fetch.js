/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Fetch as a snow lion's cousin: an ivory robot dog with a curling teal mane, who chases a silk ball. About two and a half long, middle at 0, 0.
import { P, mix } from '../paint/pigments.js';
import { arc, spline, swell } from '../paint/brush.js';
import { JOINT, limb, stride } from './gait.js';
import { lock, sides, wind } from './hair.js';

const TAU = Math.PI * 2;
const W = 0.0145;
const IVORY = P.chalk;
const SHADE = mix(P.slate, P.sky, 0.45);
const TEAL = [mix(P.malachite, P.deep, 0.4), mix(P.mint, P.sky, 0.4)]; // root and tip of a lock
const GLASS = mix(P.indigo, P.soot, 0.4);
const ORANGE = P.minium;
const BONES = { hind: [0.36, 0.34, 0.27, 0.1], fore: [0.24, 0.36, 0.24, 0.1] };
const FLESH = { hind: [0.27, 0.23, 0.13, 0.1, 0.1], fore: [0.22, 0.2, 0.125, 0.1, 0.1] };
const BODY = [
  [-0.96, -0.12],
  [-0.82, -0.36],
  [-0.5, -0.42],
  [-0.1, -0.34],
  [0.3, -0.42],
  [0.62, -0.5],
  [0.86, -0.3],
  [0.88, 0.02],
  [0.68, 0.28],
  [0.3, 0.36],
  [-0.1, 0.3],
  [-0.46, 0.2],
  [-0.8, 0.2],
  [-0.96, 0.08],
];

// legs: the angles of the bones of all four, or nothing for a run. open: 0 mouth shut, 1 a bark. eyes: -1..1 which way they look; shut: 0..1
export function fetch(
  B,
  { gait = 0, t = 0, spread = 0.8, tip = 0, nod = 0, open = 0, eyes = 0, shut = 0, sit = 0 } = {},
) {
  const bob = -0.07 * spread * Math.sin((gait - 0.62) * TAU);
  const lean = tip + 0.07 * spread * Math.sin(gait * TAU);
  const [ct, st] = [Math.cos(lean), Math.sin(lean)];
  const body = ([x, y]) => [x * ct - y * st, x * st + y * ct + bob];
  const curl = (x, y, a, long, turn, fat, o) =>
    lock(B, wind(x, y, a, long, turn, { n: 14, tight: 2.2, wave: 0.12, phase: t * 3 + x * 4 }), fat, {
      root: TEAL[0],
      tip: TEAL[1],
      edge: P.indigo,
      line: W * 0.8,
      hairs: 2,
      open: false,
      ...o,
    });

  const leg = (root, f, kind, far) => {
    const angles = stride(kind, f, spread).map(
      (a, i) => a * (1 - sit) + sit * (kind === 'hind' ? [1.2, -1.15, 0.5, 1.4] : [0.05, 0, 0, 0.9])[i],
    );
    const { pts, p, q } = limb(
      root,
      angles,
      BONES[kind],
      FLESH[kind].map((v) => (far ? v * 0.9 : v)),
      lean,
    );
    const [x, y] = pts[4];
    const a = Math.PI / 2 - (angles[3] - lean);
    B.flat([...p, ...q.slice().reverse()], far ? mix(IVORY, SHADE, 0.42) : IVORY);
    B.dots(p.slice(4), 0.13, SHADE, far ? 0.9 : 0.7, { side: -1 });
    const skip = Math.floor(JOINT * 0.95);
    B.ink(p.slice(skip - 2), swell(W, 0.35, 0.2), P.indigo);
    B.ink(q.slice(skip), swell(W, 0.35, 0.2), P.indigo);
    // a joint shows: he is a robot, after all
    const [jx, jy] = pts[2];
    B.disc(jx, jy, 0.085, far ? mix(P.sky, SHADE, 0.5) : TEAL[1], { n: 14 });
    B.gold(arc(jx, jy, 0.05, 0, TAU, 12), W * 0.5);
    B.ink(arc(jx, jy, 0.085, 0, TAU, 14), W * 0.7, P.indigo);
    if (!far) curl(jx - 0.06, jy, Math.PI + 0.3, 0.3, 2.2, 0.06);
    // the paw: a round pad and three toes
    const at = (u, v) => [x + Math.cos(a) * u - Math.sin(a) * v, y + Math.sin(a) * u + Math.cos(a) * v];
    const paw = spline(
      [at(-0.1, -0.1), at(0.06, -0.16), at(0.18, -0.08), at(0.2, 0.06), at(0.12, 0.13), at(-0.08, 0.1)],
      { closed: true, n: 4 },
    );
    B.flat(paw, far ? mix(IVORY, SHADE, 0.35) : IVORY);
    B.dots([...paw, paw[0]], 0.07, SHADE, 0.6, { side: 1 });
    B.ink(paw, W * 0.9, P.indigo, { closed: true });
    for (const v of [-0.05, 0.03]) B.ink([at(0.1, v), at(0.19, v + 0.01)], W * 0.7, P.indigo);
  };
  leg(body([0.56, 0.06]), gait - 0.3, 'fore', true);
  leg(body([-0.56, -0.02]), gait + 0.16, 'hind', true);

  // tail: a bent wire with a pale tip, and the lion's plume round it
  const [tx, ty] = body([-0.9, -0.2]);
  const wag = 0.18 * Math.sin(t * 9);
  for (const [a, l, turn] of [
    [-2.5, 0.5, 2.6],
    [-2.0, 0.62, 2.4],
    [2.9, 0.46, -2.2],
  ])
    curl(tx, ty, a + wag * 0.5, l, turn, 0.09);
  const wire = [
    [0, 0],
    [-0.2, -0.3],
    [-0.05, -0.5],
    [-0.3, -0.82],
  ].map(([u, v]) => [tx + u + wag * -v, ty + v]);
  B.ink(wire, 0.034, P.indigo);
  B.ink(wire, 0.018, P.slate);
  const end = wire.at(-1);
  B.disc(...end, 0.085, P.shell, { n: 14 });
  B.ink(arc(...end, 0.085, 0, TAU, 14), W * 0.8, P.indigo);

  // body
  const loop = spline(BODY.map(body), { closed: true, n: 5 });
  B.flat(loop, IVORY, { key: 'body' });
  B.dots(loop.slice(38, 64), (k) => 0.3 * Math.sin(Math.PI * (0.1 + 0.85 * k)), SHADE, 0.95, { side: 1 });
  B.dots(loop.slice(0, 22), 0.12, SHADE, 0.35, { side: 1 });
  B.ink([...loop, loop[0]], swell(W * 1.1, 0.8), P.indigo);
  // the pad on his hip, with a plus on it
  const [hx, hy] = body([-0.56, -0.06]);
  leg(body([-0.62, -0.04]), gait, 'hind', false);
  leg(body([0.58, 0.08]), gait - 0.46, 'fore', false);
  B.disc(hx, hy, 0.19, TEAL[0], { n: 20 });
  B.dots(arc(hx, hy, 0.19, 0, TAU, 20), 0.1, P.indigo, 0.6);
  B.gold(arc(hx, hy, 0.155, 0, TAU, 20), W * 0.6);
  B.ink(arc(hx, hy, 0.19, 0, TAU, 20), W, P.indigo);
  for (const [u, v] of [
    [0.1, 0],
    [0, 0.1],
  ])
    B.ink(
      [
        [hx - u, hy - v],
        [hx + u, hy + v],
      ],
      0.032,
      IVORY,
    );

  // collar and bell
  const neck = spline(
    [
      [0.36, -0.52],
      [0.42, -0.24],
      [0.62, -0.06],
      [0.86, -0.04],
    ].map(body),
    { n: 6 },
  );
  // mane, in rows of curls from the back to the front
  const [kx, ky] = body([0.92 + nod * 0.2, -0.86 + 0.05 * Math.sin(gait * TAU + 1)]);
  for (const [n, out, long, fat, from, to] of [
    [9, 0.42, 0.95, 0.14, 1.35, 4.75],
    [8, 0.3, 0.68, 0.12, 1.5, 4.5],
  ])
    for (let i = 0; i < n; i++) {
      const a = from + (i / (n - 1)) * (to - from);
      curl(
        kx + Math.cos(a) * out,
        ky + Math.sin(a) * out,
        a + 0.3 * (i % 2 ? 1 : -1) + 0.07 * Math.sin(t * 4 + i),
        long + 0.12 * (i % 3),
        (i % 2 ? 1 : -1) * 3.5,
        fat,
        { hairs: 3, tip: n === 9 ? TEAL[1] : mix(TEAL[1], P.mint, 0.5) },
      );
    }
  B.ink(neck, 0.075, P.lac);
  B.ink(neck, 0.06, ORANGE);
  B.gold(neck, W * 0.6);
  const [bx, by] = neck[13];
  B.disc(bx, by + 0.1, 0.085, P.orpiment, { n: 14 });
  B.dots(arc(bx, by + 0.1, 0.085, 0, TAU, 14), 0.05, ORANGE, 0.8);
  B.ink(arc(bx, by + 0.1, 0.085, 0, TAU, 14), W * 0.8, P.lac);
  B.ink(
    [
      [bx - 0.05, by + 0.12],
      [bx + 0.05, by + 0.12],
    ],
    W * 0.7,
    P.lac,
  );

  // head
  const turn = lean * 0.5 + nod;
  const [ch, sh] = [Math.cos(turn), Math.sin(turn)];
  const at = ([u, v]) => [kx + u * ch - v * sh, ky + u * sh + v * ch];
  const round = (w, h, r, n = 4, dx = 0, dy = 0) => {
    const out = [];
    for (const [sx, sy, a] of [
      [1, -1, -Math.PI / 2],
      [1, 1, 0],
      [-1, 1, Math.PI / 2],
      [-1, -1, Math.PI],
    ])
      for (let i = 0; i <= n; i++)
        out.push(
          at([
            dx + sx * (w - r) + Math.cos(a + (i / n) * Math.PI * 0.5) * r,
            dy + sy * (h - r) + Math.sin(a + (i / n) * Math.PI * 0.5) * r,
          ]),
        );
    return out;
  };
  // antenna
  const mast = [
    [0.02, -0.4],
    [0.1, -0.66],
    [0.02, -0.82],
  ].map(at);
  B.ink(mast, 0.03, P.indigo);
  B.ink(mast, 0.015, P.slate);
  B.disc(...mast[2], 0.075, ORANGE, { n: 14 });
  B.dots(arc(...mast[2], 0.075, 0, TAU, 14), 0.05, P.lac, 0.7);
  B.ink(arc(...mast[2], 0.075, 0, TAU, 14), W * 0.8, P.lac);
  if (open > 0.02) {
    const jaw = round(0.24, 0.12 + 0.12 * open, 0.1, 4, 0.08, 0.36 + 0.1 * open);
    B.flat(jaw, P.lac);
    B.flat(round(0.13, 0.05, 0.05, 3, 0.1, 0.42 + 0.17 * open), P.rose);
    B.ink(jaw, W, P.indigo, { closed: true });
  }
  const skull = round(0.53, 0.44, 0.27, 6);
  B.dots([...skull, skull[0]], 0.12, P.indigo, 0.4, { side: -1 });
  B.flat(skull, IVORY);
  B.dots([...skull, skull[0]], 0.13, SHADE, 0.6);
  B.ink(skull, W * 1.1, P.indigo, { closed: true });
  const glass = round(0.4, 0.29, 0.17, 6, 0.06, -0.02);
  B.flat(glass, GLASS);
  B.dots([...glass, glass[0]], 0.16, P.azurite, 0.6);
  B.gold(round(0.435, 0.325, 0.2, 6, 0.06, -0.02), W * 0.7, { closed: true });
  B.ink(glass, W * 0.7, P.indigo, { closed: true });
  for (const s of [-1, 1]) {
    const [u, v] = [0.06 + s * 0.17 + eyes * 0.06, -0.03];
    const h = 0.12 * (1 - shut);
    if (h > 0.02) B.flat(round(0.062, h, 0.06, 4, u, v), P.straw);
    else
      B.ink(
        spline(
          [
            [u - 0.08, v + 0.02],
            [u, v - 0.05],
            [u + 0.08, v + 0.02],
          ].map(at),
          { n: 4 },
        ),
        0.022,
        P.straw,
      );
  }
  B.ink(
    spline(
      [
        [0.0, 0.155],
        [0.06, 0.18],
        [0.12, 0.155],
      ].map(at),
      { n: 4 },
    ),
    0.012,
    P.straw,
  );
  // brow curls and the one ear that will not stand up
  for (const [u, v, a, l, r] of [
    [-0.24, -0.4, -2.3, 0.44, -3.2],
    [-0.02, -0.44, -2.0, 0.4, 3.2],
    [0.22, -0.42, -1.2, 0.36, 3.2],
  ]) {
    const o = at([u, v]);
    curl(o[0], o[1], a + turn, l, r, 0.08);
  }
  const flop = 0.1 * Math.sin(t * 6 + 1) + bob;
  const ear = spline(
    [
      [-0.36, -0.4],
      [-0.56, -0.46],
      [-0.78, -0.2 + flop],
      [-0.8, 0.12 + flop],
      [-0.66, 0.2 + flop],
      [-0.54, 0.02],
      [-0.42, -0.14],
    ].map(at),
    { closed: true, n: 5 },
  );
  B.flat(ear, TEAL[0]);
  B.dots([...ear, ear[0]], 0.12, P.indigo, 0.6);
  B.gold(
    ear.map(([x, y]) => [x + (at([-0.62, -0.12])[0] - x) * 0.24, y + (at([-0.62, -0.12])[1] - y) * 0.24]),
    W * 0.6,
    { closed: true },
  );
  B.ink(ear, W, P.indigo, { closed: true });
}

// his ball: silk in eight colours, and four ribbons that trail behind it
export function ball(B, r, { roll = 0, t = 0, drag = 0 } = {}) {
  for (let i = 0; i < 4; i++) {
    const a = Math.PI + (i - 1.5) * 0.3 * (1 + drag);
    const w = wind(0, 0, a, r * (1.7 + 0.2 * (i % 2)), i % 2 ? 1 : -1, {
      n: 12,
      wave: 0.7,
      phase: t * 5 + i,
    });
    const [p, q] = sides(w, (k) => r * 0.1 * (1 - 0.4 * k));
    B.flat([...p, ...q.slice().reverse()], [P.cinnabar, P.orpiment, P.malachite, P.azurite][i]);
    B.ink(p, W * 0.6, P.lac);
    B.ink(q, W * 0.6, P.lac);
  }
  B.dots(arc(0, 0, r, 0, TAU, 28), r * 0.3, P.indigo, 0.4, { side: -1 });
  B.disc(0, 0, r, P.cinnabar, { n: 28 });
  for (let i = 0; i < 6; i++) {
    const a = roll + (i / 6) * TAU;
    const [x, y] = [Math.cos(a) * r * 0.62, Math.sin(a) * r * 0.62];
    B.disc(x, y, r * 0.3, [P.orpiment, P.pale, P.mint][i % 3], { n: 14 });
    B.disc(x, y, r * 0.12, P.lac, { n: 9 });
    B.gold(arc(x, y, r * 0.2, 0, TAU, 12), W * 0.5);
    B.ink(arc(x, y, r * 0.3, 0, TAU, 14), W * 0.6, P.lac);
  }
  B.disc(0, 0, r * 0.26, P.chalk, { n: 14 });
  B.disc(0, 0, r * 0.12, P.azurite, { n: 10 });
  B.ink(arc(0, 0, r * 0.26, 0, TAU, 14), W * 0.6, P.lac);
  B.dots(arc(0, 0, r, 0, TAU, 28), r * 0.45, P.lac, (k) => (k < 0.5 ? 0.8 * Math.sin(k * TAU) : 0));
  B.ink(arc(0, 0, r, 0, TAU, 28), W, P.lac);
}
