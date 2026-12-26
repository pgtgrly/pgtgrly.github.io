/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The green room and what hangs in it.
import { Mason, M, line_ } from './mason.js';
import { lin, CORNICE } from './halls.js';
import { mix } from './clay.js';
import { Q, mat } from './players.js';
import { floor_, bead, curve, frame } from './trim.js';
import { mothPaint, wing, nib } from './glasshouse.js';

// where the frames hang: x, y, width, height, which moth
export const HUNG = [
  [1.66, 2.78, 1.36, 1.2, 0],
  [0.24, 3.1, 0.92, 0.84, 1],
  [3.1, 3.42, 0.94, 0.86, 2],
  [3.06, 2.26, 0.84, 0.76, 3],
  [1.5, 4.16, 1.04, 0.8, 4],
];
export function green() {
  const b = new Mason(),
    Z = -4.0,
    W = 6.2,
    H = 5.6,
    wood = lin('#4a2a18'),
    gold = lin('#c0914a');
  floor_(b, W, 3, Z, [0.6, 0.5, 0.4]);
  b.as(M.silk, lin('#1f5a41'), 0.1);
  b.face(
    [
      [-W, 1.05, Z],
      [W, 1.05, Z],
      [W, H, Z],
      [-W, H, Z],
    ],
    {
      n: [0, 0, 1],
      uv: [
        [-W, 1],
        [W, 1],
        [W, H],
        [-W, H],
      ],
    },
  );
  for (const s of [-1, 1])
    b.face(
      [
        [s * W, 1.05, 3],
        [s * W, 1.05, Z],
        [s * W, H, Z],
        [s * W, H, 3],
      ],
      {
        n: [-s, 0, 0],
        uv: [
          [0, 1],
          [6.7, 1],
          [6.7, H],
          [0, H],
        ],
      },
    );
  b.as(M.wood, wood, 0.5).box(-W, 0, Z, W, 1.0, Z + 0.06);
  b.as(M.gilt, gold, 0.6)
    .box(-W, 1.0, Z, W, 1.05, Z + 0.11)
    .box(-W, H - 0.32, Z, W, H - 0.28, Z + 0.05);
  b.as(M.stone, lin('#d9c49a'), 0.2).run(
    CORNICE.map((r) => [r[0] * 0.8, r[1] * 0.7, r[2]]),
    line_([-W, H, Z], [W, H, Z], [0, 0, 1], [0, 1, 0], 3),
  );
  b.as(M.stone, lin('#e0cfaa'), 0.1).face(
    [
      [-W, H + 0.2, Z + 0.3],
      [W, H + 0.2, Z + 0.3],
      [W, H + 1.3, Z + 2.2],
      [-W, H + 1.3, Z + 2.2],
    ],
    { n: [0, -0.6, 0.8] },
  );
  b.as(M.dusk, [0.05, 0.1, 0.19], 0).box(-W, H + 1.3, Z + 2.2, W, H + 1.35, 3);
  b.as(M.iron, lin('#2a221b'), 0.3);
  for (let x = -W; x < W; x += 0.8) b.box(x - 0.025, H + 1.26, Z + 2.2, x + 0.025, H + 1.31, 3);
  // a doorway on the dark side, and a stair with a lamp on it, for anyone who looks left
  b.as(M.wood, wood, 0.5)
    .box(-4.0, 0, Z, -3.78, 3.5, Z + 0.2)
    .box(-2.42, 0, Z, -2.2, 3.5, Z + 0.2)
    .box(-4.1, 3.5, Z, -2.1, 3.8, Z + 0.26);
  b.as(M.slate, [0.008, 0.007, 0.006], 0).box(-3.78, 0, Z + 0.01, -2.42, 3.5, Z + 0.02);
  b.as(M.lamp, [0.55, 0.3, 0.12], 0);
  bead(b, -3.0, 2.3, Z + 0.05, 0.06, 1.3, 20);
  HUNG.forEach(([x, y, w, h, i], n) => {
    const k = n ? 0.8 : 1.05;
    frame(b, x, y, w, h, Z + 0.015, n % 2 ? M.wood : M.gilt, n % 2 ? lin('#5a3018') : gold, k);
    const q = Math.min(w, h * 1.12) * 0.5;
    wing(b, i, 1, q, 0.22, [x, y + 0.02, Z + 0.06]);
    wing(b, i, -1, q, 0.22, [x, y + 0.02, Z + 0.06]);
    nib(b, x, y + 0.02, Z + 0.085, q * 0.95);
    b.as(M.gilt, gold, 0.8).box(
      x - 0.13,
      y - h / 2 + 0.035,
      Z + 0.02,
      x + 0.13,
      y - h / 2 + 0.085,
      Z + 0.028,
    );
    b.as(M.gilt, gold, 0.8)
      .tube(
        curve(
          [
            [x, y + h / 2 + 0.1 * k, Z + 0.05, 0.01],
            [x, y + h / 2 + 0.24, Z + 0.14, 0.01],
            [x, y + h / 2 + 0.25, Z + 0.3, 0.01],
          ],
          6,
        ),
        { seg: 6 },
      )
      .tube(
        [
          [x - w * 0.28, y + h / 2 + 0.245, Z + 0.31, 0.024],
          [x + w * 0.28, y + h / 2 + 0.245, Z + 0.31, 0.024],
        ],
        { seg: 8 },
      );
    b.as(M.lamp, [0.62, 0.42, 0.22], 0).box(
      x - w * 0.26,
      y + h / 2 + 0.215,
      Z + 0.3,
      x + w * 0.26,
      y + h / 2 + 0.222,
      Z + 0.325,
    );
  });
  // a bench nobody sits on, a ladder that has been left
  b.as(M.wood, lin('#5b3520'), 0.5);
  for (const s of [-1, 1])
    b.tube(
      [
        [-0.92 + s * 0.2, 0, Z + 0.9, 0.026],
        [-0.92 + s * 0.16, 3.9, Z + 0.1, 0.022],
      ],
      { seg: 7 },
    );
  for (let i = 1; i < 12; i++) {
    const t = i / 12;
    b.tube(
      [
        [-0.92 - mix(0.2, 0.16, t), 3.9 * t, mix(Z + 0.9, Z + 0.1, t), 0.017],
        [-0.92 + mix(0.2, 0.16, t), 3.9 * t, mix(Z + 0.9, Z + 0.1, t), 0.017],
      ],
      { seg: 6 },
    );
  }
  const L = new Mason(),
    R = new Mason(),
    body = new Mason();
  wing(R, 1, 1, 0.2, 0.1);
  wing(L, 1, -1, 0.2, 0.1);
  nib(body, 0, 0, 0.012, 0.19);
  return {
    mesh: b.done(),
    kit: { L: L.done(), R: R.done(), body: body.done() },
    paint: mothPaint,
    yaw: 0,
    at: [0.05, 0, 0],
    phone: [1.62, -1.1, 0],
    sun: [0.3, 0.8, 0.52],
    see: [[0, 2, -2], 7, 24],
    map: 2048,
    focus: [3.4, 0.0034],
    near: {
      sun: [0.55, 0.5, 0.46],
      lamp: [1.25, 1.12, 0.92],
      sky: [0.05, 0.055, 0.05],
      up: [0.05, 0.05, 0.044],
      down: [0.04, 0.032, 0.02],
    },
    light: {
      uSunC: [0.5, 0.5, 0.55],
      uUp: [0.05, 0.056, 0.052],
      uDown: [0.036, 0.032, 0.022],
      uSkyC: [0.02, 0.025, 0.03],
      uWin: [0, 9, 0, 1],
      uFogC: [0.03, 0.035, 0.026],
      uFog: [0.01, 0, 0.004, 0],
    },
    points: (T, c) => {
      const p = c.pick ?? -1,
        k = (i) => (p < 0 ? 1 : p === i ? 1.9 : 0.5);
      return [
        [0, 1.0],
        [1, 0.62],
        [2, 0.62],
        [4, 0.55],
      ].map(([i, a]) => {
        const [x, y, , h] = HUNG[i === 2 && p === 3 ? 3 : i];
        const g = a * k(i === 2 && p === 3 ? 3 : i);
        return { p: [x, y + h / 2 + 0.12, Z + 0.52], c: [1.75 * g, 1.22 * g, 0.66 * g], r: 0.3 };
      });
    },
    // one of them was only asleep
    movers: (T, c) => {
      const t = T * 0.45 + 2,
        near = c.fixed ? 0 : 0.5 + 0.5 * Math.sin(T * 0.11),
        p = [
          mix(0.72 + Math.sin(t) * 1.0, 1.15, 0) - 0.25 * near,
          2.18 + Math.sin(t * 1.7) * 0.42,
          -1.7 + Math.cos(t * 1.13) * 0.8,
        ],
        a = Math.sin(T * 17) * 0.85 + 0.15,
        y = Math.sin(t + 1) * 0.9,
        base = Q.mul(Q.of([0, 1, 0], y), Q.of([1, 0, 0], -0.9)),
        w = (s) => ({ t: p, q: Q.mul(base, Q.of([0, 1, 0], -s * a)) });
      return [
        { k: 'R', m: mat(w(1)) },
        { k: 'L', m: mat(w(-1)) },
        { k: 'body', m: mat({ t: p, q: base }) },
      ];
    },
  };
}
