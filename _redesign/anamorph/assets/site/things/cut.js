/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// What the things are cut out of: the usual shapes, more or less fine, and dipped.
import * as T from '../kit/three.min.js';
import * as G from '../kit/geo.js';
import { TAU } from '../kit/shape.js';

export const { V, at, join, geo, paint } = G;
let fine = 1; // how finely round things are cut: less for shadows and for the floor
/* everything made inside `make` is cut this finely: 1 is the best */
export function finely(detail, make) {
  fine = detail;
  const g = make();
  fine = 1;
  return g;
}
const cut = (n, least) => Math.max(least, Math.round(n * fine));
export const box = (w, h, d, r = 0, seg = 2) =>
    fine < 0.6 ? G.box(w, h, d) : G.box(w, h, d, r, fine < 0.95 ? 1 : seg),
  ball = (r = 1, a = 24, b = 16) => G.ball(r, cut(a, 6), cut(b, 4)),
  can = (a, b, h, n = 20, open = false) => G.can(a, b, h, cut(n, 4), open),
  ring = (R, r, a = 32, b = 12) => G.ring(R, r, cut(a, 8), cut(b, 3)),
  turn = (p, n = 32) => G.turn(p, cut(n, 7)),
  pipe = (p, r, sides = 8, steps = p.length * 4, shut) =>
    G.pipe(p, r, cut(sides, 3), steps < 2 ? steps : cut(steps, p.length), shut),
  sheet = (a, b, f) => G.sheet(a < 2 ? a : cut(a, 2), b < 2 ? b : cut(b, 2), f);
export const S = (g, k = 1, rough = 0.34, metal = 0) => paint(g, new T.Color(k, k, k), rough, metal); // k: how much of the dip shows. 1 is all of it
export const rod = (a, b, r = 0.012, n = 6) =>
  pipe([V(...a), V((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2), V(...b)], r, n, 1);
export const ext = (pts, d, bevel = 0.006, holes = [], curve = 1) => {
  const s = new T.Shape(pts.map((p) => new T.Vector2(...p)));
  s.holes = holes.map((h) => new T.Path(h.map((p) => new T.Vector2(...p))));
  const g = new T.ExtrudeGeometry(s, {
    depth: d - bevel * 2,
    bevelEnabled: bevel > 0 && fine > 0.6,
    bevelThickness: bevel,
    bevelSize: bevel,
    bevelOffset: -bevel,
    bevelSegments: curve,
    curveSegments: 6,
  });
  g.translate(0, 0, -d / 2 + bevel);
  return T.toCreasedNormals(g, 0.7);
}; // a flat shape with some thickness
export const spline = (pts, n0 = 40, shut = true, n = cut(n0, 8)) =>
  new T.CatmullRomCurve3(
    pts.map((p) => V(p[0], p[1], 0)),
    shut,
    'centripetal',
  )
    .getPoints(n)
    .slice(0, shut ? -1 : undefined)
    .map((p) => [p.x, p.y]);
export const loop = (rx, ry, n = 28, cx = 0, cy = 0) =>
  Array.from({ length: n }, (_, i) => [cx + Math.cos((i / n) * TAU) * rx, cy + Math.sin((i / n) * TAU) * ry]);
// a flat thing with a swelling face: w(y) is half its width, d(y) half its depth
export const swell = (y0, y1, w, d, ny = 26, nx = 7) =>
  sheet(nx * 2, ny, (a, b) => {
    const y = y0 + (y1 - y0) * b,
      t = a * TAU,
      c = Math.cos(t),
      s = Math.sin(t);
    return [w(y, b) * Math.sign(c) * Math.abs(c) ** 0.8, y, d(y, b) * Math.sign(s) * Math.abs(s) ** 0.8];
  });
