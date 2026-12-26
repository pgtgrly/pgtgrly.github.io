/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// What lies about on a desk: pencils, shavings, crumbs, pins.
import * as T from './kit/three.min.js';
import { TAU, clamp, mix, rng } from './kit/shape.js';
import { at, ball, can, join, paint, painted, sheet, turn, rock, Many } from './kit/geo.js';

const { PI } = Math;

export function litter({ scene, D, dull }) {
  D.pencil = (len = 15, paintC = '#e9a91c') => {
    const s = [],
      R = 0.36,
      hex = new T.CylinderGeometry(R, R, len - 1.7, 6, 1);
    s.push(paint(at(hex, 0, 1.7 + (len - 1.7) / 2 - 0.02), paintC, 0.28));
    const g = new T.CylinderGeometry(R, 0.085, 1.55, 30, 10);
    {
      const p = g.attributes.position,
        c = new Float32Array(p.count * 3),
        m = new Float32Array(p.count * 3),
        A = new T.Color(paintC),
        B = new T.Color('#e8c597');
      for (let i = 0; i < p.count; i++) {
        const y = p.getY(i) / 1.55 + 0.5,
          a = Math.atan2(p.getZ(i), p.getX(i)),
          q = Math.abs((((a / TAU) * 6 + 6.5) % 1) - 0.5) * 2,
          k = y > 0.8 + 0.16 * q * q ? A : B,
          hx = mix(1, Math.cos(PI / 6) / Math.cos(((a + TAU) % (PI / 3)) - PI / 6), clamp(y * 3 - 2));
        p.setX(i, p.getX(i) * hx);
        p.setZ(i, p.getZ(i) * hx);
        c.set([k.r, k.g, k.b], i * 3);
        m.set([k === A ? 0.28 : 0.8, 0, 0], i * 3);
      }
      g.setAttribute('color', new T.BufferAttribute(c, 3));
      g.setAttribute('aM', new T.BufferAttribute(m, 3));
    }
    s.push(at(g, 0, 0.14 + 1.55 / 2));
    s.push(paint(at(can(0.09, 0.012, 0.17, 14), 0, 0.075), '#1d1d22', 0.38));
    s.push(paint(at(can(0.375, 0.375, 1.05, 24), 0, len + 0.5), '#cfae62', 0.28, 1));
    for (const y of [0.18, 0.32, 0.7, 0.84])
      s.push(paint(at(new T.TorusGeometry(0.375, 0.035, 6, 24), 0, len + y, 0, PI / 2), '#b9984e', 0.3, 1));
    s.push(paint(at(can(0.35, 0.36, 0.75, 24), 0, len + 1.36), '#e58d8a', 0.85));
    s.push(paint(at(ball(0.35, 24, 10), 0, len + 1.72, 0, 0, 0, 0, [1, 0.35, 1]), '#e58d8a', 0.85));
    return join(s);
  };
  const shave = (hue, seed) => {
    const r = rng(seed),
      A = new T.Color('#ecd0a4'),
      B = new T.Color(hue),
      C = new T.Color('#d9b57f'),
      turns = 1.5 + r() * 0.8,
      lean = 0.55 + r() * 0.4,
      g = sheet(90, 5, (u, v) => {
        const a = u * turns * TAU * 0.62,
          R = 0.1 + v * (0.46 + u * 0.22 + 0.045 * Math.abs(Math.sin(a * 3.2))),
          z = 0.05 + (1 - v) * (0.42 + 0.1 * u) + u * 0.34 + 0.03 * Math.sin(a * 6) * v;
        return [Math.cos(a) * R + u * lean, Math.sin(a) * R, z];
      }),
      n = g.attributes.position.count,
      c = new Float32Array(n * 3),
      m = new Float32Array(n * 3);
    for (let i = 0; i < n; i++) {
      const v = Math.floor(i / 91) / 5,
        u = i % 91,
        k = v > 0.95 ? B : u % 6 < 1 ? C : A;
      c.set([k.r, k.g, k.b], i * 3);
      m.set([v > 0.95 ? 0.3 : 0.8, 0, 0], i * 3);
    }
    g.setAttribute('color', new T.BufferAttribute(c, 3));
    g.setAttribute('aM', new T.BufferAttribute(m, 3));
    return g;
  };
  const thin = painted({ side: T.DoubleSide, key: 'thin' });
  D.thin = thin;
  D.shavings = (list, hue = '#e9a91c') =>
    D.add(
      join(
        list.map(([x, y, z, a, s = 1], i) =>
          at(shave(hue, i * 7 + 3), x, y, z, ((i % 3) - 1) * 0.3, (i % 2) * 0.35, a, s),
        ),
      ),
      thin,
    );
  D.crumbs = (list, c = '#4a4a50') => {
    const m = new Many(rock(3, 1, 0.4, 0.7), dull, list.length);
    list.forEach(([x, y, z, s], i) => m.put(x, y, z, i, i * 2.1, i * 0.7, s, s, s));
    m.mesh.material =
      c === '#4a4a50'
        ? (D.lead ||= new T.MeshStandardMaterial({ color: '#3a3a40', roughness: 0.45 }))
        : new T.MeshStandardMaterial({ color: c, roughness: 0.9 });
    scene.add(m.done().mesh);
    return m;
  };
  D.pushpin = (x, y, z, hue = '#d8322a') =>
    at(
      join([
        paint(
          at(
            turn(
              [
                [0, 0.05],
                [0.1, 0.06],
                [0.42, 0.08],
                [0.42, 0.18],
                [0.28, 0.25],
                [0.17, 0.4],
                [0.2, 0.74],
                [0.36, 0.88],
                [0.34, 0.95],
                [0, 0.95],
              ],
              28,
            ),
            0,
            0,
            0,
            PI / 2,
          ),
          hue,
          0.22,
        ),
        paint(at(can(0.03, 0.015, 0.5, 8), 0, 0, -0.1, PI / 2), '#cfd2d6', 0.2, 1),
      ]),
      x,
      y,
      z,
      -0.32,
      0.28,
    );
}
