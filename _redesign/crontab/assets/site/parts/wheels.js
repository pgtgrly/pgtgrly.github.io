/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Toothed wheels that really fit each other, and the trains they stand in.
import * as T from '../kit/three.min.js';
import { TAU, mix } from '../kit/shape.js';
import { at, can, join } from '../kit/geo.js';

/* a wheel of N teeth. m is the module: pitch radius is m*N/2, so any two wheels with one module mesh */
export function wheel(N, m, { thick = 0.12, spokes = 5, rim = 0.13, bevel = 0.014 } = {}) {
  const r = (m * N) / 2,
    ro = r + m * 0.92,
    rr = r - m * 1.12,
    p = TAU / N,
    s = new T.Shape(),
    pts = [];
  for (let i = 0; i < N; i++)
    for (const [a, R] of [
      [-0.34, rr],
      [-0.27, r - m * 0.3],
      [-0.235, r],
      [-0.17, r + m * 0.5],
      [-0.1, ro],
      [0.1, ro],
      [0.17, r + m * 0.5],
      [0.235, r],
      [0.27, r - m * 0.3],
      [0.34, rr],
    ]) {
      const t = (i + a) * p;
      pts.push(new T.Vector2(Math.cos(t) * R, Math.sin(t) * R));
    }
  s.setFromPoints(pts);
  const hub = Math.max(0.13, r * 0.17),
    inn = rr - Math.max(0.07, r * rim);
  if (inn - hub > 0.16 && spokes)
    for (let k = 0; k < spokes; k++) {
      // crossings, cut out between the arms
      const w = Math.max(0.045, r * 0.052),
        a0 = (k * TAU) / spokes,
        a1 = a0 + TAU / spokes,
        h = [],
        arc = (R, x, y, n) => {
          for (let i = 0; i <= n; i++) {
            const t = mix(x, y, i / n);
            h.push(new T.Vector2(Math.cos(t) * R, Math.sin(t) * R));
          }
        },
        A = (R) => Math.asin(Math.min(0.9, w / R));
      arc(inn, a0 + A(inn), a1 - A(inn), 12);
      arc(hub, a1 - A(hub), a0 + A(hub), 5);
      s.holes.push(new T.Path(h));
    }
  const g = new T.ExtrudeGeometry(s, {
    depth: thick - bevel * 2,
    bevelEnabled: true,
    bevelThickness: bevel,
    bevelSize: bevel,
    bevelOffset: -bevel,
    bevelSegments: 1,
    curveSegments: 1,
  });
  g.translate(0, 0, -thick / 2 + bevel);
  const c = T.toCreasedNormals(g, 0.5);
  c.clearGroups();
  return c;
}
export const pinion = (N, m, d = 0.3) =>
  join([
    wheel(N, m, { thick: d, spokes: 0 }),
    at(can(m * N * 0.28, m * N * 0.28, d + 0.12, 16), 0, 0, 0, Math.PI / 2),
  ]);

/* A train of wheels. Every wheel is placed by the wheel that drives it, and turned so tooth meets gap. */
export class Train {
  constructor() {
    this.list = [];
  }
  root(x, y, z, N, m, o = {}) {
    const g = { x, y, z, N, m, rate: 1, phase: 0, ...o };
    this.list.push(g);
    return g;
  }
  drives(p, dir, N, o = {}) {
    const th = (dir * Math.PI) / 180,
      m = p.m,
      d = ((p.N + N) * m) / 2,
      a = ((th - p.phase) * p.N) / TAU,
      g = {
        x: p.x + Math.cos(th) * d,
        y: p.y + Math.sin(th) * d,
        z: p.z,
        N,
        m,
        rate: (-p.rate * p.N) / N,
        phase: th + Math.PI - (TAU / N) * (0.5 - a),
        ...o,
      };
    this.list.push(g);
    return g;
  }
  shares(p, N, m, dz, o = {}) {
    const g = { x: p.x, y: p.y, z: p.z + dz, N, m, rate: p.rate, phase: p.phase, same: true, ...o };
    this.list.push(g);
    return g;
  } // on the same arbor
}
