/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The cup it came out of, and the beans.
import * as T from './kit/three.min.js';
import { at, ball, join, paint, pipe, turn, mesh } from './kit/geo.js';

const { sin, PI } = Math;

export function cups({ D, scene, P, cx }) {
  const china = new T.MeshPhysicalMaterial({
      color: '#f1ede4',
      roughness: 0.16,
      clearcoat: 1,
      clearcoatRoughness: 0.05,
      side: T.DoubleSide,
    }),
    cup = join([
      turn(
        [
          [0, 0],
          [1.25, 0],
          [1.35, 0.12],
          [1.3, 0.3],
          [1.7, 1.0],
          [2.15, 2.4],
          [2.3, 3.6],
          [2.36, 3.72],
          [2.22, 3.7],
          [2.05, 2.5],
          [1.6, 1.1],
          [1.1, 0.42],
          [0, 0.38],
        ],
        56,
      ),
      pipe(
        [
          [2.05, 2.9, 0],
          [3.0, 3.1, 0],
          [3.3, 2.2, 0],
          [2.7, 1.3, 0],
          [1.72, 1.15, 0],
        ],
        (t) => 0.2 + 0.04 * sin(t * PI),
        10,
        40,
      ),
    ]),
    c = mesh(cup, china);
  const cg = new T.Group();
  cg.add(c);
  c.rotation.set(-0.1, 0, PI / 2 + 0.0);
  cg.position.set(P(cx + 9.6, cx + 4.2), P(-5.5, -9.8), 2.2);
  cg.rotation.z = P(0.28, 0.5);
  cg.scale.setScalar(P(1, 0.74));
  scene.add(cg);
  const beans = join(
    [0, 1, 2, 3, 4, 5]
      .map((i) => {
        const g = ball(0.42, 18, 12),
          p = g.attributes.position;
        for (let k = 0; k < p.count; k++) {
          const X = p.getX(k),
            Y = p.getY(k),
            Z = p.getZ(k),
            q = Y > 0 ? Math.exp(-((Z - 0.05 * sin(X * 6)) ** 2) * 900) * 0.16 : 0;
          p.setXYZ(k, X * 1.25, Y * 0.62 - q, Z * 0.86);
        }
        g.computeVertexNormals();
        return at(paint(g, i % 2 ? '#3a1d0e' : '#4b2814', 0.42), 0, 0, 0, PI / 2);
      })
      .map((g, i) =>
        at(
          g,
          ...P(
            [
              [cx - 11.2, -5.6],
              [cx - 10.3, -6.6],
              [cx - 9.1, -5.9],
              [cx + 5.0, -6.5],
              [cx + 3.7, -7.0],
              [cx + 11.6, 4.4],
            ],
            [
              [cx - 5.2, -10.9],
              [cx - 4.4, -11.7],
              [cx + 1.6, -11.2],
              [cx + 5.4, 12.2],
              [cx + 4.5, 12.6],
              [cx - 5.6, 3.2],
            ],
          )[i],
          0.26,
          0,
          0,
          i * 2.2,
        ),
      ),
  );
  D.add(beans);
}
