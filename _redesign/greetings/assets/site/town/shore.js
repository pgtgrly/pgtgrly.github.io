/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// What stands in the water or floats on it: the lighthouse, the pier, two kinds of boat.
import * as T from '../kit/three.min.js';
import { TAU } from '../kit/shape.js';
import { at, ball, can, geo, pipe } from '../kit/geo.js';
import { INK } from '../paint.js';
import { dab, door, flats, house } from './build.js';

export function lighthouse() {
  const r = (y) => 2.3 - y * 0.085,
    out = [];
  for (let i = 0; i < 5; i++)
    out.push(
      dab(
        can(r(i * 2.5 + 2.5), r(i * 2.5), 2.5, 22).translate(0, i * 2.5 + 1.25, 0),
        i % 2 ? INK.coral : INK.cream,
        0.7,
      ),
    );
  out.push(
    dab(can(2, 1.8, 0.35, 22).translate(0, 12.7, 0), INK.navy, 0.4),
    dab(can(1, 1, 1.7, 14).translate(0, 13.7, 0), INK.butter, 0.5, 1),
    dab(new T.ConeGeometry(1.5, 1.4, 18).translate(0, 15.2, 0), INK.coral, 0.6),
    dab(ball(0.22, 8, 6).translate(0, 16, 0), INK.cream, 1),
    dab(new T.TorusGeometry(1.95, 0.05, 6, 24).rotateX(Math.PI / 2).translate(0, 13.5, 0), INK.navy),
    ...door(0, 0.1, 2.28, INK.teal, 0.9, 2),
    ...house({ w: 5, d: 4.4, porch: false }).map((g) => g.translate(-5.4, 0, 0.6)),
  );
  return out;
}

export function pier(long = 46) {
  const out = [dab(at(new T.BoxGeometry(long, 0.3, 3.6), long / 2, 1.5, 0), INK.stone)];
  for (let i = 0; i <= long / 4; i++)
    for (const s of [-1, 1])
      out.push(dab(can(0.17, 0.17, 4.6, 7).translate(i * 4, 0, s * 1.6), INK.bark, 0.6));
  for (const s of [-1, 1]) {
    out.push(dab(at(new T.BoxGeometry(long, 0.1, 0.1), long / 2, 2.6, s * 1.7), INK.cream));
    for (let i = 0; i <= long / 2; i++)
      out.push(dab(at(new T.BoxGeometry(0.1, 1, 0.1), i * 2, 2.1, s * 1.7), INK.cream));
  }
  const x = long + 4.6,
    n = 12;
  out.push(dab(can(6, 6, 0.4, n).translate(x, 1.5, 0), INK.stone, 0.2));
  for (let i = 0; i < n; i++) {
    const a = (i / n) * TAU,
      b = ((i + 1) / n) * TAU,
      e = (k, y, r) => [x + Math.cos(k) * r, y, Math.sin(k) * r];
    out.push(dab(can(0.12, 0.12, 3.6, 6).translate(...e(a, 3.4, 4.9)), INK.cream, 0.5));
    out.push(
      dab(
        flats([
          [e(b, 5.1, 5.9), e(a, 5.1, 5.9), [x, 8.6, 0]],
          [e(a, 4.6, 5.9), e(a, 5.1, 5.9), e(b, 5.1, 5.9), e(b, 4.6, 5.9)].reverse(),
        ]),
        i % 2 ? INK.cream : INK.coral,
      ),
    );
  }
  out.push(
    dab(can(0.05, 0.05, 3, 5).translate(x, 9.8, 0), INK.navy),
    dab(
      flats([
        [
          [x, 11.2, 0],
          [x + 2.2, 10.7, 0.3],
          [x, 10.2, 0],
        ],
        [
          [x, 10.2, 0],
          [x + 2.2, 10.7, 0.3],
          [x, 11.2, 0],
        ],
      ]),
      INK.butter,
    ),
  );
  for (const s of [-1, 1])
    for (const k of [0.2, 0.5, 0.8])
      out.push(dab(can(0.3, 0.3, 4, 8).translate(x + s * 5, 0, (k - 0.5) * 6), INK.bark, 0.6));
  return out;
}

const hull = (l, w, h, ink, lip = INK.cream) => {
  const P = [],
    I = [],
    n = 16,
    m = 8;
  for (let i = 0; i <= n; i++) {
    const t = i / n,
      k = Math.sin(Math.PI * Math.min(1, 0.12 + t * 0.94)) ** 0.6 * (t > 0.96 ? 0.2 : 1);
    for (let j = 0; j <= m; j++) {
      const a = (j / m) * Math.PI;
      P.push(
        (t - 0.5) * l,
        h * (0.9 + 0.25 * (t - 0.4) ** 2) - Math.sin(a) ** 0.7 * h,
        Math.cos(a) * w * 0.5 * k,
      );
    }
  }
  for (let i = 0; i < n; i++)
    for (let j = 0; j < m; j++) {
      const a = i * (m + 1) + j;
      I.push(a, a + 1, a + m + 1, a + 1, a + m + 2, a + m + 1);
    }
  const side = (s) => {
    const q = [];
    for (let i = 0; i <= n; i++) {
      const o = (i * (m + 1) + (s > 0 ? 0 : m)) * 3;
      q.push([P[o], P[o + 1], P[o + 2]]);
    }
    return q;
  };
  return [
    dab(geo(P, null, I), ink, 0.6, 0.6),
    dab(pipe(side(1), 0.05, 5, 30), lip, 0.5),
    dab(pipe(side(-1), 0.05, 5, 30), lip, 0.5),
  ];
};
export function sailboat(ink = INK.coral, cloth = INK.cream) {
  const sail = (a, b, c, bow) => {
    const P = [],
      I = [],
      n = 10;
    for (let i = 0; i <= n; i++)
      for (let j = 0; j <= n; j++) {
        const u = i / n,
          v = (j / n) * (1 - u);
        const k = bow * u * v * 5;
        P.push(...[0, 1, 2].map((q) => a[q] * (1 - u - v) + b[q] * u + c[q] * v + (q === 2 ? k : 0)));
      }
    for (let i = 0; i < n; i++)
      for (let j = 0; j < n; j++) {
        const o = i * (n + 1) + j;
        I.push(
          o,
          o + 1,
          o + n + 1,
          o + 1,
          o + n + 2,
          o + n + 1,
          o,
          o + n + 1,
          o + 1,
          o + 1,
          o + n + 1,
          o + n + 2,
        );
      }
    return geo(P, null, I);
  };
  const flat = (g) => {
    const N = g.attributes.normal;
    for (let i = 0; i < N.count; i++) N.setXYZ(i, -0.35, 0.25, 0.9);
    return g;
  };
  return [
    ...hull(5.4, 1.9, 0.9, ink),
    dab(at(new T.BoxGeometry(4.4, 0.08, 1.3), -0.1, 0.62, 0), INK.wood),
    dab(can(0.05, 0.07, 7, 6).translate(0.4, 4.2, 0), INK.wood, 0.5),
    dab(flat(sail([0.3, 1.3, 0], [0.3, 7.5, 0], [-2.6, 1.4, 0.3], 0.5)), cloth, 0.3),
    dab(flat(sail([0.55, 1.2, 0], [0.5, 6.6, 0], [2.5, 1, 0.1], 0.4)), INK.butter, 0.3),
  ];
}
export const canoe = (ink = INK.butter) => [
  ...hull(4.6, 1, 0.6, ink, INK.wood),
  dab(at(new T.BoxGeometry(0.3, 0.05, 0.8), 1, 0.45, 0), INK.wood),
  dab(at(new T.BoxGeometry(0.3, 0.05, 0.8), -1, 0.45, 0), INK.wood),
];
