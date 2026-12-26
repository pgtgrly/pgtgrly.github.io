/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The land: two plates with a wall down to the water, following the river’s bends.
import { LAND } from './land.js';
import { RIVER, bend, S } from './city.js';

export function ground({ g, put }) {
  {
    const P = [],
      N = [],
      I = [],
      X = [];
    for (let x = -4200; x <= 4200; x += Math.abs(x) < 900 ? 50 : 150) X.push(x);
    const strip = (f, n) => {
      const b = P.length / 3;
      X.forEach((x, i) => {
        for (const p of f(x)) {
          P.push(...p);
          N.push(...n);
        }
        if (i) {
          const a = b + i * 2;
          I.push(a - 2, a - 1, a, a - 1, a + 1, a);
        }
      });
    };
    strip(
      (x) => [
        [x, LAND, bend(x)],
        [x, LAND, bend(x) - 3400],
      ],
      [0, 1, 0],
    );
    strip(
      (x) => [
        [x, LAND, bend(x) + RIVER],
        [x, LAND, bend(x) + RIVER + 4200],
      ],
      [0, 1, 0],
    );
    strip(
      (x) => [
        [x, -0.5, bend(x)],
        [x, LAND, bend(x)],
      ],
      [0, 0, 1],
    );
    strip(
      (x) => [
        [x, -0.5, bend(x) + RIVER],
        [x, LAND, bend(x) + RIVER],
      ],
      [0, 0, -1],
    );
    g.add('land', P, N, I);
    put('land', 0, 0, 0, 1, 1, 1, S.land, { tone: 0.2 });
  }
}
