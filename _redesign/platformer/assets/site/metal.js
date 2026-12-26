/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// A few coins and clips to cross the bare wood on.
import * as T from './kit/three.min.js';
import { TAU } from './kit/shape.js';
import { at, ball, box, can, join, paint, pipe, ring, mesh } from './kit/geo.js';

const { sin, cos, PI } = Math;

export function metals({ scene, ledge }) {
  // a few coins and clips to cross the bare wood on
  const metal = new T.MeshPhysicalMaterial({ color: '#c9a45a', metalness: 1, roughness: 0.32 }),
    silver = new T.MeshPhysicalMaterial({ color: '#c9ccd0', metalness: 1, roughness: 0.28 }),
    coinG = (() => {
      const R = 1.12,
        g = [at(can(R, R, 0.16, 56), 0, 0, 0.08, PI / 2), at(ring(R - 0.06, 0.07, 64, 8), 0, 0, 0.165)];
      for (let i = 0; i < 3; i++) g.push(at(box(1.1, 0.2, 0.06, 0.02), 0, 0, 0.18, 0, 0, (i * PI) / 3));
      for (let i = 0; i < 40; i++)
        g.push(at(ball(0.028, 6, 4), cos((i / 40) * TAU) * 0.86, sin((i / 40) * TAU) * 0.86, 0.165));
      return join(g);
    })();
  const coin = (z, x, y, gold = 1, s = 1) => {
    const m = mesh(coinG, gold ? metal : silver);
    m.position.set(x, y, 0);
    m.scale.setScalar(s);
    m.rotation.z = x * 3;
    scene.add(m);
    ledge(
      z,
      Array.from({ length: 9 }, (_, i) => {
        const a = PI * (0.8 - (0.6 * i) / 8);
        return [x + cos(a) * 1.12 * s, y + sin(a) * 1.12 * s];
      }),
      { z: 0.2 },
    );
    return [x, y + 1.12 * s];
  };
  const clipG = (c) =>
    join([
      paint(
        pipe(
          [
            [0, 0],
            [0, 2.1],
            [0.22, 2.42],
            [0.46, 2.1],
            [0.46, -0.35],
            [0.24, -0.62],
            [0.02, -0.35],
            [-0.12, -0.35],
            [-0.12, 1.7],
          ].map(([a, b]) => [a - 0.17, b - 0.9, 0.05]),
          0.045,
          8,
          70,
        ),
        c,
        0.22,
        0.9,
      ),
    ]);
  return { coin, clipG };
}
