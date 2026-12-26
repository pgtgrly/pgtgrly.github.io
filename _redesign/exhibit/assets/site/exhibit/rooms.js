/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The rooms after the great hall: iron and glass at dusk, the green room, the round room, the storeroom.
import { Mason, M } from './mason.js';
import { nave, lin } from './halls.js';
import { rng } from './clay.js';
import { loaded } from '../faces.js';
import { bead } from './trim.js';
import { iron } from './glasshouse.js';
import { green } from './greenroom.js';
import { rotunda } from './round.js';

await loaded;

// ---- the storeroom
function store() {
  const b = new Mason(),
    W = 4.0,
    z0 = 3,
    L = -14,
    br = lin('#8c4f38'),
    pine = lin('#c29456'),
    r = rng(12);
  b.as(M.stone, lin('#6d6258'), 0.15).face(
    [
      [-W, 0, z0],
      [W, 0, z0],
      [W, 0, L],
      [-W, 0, L],
    ],
    {
      n: [0, 1, 0],
      uv: [
        [0, 0],
        [8, 0],
        [8, 17],
        [0, 17],
      ],
    },
  );
  for (let i = 0; i < 4; i++) {
    const Z = z0 - i * 4.4;
    const id = [];
    b.as(M.brick, br, 0.1);
    for (let k = 0; k <= 26; k++) {
      const a = (k / 26) * Math.PI,
        x = Math.cos(a) * W,
        y = 1.7 + Math.sin(a) * 2.5;
      id.push([0, 1].map((j) => b.p(x, y, Z - j * 4.4, -Math.cos(a), -Math.sin(a), 0, Z - j * 4.4, a * 3.3)));
    }
    for (let k = 0; k < 26; k++) b.quad(id[k][0], id[k][1], id[k + 1][1], id[k + 1][0]);
    const p = [];
    for (let k = 0; k <= 26; k++) {
      const a = (k / 26) * Math.PI;
      p.push({
        p: [Math.cos(a) * W, 1.7 + Math.sin(a) * 2.5, Z - 4.4],
        out: [-Math.cos(a), -Math.sin(a), 0],
        up: [0, 0, 1],
        u: a * 3.3,
      });
    }
    b.as(M.brick, lin('#9c5c40'), 0.1).run(
      [
        [0, -0.3],
        [0.18, -0.3],
        [0.18, 0.3],
        [0, 0.3],
      ],
      p,
    );
    for (const s of [-1, 1]) {
      b.as(M.brick, br, 0.1).face(
        [
          [s * W, 0, Z],
          [s * W, 0, Z - 4.4],
          [s * W, 1.7, Z - 4.4],
          [s * W, 1.7, Z],
        ],
        {
          n: [-s, 0, 0],
          uv: [
            [0, 0],
            [4.4, 0],
            [4.4, 1.7],
            [0, 1.7],
          ],
        },
      );
      b.box(s * W - 0.3, 0, Z - 4.7, s * W + 0.3, 1.7, Z - 4.1);
    }
  }
  b.as(M.brick, br, 0.1).box(-W, 0, L - 0.1, W, 4.3, L);
  b.as(M.wood, lin('#4a3422'), 0.3).box(-1.1, 0, L, 1.1, 2.9, L + 0.1);
  b.as(M.lamp, [0.5, 0.3, 0.14], 0).box(-1.05, 0.0, L + 0.1, 1.05, 0.03, L + 0.14);
  const crate = (x, y, z, w, h, d, t) => {
    b.put([x, y, z], t).as(
      M.plank,
      pine.map((v) => v * (0.7 + 0.4 * r())),
      0.1,
    );
    const n = Math.round(h / 0.22);
    for (let i = 0; i < n; i++)
      b.box(-w / 2, (i * h) / n + 0.006, -d / 2, w / 2, ((i + 1) * h) / n - 0.006, d / 2);
    b.as(
      M.plank,
      pine.map((v) => v * 0.8),
      0.1,
    );
    for (const s of [-1, 1]) {
      b.box(
        (s * w) / 2 - 0.06 * (s > 0 ? 2 : 0),
        0,
        d / 2,
        (s * w) / 2 + 0.06 * (s < 0 ? 2 : 0),
        h,
        d / 2 + 0.025,
      );
      b.box(-w / 2, s > 0 ? h - 0.12 : 0, d / 2 + 0.003, w / 2, s > 0 ? h : 0.12, d / 2 + 0.03);
    }
    b.put();
  };
  crate(2.6, 0, -4.1, 1.5, 1.3, 1.3, -0.2);
  crate(2.45, 1.3, -4.2, 1.1, 0.9, 1.0, 0.1);
  crate(3.1, 0, -6.6, 1.3, 2.1, 1.2, 0.1);
  crate(-2.7, 0, -4.8, 1.6, 1.5, 1.2, 0.25);
  crate(-2.6, 1.5, -4.9, 1.0, 0.7, 0.9, -0.1);
  crate(-3.0, 0, -8, 1.5, 1.9, 1.2, 0);
  crate(2.6, 0, -9.6, 1.6, 1.2, 1.4, 0.2);
  crate(1.2, 0, -7.6, 0.9, 0.8, 0.9, 0.5);
  // under the dust sheets
  b.as(M.plain, lin('#b9ad98'), 0);
  for (const [x, z, k] of [
    [0.35, -5.6, 1],
    [-1.2, -7.4, 1.25],
    [1.6, -11, 1.1],
  ])
    b.lathe(
      [
        [0.62, 0],
        [0.55, 0.3],
        [0.44, 0.9],
        [0.4, 1.3],
        [0.3, 1.55],
        [0.24, 1.7],
        [0.25, 1.95],
        [0.14, 2.15],
        [0.01, 2.2],
      ].map(([q, y]) => [q * k, y * k]),
      { x, z, seg: 60, flute: 17 },
    );
  b.as(M.iron, [0.02, 0.02, 0.02], 0.4)
    .tube(
      [
        [0.95, 4.1, -2.9, 0.006],
        [0.95, 2.98, -2.9, 0.006],
      ],
      { seg: 4 },
    )
    .lathe(
      [
        [0.03, 2.9],
        [0.035, 2.98],
        [0.01, 3.0],
      ],
      { x: 0.95, z: -2.9, seg: 10 },
    );
  b.as(M.lamp, [2.6, 1.7, 0.8], 0);
  bead(b, 0.95, 2.82, -2.9, 0.062, 1.3, 14);
  return {
    mesh: b.done(),
    yaw: 0.06,
    at: [0.1, 0, 0],
    sun: [0.16, 0.8, -0.55],
    see: [[0, 2, -4], 7, 24],
    map: 1536,
    focus: [2.0, 0.0042],
    near: {
      sun: [2.2, 1.4, 0.7],
      lamp: [1.05, 0.88, 0.62],
      sky: [0.05, 0.035, 0.02],
      up: [0.03, 0.022, 0.014],
      down: [0.03, 0.018, 0.01],
    },
    light: {
      uSunC: [0, 0, 0],
      uUp: [0.018, 0.015, 0.012],
      uDown: [0.02, 0.013, 0.008],
      uSkyC: [0, 0, 0],
      uWin: [1, 3, -3, 0],
      uFogC: [0.03, 0.018, 0.009],
      uFog: [0.03, 0, 0, 0],
    },
    points: (T) => {
      const s = Math.sin(T * 1.1) * 0.05;
      return [
        { p: [0.95 + s, 2.72, -2.85], c: [5.2, 3.3, 1.55], r: 0.35 },
        { p: [-1.5, 2.6, -9], c: [2.0, 1.2, 0.5], r: 0.5 },
        { p: [1.5, 2.8, -12], c: [1.6, 0.9, 0.4], r: 0.5 },
        { p: [0, -9, 0], c: [0, 0, 0], r: 1 },
      ];
    },
    folk: () => [],
  };
}
// the front of the crate, lowered over the glass from outside. `gap` is where it does not quite close
export function planks(lo, hi, hx, gap, hole) {
  const b = new Mason(),
    r = rng(8),
    pine = lin('#a8865c'),
    rows = [];
  let y = lo - 0.1;
  while (y < gap[0] - 0.02) {
    const h = Math.min(0.155 + r() * 0.05, gap[0] - y);
    rows.push([y, y + h]);
    y += h;
  }
  y = gap[1];
  while (y < hi + 0.25) {
    const h = 0.16 + r() * 0.05;
    rows.push([y, y + h]);
    y += h;
  }
  rows.forEach(([a, c], i) => {
    const t = (r() - 0.5) * 0.006,
      tone = 0.55 + 0.5 * r(),
      warm = r() * 0.22,
      col = pine.map((v, k) => v * tone * (1 + warm * (1 - k)));
    b.as(M.plank, col, 0.25);
    b.face(
      [
        [-hx * 1.3, a + 0.004 + t, -0.035],
        [hx * 1.3, a + 0.004 - t, -0.035],
        [hx * 1.3, c - 0.004 - t, -0.035],
        [-hx * 1.3, c - 0.004 + t, -0.035],
      ],
      {
        n: [0, 0, 1],
        uv: [
          [-hx * 1.3, a],
          [hx * 1.3, a],
          [hx * 1.3, c],
          [-hx * 1.3, c],
        ],
      },
    );
    for (const [q, n] of [
      [c - 0.004, [0, 1, 0]],
      [a + 0.004, [0, -1, 0]],
    ])
      b.face(
        [
          [-hx * 1.3, q, -0.035],
          [hx * 1.3, q, -0.035],
          [hx * 1.3, q, -0.062],
          [-hx * 1.3, q, -0.062],
        ],
        { n, ao: [0.7, 0.7, 1, 1] },
      );
    b.as(M.iron, [0.05, 0.045, 0.04], 0.5);
    for (const x of [-hx * 0.86, -hx * 0.82, hx * 0.84, hx * 0.88])
      b.box(
        x - 0.004,
        (a + c) / 2 - 0.004 + (r() - 0.5) * 0.05,
        -0.036,
        x + 0.004,
        (a + c) / 2 + 0.004 + (r() - 0.5) * 0.01,
        -0.0335,
      );
  });
  b.as(
    M.plank,
    pine.map((v) => v * 0.7),
    0.2,
  );
  for (const x of [-hx * 0.84, hx * 0.86]) b.box(x - 0.055, lo - 0.1, -0.1, x + 0.055, hi + 0.3, -0.064);
  return b.done();
}
export const ROOMS = [nave, iron, green, rotunda, store];
