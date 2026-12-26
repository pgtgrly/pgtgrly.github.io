/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The shapes a truck is put together from: studs, wheels, and the cupboard-top outline of its crown.
import * as T from '../kit/three.min.js';
import { at, box, can, join, paint, pipe, turn, V } from '../kit/geo.js';
import { TAU } from '../kit/shape.js';

export const plane = (w, h) => new T.PlaneGeometry(w, h);
export const dome = (r, x, y, z = 0, q = [9, 5]) => {
  const g = new T.SphereGeometry(r, q[0], q[1], 0, TAU, 0, Math.PI / 2);
  g.rotateX(Math.PI / 2);
  g.translate(x, y, z);
  return g;
};
export const wheel = (() => {
  const tyre = turn(
      [
        [0.3, -0.13],
        [0.47, -0.14],
        [0.515, -0.11],
        [0.525, 0],
        [0.515, 0.11],
        [0.47, 0.14],
        [0.3, 0.13],
      ],
      36,
    ),
    lugs = [];
  for (let i = 0; i < 30; i++) lugs.push(at(box(0.05, 0.02, 0.24), 0, 0.525, 0, 0, i % 2 ? 0.4 : -0.4, 0));
  const L = lugs.map((g, i) => {
    const a = (i / 30) * TAU;
    g.rotateX(0);
    const q = new T.Matrix4().makeRotationZ(a);
    g.applyMatrix4(new T.Matrix4().makeRotationY(Math.PI / 2));
    g.applyMatrix4(new T.Matrix4().makeRotationX(0));
    return g.applyMatrix4(q);
  });
  tyre.rotateX(Math.PI / 2);
  const t = join([tyre, ...L]);
  t.rotateY(Math.PI / 2);
  const hub = join([
    paint(at(can(0.3, 0.3, 0.2, 26), 0, 0, 0, 0, 0, Math.PI / 2), '#c9141b', 0.3),
    paint(at(can(0.2, 0.24, 0.24, 22), 0, 0, 0, 0, 0, Math.PI / 2), '#ffc917', 0.3),
    paint(at(can(0.09, 0.12, 0.34, 16), 0, 0, 0, 0, 0, Math.PI / 2), '#dfe4ea', 0.1, 1),
    ...Array.from({ length: 8 }, (_, i) =>
      paint(
        at(
          can(0.022, 0.022, 0.29, 6),
          0,
          Math.cos((i / 8) * TAU) * 0.165,
          Math.sin((i / 8) * TAU) * 0.165,
          0,
          0,
          Math.PI / 2,
        ),
        '#dfe4ea',
        0.1,
        1,
      ),
    ),
  ]);
  return [t, hub];
})();
// an outline like the top of a painted cupboard
const ogee = (w, h) => {
  const s = new T.Shape(),
    W = w / 2;
  s.moveTo(-W, 0);
  s.lineTo(W, 0);
  s.lineTo(W, h * 0.42);
  s.bezierCurveTo(W * 0.9, h * 0.42, W * 0.86, h * 0.62, W * 0.7, h * 0.6);
  s.bezierCurveTo(W * 0.5, h * 0.58, W * 0.5, h * 0.84, W * 0.3, h * 0.82);
  s.bezierCurveTo(W * 0.16, h * 0.82, W * 0.12, h, 0, h);
  s.bezierCurveTo(-W * 0.12, h, -W * 0.16, h * 0.82, -W * 0.3, h * 0.82);
  s.bezierCurveTo(-W * 0.5, h * 0.84, -W * 0.5, h * 0.58, -W * 0.7, h * 0.6);
  s.bezierCurveTo(-W * 0.86, h * 0.62, -W * 0.9, h * 0.42, -W, h * 0.42);
  s.closePath();
  return s;
};
export const crownG = (w, h) => {
  const g = new T.ExtrudeGeometry(ogee(w, h), { depth: 0.05, bevelEnabled: false, curveSegments: 16 }),
    p = g.attributes.position,
    u = g.attributes.uv;
  for (let i = 0; i < p.count; i++) u.setXY(i, p.getX(i) / w + 0.5, p.getY(i) / h);
  return g;
};
export const rim = (w, h, r, z) => {
  const pts = ogee(w, h)
    .getPoints(16)
    .map((p) => V(p.x, p.y, z))
    .slice(1);
  return pipe(pts, r, 6, 120);
};
