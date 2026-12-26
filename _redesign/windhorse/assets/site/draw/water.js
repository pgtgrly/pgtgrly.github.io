/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// What lives on and round still water: lotus, their leaves, a crane, a fish, stones.
import { rng } from '../kit/shape.js';
import { P, mix } from '../paint/pigments.js';
import { arc, lift, spline, swell } from '../paint/brush.js';
import { sides } from './hair.js';

const TAU = Math.PI * 2;
const W = 0.013;

export function petal(B, x, y, a, long, fat, colour, { tip = P.rose, line = W, edge = P.lac } = {}) {
  const [c, s] = [Math.cos(a), Math.sin(a)];
  const at = ([u, v]) => [x + (c * u * long - s * v * fat), y + (s * u * long + c * v * fat)];
  const loop = spline(
    [
      [0, -0.3],
      [0.35, -0.62],
      [0.72, -0.48],
      [1, 0],
      [0.72, 0.48],
      [0.35, 0.62],
      [0, 0.3],
    ].map(at),
    { n: 4 },
  );
  B.flat(loop, (u, v) => mix(colour, tip, Math.min(1, (Math.hypot(u - x, v - y) / long) ** 2 * 1.1)));
  B.dots(loop, fat * 0.3, P.chalk, 0.5, { side: 1 });
  B.ink([at([0.12, 0]), at([0.5, 0.05]), at([0.84, 0])], swell(line * 0.5, 0.1), edge);
  B.ink(loop, swell(line, 0.4), edge);
}
// open: 0 a bud, 1 wide open
export function lotus(B, x, y, s, { open = 1, colour = P.chalk, tip = P.rose, line = W } = {}) {
  const ring = (n, long, fat, spread, dy) => {
    const order = Array.from({ length: n }, (_, i) => i - (n - 1) / 2).sort(
      (p, q) => Math.abs(q) - Math.abs(p),
    );
    for (const k of order)
      petal(
        B,
        x + k * s * 0.07,
        y + dy,
        -Math.PI / 2 + (k / ((n - 1) / 2 || 1)) * spread * open,
        s * long * (1 - 0.12 * Math.abs(k / n)),
        s * fat,
        colour,
        { tip, line },
      );
  };
  ring(7, 1, 0.32, 1.5, 0);
  ring(5, 0.82, 0.32, 0.95, 0.02 * s);
  if (open > 0.6) {
    B.disc(x, y - s * 0.4, s * 0.17, P.orpiment, { n: 12, squash: 0.6 });
    B.dots(arc(x, y - s * 0.4, s * 0.17, 0, TAU, 12, 0.6), s * 0.09, P.minium, 0.9);
  }
  ring(3, 0.6, 0.3, 0.62, 0.05 * s);
}
// a round leaf lying on the water, with the notch where its stalk is
export function pad(B, x, y, s, seed = 1) {
  const r = rng(seed);
  const a = r() * TAU;
  const loop = [[x, y], ...arc(x, y, s, a + 0.22, a + TAU - 0.22, 24, 0.42)];
  B.dots(arc(x, y, s, 0, TAU, 24, 0.42), s * 0.3, P.deep, 0.5, { side: -1 });
  B.flat(loop, (_, v) => mix(P.leaf, P.malachite, Math.max(0, Math.min(1, (v - y) / s + 0.5))));
  B.dots(loop.slice(1), s * 0.22, P.moss, 0.7, { side: 1 });
  for (let i = 1; i < 8; i++) {
    const b = a + 0.22 + (i / 8) * (TAU - 0.44);
    B.ink(
      [
        [x, y],
        [x + Math.cos(b) * s * 0.85, y + Math.sin(b) * s * 0.36],
      ],
      lift(W * 0.7, 0.1),
      P.moss,
    );
  }
  B.ink(loop, W, P.indigo, { closed: true });
}
// a crane on one leg. bend: 0 looking up, 1 fishing; way: 1 to the right
export function crane(B, { t = 0, bend = 0, flap = 0 } = {}) {
  const k = (a, b) => a + (b - a) * bend;
  const legs = [
    [
      [0.02, 0.2],
      [0.08, 0.62],
      [0.0, 1.1],
      [0.14, 1.13],
    ],
    [
      [-0.1, 0.2],
      [-0.22, 0.5],
      [0.0, 0.62],
      [0.06, 0.6],
    ],
  ];
  for (const l of legs) B.ink(l, 0.024, P.soot);
  B.ink(
    [
      [0.0, 1.1],
      [-0.12, 1.14],
    ],
    0.018,
    P.soot,
  );
  // tail feathers, black
  for (let i = 0; i < 5; i++) {
    const f = spline(
      [
        [-0.36, -0.02 + i * 0.03],
        [-0.66, 0.06 + i * 0.06],
        [-0.92 + i * 0.05, 0.26 + i * 0.09],
      ],
      { n: 4 },
    );
    B.ink(f, (q) => 0.07 * (1 - q) ** 0.6, i % 2 ? P.soot : P.indigo);
  }
  const body = spline(
    [
      [0.36, -0.26],
      [0.44, -0.04],
      [0.26, 0.2],
      [-0.1, 0.26],
      [-0.42, 0.14],
      [-0.62, 0.02],
      [-0.3, -0.18],
      [0.04, -0.3],
    ],
    { closed: true, n: 5 },
  );
  B.flat(body, P.chalk);
  B.dots([...body, body[0]], 0.14, P.sky, 0.6);
  // neck and head
  const head = [k(0.62, 0.95), k(-1.12, 0.52)];
  const neck = spline([[0.3, -0.16], [k(0.58, 0.72), k(-0.4, -0.3)], [k(0.36, 0.98), k(-0.76, 0.06)], head], {
    n: 7,
  });
  B.ink(neck, (q) => 0.1 - 0.05 * q, P.indigo);
  B.ink(neck, (q) => 0.1 - 0.05 * q - W, P.chalk);
  B.ink(neck.slice(8), (q) => 0.045 * (1 - q * 0.4), P.soot, { strong: 0.9 });
  const beak = [
    [head[0] + 0.02, head[1] - 0.03],
    [head[0] + k(0.42, 0.18), head[1] + k(0.02, 0.36)],
    [head[0], head[1] + 0.05],
  ];
  B.flat(beak, P.earth);
  B.ink(beak, W * 0.7, P.indigo, { closed: true });
  B.disc(...head, 0.085, P.chalk, { n: 14 });
  B.disc(head[0] - 0.01, head[1] - 0.05, 0.055, P.cinnabar, { n: 10 });
  B.ink(arc(...head, 0.085, 0, TAU, 14), W * 0.8, P.indigo);
  B.disc(head[0] + 0.03, head[1], 0.014, P.soot, { n: 7 });
  // the wing, folded or beating
  const lift2 = flap * (0.6 + 0.4 * Math.sin(t * 12));
  for (let i = 5; i >= 0; i--) {
    const q = i / 5;
    const a = Math.PI + 0.1 + q * 0.5 + lift2 * (0.5 + q);
    const f = spline(
      [
        [0.16 - q * 0.2, -0.12 + q * 0.06],
        [0.16 - q * 0.2 + Math.cos(a) * 0.32, -0.16 + q * 0.06 + Math.sin(a) * 0.32],
        [0.16 - q * 0.2 + Math.cos(a - 0.2) * 0.66, -0.1 + q * 0.06 + Math.sin(a - 0.2) * 0.66],
      ],
      { n: 4 },
    );
    B.ink(f, (u) => 0.11 * (1 - u * 0.7), P.indigo);
    B.ink(f, (u) => 0.11 * (1 - u * 0.7) - W, i % 2 ? P.pale : P.chalk);
  }
  B.ink([...body, body[0]], swell(W, 0.5), P.indigo);
}
// a golden fish, bent in a leap. swim: which way its tail is
export function fish(B, { swim = 0, colour = P.minium } = {}) {
  const spine = spline(
    [
      [0.6, 0.06],
      [0.3, -0.04],
      [0, -0.06],
      [-0.3, 0.0 + swim * 0.06],
      [-0.56, 0.1 + swim * 0.18],
    ],
    { n: 6 },
  );
  const wide = (k) => 0.17 * Math.sin(Math.PI * (0.12 + 0.8 * k)) ** 0.8;
  const [p, q] = sides(spine, wide);
  const end = spine.at(-1);
  for (const [a, l] of [
    [Math.PI + 0.7 + swim * 0.5, 0.42],
    [Math.PI - 0.7 + swim * 0.5, 0.42],
    [Math.PI + swim * 0.5, 0.3],
  ]) {
    const f = spline(
      [
        end,
        [end[0] + Math.cos(a) * l * 0.6, end[1] + Math.sin(a) * l * 0.6],
        [end[0] + Math.cos(a - 0.3) * l, end[1] + Math.sin(a - 0.3) * l],
      ],
      { n: 4 },
    );
    B.ink(f, (k) => 0.09 * Math.sin(Math.PI * (0.2 + 0.75 * k)), P.lac);
    B.ink(f, (k) => Math.max(0, 0.09 * Math.sin(Math.PI * (0.2 + 0.75 * k)) - W), P.orpiment);
  }
  const fin = spline(
    [
      [0.18, -0.2],
      [0.0, -0.38],
      [-0.24, -0.34],
      [-0.2, -0.16],
    ],
    { n: 4 },
  );
  B.flat(fin, P.orpiment);
  B.ink(fin, W, P.lac);
  B.flat([...p, ...q.slice().reverse()], (_, y) =>
    mix(colour, P.straw, Math.max(0, Math.min(1, y * 4 + 0.4))),
  );
  B.dots(p, 0.1, P.lac, 0.6, { side: -1 });
  for (let i = 6; i < spine.length - 3; i++)
    for (const v of i % 2 ? [-0.5, 0.1] : [-0.2, 0.4])
      B.ink(arc(spine[i][0], spine[i][1] + v * 0.16, 0.05, -1.2, 1.2, 4), W * 0.5, P.lac);
  B.ink(p, W, P.lac);
  B.ink(q, W, P.lac);
  B.disc(0.46, -0.02, 0.036, P.chalk, { n: 9 });
  B.disc(0.465, -0.02, 0.018, P.soot, { n: 7 });
  B.ink(arc(0.36, 0.02, 0.11, -1, 1.3, 6), W * 0.7, P.lac);
}
// round stones at the edge
export function stones(B, list, seed = 1) {
  const r = rng(seed);
  for (const [x, y, s] of list) {
    const loop = spline(
      Array.from({ length: 8 }, (_, i) => {
        const a = (i / 8) * TAU;
        const q = s * (0.85 + r() * 0.25);
        return [x + Math.cos(a) * q, y + Math.sin(a) * q * 0.62];
      }),
      { closed: true, n: 4 },
    );
    const c = [P.lilac, P.pale, P.clay, P.mint][Math.floor(r() * 4)];
    B.flat(loop, (_, v) => mix(c, P.slate, Math.max(0, Math.min(1, (v - y) / s + 0.35))));
    B.dots([...loop, loop[0]], s * 0.4, P.indigo, 0.5);
    B.ink([...loop, loop[0]], swell(W * 1.1, 0.6), P.indigo);
    B.ink(arc(x, y, s * 0.6, 3.5, 5.2, 7, 0.6), W * 0.6, P.indigo);
  }
}
