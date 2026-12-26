/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// What somebody left standing in the hall: the roof beams, a bench, ladders, a crate and the reels all that thread came off.
import * as T from './kit/three.min.js';
import { V, at, join, box, can, ring, turn, pipe, paint } from './kit/geo.js';
import { rng } from './kit/shape.js';
import { HALL } from './picture.js';

const OAK = [0.3, 0.17, 0.085],
  PAINT = [0.66, 0.6, 0.5],
  PINE = [0.62, 0.43, 0.24],
  IRON = [0.045, 0.047, 0.052],
  THREADS = [
    [0.8, 0.06, 0.02],
    [1, 0.33, 0.01],
    [0.02, 0.12, 0.62],
    [0, 0.28, 0.2],
    [0.85, 0.8, 0.68],
    [0.02, 0.025, 0.05],
    [0.9, 0.55, 0.02],
  ];
const P = (g, c, rough = 0.5, metal = 0) => paint(g, new T.Color(...c), rough, metal),
  rod = (a, b, r, n = 7) =>
    pipe(
      [
        V(...a),
        V(...b)
          .add(V(...a))
          .multiplyScalar(0.5),
        V(...b),
      ],
      r,
      n,
      1,
    ),
  put = (L, x, y, z, ry = 0) => at(join(L), x, y, z, 0, ry, 0);
const bench = (w = 2.8) => {
  const L = [];
  for (const z of [-0.15, 0, 0.15]) L.push(P(at(box(w, 0.055, 0.135, 0.012, 2), 0, 0.455, z), OAK, 0.32));
  for (const x of [-w * 0.38, w * 0.38]) {
    L.push(P(at(box(0.05, 0.06, 0.44, 0.01, 1), x, 0.4, 0), IRON, 0.4, 0.8));
    for (const s of [-1, 1])
      L.push(
        P(
          pipe(
            [V(x, 0.39, s * 0.17), V(x, 0.22, s * 0.11), V(x, 0.05, s * 0.2), V(x, 0.012, s * 0.27)],
            0.018,
            8,
            14,
          ),
          IRON,
          0.4,
          0.8,
        ),
      );
    L.push(P(rod([x, 0.16, -0.13], [x, 0.16, 0.13], 0.01), IRON, 0.4, 0.8));
  }
  L.push(P(rod([-w * 0.38, 0.16, 0], [w * 0.38, 0.16, 0], 0.012), IRON, 0.4, 0.8));
  return L;
};
// a trestle ladder, open: two sides that lean on each other
const trestle = (h = 2.7) => {
  const L = [],
    sp = 0.24,
    k = 0.3;
  for (const s of [-1, 1]) {
    for (const x of [-1, 1]) {
      const a = at(
        box(0.042, h * 1.03, 0.075, 0.006, 1),
        x * (0.24 + 0.05),
        h / 2,
        s * h * k * 0.5,
        -s * Math.atan(k),
      );
      L.push(P(a, PINE, 0.6));
    }
    for (let i = 1; i * sp < h * 0.97; i++) {
      const y = i * sp;
      if (s > 0) L.push(P(at(box(0.54, 0.028, 0.1, 0.005, 1), 0, y, s * (h - y) * k), PINE, 0.6));
      else if (i % 3 === 1)
        L.push(P(at(can(0.016, 0.016, 0.54, 8), 0, y, s * (h - y) * k, 0, 0, Math.PI / 2), PINE, 0.6));
    }
  }
  L.push(P(at(box(0.66, 0.035, 0.34, 0.008, 1), 0, h + 0.02, 0), PINE, 0.55));
  for (const x of [-0.3, 0.3])
    L.push(P(rod([x, h * 0.38, h * 0.62 * k], [x, h * 0.38, -h * 0.62 * k], 0.008), IRON, 0.4, 0.8));
  return L;
};
const ladder = (h) => {
  const L = [];
  for (const x of [-0.21, 0.21]) L.push(P(at(box(0.038, h, 0.078, 0.006, 1), x, h / 2, 0), PINE, 0.6));
  for (let y = 0.28; y < h - 0.1; y += 0.28)
    L.push(P(at(can(0.016, 0.016, 0.42, 8), 0, y, 0, 0, 0, Math.PI / 2), PINE, 0.55));
  return L;
};
// thread on a cone, or on a wooden reel
const cone = (c) => [
  P(
    turn(
      [
        [0, 0.0],
        [0.062, 0],
        [0.066, 0.012],
        [0.062, 0.03],
        [0.034, 0.19],
        [0.03, 0.2],
        [0, 0.2],
      ],
      12,
    ),
    c,
    0.75,
  ),
  P(at(can(0.014, 0.016, 0.23, 10), 0, 0.112, 0), PINE, 0.6),
];
const reel = (c, r = 0.16, h = 0.26) => [
  P(at(can(r, r, 0.03, 18), 0, 0.015, 0), PINE, 0.55),
  P(at(can(r, r, 0.03, 18), 0, h - 0.015, 0), PINE, 0.55),
  P(at(can(r * 0.74, r * 0.74, h - 0.06, 18), 0, h / 2, 0), c, 0.8),
  P(at(can(r * 0.16, r * 0.16, h + 0.012, 10), 0, h / 2, 0), IRON, 0.5),
];
const crate = (w = 0.72, h = 0.46, d = 0.5) => {
  const L = [];
  for (const z of [-1, 1])
    for (const i of [0, 1, 2])
      L.push(P(at(box(w, h / 3 - 0.02, 0.016, 0.003, 1), 0, (h * (i + 0.5)) / 3, (z * d) / 2), PINE, 0.7));
  for (const x of [-1, 1])
    for (const i of [0, 1, 2])
      L.push(P(at(box(0.016, h / 3 - 0.02, d, 0.003, 1), (x * w) / 2, (h * (i + 0.5)) / 3, 0), PINE, 0.7));
  L.push(P(at(box(w, 0.016, d, 0.003, 1), 0, h - 0.02, 0), PINE, 0.7));
  return L;
};
// a drum of cord on a stand
const drum = (c) => {
  const L = [];
  for (const x of [-0.34, 0.34]) {
    L.push(
      P(at(can(0.46, 0.46, 0.035, 36), x, 0.56, 0, 0, 0, Math.PI / 2), PINE, 0.6),
      P(at(ring(0.44, 0.012, 30, 4), x * 1.06, 0.56, 0, 0, Math.PI / 2), IRON, 0.4, 0.8),
    );
    for (const s of [-1, 1])
      L.push(P(rod([x * 1.24, 0.56, 0], [x * 1.24, 0, s * 0.34], 0.022), IRON, 0.45, 0.7));
    L.push(P(rod([x * 1.24, 0.02, -0.34], [x * 1.24, 0.02, 0.34], 0.02), IRON, 0.45, 0.7));
  }
  L.push(
    P(
      at(
        turn(
          Array.from({ length: 27 }, (_, i) => [0.33 + (i & 1) * 0.01, -0.32 + (i / 26) * 0.64]),
          30,
        ),
        0,
        0.56,
        0,
        0,
        0,
        Math.PI / 2,
      ),
      c,
      0.8,
    ),
    P(at(can(0.03, 0.03, 1, 10), 0, 0.56, 0, 0, 0, Math.PI / 2), IRON, 0.4, 0.8),
  );
  return L;
};

export function props() {
  const r = rng(3),
    L = [],
    th = (i) => THREADS[i % THREADS.length];
  L.push(
    put(bench(), 9.7, 0, -1.9, Math.PI / 2),
    put(bench(2.4), 1.6, 0, -13.7, 0),
    put(bench(2.4), -3.6, 0, 13.4, 0.05),
  );
  L.push(
    put(trestle(), 7.3, 0, -12.7, 0.5),
    at(join(ladder(5.6)), -11.45, 0, 7.75, 0, Math.PI / 2, 0)
      .applyMatrix4(new T.Matrix4().makeTranslation(11.45, 0, 0))
      .applyMatrix4(new T.Matrix4().makeRotationZ(0.19))
      .applyMatrix4(new T.Matrix4().makeTranslation(-11.45, 0, 0)),
  );
  L.push(put(crate(), 5.7, 0, -13.1, 0.3));
  for (let i = 0; i < 9; i++)
    L.push(
      put(cone(th(i)), 5.45 + (i % 4) * 0.17 + r() * 0.03, 0.455, -13.27 + (i >> 2) * 0.17 + r() * 0.03),
    );
  for (let i = 0; i < 6; i++)
    L.push(
      put(
        reel(th(i * 3 + 1), 0.13 + r() * 0.05, 0.2 + r() * 0.1),
        4.5 - r() * 1.1 + (i & 1) * 0.3,
        0,
        -13.5 + r() * 1.3,
      ),
    );
  L.push(
    put(drum(th(1)), -11, 0, -7.8, 1.45),
    put(drum(th(2)), -10.9, 0, -9.3, 1.7),
    put(drum(th(0)), 9.4, 0, 12.6, 0.4),
    put(reel(th(6), 0.2, 0.32), 8.4, 0, 13.1),
    put(reel(th(3), 0.17, 0.28), 8.1, 0, 12.4),
  );
  L.push(put(crate(0.8, 0.5, 0.5), -10.4, 0, 13.3, -0.4));
  for (let i = 0; i < 7; i++)
    L.push(put(cone(th(i * 2 + 1)), -10.65 + (i % 4) * 0.17, 0.495, 13.15 + (i >> 2) * 0.18));
  const g = join(L);
  g.computeBoundingSphere();
  return g;
}
export function beams() {
  const L = [],
    len = HALL.x1 - HALL.x0,
    mid = (HALL.x0 + HALL.x1) / 2;
  for (let z = -13.5; z < 14; z += 4.5)
    L.push(P(at(box(len, 0.62, 0.3, 0.02, 1), mid, HALL.y - 0.31, z), PAINT, 0.7));
  for (const x of [-8.6, -4.2, 0.2, 4.6])
    L.push(P(at(box(0.16, 0.22, HALL.z1 - HALL.z0, 0.01, 1), x, HALL.y - 0.73, 0), PAINT, 0.7));
  return join(L);
}
// the little wooden reels the threads run over, up under the beams. one unit is one metre
export const pulley = () =>
  join([
    P(at(can(0.085, 0.085, 0.014, 9), 0, 0, -0.034, Math.PI / 2), PAINT, 0.5),
    P(at(can(0.05, 0.05, 0.056, 6, true), 0, 0, 0, Math.PI / 2), [0.82, 0.78, 0.7], 0.8),
    P(at(can(0.085, 0.085, 0.014, 9), 0, 0, 0.034, Math.PI / 2), PAINT, 0.5),
  ]);
