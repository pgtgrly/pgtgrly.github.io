/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The curtains, and the garden outside.
import * as T from '../kit/three.min.js';
import { mix } from '../kit/shape.js';
import { sheet } from '../kit/geo.js';
import { HW, WIN } from '../light.js';
import { flat } from './blocks.js';

export function drapes({ add, room }) {
  // curtains: flat here, hung in folds by the material. aM: where the panel starts and ends, and a number of its own
  const hang = (z0, z1, seed, nx, ny) => {
      const g = flat(
          sheet(nx, ny, (u, v) => [-HW + 0.1, mix(0.03, WIN[0].y1 + 0.155, v), mix(z1, z0, u)]),
          [1, 0, 0],
        ),
        n = g.attributes.position.count,
        a = new Float32Array(n * 3);
      for (let i = 0; i < n; i++) a.set([z0, z1, seed], i * 3);
      g.setAttribute('aM', new T.BufferAttribute(a, 3));
      return g;
    },
    cloth = [
      [-2.36, -1.66],
      [-0.98, -0.1],
    ];
  add('curtain', 'curtain', hang(...cloth[0], 1, 120, 150));
  add('curtain', 'curtain', hang(...cloth[1], 2, 150, 150));
  add('curtain', 'curtain', hang(-0.02, 0.52, 3, 60, 60));
  add('curtain', 'curtain', hang(1.18, 1.8, 4, 60, 60));
  room(
    'out',
    flat(
      sheet(30, 30, (u, v) => [-HW - 1.1, mix(-0.6, 4, v), mix(3.4, -4.6, u)]),
      [1, 0, 0],
    ),
  );
  return { cloth };
}
