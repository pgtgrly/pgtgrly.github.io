/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Shape the whole meadow in the same pool of workers that grows the coat.
import { rng, mix, smooth } from './gl.js';
import { smin, smax, egg, bone, ball, fbm, noise } from '../kit/shape.js';
import { blocks } from './blocks.js';

import { nose, toHead, NOSE } from './beast.js';
import { botch, fetch } from './crew.js';
import { block, Heap } from './heap.js';
/* ---- small things ---- */
const land = (x, z) => {
  const d = Math.max(0, Math.hypot(x - 22, (z - 4) * 1.15) - 30);
  return (
    (d * 0.05 +
      3.2 * smooth(0, 50, d) * noise(x * 0.025, 0, z * 0.025) +
      1.2 * smooth(4, 30, d) * noise(x * 0.07, 3, z * 0.07)) *
    smooth(0, 14, d)
  );
};
function bomb() {
  const cap = [0.55, 0.83],
    st = [1.42, 1.8];
  return new Heap()
    .shape(
      (x, y, z) => {
        let d = ball(x, y, z, 0, 0, 0, 1);
        const a = x * cap[0] + y * cap[1],
          r = Math.hypot(x - a * cap[0], y - a * cap[1], z);
        d = Math.min(d, smax(r - 0.36, Math.abs(a - 1.08) - 0.2, 0.05));
        d = Math.min(
          d,
          bone(x, y, z, 0.68, 1.03, 0, 0.94, 1.44, 0, 0.1, 0.085),
          bone(x, y, z, 0.94, 1.44, 0, 1.24, 1.6, 0, 0.085, 0.08),
          bone(x, y, z, 1.24, 1.6, 0, st[0], st[1], 0, 0.08, 0.07),
        );
        return d;
      },
      [-1.1, -1.1, -1.1],
      [1.6, 1.95, 1.1],
      0.07,
      (x, y, z) => {
        if (x * cap[0] + y * cap[1] > 1.34) return [0.55, 0.45, 0.33];
        const k = [
          [0.62, 0.5],
          [0.5, 0.36],
          [0.66, 0.3],
          [0.52, 0.12],
          [0.6, 0.06],
          [0.44, -0.1],
        ].map(([u, v]) => [Math.sin(u * 1.1) * Math.cos(v), Math.sin(v), Math.cos(u * 1.1) * Math.cos(v)]);
        for (let i = 0; i < 5; i++)
          if (bone(x, y, z, ...k[i], ...k[i + 1], 0.035, 0.035) < 0.01) return [0.96, 0.94, 0.9];
        return [0.045, 0.048, 0.058, 3];
      },
    )
    .done();
}
const spark = () =>
  new Heap()
    .shape(
      (x, y, z) => {
        let d = 9;
        for (let i = 0; i < 3; i++) {
          const a = (i * Math.PI) / 3;
          d = Math.min(
            d,
            bone(
              x,
              y,
              z,
              -Math.cos(a) * 0.34,
              -Math.sin(a) * 0.34,
              0,
              Math.cos(a) * 0.34,
              Math.sin(a) * 0.34,
              0,
              0.085,
              0.085,
            ),
          );
        }
        return d;
      },
      [-0.5, -0.5, -0.15],
      [0.5, 0.5, 0.15],
      0.05,
      () => [1, 0.55, 0.18, 4],
    )
    .done();
function sheep() {
  return new Heap()
    .shape(
      (x, y, z) => {
        let d = egg(x, y, z, 0, 0.3, 0, 0.27, 0.19, 0.17) - 0.035 * noise(x * 11, y * 11, z * 11);
        d = Math.min(d, egg(x, y, z, 0.31, 0.34, 0, 0.1, 0.075, 0.065));
        const m = Math.abs(z);
        return Math.min(d, bone(Math.abs(x + 0.01), y, m, 0.15, 0.18, 0.09, 0.15, 0.02, 0.09, 0.03, 0.025));
      },
      [-0.36, -0.03, -0.24],
      [0.46, 0.56, 0.24],
      0.038,
      (x, y) => (x > 0.24 || y < 0.13 ? [0.1, 0.09, 0.1] : [0.96, 0.93, 0.86]),
    )
    .done();
}
function bird() {
  return new Heap()
    .shape(
      (x, y, z) => smin(egg(x, y, z, 0, 0, 0, 0.06, 0.05, 0.15), ball(x, y, z, 0, 0.02, 0.15, 0.045), 0.04),
      [-0.1, -0.1, -0.24],
      [0.1, 0.1, 0.24],
      0.035,
      () => [0.22, 0.2, 0.24],
    )
    .tri(
      [
        [0.03, 0.02, 0.07],
        [0.03, 0.02, -0.08],
        [0.34, 0.02, -0.12],
        [0.3, 0.02, 0.02],
      ],
      [0.26, 0.24, 0.28],
      [0, 0, 1, 1],
    )
    .tri(
      [
        [-0.03, 0.02, 0.07],
        [-0.03, 0.02, -0.08],
        [-0.34, 0.02, -0.12],
        [-0.3, 0.02, 0.02],
      ],
      [0.26, 0.24, 0.28],
      [0, 0, 1, 1],
    )
    .done();
}
function house() {
  const roof = (x, y, z) => {
    const e = 1.02 - Math.abs(z) * 0.95;
    return smax(smax((y - 1.0 - e * 0.82) * 0.74, 1.0 - y - 0.06, 0.03), Math.abs(x) - 1.14, 0.03);
  };
  return new Heap()
    .shape(
      (x, y, z) => {
        let d = block(x, y, z, 0, 0.55, 0, 1, 0.58, 0.82, 0.03);
        d = smin(d, Math.max(roof(x, y, z), Math.abs(z) - 1.02), 0.01);
        d = Math.min(d, block(x, y, z, 0.58, 1.72, -0.18, 0.13, 0.42, 0.13, 0.02));
        d = Math.max(d, -block(x, y, z, -0.05, 0.4, 0.84, 0.17, 0.36, 0.06));
        d = Math.max(
          d,
          -Math.min(
            block(x, y, z, -0.62, 0.62, 0.84, 0.17, 0.17, 0.05),
            block(x, y, z, 0.56, 0.62, 0.84, 0.17, 0.17, 0.05),
          ),
        );
        d = Math.min(d, block(x, y, z, -0.05, 0.02, 1.0, 0.28, 0.04, 0.16, 0.01));
        return d;
      },
      [-1.3, -0.08, -1.15],
      [1.3, 2.3, 1.2],
      0.036,
      (x, y, z, nx, ny, nz) => {
        if (
          z > 0.74 &&
          z < 0.83 &&
          Math.abs(y - 0.62) < 0.17 &&
          (Math.abs(x + 0.62) < 0.17 || Math.abs(x - 0.56) < 0.17)
        )
          return Math.abs(Math.abs(x) - 0.59) < 0.022 || Math.abs(y - 0.62) < 0.02
            ? [0.3, 0.18, 0.1]
            : [1, 0.74, 0.36, 4];
        if (z > 0.7 && Math.abs(x + 0.05) < 0.17 && y < 0.76 && z < 0.83) return [0.16, 0.34, 0.36];
        if (y > 1.02 && !(Math.abs(x - 0.58) < 0.16 && Math.abs(z + 0.18) < 0.16))
          return [0.5, 0.2, 0.13].map((v) => v * (0.8 + 0.3 * noise(x * 7, y * 9, z * 9)));
        if (y > 1.1) return [0.55, 0.32, 0.24];
        return [0.93, 0.89, 0.8].map((v) => v * (0.94 + 0.1 * noise(x * 5, y * 5, z * 5)));
      },
    )
    .done();
}
function tree(seed, cell = 0.13) {
  const r = rng(seed),
    B = Array.from({ length: 6 }, (_, i) => [
      (r() - 0.5) * 0.7,
      0.95 + r() * 0.75,
      (r() - 0.5) * 0.7,
      0.34 + r() * 0.16,
    ]);
  return new Heap().shape(
    (x, y, z) => {
      let d = 9;
      for (const b of B) d = smin(d, ball(x, y, z, ...b), 0.12);
      d -= 0.09 * noise(x * 6 + seed, y * 6, z * 6);
      return Math.min(d, bone(x, y, z, 0, 0, 0, 0, 1.0, 0, 0.075, 0.05));
    },
    [-1, -0.04, -1],
    [1, 2.4, 1],
    cell,
    (x, y, z) =>
      y < 0.72 && Math.hypot(x, z) < 0.12
        ? [0.3, 0.21, 0.14]
        : [
            ...[0.36, 0.47, 0.21].map((v) => v * (0.66 + (0.34 * y) / 2 + 0.34 * noise(x * 4, y * 4, z * 4))),
            7,
          ],
  );
}
function snout() {
  const { f, min, max } = nose();
  return new Heap()
    .shape(f, min, max, 0.034, (x, y, z) => {
      const [a, b, c] = toHead(x, y, z),
        m = Math.abs(c),
        hole = smooth(
          0.13,
          0.06,
          bone(a, b, m, NOSE[0] + 0.26, NOSE[1] - 0.02, 0.2, NOSE[0] + 0.1, NOSE[1] - 0.1, 0.5, 0.02, 0.02),
        );
      return [
        ...[0.8, 0.43, 0.37].map((v, i) =>
          mix(v * (0.94 + 0.08 * noise(x * 14, y * 14, z * 14)), [0.16, 0.06, 0.06][i], hole),
        ),
        6,
      ];
    })
    .done();
}

function meadow(small) {
  const r = rng(77);
  let T = [tree(3), tree(8), tree(15)],
    h = new Heap(),
    n = 0;
  const spot = (x, z, s) => {
    h.copy(T[n++ % 3], [x, land(x, z) - 0.03, z], s, r() * 6.3);
  };
  for (const [x, z, s] of [
    [33.4, 11.2, 0.95],
    [38.6, 12.6, 1.15],
    [39.8, 14.8, 0.9],
    [37.6, 16.2, 0.8],
    [25.8, 12.4, 1.1],
    [24.2, 14.6, 0.9],
    [22.4, 13.4, 1.25],
    [19.6, 15.2, 1],
    [-3.4, 10, 1.2],
    [-4.6, 7.2, 1.35],
    [51.6, 9.4, 1.2],
    [53.4, 12.2, 1],
    [50.6, 3.6, 1.1],
  ])
    spot(x, z, s);
  const trees = h.done();
  h = new Heap();
  T = [tree(3, 0.19), tree(8, 0.19), tree(15, 0.19)];
  for (let i = 0; i < (small ? 80 : 160); i++) {
    const a = r() * 6.283,
      d = 30 + 60 * r() ** 0.8,
      x = 22 + Math.cos(a) * d,
      z = 4 - Math.abs(Math.sin(a)) * d * 0.95 - 6;
    if (noise(x * 0.05, 1, z * 0.05) < -0.25) continue;
    spot(x, z, 1.1 + r() * 1.1);
  }
  const woods = h.done();
  const g = new Heap(),
    N = small ? 60 : 90,
    at = (i, j) => {
      const u = (i / N - 0.5) * 2,
        v = (j / N - 0.5) * 2;
      return [22 + Math.sign(u) * Math.abs(u) ** 1.8 * 170, 0, 4 + Math.sign(v) * Math.abs(v) ** 1.8 * 170];
    };
  for (let j = 0; j <= N; j++)
    for (let i = 0; i <= N; i++) {
      const p = at(i, j),
        y = land(p[0], p[2]),
        e = 0.6,
        n = [land(p[0] - e, p[2]) - land(p[0] + e, p[2]), 2 * e, land(p[0], p[2] - e) - land(p[0], p[2] + e)],
        l = Math.hypot(...n),
        k = 0.75 + 0.35 * fbm(p[0] * 0.06, 0, p[2] * 0.06, 3),
        under = smooth(9, 4, Math.hypot((p[0] - 20) * 0.32, p[2] + 1));
      g.pos.push(p[0], y, p[2]);
      g.ex.push(...n.map((v) => (v / l) * 127), 0);
      g.col.push(0.45 * k * 255, 0.54 * k * 255, 0.235 * k * 255, 255 * (1 - 0.6 * under));
      g.prt.push(0, 0, 5, 0);
      if (i && j) {
        const a = j * (N + 1) + i;
        g.idx.push(a - N - 2, a - 1, a, a - N - 2, a, a - N - 1);
      }
    }
  return { trees, woods, ground: g.done() };
}
export function scenery(k, small, word) {
  if (k === 'sheep') return { sheep: sheep() };
  if (k === 'meadow') return meadow(small);
  if (k === 'hill') return { house: house(), snout: snout(), bird: bird(), sheep: sheep() };
  const crew = { dog: fetch(), robot: botch(), spark: spark() };
  if (word) {
    crew.bomb = bomb();
    blocks(word).forEach((mesh, i) => {
      if (mesh) crew['tile' + i] = mesh;
    });
  }
  return crew;
}
